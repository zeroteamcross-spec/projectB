<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\WhatsApp\WahaClient;
use App\Modules\Affiliate\Repositories\AffiliateApplicationRepository;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Repositories\ShowroomWaNotificationRepository;
use App\Modules\Showrooms\Services\ShowroomWaGatewayService;
use App\Modules\Showrooms\Services\ShowroomWaNotificationSettingsService;
use App\Modules\Showrooms\Services\ShowroomWaNotifier;
use App\Modules\Showrooms\Support\WaNotificationCatalog;
use App\Modules\Transactions\Repositories\TransactionRepository;
use PDO;
use Tests\TestCase;

/**
 * Notifikasi WA (tugas 084, 2026-12-28): pemilik showroom memilih di
 * halaman WA Gateway kejadian mana yang dikirim lewat WhatsApp showroom,
 * ke nomor WA showroom dan/atau marketing, dengan teks yang bisa diubah.
 * Pesan dikirim setelah request selesai, dibaca ulang dari database, dan
 * setiap percobaan dicatat di riwayat.
 */
class ShowroomWaNotificationTest extends TestCase
{
    private const OWNER = ['id' => 1, 'role' => 'seller'];

    public function run(): void
    {
        $this->catalogIsComplete();
        $this->everythingIsOffUntilTheOwnerTurnsItOn();
        $this->ownerSavesCleanSettings();
        $this->badSettingsAreRejectedAndLockedPlansCannotSave();
        $this->bookingFeePaidGoesToShowroomAndMarketingOnceAfterTheRequest();
        $this->nothingIsSentForRolledBackOrMismatchedTransactions();
        $this->missingNumbersAndDisconnectedWhatsappAreRecorded();
        $this->customTextAndProofResubmissions();
        $this->marketingEventsUseTheirOwnSources();
        $this->lockedPlanSendsNothingAndWahaErrorsNeverEscape();
    }

    private function catalogIsComplete(): void
    {
        $keys = [];
        foreach (WaNotificationCatalog::events() as $event) {
            $keys[] = $event['key'];
            $this->assertTrue(isset(WaNotificationCatalog::GROUPS[$event['group']]), $event['key'] . ' punya grup.');
            $this->assertSame(array_keys($event['recipients']), array_keys($event['templates']), $event['key'] . ': setiap tujuan punya teks awal.');
            foreach ($event['placeholders'] as $placeholder) {
                $this->assertTrue(isset(WaNotificationCatalog::PLACEHOLDERS[$placeholder]), $event['key'] . ': isian ' . $placeholder . ' dikenal.');
            }
            foreach ($event['templates'] as $template) {
                preg_match_all('/\{([a-z_]+)\}/', $template, $match);
                foreach ($match[1] as $used) {
                    $this->assertTrue(in_array($used, $event['placeholders'], true), $event['key'] . ': teks awal memakai {' . $used . '} yang terdaftar.');
                }
            }
        }
        $this->assertSame(count($keys), count(array_unique($keys)), 'Kunci kejadian unik.');
        $this->assertSame([
            'transaction.booking_fee_paid', 'transaction.booking_fee_proof_submitted', 'transaction.completion_proof_submitted',
            'transaction.paid_in_full', 'transaction.completed', 'transaction.returned',
            'affiliate.application_submitted', 'affiliate.application_approved', 'affiliate.commission_accrued', 'affiliate.commission_paid',
            'visit.scheduled', 'visit.visited',
        ], $keys);
        $this->assertSame("Halo Bu di, kode -.\n{lain}", WaNotificationCatalog::render("Halo {nama_marketing}, kode {kode_marketing}.\n{lain}", ['nama_marketing' => " Bu\x01di ", 'kode_marketing' => '']));
    }

    private function everythingIsOffUntilTheOwnerTurnsItOn(): void
    {
        [$settings] = $this->world();
        $result = $settings->settings(self::OWNER, 100);
        $this->assertSame(12, count($result['events']));
        $this->assertSame('6281100000100', $result['showroom_phone'], 'Nomor WA showroom dari profil showroom.');
        $first = $result['events'][0];
        $this->assertSame(false, $first['is_enabled']);
        $this->assertSame([], $first['selected_recipients']);
        $this->assertSame('Transaksi', $first['group_label']);
        $this->assertSame([['key' => 'showroom', 'label' => 'Nomor WA showroom'], ['key' => 'affiliate', 'label' => 'Marketing pembawa pembeli']], $first['recipients']);
        $this->assertSame($first['default_templates'], $first['templates'], 'Belum diubah = teks awal.');
        $this->assertSame('6281200000001', $settings->settings(self::OWNER, 102)['showroom_phone'], 'Nomor showroom kosong = nomor pemilik.');
    }

    private function ownerSavesCleanSettings(): void
    {
        [$settings, , $pdo] = $this->world();
        $default = WaNotificationCatalog::event('transaction.completed')['templates']['showroom'];
        $result = $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.booking_fee_paid', 'is_enabled' => true, 'recipients' => ['affiliate', 'showroom', 'showroom', 'buyer'],
                'templates' => ['showroom' => "  Halo {nama_pembeli}\r\n\r\n\r\n\r\nTerima kasih  ", 'affiliate' => '', 'buyer' => 'x']],
            ['event_key' => 'transaction.completed', 'is_enabled' => false, 'recipients' => ['showroom'], 'templates' => ['showroom' => $default]],
            ['event_key' => 'transaction.returned', 'is_enabled' => false, 'recipients' => [], 'templates' => []],
        ]]);
        $events = array_column($result['events'], null, 'key');
        $this->assertSame(true, $events['transaction.booking_fee_paid']['is_enabled']);
        $this->assertSame(['showroom', 'affiliate'], $events['transaction.booking_fee_paid']['selected_recipients'], 'Tujuan dirapikan dan diurutkan.');
        $this->assertSame("Halo {nama_pembeli}\n\nTerima kasih", $events['transaction.booking_fee_paid']['templates']['showroom']);
        $this->assertSame(WaNotificationCatalog::event('transaction.booking_fee_paid')['templates']['affiliate'], $events['transaction.booking_fee_paid']['templates']['affiliate'], 'Teks kosong = teks awal.');
        $this->assertSame(['showroom'], $events['transaction.completed']['selected_recipients'], 'Kejadian mati tetap ingat tujuannya.');

        $rows = $pdo->query('SELECT event_key, templates_json FROM showroom_wa_notification_settings ORDER BY event_key')->fetchAll(PDO::FETCH_KEY_PAIR);
        $this->assertSame(['transaction.booking_fee_paid', 'transaction.completed'], array_keys($rows), 'Kejadian mati tanpa isian tidak disimpan.');
        $this->assertNull($rows['transaction.completed'], 'Teks sama dengan teks awal tidak disimpan.');

        $settings->update(self::OWNER, 100, ['settings' => []]);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_wa_notification_settings')->fetchColumn(), 'Daftar kosong = semua mati.');
    }

    private function badSettingsAreRejectedAndLockedPlansCannotSave(): void
    {
        [$settings, , $pdo] = $this->world();
        $this->expectException(ValidationException::class, fn () => $settings->update(self::OWNER, 100, ['settings' => [['event_key' => 'transaction.unknown', 'is_enabled' => true]]]), 'settings.0');
        $this->expectException(ValidationException::class, fn () => $settings->update(self::OWNER, 100, ['settings' => [['event_key' => 'transaction.completed', 'is_enabled' => true, 'recipients' => []]]]), 'settings.0');
        $this->expectException(ValidationException::class, fn () => $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.completed', 'is_enabled' => false],
            ['event_key' => 'transaction.completed', 'is_enabled' => false],
        ]]), 'settings.1');
        $this->expectException(ValidationException::class, fn () => $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.completed', 'is_enabled' => true, 'recipients' => ['showroom'], 'templates' => ['showroom' => str_repeat('a', 1001)]],
        ]]), 'settings.0');
        $this->expectException(ValidationException::class, fn () => $settings->update(self::OWNER, 100, ['settings' => ['a' => []]]), 'settings');
        $this->expectException(ForbiddenException::class, fn () => $settings->update(self::OWNER, 101, ['settings' => []]));
        $this->expectException(ForbiddenException::class, fn () => $settings->update(['id' => 2, 'role' => 'seller'], 100, ['settings' => []]));
        $this->expectException(ForbiddenException::class, fn () => $settings->settings(['id' => 7, 'role' => 'seller_staff', 'staff_showroom_id' => 100], 100));
        $this->expectException(ForbiddenException::class, fn () => $settings->messages(['id' => 2, 'role' => 'seller'], 100));
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_wa_notification_settings')->fetchColumn(), 'Penolakan tidak menyimpan apa pun.');
        $this->assertSame(false, $settings->settings(self::OWNER, 101)['events'][0]['is_enabled'], 'Paket terkunci tetap bisa membaca.');
    }

    private function bookingFeePaidGoesToShowroomAndMarketingOnceAfterTheRequest(): void
    {
        [$settings, $notifier, $pdo, $world] = $this->world();
        $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.booking_fee_paid', 'is_enabled' => true, 'recipients' => ['showroom', 'affiliate']],
        ]]);

        $notifier->transaction('transaction.booking_fee_paid', 500);
        $this->assertSame([], $world->waha->sent, 'Belum dikirim sebelum request selesai.');
        $this->assertSame(1, $world->queue->pendingCount());
        $world->queue->flush();

        $this->assertSame(2, count($world->waha->sent));
        [$toShowroom, $toMarketing] = $world->waha->sent;
        $this->assertSame(['showroom-100', '6281100000100'], [$toShowroom['session'], $toShowroom['phone']]);
        $this->assertTrue(str_contains($toShowroom['text'], 'Sari Pembeli sudah membayar Booking Fee Rp5.000.000 untuk Toyota Avanza G.'), $toShowroom['text']);
        $this->assertTrue(str_contains($toShowroom['text'], 'Sisa pembayaran: Rp145.000.000'), $toShowroom['text']);
        $this->assertTrue(str_ends_with($toShowroom['text'], '/seller/transactions/500'), 'Link ke detail transaksi.');
        $this->assertSame('6281300000009', $toMarketing['phone'], 'Nomor HP akun marketing pembawa pembeli.');
        $this->assertTrue(str_contains($toMarketing['text'], 'Pembeli Anda, Sari Pembeli, sudah membayar Booking Fee untuk Toyota Avanza G di Toko Jaya.'), $toMarketing['text']);

        $logs = $settings->messages(self::OWNER, 100);
        $this->assertSame(['sent', 'sent'], array_column($logs, 'status'));
        $this->assertSame('Booking Fee dibayar', $logs[0]['event_label']);

        $notifier->transaction('transaction.booking_fee_paid', 500);
        $world->queue->flush();
        $this->assertSame(2, count($world->waha->sent), 'Kejadian yang sama tidak dikirim dua kali.');
        $this->assertSame(2, (int) $pdo->query('SELECT COUNT(*) FROM showroom_wa_messages')->fetchColumn());
    }

    private function nothingIsSentForRolledBackOrMismatchedTransactions(): void
    {
        [$settings, $notifier, $pdo, $world] = $this->world();
        $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.booking_fee_paid', 'is_enabled' => true, 'recipients' => ['showroom']],
            ['event_key' => 'transaction.completed', 'is_enabled' => true, 'recipients' => ['showroom']],
        ]]);

        $world->transactions->rows[500]['transaction_status'] = 'pending_payment'; // pembayaran di-rollback
        $notifier->transaction('transaction.booking_fee_paid', 500);
        $notifier->transaction('transaction.completed', 500);
        $notifier->transaction('transaction.returned', 500); // dimatikan pemilik
        $notifier->transaction('transaction.booking_fee_paid', 999); // tidak ada
        $world->queue->flush();
        $this->assertSame([], $world->waha->sent);

        $world->transactions->rows[500]['transaction_status'] = 'dp_paid';
        $notifier->transaction('transaction.booking_fee_paid', 500);
        $pdo->beginTransaction();
        $world->queue->flush();
        $pdo->rollBack();
        $this->assertSame([], $world->waha->sent, 'Transaksi database yang belum di-commit tidak mengirim apa pun.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_wa_messages')->fetchColumn());
    }

    private function missingNumbersAndDisconnectedWhatsappAreRecorded(): void
    {
        [$settings, $notifier, $pdo, $world] = $this->world();
        $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.booking_fee_paid', 'is_enabled' => true, 'recipients' => ['showroom', 'affiliate']],
        ]]);
        $pdo->exec("UPDATE users SET phone_number = NULL WHERE id = 9");
        $world->waha->connected = false;
        $notifier->transaction('transaction.booking_fee_paid', 500);
        $world->queue->flush();
        $this->assertSame([], $world->waha->sent);
        $logs = array_column($settings->messages(self::OWNER, 100), null, 'recipient_key');
        $this->assertSame(['failed', 'WhatsApp showroom belum tersambung di WA Gateway.'], [$logs['showroom']['status'], $logs['showroom']['error_message']]);
        $this->assertSame(['skipped', 'Nomor HP marketing belum diisi.'], [$logs['affiliate']['status'], $logs['affiliate']['error_message']]);
        $this->assertSame(1, $world->waha->sessionChecks, 'Status WhatsApp dicek sekali per kejadian.');

        // Tersambung lagi: yang gagal boleh dikirim saat kejadiannya terulang.
        $world->waha->connected = true;
        $notifier->transaction('transaction.booking_fee_paid', 500);
        $world->queue->flush();
        $this->assertSame(1, count($world->waha->sent));

        // Pembeli datang sendiri (tanpa marketing): tidak ada baris marketing.
        $world->transactions->rows[501] = ['affiliate_id' => null, 'id' => 501] + $world->transactions->rows[500];
        $notifier->transaction('transaction.booking_fee_paid', 501);
        $world->queue->flush();
        $this->assertSame(['showroom'], array_values(array_unique(array_column(array_filter($settings->messages(self::OWNER, 100), fn ($row) => str_contains($row['message_text'], '/501')), 'recipient_key'))));
    }

    private function customTextAndProofResubmissions(): void
    {
        [$settings, $notifier, , $world] = $this->world();
        $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'transaction.booking_fee_proof_submitted', 'is_enabled' => true, 'recipients' => ['showroom'],
                'templates' => ['showroom' => 'Cek bukti {kode_transaksi} dari {nama_pembeli} ({nominal}) {tidak_dikenal}']],
        ]]);
        $world->transactions->rows[500] = ['transaction_status' => 'pending_payment', 'manual_transfer_proof_path' => 'proofs/a.webp', 'manual_transfer_submitted_at' => '2026-12-28 10:00:00'] + $world->transactions->rows[500];
        $notifier->transaction('transaction.booking_fee_proof_submitted', 500);
        $world->queue->flush();
        $this->assertSame('Cek bukti TRX-500 dari Sari Pembeli (Rp5.000.000) {tidak_dikenal}', $world->waha->sent[0]['text'] ?? null);

        $world->transactions->rows[500]['manual_transfer_submitted_at'] = '2026-12-28 11:30:00';
        $notifier->transaction('transaction.booking_fee_proof_submitted', 500);
        $world->queue->flush();
        $this->assertSame(2, count($world->waha->sent), 'Bukti yang dikirim ulang setelah ditolak dikabarkan lagi.');
    }

    private function marketingEventsUseTheirOwnSources(): void
    {
        [$settings, $notifier, $pdo, $world] = $this->world();
        $settings->update(self::OWNER, 100, ['settings' => [
            ['event_key' => 'affiliate.application_submitted', 'is_enabled' => true, 'recipients' => ['showroom']],
            ['event_key' => 'affiliate.application_approved', 'is_enabled' => true, 'recipients' => ['affiliate']],
            ['event_key' => 'affiliate.commission_accrued', 'is_enabled' => true, 'recipients' => ['affiliate', 'showroom']],
            ['event_key' => 'affiliate.commission_paid', 'is_enabled' => true, 'recipients' => ['affiliate']],
        ]]);

        $notifier->applicationSubmitted(70);
        $notifier->applicationApproved(70, 'BUDI1'); // masih menunggu: belum disetujui
        $world->queue->flush();
        $this->assertSame(1, count($world->waha->sent));
        $this->assertTrue(str_contains($world->waha->sent[0]['text'], 'Rina Calon (081355500077) mendaftar sebagai marketing Toko Jaya.'), $world->waha->sent[0]['text']);

        $world->applications->rows[70]['status'] = 'approved';
        $notifier->applicationApproved(70, 'RINA7');
        $world->queue->flush();
        $this->assertSame('6281355500077', $world->waha->sent[1]['phone'], 'Pesan selamat datang ke nomor pendaftar.');
        $this->assertTrue(str_contains($world->waha->sent[1]['text'], 'Kode marketing Anda: RINA7'), $world->waha->sent[1]['text']);

        $notifier->commissionAccrued(80);
        $notifier->settlementPaid(90);
        $notifier->settlementPaid(91); // belum dibayar
        $world->queue->flush();
        $texts = array_column(array_slice($world->waha->sent, 2), 'text');
        $this->assertSame(3, count($texts), implode(' | ', $texts));
        $this->assertTrue(str_contains($texts[0], 'Komisi Rp1.250.000 dari penjualan Toyota Avanza G (TRX-500) di Toko Jaya sudah tercatat.'), $texts[0]);
        $this->assertTrue(str_contains($texts[1], 'Komisi Rp1.250.000 untuk Budi Marketing'), $texts[1]);
        $this->assertTrue(str_contains($texts[2], 'komisi Rp2.500.000 dari Toko Jaya sudah dibayarkan.'), $texts[2]);
        $this->assertSame(5, (int) $pdo->query("SELECT COUNT(*) FROM showroom_wa_messages WHERE status = 'sent'")->fetchColumn());
    }

    private function lockedPlanSendsNothingAndWahaErrorsNeverEscape(): void
    {
        [, $notifier, $pdo, $world] = $this->world();
        $now = '2026-12-28 09:00:00';
        foreach ([100, 101] as $showroomId) {
            $pdo->exec("INSERT INTO showroom_wa_notification_settings (showroom_id, event_key, is_enabled, recipients_json, templates_json, created_at)
                VALUES ($showroomId, 'transaction.completed', 1, '[\"showroom\"]', NULL, '$now')");
        }
        $world->transactions->rows[500]['transaction_status'] = 'completed';
        $world->transactions->rows[600] = ['id' => 600, 'showroom_id' => 101, 'transaction_status' => 'completed'] + $world->transactions->rows[500];
        $world->waha->failSend = true;
        $notifier->transaction('transaction.completed', 500);
        $notifier->transaction('transaction.completed', 600); // paket Basic: tidak termasuk
        $world->queue->flush();
        $rows = $pdo->query('SELECT showroom_id, status, error_message FROM showroom_wa_messages')->fetchAll(PDO::FETCH_ASSOC);
        $this->assertSame([['showroom_id' => 100, 'status' => 'failed', 'error_message' => 'Layanan WhatsApp tidak bisa dihubungi saat pesan dikirim.']], array_map(static fn ($row) => ['showroom_id' => (int) $row['showroom_id']] + $row, $rows));
    }

    /** @return array{0: ShowroomWaNotificationSettingsService, 1: ShowroomWaNotifier, 2: PDO, 3: object} */
    private function world(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE showroom_wa_notification_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, event_key TEXT NOT NULL, is_enabled INTEGER NOT NULL DEFAULT 0,
            recipients_json TEXT NULL, templates_json TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, UNIQUE (showroom_id, event_key)
        )');
        $pdo->exec("CREATE TABLE showroom_wa_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, event_key TEXT NOT NULL, recipient_key TEXT NOT NULL,
            recipient_phone TEXT NULL, source_type TEXT NOT NULL, source_id TEXT NOT NULL, message_text TEXT NOT NULL,
            status TEXT NOT NULL CHECK (status IN ('sent','failed','skipped')), error_message TEXT NULL, provider_message_id TEXT NULL, created_at TEXT NOT NULL
        )");
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, phone_number TEXT NULL, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, phone_number TEXT NULL, selected_plan_name TEXT NULL, created_at TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE affiliates (id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (id INTEGER PRIMARY KEY, affiliate_id INTEGER, transaction_id INTEGER NULL, seller_user_id INTEGER NULL, showroom_id INTEGER NULL, entry_type TEXT, commission_amount REAL, amount REAL)');
        $pdo->exec('CREATE TABLE affiliate_settlement_batches (id INTEGER PRIMARY KEY, affiliate_id INTEGER, requested_amount REAL, status TEXT)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY AUTOINCREMENT, master_key TEXT NOT NULL, data_json TEXT NOT NULL, api_version_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY AUTOINCREMENT, resource_name TEXT NOT NULL, display_name TEXT NULL, version_number INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL)');
        $pdo->exec("INSERT INTO users (id, name, phone_number) VALUES (1, 'Budi Pemilik', '0812-0000-0001'), (9, 'Budi Marketing', '+62 813 0000 0009')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, name, phone_number, selected_plan_name, created_at) VALUES
            (100, 1, 'Toko Jaya', '081100000100', 'Paket Pro', '2026-01-01'),
            (101, 1, 'Toko Jaya Cabang', '081100000101', 'Paket Basic', '2026-02-01'),
            (102, 1, 'Toko Jaya Tiga', NULL, 'Paket Pro', '2026-03-01')");
        $pdo->exec("INSERT INTO affiliates (id, user_id, seller_user_id, referral_code) VALUES (5, 9, 1, 'BUDI1')");
        $pdo->exec("INSERT INTO affiliate_commission_ledgers (id, affiliate_id, transaction_id, seller_user_id, showroom_id, entry_type, commission_amount, amount) VALUES (80, 5, 500, 1, 100, 'accrual', 1250000, 1250000)");
        $pdo->exec("INSERT INTO affiliate_settlement_batches (id, affiliate_id, requested_amount, status) VALUES (90, 5, 2500000, 'settled'), (91, 5, 100000, 'pending')");
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('pricing.plans', :json, '2026-01-01')");
        $stmt->execute(['json' => json_encode(['plans' => [['name' => 'Paket Pro', 'allows_wa_gateway' => true], ['name' => 'Paket Basic']]])]);

        $world = new \stdClass();
        $world->transactions = new class ($pdo) extends TransactionRepository {
            public array $rows = [];

            public function findById(int $id): ?array
            {
                return $this->rows[$id] ?? null;
            }
        };
        $world->transactions->rows[500] = [
            'id' => 500, 'transaction_code' => 'TRX-500', 'transaction_status' => 'dp_paid', 'payment_type' => 'dp',
            'car_price' => 150000000, 'dp_amount' => 5000000, 'remaining_amount' => 145000000, 'completion_amount' => null,
            'showroom_id' => 100, 'showroom_name' => 'Toko Jaya', 'buyer_name' => 'Sari Pembeli', 'affiliate_id' => 5, 'affiliate_name' => 'Budi Marketing',
            'brand_name' => 'Toyota', 'model_name' => 'Avanza', 'car_sub_model_name' => 'G', 'return_reason' => null,
            'manual_transfer_proof_path' => null, 'manual_transfer_submitted_at' => null, 'completion_transfer_proof_path' => null, 'completion_transfer_submitted_at' => null,
        ];
        $world->applications = new class ($pdo) extends AffiliateApplicationRepository {
            public array $rows = [70 => ['id' => 70, 'showroom_id' => 100, 'seller_user_id' => 1, 'name' => 'Rina Calon', 'phone_number' => '0813-555-00077', 'status' => 'pending']];

            public function findById(int $id): ?array
            {
                return $this->rows[$id] ?? null;
            }
        };
        $world->waha = new class () extends WahaClient {
            public array $sent = [];

            public bool $connected = true;

            public bool $failSend = false;

            public int $sessionChecks = 0;

            public function __construct()
            {
                parent::__construct('http://waha.test', 'kunci-uji');
            }

            protected function request(string $method, string $path, ?array $body = null, bool $allowNotFound = false, bool $allowUnprocessable = false): ?array
            {
                if ($method === 'GET' && str_starts_with($path, '/api/sessions/')) {
                    $this->sessionChecks++;
                    $name = rawurldecode(substr($path, strlen('/api/sessions/')));

                    return $this->connected ? ['name' => $name, 'status' => 'WORKING', 'me' => ['id' => '6289999000111@c.us']] : ['name' => $name, 'status' => 'STOPPED'];
                }
                if ($method === 'POST' && $path === '/api/sendText') {
                    if ($this->failSend) {
                        throw new HttpException(self::UNAVAILABLE_MESSAGE, 502);
                    }
                    $this->sent[] = ['session' => $body['session'], 'phone' => substr((string) $body['chatId'], 0, -5), 'text' => $body['text']];

                    return ['id' => 'true_' . $body['chatId'] . '_' . count($this->sent)];
                }

                throw new HttpException('Jalur tiruan tidak dikenal: ' . $method . ' ' . $path, 500);
            }
        };
        $world->queue = new DeferredEmailQueue($pdo, false);

        $showrooms = new class ($pdo) extends ShowroomRepository {
            public function findById(int $id): ?array
            {
                $plans = [100 => 'Paket Pro', 101 => 'Paket Basic', 102 => 'Paket Pro'];

                return isset($plans[$id]) ? ['id' => $id, 'user_id' => 1, 'selected_plan_name' => $plans[$id]] : null;
            }
        };
        $repository = new ShowroomWaNotificationRepository($pdo);
        $gateway = new ShowroomWaGatewayService($showrooms, new MasterDataRepository($pdo), $world->waha);
        $settings = new ShowroomWaNotificationSettingsService($showrooms, $repository, $gateway);
        $notifier = new ShowroomWaNotifier($repository, $world->transactions, $world->applications, $gateway, $world->waha, $world->queue);

        return [$settings, $notifier, $pdo, $world];
    }
}
