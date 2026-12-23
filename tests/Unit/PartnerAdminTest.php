<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailMessage;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\PartnerPayoutEmailService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Partners\Repositories\PartnerAdminRepository;
use App\Modules\Partners\Repositories\PartnerRepository;
use App\Modules\Partners\Services\PartnerAdminService;
use App\Modules\Partners\Services\PartnerService;
use DateTimeImmutable;
use PDO;
use Tests\TestCase;

/**
 * Mitra Carlynk tahap 5: menu admin (Daftar Mitra, Komisi, Pencairan) dan
 * transfer komisi. docs/RANCANGAN_MITRA_CARLYNK.md bagian 6, keputusan D1,
 * D2, K5, K6, K8.
 */
class PartnerAdminTest extends TestCase
{
    private const ADMIN = ['id' => 1, 'role' => 'admin', 'email' => 'admin@carlynk.id'];

    private const MITRA_EMAIL = 'andi@mitra-carlynk-uji.com';

    /** Senin 28 Desember 2026, pukul 10.00 WIB. */
    private const MONDAY = '2026-12-28 10:00:00';

    public function run(): void
    {
        $this->cutoffIsMondayMidnight();
        $this->payoutListShowsCommissionUpToSunday();
        $this->mitraWithoutBankAccountWaits();
        $this->transferMarksTheCommissionAndTellsTheMitra();
        $this->changedAmountIsRefusedAndTheProofRemoved();
        $this->commissionBelowTheMinimumWaits();
        $this->theSameCommissionIsNotTransferredTwice();
        $this->mitraSeesTransfersAndProof();
        $this->proofOpensOnlyForAdminAndItsMitra();
        $this->partnerListSearchesAndCounts();
        $this->partnerDetailHasShowroomsCommissionAndTransfers();
        $this->deactivatingKeepsTheMitraData();
        $this->commissionListFilters();
        $this->showroomDetailNamesTheBringingMitra();
        $this->onlyAdminsUseTheMenu();
    }

    private function cutoffIsMondayMidnight(): void
    {
        $cases = [
            '2026-12-23 10:00:00' => '2026-12-21 00:00:00',
            '2026-12-27 23:59:59' => '2026-12-21 00:00:00',
            '2026-12-28 00:00:00' => '2026-12-28 00:00:00',
            '2026-12-28 23:00:00' => '2026-12-28 00:00:00',
            '2026-12-29 08:00:00' => '2026-12-28 00:00:00',
        ];
        foreach ($cases as $now => $cutoff) {
            $this->assertSame($cutoff, PartnerAdminService::payoutCutoff(new DateTimeImmutable($now))->format('Y-m-d H:i:s'), $now);
        }
    }

    private function payoutListShowsCommissionUpToSunday(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);

        $result = $fixture['service']->payoutCandidates(self::ADMIN, new DateTimeImmutable(self::MONDAY));

        $this->assertSame(['2026-12-28 00:00:00', '2026-12-27', 50000], [$result['cutoff_at'], $result['period_end'], $result['minimum']]);
        $this->assertSame(1, count($result['ready']));
        $ready = $result['ready'][0];
        $this->assertSame([1, 'Andi', 'andi-jualmobil', 60000, 1], [$ready['partner_id'], $ready['full_name'], $ready['referral_code'], $ready['amount'], $ready['ledger_count']],
            'Only commission up to Sunday 23.59 counts; Monday\'s waits and transferred commission is left out.');
        $this->assertSame(['BCA', '1234567890', 'Andi Saputra', self::MITRA_EMAIL], [$ready['bank_name'], $ready['bank_account_number'], $ready['bank_account_name'], $ready['email']]);
        $this->assertSame([2, 20000], [$result['below_minimum'][0]['partner_id'], $result['below_minimum'][0]['amount']], 'Under Rp50.000 is listed apart.');
    }

    /** Daftar tanpa rekening (2026-12-23): komisinya menunggu sampai rekening diisi di Profil. */
    private function mitraWithoutBankAccountWaits(): void
    {
        $fixture = $this->fixture();
        $pdo = $fixture['pdo'];
        $this->seedLedgers($pdo);
        $pdo->exec('UPDATE partners SET bank_type = NULL, bank_account_number = NULL, bank_account_name = NULL WHERE id = 1');

        $result = $fixture['service']->payoutCandidates(self::ADMIN, new DateTimeImmutable(self::MONDAY));
        $this->assertSame([], $result['ready'], 'No transfer without a bank account.');
        $waiting = $result['missing_bank_account'][0] ?? [];
        $this->assertSame([1, 60000, false, null, null], [$waiting['partner_id'] ?? null, $waiting['amount'] ?? null, $waiting['has_bank_account'] ?? null, $waiting['bank_name'] ?? null, $waiting['bank_account_number'] ?? null]);
        $this->assertTrue(array_key_exists('bank_account_number', $waiting), 'The bank fields are sent as null.');

        $this->expectException(ValidationException::class, function () use ($fixture): void {
            $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000), new DateTimeImmutable(self::MONDAY));
        }, 'partner_id');
        $this->assertSame('0', (string) $pdo->query('SELECT COUNT(*) FROM partner_payouts')->fetchColumn());
        $this->assertSame('accrued', $pdo->query('SELECT ledger_status FROM partner_commission_ledgers WHERE partner_id = 1 AND commission_amount = 60000')->fetchColumn());

        $detail = $fixture['service']->partner(self::ADMIN, 1);
        $this->assertSame([false, null], [$detail['has_bank_account'], $detail['bank_account_number']]);
    }

    private function transferMarksTheCommissionAndTellsTheMitra(): void
    {
        $fixture = $this->fixture();
        $pdo = $fixture['pdo'];
        $this->seedLedgers($pdo);

        $payout = $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000, 'Transfer BCA pagi'), new DateTimeImmutable(self::MONDAY));

        $this->assertSame([60000, 1, 'BCA', '1234567890', 'Andi Saputra', 'Transfer BCA pagi', self::MONDAY], [
            $payout['amount'], $payout['ledger_count'], $payout['bank_name'], $payout['bank_account_number'], $payout['bank_account_name'], $payout['note'], $payout['transferred_at'],
        ]);
        $this->assertSame('/api/partner-payouts/' . $payout['id'] . '/proof', $payout['proof_url']);
        $row = $pdo->query('SELECT * FROM partner_payouts')->fetch(PDO::FETCH_ASSOC);
        $this->assertSame(['2026-12-28 00:00:00', 1, 'partner-payouts/1/bukti.png', 'bca'], [$row['cutoff_at'], (int) $row['transferred_by'], $row['proof_path'], $row['bank_type']]);

        $ledgers = $pdo->query('SELECT commission_amount, ledger_status, payout_id FROM partner_commission_ledgers WHERE partner_id = 1 ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
        $this->assertSame([
            ['60000.0', 'paid_out', (string) $payout['id']],
            ['30000.0', 'accrued', null],
            ['40000.0', 'paid_out', '99'],
        ], array_map(static fn (array $l): array => [number_format((float) $l['commission_amount'], 1, '.', ''), $l['ledger_status'], $l['payout_id'] !== null ? (string) $l['payout_id'] : null], $ledgers),
            'Only the Sunday commission is marked; Monday\'s stays for next week.');

        // Rekening yang diubah Mitra sesudahnya tidak mengubah catatan transfer.
        $pdo->exec("UPDATE partners SET bank_account_number = '999' WHERE id = 1");
        $this->assertSame('1234567890', $fixture['service']->payouts(self::ADMIN)[0]['bank_account_number']);

        $notice = $fixture['notifications']->sent[0];
        $this->assertSame([500, 'partner', 'partner_payout_transferred', 'Komisi sudah ditransfer', '/mitra/komisi', 'partner_payout', (string) $payout['id']], [
            $notice['user_id'], $notice['role'], $notice['type'], $notice['title'], $notice['link_url'], $notice['source_type'], $notice['source_id'],
        ]);
        $this->assertSame('Komisi Rp60.000 sudah ditransfer ke rekening BCA 1234567890 a.n. Andi Saputra. Bukti transfernya bisa dilihat di halaman Komisi.', $notice['body']);

        $this->assertSame(0, count($fixture['mailer']->sent), 'The email waits until the request is done.');
        $fixture['queue']->flush();
        $this->assertSame(1, count($fixture['mailer']->sent));
        $mail = $fixture['mailer']->sent[0];
        $this->assertSame([self::MITRA_EMAIL, 'Komisi Mitra Carlynk sudah ditransfer'], [$mail->toAddress(), $mail->subject()]);
        foreach (['Halo Andi,', 'Rp 60.000', 'BCA 1234567890', 'Andi Saputra', 'Minggu, 27 Des 2026', 'Transfer BCA pagi', '/mitra/komisi'] as $part) {
            $this->assertTrue(strpos($mail->textBody(), $part) !== false, 'Email text has ' . $part);
        }

        // Email yang sama tidak dikirim dua kali.
        $fixture['emails']->queueTransferred((int) $payout['id']);
        $fixture['queue']->flush();
        $this->assertSame(1, count($fixture['mailer']->sent));
    }

    private function changedAmountIsRefusedAndTheProofRemoved(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);

        $this->expectException(ValidationException::class, function () use ($fixture): void {
            $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 50000), new DateTimeImmutable(self::MONDAY));
        }, 'expected_amount');

        $this->assertSame('0', (string) $fixture['pdo']->query('SELECT COUNT(*) FROM partner_payouts')->fetchColumn());
        $this->assertSame('1', (string) $fixture['pdo']->query("SELECT COUNT(*) FROM partner_commission_ledgers WHERE ledger_status = 'paid_out'")->fetchColumn());
        $this->assertSame(['partner-payouts/1/bukti.png'], $fixture['storage']->deleted, 'The uploaded proof is removed again.');
        $this->assertSame([], $fixture['notifications']->sent);
        $fixture['queue']->flush();
        $this->assertSame(0, count($fixture['mailer']->sent));

        $this->expectException(ValidationException::class, function () use ($fixture): void {
            $fixture['service']->createPayout(self::ADMIN, ['expected_amount' => 'abc'] + $this->payoutInput(1, 0), new DateTimeImmutable(self::MONDAY));
        }, 'expected_amount');
        $this->expectException(NotFoundException::class, function () use ($fixture): void {
            $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(77, 60000), new DateTimeImmutable(self::MONDAY));
        });
    }

    private function commissionBelowTheMinimumWaits(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);

        $this->expectException(ValidationException::class, function () use ($fixture): void {
            $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(2, 20000), new DateTimeImmutable(self::MONDAY));
        }, 'expected_amount');
        $this->assertSame('0', (string) $fixture['pdo']->query('SELECT COUNT(*) FROM partner_payouts')->fetchColumn());
        $this->assertSame("accrued", (string) $fixture['pdo']->query('SELECT ledger_status FROM partner_commission_ledgers WHERE partner_id = 2')->fetchColumn());
    }

    private function theSameCommissionIsNotTransferredTwice(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);
        $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000), new DateTimeImmutable(self::MONDAY));

        $this->expectException(ValidationException::class, function () use ($fixture): void {
            $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000), new DateTimeImmutable('2026-12-28 10:05:00'));
        }, 'expected_amount');
        $this->assertSame('1', (string) $fixture['pdo']->query('SELECT COUNT(*) FROM partner_payouts')->fetchColumn());
        $this->assertSame([], $fixture['service']->payoutCandidates(self::ADMIN, new DateTimeImmutable('2026-12-28 10:05:00'))['ready']);
    }

    private function mitraSeesTransfersAndProof(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);
        $payout = $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000), new DateTimeImmutable(self::MONDAY));
        $partners = new PartnerService(new PartnerRepository($fixture['pdo']), new MasterDataRepository($fixture['pdo']));

        $result = $partners->commissions(['id' => 500, 'role' => 'partner'], new DateTimeImmutable('2026-12-28 11:00:00'));

        $this->assertSame(['commission', 'next_payout', 'commissions', 'payouts'], array_keys($result));
        $this->assertSame([[
            'id' => $payout['id'], 'amount' => 60000, 'ledger_count' => 1, 'period_end' => '2026-12-27',
            'bank_name' => 'BCA', 'bank_account_number' => '1234567890', 'bank_account_name' => 'Andi Saputra',
            'note' => null, 'transferred_at' => self::MONDAY, 'proof_url' => '/api/partner-payouts/' . $payout['id'] . '/proof',
        ]], $result['payouts']);
        $this->assertSame([null, $payout['id']], array_slice(array_column($result['commissions'], 'payout_id'), 0, 2), 'Each commission says which transfer it was in.');
        $this->assertSame(['date' => '2027-01-04', 'amount' => 30000, 'minimum' => 50000, 'meets_minimum' => false], $result['next_payout']);

        // Sebelum tabel pencairan dibuat di server, halaman Komisi tetap terbuka.
        $fixture['pdo']->exec('DROP TABLE partner_payouts');
        $this->assertSame([], $partners->commissions(['id' => 500, 'role' => 'partner'])['payouts']);
    }

    private function proofOpensOnlyForAdminAndItsMitra(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);
        $payout = $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000), new DateTimeImmutable(self::MONDAY));
        $id = (int) $payout['id'];

        $this->assertSame('image/png', $fixture['service']->payoutProof(self::ADMIN, $id)['content_type']);
        $this->assertSame('image/png', $fixture['service']->payoutProof(['id' => 500, 'role' => 'partner'], $id)['content_type']);
        $this->expectException(ForbiddenException::class, static function () use ($fixture, $id): void {
            $fixture['service']->payoutProof(['id' => 501, 'role' => 'partner'], $id);
        });
        $this->expectException(ForbiddenException::class, static function () use ($fixture, $id): void {
            $fixture['service']->payoutProof(['id' => 500, 'role' => 'seller'], $id);
        });
        $this->expectException(NotFoundException::class, static function () use ($fixture): void {
            $fixture['service']->payoutProof(self::ADMIN, 404);
        });
    }

    private function partnerListSearchesAndCounts(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);
        $service = $fixture['service'];

        $all = $service->partners(self::ADMIN, []);
        $this->assertSame(['Budi', 'Andi'], array_column($all, 'full_name'), 'Newest first.');
        $andi = $all[1];
        $this->assertSame([2, 1, 12], [$andi['showrooms_registered'], $andi['showrooms_paid'], $andi['total_clicks']]);
        $this->assertSame(['total' => 130000, 'ready' => 90000, 'paid_out' => 40000], $andi['commission']);
        $this->assertSame([self::MITRA_EMAIL, 'BCA', '6281234567890', 'Bandung'], [$andi['email'], $andi['bank_name'], $andi['phone_number'], $andi['city_name']]);

        $this->assertSame(['Andi'], array_column($service->partners(self::ADMIN, ['search' => 'JUALMOBIL']), 'full_name'));
        $this->assertSame(['Andi'], array_column($service->partners(self::ADMIN, ['search' => 'andi@mitra']), 'full_name'));
        $this->assertSame(['Budi'], array_column($service->partners(self::ADMIN, ['search' => '628129999']), 'full_name'));
        $this->assertSame([], $service->partners(self::ADMIN, ['status' => 'inactive']));
        $this->assertSame(2, count($service->partners(self::ADMIN, ['status' => 'semua'])), 'An unknown status filter shows everyone.');
    }

    private function partnerDetailHasShowroomsCommissionAndTransfers(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);
        $fixture['service']->createPayout(self::ADMIN, $this->payoutInput(1, 60000), new DateTimeImmutable(self::MONDAY));

        $detail = $fixture['service']->partner(self::ADMIN, 1);

        $this->assertSame(['Maju Motor', 'Jaya Motor'], array_column($detail['showrooms'], 'name'), 'A deleted showroom is left out.');
        $this->assertSame(['paid', 90000, 7], [$detail['showrooms'][1]['payment_status'], $detail['showrooms'][1]['commission_amount'], $detail['showrooms'][1]['user_id']]);
        $this->assertSame(3, count($detail['commissions']));
        $this->assertSame([60000], array_column($detail['payouts'], 'amount'));
        $this->expectException(NotFoundException::class, static function () use ($fixture): void {
            $fixture['service']->partner(self::ADMIN, 9);
        });
    }

    private function deactivatingKeepsTheMitraData(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);

        $saved = $fixture['service']->setStatus(self::ADMIN, 1, 'inactive');
        $this->assertSame('inactive', $saved['status']);
        $this->assertSame('andi-jualmobil', $saved['referral_code']);
        $this->assertSame([1], array_column($fixture['service']->payoutCandidates(self::ADMIN, new DateTimeImmutable(self::MONDAY))['ready'], 'partner_id'),
            'An inactive Mitra is still paid the commission already earned.');
        $this->assertSame('active', $fixture['service']->setStatus(self::ADMIN, 1, 'active')['status']);

        $this->expectException(ValidationException::class, static function () use ($fixture): void {
            $fixture['service']->setStatus(self::ADMIN, 1, 'hapus');
        }, 'status');
        $this->expectException(NotFoundException::class, static function () use ($fixture): void {
            $fixture['service']->setStatus(self::ADMIN, 9, 'inactive');
        });
    }

    private function commissionListFilters(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);
        $service = $fixture['service'];

        $all = $service->commissions(self::ADMIN, []);
        $this->assertSame([30000, 60000, 20000, 40000], array_column($all, 'commission_amount'), 'Newest first.');
        $this->assertSame(['Andi', 'andi-jualmobil', 'Jaya Motor', 7], [$all[0]['partner_name'], $all[0]['partner_referral_code'], $all[0]['showroom_name'], $all[0]['showroom_user_id']]);
        $this->assertSame([40000], array_column($service->commissions(self::ADMIN, ['status' => 'paid_out']), 'commission_amount'));
        $this->assertSame([20000], array_column($service->commissions(self::ADMIN, ['partner_id' => 2]), 'commission_amount'));
        $this->assertSame([20000], array_column($service->commissions(self::ADMIN, ['search' => 'milik']), 'commission_amount'));
    }

    private function showroomDetailNamesTheBringingMitra(): void
    {
        $fixture = $this->fixture();
        $this->seedLedgers($fixture['pdo']);

        $this->assertSame(['id' => 1, 'full_name' => 'Andi', 'referral_code' => 'andi-jualmobil', 'status' => 'active'], $fixture['service']->partnerForShowroom(1));
        $this->assertSame(null, $fixture['service']->partnerForShowroom(5), 'A showroom without a Mitra.');

        // Sebelum kolom Mitra dibuat di server, detail showroom tetap terbuka.
        $bare = $this->sqlite();
        $bare->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, name TEXT)');
        $service = new PartnerAdminService(new PartnerAdminRepository($bare), new MasterDataRepository($bare), new RecordingPartnerPayoutStorage());
        $this->assertSame(null, $service->partnerForShowroom(1));
    }

    private function onlyAdminsUseTheMenu(): void
    {
        $fixture = $this->fixture();
        $service = $fixture['service'];
        $calls = [
            static fn (array $user) => $service->partners($user, []),
            static fn (array $user) => $service->partner($user, 1),
            static fn (array $user) => $service->setStatus($user, 1, 'inactive'),
            static fn (array $user) => $service->commissions($user, []),
            static fn (array $user) => $service->payoutCandidates($user),
            fn (array $user) => $service->createPayout($user, $this->payoutInput(1, 60000)),
            static fn (array $user) => $service->payouts($user),
        ];

        foreach ($calls as $call) {
            foreach (['partner', 'seller', 'affiliate_admin'] as $role) {
                $this->expectException(ForbiddenException::class, static function () use ($call, $role): void {
                    $call(['id' => 500, 'role' => $role]);
                }, null);
            }
        }
        $this->assertSame('active', (string) $fixture['pdo']->query('SELECT status FROM partners WHERE id = 1')->fetchColumn());
        $this->assertSame([], $fixture['storage']->stored, 'No proof is stored for a refused caller.');
    }

    private function payoutInput(int $partnerId, int $amount, string $note = ''): array
    {
        return [
            'partner_id' => $partnerId,
            'expected_amount' => $amount,
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.png', 'size' => 10, 'error' => 0],
            'note' => $note,
        ];
    }

    /**
     * Andi (Mitra 1): 60.000 Minggu malam, 30.000 Senin pagi, 40.000 sudah
     * ditransfer. Budi (Mitra 2): 20.000.
     */
    private function seedLedgers(PDO $pdo): void
    {
        $pdo->exec("UPDATE partners SET total_clicks = 12 WHERE id = 1");
        $pdo->exec("INSERT INTO showrooms (id, user_id, name, slug, city_name, partner_id, partner_referral_code_snapshot, created_at, deleted_at) VALUES
            (1, 7, 'Jaya Motor', 'jaya-motor', 'Bandung', 1, 'andi-jualmobil', '2026-12-10 08:00:00', NULL),
            (2, 8, 'Maju Motor', 'maju-motor', NULL, 1, 'andi-jualmobil', '2026-12-21 08:00:00', NULL),
            (3, 9, 'Toko Lama', 'toko-lama', 'Bogor', 1, 'andi-jualmobil', '2026-12-01 08:00:00', '2026-12-15 08:00:00'),
            (4, 10, 'Milik Budi', 'milik-budi', 'Depok', 2, 'budi', '2026-12-22 08:00:00', NULL),
            (5, 11, 'Tanpa Mitra', 'tanpa-mitra', 'Depok', NULL, NULL, '2026-12-22 08:00:00', NULL)");
        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, status, decided_at) VALUES
            (1, 'paid', '2026-12-20 09:00:00'), (2, 'rejected', '2026-12-22 09:00:00'), (3, 'paid', '2026-12-02 09:00:00'), (4, 'paid', '2026-12-26 09:00:00')");
        $this->ledger($pdo, 1, 1, 60000, 'accrued', '2026-12-27 23:59:00');
        $this->ledger($pdo, 1, 1, 30000, 'accrued', '2026-12-28 08:00:00');
        $this->ledger($pdo, 1, 3, 40000, 'paid_out', '2026-12-02 09:00:00', 99);
        $this->ledger($pdo, 2, 4, 20000, 'accrued', '2026-12-26 09:00:00');
    }

    private function ledger(PDO $pdo, int $partnerId, int $showroomId, int $amount, string $status, string $accruedAt, ?int $payoutId = null): void
    {
        static $paymentId = 2000;
        $paymentId++;
        $stmt = $pdo->prepare("INSERT INTO partner_commission_ledgers
            (partner_id, showroom_id, subscription_payment_id, plan_id, plan_name, plan_billing_period, billing_months, base_amount,
             commission_type, commission_value_snapshot, commission_amount, ledger_status, payout_id, accrued_at, created_at)
            VALUES (:partner, :showroom, :payment, 'plan_x', 'Pro', '/bulan', 1, 1500000, 'flat', :amount, :amount, :status, :payout, :accrued, :accrued)");
        $stmt->execute([
            'partner' => $partnerId, 'showroom' => $showroomId, 'payment' => $paymentId, 'amount' => $amount,
            'status' => $status, 'payout' => $payoutId, 'accrued' => $accruedAt,
        ]);
    }

    /**
     * @return array{pdo: PDO, service: PartnerAdminService, storage: RecordingPartnerPayoutStorage, notifications: RecordingPartnerNotifications, mailer: MailerInterface, queue: DeferredEmailQueue, emails: PartnerPayoutEmailService}
     */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, email TEXT, role TEXT, deleted_at TEXT NULL)');
        $stmt = $pdo->prepare("INSERT INTO users (id, name, email, role) VALUES (1, 'Admin', 'admin@carlynk.id', 'admin'), (500, 'Andi Google', :andi, 'partner'), (501, 'Budi', 'budi@mitra-carlynk-uji.com', 'partner')");
        $stmt->execute(['andi' => self::MITRA_EMAIL]);
        $pdo->exec('CREATE TABLE partners (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE, referral_code TEXT UNIQUE, full_name TEXT,
            phone_number TEXT, city_name TEXT, bank_type TEXT, bank_account_number TEXT, bank_account_name TEXT,
            status TEXT, total_clicks INTEGER NOT NULL DEFAULT 0, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec("INSERT INTO partners (id, user_id, referral_code, full_name, phone_number, city_name, bank_type, bank_account_number, bank_account_name, status, created_at) VALUES
            (1, 500, 'andi-jualmobil', 'Andi', '6281234567890', 'Bandung', 'bca', '1234567890', 'Andi Saputra', 'active', '2026-12-01 08:00:00'),
            (2, 501, 'budi', 'Budi', '6281299990000', 'Depok', 'bni', '5555555555', 'Budi', 'active', '2026-12-05 08:00:00')");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, slug TEXT NULL, city_name TEXT NULL,
            partner_id INTEGER NULL, partner_referral_code_snapshot TEXT NULL, created_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_subscription_payments (id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, status TEXT, decided_at TEXT NULL)');
        $pdo->exec("CREATE TABLE partner_commission_ledgers (
            id INTEGER PRIMARY KEY AUTOINCREMENT, partner_id INTEGER NOT NULL, showroom_id INTEGER NOT NULL,
            subscription_payment_id INTEGER NOT NULL UNIQUE, plan_id TEXT NULL, plan_name TEXT NULL, plan_billing_period TEXT NULL,
            billing_months INTEGER NOT NULL, base_amount REAL NOT NULL, commission_type TEXT NOT NULL,
            commission_value_snapshot REAL NOT NULL, commission_amount REAL NOT NULL, ledger_status TEXT NOT NULL DEFAULT 'accrued',
            payout_id INTEGER NULL, accrued_at TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )");
        $pdo->exec('CREATE TABLE partner_payouts (
            id INTEGER PRIMARY KEY AUTOINCREMENT, partner_id INTEGER NOT NULL, amount REAL NOT NULL, ledger_count INTEGER NOT NULL,
            cutoff_at TEXT NOT NULL, bank_type TEXT NOT NULL, bank_name TEXT NOT NULL, bank_account_number TEXT NOT NULL,
            bank_account_name TEXT NOT NULL, proof_path TEXT NOT NULL, note TEXT NULL, transferred_at TEXT NOT NULL,
            transferred_by INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number INTEGER)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY, master_key TEXT, data_json TEXT, api_version_id INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $banks = json_encode(['banks' => [
            ['slug' => 'bca', 'bank_name' => 'BCA', 'status' => 'active'],
            ['slug' => 'bni', 'bank_name' => 'BNI', 'status' => 'active'],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('payments.banks', :data, '2026-12-01 08:00:00')");
        $stmt->execute(['data' => $banks]);
        $pdo->exec("CREATE TABLE email_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NULL, recipient_email TEXT NOT NULL, template_key TEXT NOT NULL,
            subject TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', attempt_count INTEGER NOT NULL DEFAULT 0,
            error_message TEXT NULL, source_type TEXT NULL, source_id TEXT NULL, last_attempt_at TEXT NULL, sent_at TEXT NULL,
            created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )");

        $repository = new PartnerAdminRepository($pdo);
        $storage = new RecordingPartnerPayoutStorage();
        $notifications = new RecordingPartnerNotifications();
        $mailer = new class implements MailerInterface {
            /** @var MailMessage[] */
            public array $sent = [];

            public function isConfigured(): bool
            {
                return true;
            }

            public function send(MailMessage $message): void
            {
                $this->sent[] = $message;
            }
        };
        $queue = new DeferredEmailQueue($pdo, false);
        $emails = new PartnerPayoutEmailService($repository, new AuthUserRepository($pdo), new EmailDispatchService($mailer, new EmailLogRepository($pdo)), $queue);
        $service = new PartnerAdminService($repository, new MasterDataRepository($pdo), $storage, $notifications, $emails);

        return ['pdo' => $pdo, 'service' => $service, 'storage' => $storage, 'notifications' => $notifications, 'mailer' => $mailer, 'queue' => $queue, 'emails' => $emails];
    }
}

/** Penyimpanan palsu: mencatat berkas yang disimpan dan dihapus. */
class RecordingPartnerPayoutStorage implements StorageServiceInterface
{
    /** @var list<string> */
    public array $stored = [];

    /** @var list<string> */
    public array $deleted = [];

    public function storeUploadedFile(array $file, string $directory): array
    {
        $path = $directory . '/' . ($file['name'] ?? 'bukti.png');
        $this->stored[] = $path;

        return ['file_path' => $path, 'storage_path' => $path, 'file_name' => $file['name'] ?? 'bukti.png'];
    }

    public function read(string $relativePath): ?string
    {
        return in_array($relativePath, $this->stored, true)
            ? (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
            : null;
    }

    public function delete(string $relativePath): bool
    {
        $this->deleted[] = $relativePath;

        return true;
    }
}
