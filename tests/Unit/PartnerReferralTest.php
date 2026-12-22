<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\NotFoundException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Partners\Repositories\PartnerRepository;
use App\Modules\Partners\Services\PartnerService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use Tests\TestCase;

/**
 * Mitra Carlynk tahap 2: link Mitra (carlynk.id/?sub={kode}) dihitung sebagai
 * klik, dan Mitra dikunci ke showroom saat pemilik menekan "Daftarkan
 * showroom" (docs/RANCANGAN_MITRA_CARLYNK.md, keputusan A3, K1, K6).
 */
class PartnerReferralTest extends TestCase
{
    public function run(): void
    {
        $this->activeCodeIsLockedToTheNewShowroom();
        $this->codeIsMatchedWhateverItsCase();
        $this->unusableCodesAreIgnoredSilently();
        $this->browserCannotPickTheMitraDirectly();
        $this->registrationWithoutCodeLeavesTheMitraEmpty();
        $this->registrationSurvivesAMissingPartnersTable();
        $this->clickOfAnActiveCodeIsCounted();
        $this->clickOfAnUnusableCodeIsRefused();
        $this->clickDetailsAreTrimmed();
        $this->registerPageSendsTheStoredCodeInAHiddenField();
        $this->mitraIsNotifiedOfANewShowroom();
    }

    /** Notifikasi "showroom baru mendaftar lewat link Anda" (bagian 5 nomor 7). */
    private function mitraIsNotifiedOfANewShowroom(): void
    {
        $notes = new RecordingPartnerNotifications();
        [$pdo, $auth] = $this->make($notes);
        $partnerId = $this->partner($pdo, 'citra-mobil');
        $mitraUserId = (int) $pdo->query("SELECT user_id FROM partners WHERE id = {$partnerId}")->fetchColumn();

        $auth->register($this->registration('pemilik9@example.test', 'toko-sembilan', ['partner_code' => 'citra-mobil']));
        $auth->register($this->registration('pemilik10@example.test', 'toko-sepuluh'));

        $this->assertSame(1, count($notes->sent), 'Only the showroom brought by a Mitra sends a notification.');
        $note = $notes->sent[0];
        $this->assertSame($mitraUserId, $note['user_id']);
        $this->assertSame('partner', $note['role']);
        $this->assertSame('partner_showroom_registered', $note['type']);
        $this->assertSame('/mitra/showroom', $note['link_url']);
        $this->assertSame('showroom', $note['icon_key']);
        $this->assertSame((string) $this->showroom($pdo, 'toko-sembilan')['id'], $note['source_id']);
        $this->assertSame('Showroom Toko toko-sembilan dari Bandung mendaftar lewat link Anda. Komisi tercatat saat pembayaran paket pertamanya berhasil.', $note['body']);
        $this->assertTrue(strpos(json_encode($note), 'pemilik9') === false, 'The owner\'s email is not shared with the Mitra.');
    }

    private function activeCodeIsLockedToTheNewShowroom(): void
    {
        [$pdo, $auth] = $this->make();
        $partnerId = $this->partner($pdo, 'andi-jualmobil');

        $auth->register($this->registration('pemilik1@example.test', 'toko-satu', ['partner_code' => 'andi-jualmobil']));

        $showroom = $this->showroom($pdo, 'toko-satu');
        $this->assertSame($partnerId, (int) $showroom['partner_id'], 'The Mitra of the stored code owns the new showroom.');
        $this->assertSame('andi-jualmobil', $showroom['partner_referral_code_snapshot']);

        // Mitra yang dinonaktifkan setelahnya tidak mengubah showroom yang sudah tercatat.
        $pdo->exec("UPDATE partners SET status = 'inactive' WHERE id = {$partnerId}");
        $this->assertSame($partnerId, (int) $this->showroom($pdo, 'toko-satu')['partner_id'], 'A locked Mitra stays on the showroom.');
    }

    private function codeIsMatchedWhateverItsCase(): void
    {
        [$pdo, $auth] = $this->make();
        $partnerId = $this->partner($pdo, 'budi-01');

        $auth->register($this->registration('pemilik2@example.test', 'toko-dua', ['partner_code' => '  BUDI-01 ']));

        $this->assertSame($partnerId, (int) $this->showroom($pdo, 'toko-dua')['partner_id']);
    }

    private function unusableCodesAreIgnoredSilently(): void
    {
        [$pdo, $auth] = $this->make();
        $this->partner($pdo, 'mitra-lama', 'inactive');
        $this->partner($pdo, 'mitra-hapus', 'active', '2026-12-20 10:00:00');

        $cases = [
            'inactive Mitra' => 'mitra-lama',
            'deleted Mitra' => 'mitra-hapus',
            'unknown code' => 'tidak-ada',
            'malformed code' => '--x--',
            'not a string' => ['andi'],
        ];
        $index = 0;
        foreach ($cases as $label => $code) {
            $index++;
            $slug = 'toko-abaikan-' . $index;
            $auth->register($this->registration("abaikan{$index}@example.test", $slug, ['partner_code' => $code]));
            $showroom = $this->showroom($pdo, $slug);
            $this->assertTrue($showroom !== null, "Registration still succeeds with an {$label}.");
            $this->assertSame(null, $showroom['partner_id'], "An {$label} records no Mitra.");
            $this->assertSame(null, $showroom['partner_referral_code_snapshot'], "An {$label} keeps no code.");
        }
    }

    private function browserCannotPickTheMitraDirectly(): void
    {
        [$pdo, $auth] = $this->make();
        $partnerId = $this->partner($pdo, 'mitra-asli');

        $data = $this->registration('pemilik3@example.test', 'toko-tiga');
        $data['showroom']['partner_id'] = $partnerId;
        $data['showroom']['partner_referral_code_snapshot'] = 'mitra-asli';
        $auth->register($data);

        $showroom = $this->showroom($pdo, 'toko-tiga');
        $this->assertSame(null, $showroom['partner_id'], 'A partner_id sent inside the showroom data is ignored.');
        $this->assertSame(null, $showroom['partner_referral_code_snapshot']);
    }

    private function registrationWithoutCodeLeavesTheMitraEmpty(): void
    {
        [$pdo, $auth] = $this->make();
        $this->partner($pdo, 'andi-jualmobil');

        $auth->register($this->registration('pemilik4@example.test', 'toko-empat', ['partner_code' => '']));

        $this->assertSame(null, $this->showroom($pdo, 'toko-empat')['partner_id']);
    }

    /** Kode dari link Mitra sebelum tabel Mitra dibuat di server: showroom tetap terdaftar. */
    private function registrationSurvivesAMissingPartnersTable(): void
    {
        [$pdo, $auth] = $this->make();
        $pdo->exec('DROP TABLE partners');

        set_error_handler(static fn (): bool => true);
        $log = ini_set('error_log', PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null');
        try {
            $auth->register($this->registration('pemilik5@example.test', 'toko-lima', ['partner_code' => 'andi-jualmobil']));
        } finally {
            ini_set('error_log', (string) $log);
            restore_error_handler();
        }

        $showroom = $this->showroom($pdo, 'toko-lima');
        $this->assertTrue($showroom !== null, 'The showroom is still registered.');
        $this->assertSame(null, $showroom['partner_id']);
    }

    private function clickOfAnActiveCodeIsCounted(): void
    {
        [$pdo, , $partners] = $this->make();
        $partnerId = $this->partner($pdo, 'andi-jualmobil');

        $click = $partners->recordClick(
            ['referral_code' => 'Andi-JualMobil', 'landing_url' => 'https://carlynk.id/?sub=Andi-JualMobil'],
            '203.0.113.5',
            'Mozilla/5.0 Uji'
        );
        $partners->recordClick(['referral_code' => 'andi-jualmobil'], '203.0.113.6', null);

        $this->assertSame('andi-jualmobil', $click['referral_code']);
        $this->assertSame(2, (int) $pdo->query("SELECT total_clicks FROM partners WHERE id = {$partnerId}")->fetchColumn(), 'Each click adds one to total_clicks.');
        $logs = $pdo->query('SELECT * FROM partner_click_logs ORDER BY id')->fetchAll();
        $this->assertSame(2, count($logs));
        $this->assertSame($partnerId, (int) $logs[0]['partner_id']);
        $this->assertSame('203.0.113.5', $logs[0]['ip_address']);
        $this->assertSame('Mozilla/5.0 Uji', $logs[0]['user_agent']);
        $this->assertSame('https://carlynk.id/?sub=Andi-JualMobil', $logs[0]['landing_url']);
        $this->assertSame(null, $logs[1]['landing_url'], 'A click without a landing URL stores null.');
    }

    private function clickOfAnUnusableCodeIsRefused(): void
    {
        [$pdo, , $partners] = $this->make();
        $inactiveId = $this->partner($pdo, 'mitra-lama', 'inactive');

        foreach (['mitra-lama', 'tidak-ada', 'ab', ''] as $code) {
            $this->expectException(NotFoundException::class, static function () use ($partners, $code): void {
                $partners->recordClick(['referral_code' => $code], '203.0.113.5', null);
            });
        }

        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM partner_click_logs')->fetchColumn(), 'Refused clicks leave no log.');
        $this->assertSame(0, (int) $pdo->query("SELECT total_clicks FROM partners WHERE id = {$inactiveId}")->fetchColumn(), 'An inactive Mitra gains no clicks.');
    }

    private function clickDetailsAreTrimmed(): void
    {
        [$pdo, , $partners] = $this->make();
        $this->partner($pdo, 'andi-jualmobil');

        $partners->recordClick(
            ['referral_code' => 'andi-jualmobil', 'landing_url' => 'https://carlynk.id/?sub=andi-jualmobil&x=' . str_repeat('a', 3000)],
            '203.0.113.5',
            str_repeat('b', 400)
        );

        $log = $pdo->query('SELECT * FROM partner_click_logs LIMIT 1')->fetch();
        $this->assertSame(255, strlen((string) $log['user_agent']), 'The user agent is cut to 255 characters.');
        $this->assertSame(2000, strlen((string) $log['landing_url']), 'The landing URL is cut to 2000 characters.');
    }

    /** Kolomnya tersembunyi dan kosong bila pendaftar tidak datang dari link Mitra. */
    private function registerPageSendsTheStoredCodeInAHiddenField(): void
    {
        $page = (string) file_get_contents(
            dirname(__DIR__, 2) . '/public/assets/js/modules/public/pages/showroomRegisterPage.js'
        );

        $this->assertTrue(
            preg_match('/input\.type = "hidden";\s*input\.id = "shr_register_partner_code_input";\s*input\.name = "partner_code";\s*input\.value = storedPartnerCode\(\);/', $page) === 1,
            'Daftar Showroom must carry the stored Mitra code in a hidden partner_code field.'
        );
        $this->assertTrue(
            strpos($page, 'partner_code: refreshPartnerCode(form),') !== false,
            'The register payload must send partner_code.'
        );
    }

    private function registration(string $email, string $slug, array $extra = []): array
    {
        return $extra + [
            'role' => 'seller',
            'name' => 'Pemilik Uji',
            'phone_number' => '081234567890',
            'email' => $email,
            'password' => 'RahasiaKu123',
            'showroom' => [
                'name' => 'Toko ' . $slug,
                'slug' => $slug,
                'city_name' => 'Bandung',
                'phone_number' => '081234567890',
            ],
        ];
    }

    private function showroom(PDO $pdo, string $slug): ?array
    {
        $stmt = $pdo->prepare('SELECT * FROM showrooms WHERE slug = :slug LIMIT 1');
        $stmt->execute(['slug' => $slug]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    private function partner(PDO $pdo, string $code, string $status = 'active', ?string $deletedAt = null): int
    {
        static $userId = 9000;
        $userId++;
        $stmt = $pdo->prepare(
            "INSERT INTO partners (user_id, referral_code, full_name, phone_number, city_name, bank_type, bank_account_number, bank_account_name, status, total_clicks, created_at, deleted_at)
             VALUES (:user_id, :code, 'Mitra Uji', '6281234567890', 'Bandung', 'bca', '1234567890', 'Mitra Uji', :status, 0, '2026-12-22 08:00:00', :deleted_at)"
        );
        $stmt->execute(['user_id' => $userId, 'code' => $code, 'status' => $status, 'deleted_at' => $deletedAt]);

        return (int) $pdo->lastInsertId();
    }

    /**
     * @return array{0: PDO, 1: AuthService, 2: PartnerService}
     */
    private function make(?NotificationService $notifications = null): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, name TEXT NOT NULL, phone_number TEXT NULL,
            email TEXT NOT NULL UNIQUE, email_verified_at TEXT NULL DEFAULT CURRENT_TIMESTAMP, password_hash TEXT NULL,
            address TEXT NULL, account_status TEXT NOT NULL, is_approved INTEGER NOT NULL DEFAULT 0, otp_code TEXT NULL,
            otp_expires_at TEXT NULL, security_key TEXT NULL, created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
            address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL, bank_type TEXT NULL,
            bank_account_name TEXT NULL, partner_id INTEGER NULL, partner_referral_code_snapshot TEXT NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE user_auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, showroom_id INTEGER NULL, selector TEXT NULL,
            hashed_validator TEXT NULL, expires_at TEXT NULL, last_used_at TEXT NULL, revoked_at TEXT NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE partners (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE, referral_code TEXT UNIQUE, full_name TEXT,
            phone_number TEXT, city_name TEXT, bank_type TEXT, bank_account_number TEXT, bank_account_name TEXT,
            status TEXT, total_clicks INTEGER NOT NULL DEFAULT 0, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec('CREATE TABLE partner_click_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, partner_id INTEGER NOT NULL, clicked_at TEXT NOT NULL,
            ip_address TEXT NULL, user_agent TEXT NULL, landing_url TEXT NULL, created_at TEXT NOT NULL
        )');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number INTEGER)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY, master_key TEXT, data_json TEXT, api_version_id INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');

        $partners = new PartnerService(new PartnerRepository($pdo), new MasterDataRepository($pdo), $notifications);
        $auth = new AuthService(
            $pdo,
            new AuthUserRepository($pdo),
            new AuthTokenRepository($pdo),
            new ShowroomRepository($pdo),
            null,
            null,
            null,
            null,
            $partners
        );

        return [$pdo, $auth, $partners];
    }
}
