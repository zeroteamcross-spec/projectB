<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Storage\LocalStorageService;
use App\Modules\Affiliate\Repositories\AffiliateApplicationRepository;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Services\AffiliateApplicationService;
use App\Modules\Affiliate\Services\AffiliateService;
use App\Modules\Auth\Repositories\RegistrationEmailCodeRepository;
use App\Modules\Auth\Services\RegistrationEmailVerificationService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\MasterData\Support\BankMaster;
use App\Modules\Showrooms\Repositories\ShowroomMenuLabelRepository;
use PDO;
use Tests\TestCase;

/**
 * Pendaftaran Marketing mandiri (docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md):
 * formulir lewat link showroom, email wajib terverifikasi, pemilik showroom
 * menyetujui (akun Marketing aktif dibuat) atau menolak, foto KTP pribadi dan
 * dihapus 30 hari setelah ditolak.
 */
class AffiliateApplicationTest extends TestCase
{
    private string $storageRoot = '';

    public function run(): void
    {
        try {
            $this->registrationIsOpenOnlyForLiveShowroomsThatAllowMarketing();
            $this->submittingSavesAPendingApplicationWithAPrivateKtp();
            $this->submittingNeedsAVerifiedEmailThatIsNotInUse();
            $this->submittingNeedsACompleteBankAccountFromMasterBank();
            $this->approvingCreatesAnActiveMarketingAccount();
            $this->approvingRespectsTheMarketingLimit();
            $this->rejectingKeepsTheReasonAndDeletesTheKtpAfterThirtyDays();
            $this->onlyTheShowroomOwnerDecidesAndSeesTheKtp();
            $this->theOwnerCanCloseRegistration();
        } finally {
            $this->removeDirectory($this->storageRoot);
        }
    }

    private function registrationIsOpenOnlyForLiveShowroomsThatAllowMarketing(): void
    {
        [$pdo, $service] = $this->services();

        $open = $service->publicShowroom('FOCUS-MOTOR');
        $this->assertSame(true, $open['is_open']);
        $this->assertSame('Focus Motor', $open['showroom']['name']);
        $this->assertSame(false, array_key_exists('owner_email', $open['showroom']), 'Email pemilik tidak ikut ke halaman publik.');
        $this->assertSame(null, $open['showroom']['marketing_label'], 'Belum ada nama menu pilihan: halaman memakai "Marketing".');

        // Master Menu: nama menu Marketing pilihan showroom ikut ke halaman Daftar Marketing.
        $pdo->exec("INSERT INTO showroom_menu_labels (showroom_id, menu_key, label, created_at) VALUES
            (100, 'seller.affiliates', 'Tim Sales', '2026-12-28 10:00:00'),
            (100, 'seller.cars', 'Mobil Kami', '2026-12-28 10:00:00'),
            (200, 'seller.affiliates', 'Agen', '2026-12-28 10:00:00')");
        $this->assertSame('Tim Sales', $service->publicShowroom('focus-motor')['showroom']['marketing_label']);
        $this->assertSame('Agen', $service->publicShowroom('showroom-lain')['showroom']['marketing_label'], 'Setiap showroom memakai namanya sendiri.');
        $pdo->exec('DELETE FROM showroom_menu_labels');

        $pdo->exec('UPDATE showrooms SET selected_plan_marketing_limit = 0 WHERE id = 100');
        $this->assertSame(false, $service->publicShowroom('focus-motor')['is_open'], 'Paket tanpa Marketing: pendaftaran tertutup.');

        $pdo->exec('UPDATE showrooms SET selected_plan_marketing_limit = NULL WHERE id = 100');
        $pdo->exec('UPDATE users SET is_approved = 0 WHERE id = 1');
        $this->assertSame(false, $service->publicShowroom('focus-motor')['is_open'], 'Showroom belum disetujui: pendaftaran tertutup.');

        $this->expectException(NotFoundException::class, fn () => $service->publicShowroom('tidak-ada'));
    }

    private function submittingSavesAPendingApplicationWithAPrivateKtp(): void
    {
        [$pdo, $service] = $this->services();
        $result = $service->submit($this->form($pdo));

        $this->assertSame('pending', $result['application']['status']);
        $row = $pdo->query('SELECT * FROM affiliate_applications')->fetch(PDO::FETCH_ASSOC);
        $this->assertSame('budi@example.test', $row['email'], 'Email disimpan huruf kecil.');
        $this->assertSame(1, (int) $row['seller_user_id']);
        $this->assertSame(true, password_verify('rahasia123', (string) $row['password_hash']), 'Kata sandi disimpan sebagai hash.');
        $this->assertSame(true, str_starts_with((string) $row['ktp_path'], 'affiliate-applications/' . $row['id'] . '/'), 'Foto KTP di folder pribadi.');
        $this->assertSame(true, is_file($this->storageRoot . '/' . $row['ktp_path']));
        $this->assertNotNull($pdo->query('SELECT used_at FROM registration_email_codes WHERE id = 1')->fetchColumn(), 'Token verifikasi terpakai.');
        $this->assertSame('bca', $row['bank_type'], 'Bank disimpan sebagai slug Master Bank.');
        $this->assertSame('1234567890', $row['bank_account_number'], 'Nomor rekening disimpan angka saja.');
        $this->assertSame('Budi Santoso', $row['bank_account_name']);

        $listed = $service->listForOwner($this->owner(), ['status' => 'pending'])['applications'][0];
        $this->assertSame('bca', $listed['bank_type'], 'Pemilik showroom melihat rekening pendaftar.');
        $this->assertSame('1234567890', $listed['bank_account_number']);
        $this->assertSame('Budi Santoso', $listed['bank_account_name']);
    }

    private function submittingNeedsACompleteBankAccountFromMasterBank(): void
    {
        [$pdo, $service] = $this->services();

        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_type' => ''])), 'bank_type');
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_type' => 'bank-karangan'])), 'bank_type');
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_type' => 'lama'])), 'bank_type');
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_account_number' => ''])), 'bank_account_number');
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_account_number' => '12a45'])), 'bank_account_number');
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_account_number' => '1234'])), 'bank_account_number');
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['bank_account_name' => '  '])), 'bank_account_name');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM affiliate_applications')->fetchColumn(), 'Rekening tidak lengkap: pendaftaran tidak tersimpan.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM registration_email_codes WHERE used_at IS NOT NULL')->fetchColumn(), 'Token verifikasi belum terpakai.');

        try {
            (new \App\Modules\Affiliate\Requests\SubmitAffiliateApplicationRequest($this->request(['bank_account_number' => 'abc'])))->validate();
            $this->assertTrue(false, 'Form tanpa rekening seharusnya ditolak.');
        } catch (ValidationException $exception) {
            $errors = $exception->errors();
            $this->assertSame('Bank wajib dipilih.', $errors['bank_type'] ?? null);
            $this->assertSame('Nomor rekening hanya boleh berisi angka.', $errors['bank_account_number'] ?? null);
            $this->assertSame('Atas nama rekening wajib diisi.', $errors['bank_account_name'] ?? null);
        }
    }

    private function submittingNeedsAVerifiedEmailThatIsNotInUse(): void
    {
        [$pdo, $service] = $this->services();

        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo, ['email' => 'pemilik@example.test'])), 'email');

        $form = $this->form($pdo);
        $service->submit($form);
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo)), 'email');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM affiliate_applications')->fetchColumn(), 'Email yang masih menunggu tidak bisa mendaftar lagi.');

        $this->expectException(ValidationException::class, fn () => $service->submit(
            ['email_verification_token' => 'token-palsu', 'email' => 'lain@example.test'] + $this->form($pdo, ['email' => 'lain@example.test'])
        ), 'email');
        $this->expectException(ValidationException::class, fn () => $service->submit(
            ['email_verification_token' => $form['email_verification_token']] + $this->form($pdo, ['email' => 'ketiga@example.test'])
        ), 'email');
    }

    private function approvingCreatesAnActiveMarketingAccount(): void
    {
        [$pdo, $service] = $this->services();
        $id = (int) $service->submit($this->form($pdo))['application']['id'];

        $list = $service->listForOwner($this->owner(), ['status' => 'pending']);
        $this->assertSame(1, $list['counts']['pending']);
        $this->assertSame('budi-santoso', $list['applications'][0]['suggested_referral_code']);
        $this->assertSame(false, array_key_exists('password_hash', $list['applications'][0]), 'Hash kata sandi tidak pernah dikirim ke halaman.');
        $this->assertSame('/affiliate/daftar/focus-motor', $list['settings']['link_path']);

        $result = $service->approve($this->owner(), $id, 'budi');
        $this->assertSame('approved', $result['application']['status']);
        $this->assertSame('budi', $result['affiliate']['referral_code']);
        $this->assertSame('active', $result['affiliate']['status']);

        $user = $pdo->query("SELECT * FROM users WHERE email = 'budi@example.test'")->fetch(PDO::FETCH_ASSOC);
        $this->assertSame('affiliate_admin', $user['role']);
        $this->assertSame('active', $user['account_status']);
        $this->assertSame('Jl. Melati 5, Tangerang', $user['address']);
        $this->assertSame(true, password_verify('rahasia123', (string) $user['password_hash']), 'Marketing masuk dengan kata sandi pilihannya sendiri.');
        $this->assertSame('bca', $result['affiliate']['bank_type'], 'Rekening dari Daftar Marketing ikut ke akun Marketing.');
        $this->assertSame('1234567890', $result['affiliate']['bank_account_number']);
        $this->assertSame('Budi Santoso', $result['affiliate']['bank_account_name']);
        $this->assertSame(true, $result['affiliate']['has_bank_account']);

        $row = $pdo->query('SELECT * FROM affiliate_applications WHERE id = ' . $id)->fetch(PDO::FETCH_ASSOC);
        $this->assertSame(null, $row['password_hash'], 'Hash kata sandi dihapus dari pendaftaran setelah diputuskan.');
        $this->assertSame((int) $user['id'], (int) $row['user_id']);
        $this->assertSame(1, (int) $row['decided_by_user_id']);

        $this->expectException(ValidationException::class, fn () => $service->approve($this->owner(), $id, 'budi2'), 'application');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM affiliates')->fetchColumn(), 'Satu pendaftaran hanya membuat satu akun.');
        $this->assertSame('budi-2', $service->suggestReferralCode(1, 'Budi'), 'URL usulan diberi angka bila sudah dipakai di showroom ini.');
        $this->assertSame('budi', $service->suggestReferralCode(2, 'Budi'), 'Showroom lain boleh memakai URL yang sama.');
    }

    private function approvingRespectsTheMarketingLimit(): void
    {
        [$pdo, $service] = $this->services();
        $pdo->exec('UPDATE showrooms SET selected_plan_marketing_limit = 1 WHERE id = 100');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (30, 'affiliate_admin', 'Andi', 'andi@example.test', 'active', 1)");
        $pdo->exec("INSERT INTO affiliates (user_id, seller_user_id, referral_code, commission_type, commission_percent, commission_flat, total_clicks, total_transactions, total_commission, status, created_at)
            VALUES (30, 1, 'andi', 'flat', 0, 0, 0, 0, 0, 'active', '2026-12-01 00:00:00')");

        $this->assertSame(true, $service->publicShowroom('focus-motor')['is_open'], 'Batas penuh tidak menutup pendaftaran.');
        $id = (int) $service->submit($this->form($pdo))['application']['id'];
        $this->assertSame(true, $service->listForOwner($this->owner(), [])['settings']['is_limit_full']);

        $this->expectException(ValidationException::class, fn () => $service->approve($this->owner(), $id, 'budi'), 'marketing_limit');
        $row = $pdo->query('SELECT status, password_hash FROM affiliate_applications WHERE id = ' . $id)->fetch(PDO::FETCH_ASSOC);
        $this->assertSame('pending', $row['status'], 'Pendaftar tetap menunggu sampai ada tempat.');
        $this->assertNotNull($row['password_hash']);
        $this->assertSame(0, (int) $pdo->query("SELECT COUNT(*) FROM users WHERE email = 'budi@example.test'")->fetchColumn());
    }

    private function rejectingKeepsTheReasonAndDeletesTheKtpAfterThirtyDays(): void
    {
        [$pdo, $service] = $this->services();
        $id = (int) $service->submit($this->form($pdo))['application']['id'];
        $path = (string) $pdo->query('SELECT ktp_path FROM affiliate_applications WHERE id = ' . $id)->fetchColumn();

        $result = $service->reject($this->owner(), $id, '  Domisili terlalu jauh  ');
        $this->assertSame('rejected', $result['application']['status']);
        $this->assertSame('Domisili terlalu jauh', $result['application']['rejection_reason']);
        $this->assertSame(0, $service->pruneRejectedKtp(), 'Belum 30 hari: foto KTP masih ada.');
        $this->assertSame(true, is_file($this->storageRoot . '/' . $path));

        $pdo->exec("UPDATE affiliate_applications SET decided_at = '" . date('Y-m-d H:i:s', time() - 31 * 86400) . "' WHERE id = " . $id);
        $this->assertSame(1, $service->pruneRejectedKtp());
        $this->assertSame(false, is_file($this->storageRoot . '/' . $path), 'Foto KTP terhapus dari penyimpanan.');
        $row = $pdo->query('SELECT ktp_path, ktp_deleted_at FROM affiliate_applications WHERE id = ' . $id)->fetch(PDO::FETCH_ASSOC);
        $this->assertSame(null, $row['ktp_path']);
        $this->assertNotNull($row['ktp_deleted_at']);

        $this->assertSame('pending', $service->submit($this->form($pdo))['application']['status'], 'Setelah ditolak, orang yang sama boleh mendaftar lagi.');
    }

    private function onlyTheShowroomOwnerDecidesAndSeesTheKtp(): void
    {
        [$pdo, $service] = $this->services();
        $id = (int) $service->submit($this->form($pdo))['application']['id'];
        $otherOwner = ['id' => 2, 'role' => 'seller'];

        $this->expectException(NotFoundException::class, fn () => $service->approve($otherOwner, $id, 'budi'));
        $this->expectException(NotFoundException::class, fn () => $service->detailForOwner($otherOwner, $id));
        $this->expectException(NotFoundException::class, fn () => $service->ktpFile($otherOwner, $id));
        $this->expectException(ForbiddenException::class, fn () => $service->reject(['id' => 9, 'role' => 'admin'], $id, null));
        $this->expectException(ForbiddenException::class, fn () => $service->listForOwner(['id' => 30, 'role' => 'affiliate_admin'], []));

        $file = $service->ktpFile($this->owner(), $id);
        $this->assertSame(true, in_array($file['content_type'], ['image/webp', 'image/png'], true));
        $this->assertSame(true, $service->ktpFile(['id' => 9, 'role' => 'admin'], $id)['body'] !== '', 'Admin Carlynk boleh melihat foto KTP.');
        $this->assertSame(0, $service->listForOwner($otherOwner, [])['counts']['pending'], 'Showroom lain tidak melihat pendaftar ini.');
    }

    private function theOwnerCanCloseRegistration(): void
    {
        [$pdo, $service] = $this->services();
        $settings = $service->updateSettings($this->owner(), false);
        $this->assertSame(false, $settings['is_open']);
        $this->assertSame('closed_by_owner', $settings['closed_reason']);
        $this->assertSame(false, $service->publicShowroom('focus-motor')['is_open']);
        $this->expectException(ValidationException::class, fn () => $service->submit($this->form($pdo)), 'showroom_slug');

        $this->assertSame(true, $service->updateSettings($this->owner(), true)['is_open']);
        $this->assertSame('pending', $service->submit($this->form($pdo))['application']['status']);
    }

    private function request(array $body): \App\Core\Request
    {
        return new \App\Core\Request('POST', '/api/affiliate-applications', '/api/affiliate-applications', [], $body);
    }

    private function owner(): array
    {
        return ['id' => 1, 'role' => 'seller', 'account_status' => 'active', 'is_approved' => 1];
    }

    /**
     * Isian formulir yang lolos SubmitAffiliateApplicationRequest, dengan
     * token verifikasi email baru untuk emailnya dan foto KTP (PNG kecil).
     */
    private function form(PDO $pdo, array $overrides = []): array
    {
        $email = $overrides['email'] ?? 'budi@example.test';
        $token = bin2hex(random_bytes(16));
        $stmt = $pdo->prepare(
            "INSERT INTO registration_email_codes (email, code_hash, attempt_count, expires_at, verified_at, token_hash, token_expires_at, created_at)
             VALUES (:email, 'x', 0, :expires, :now, :hash, :expires2, :now2)"
        );
        $stmt->execute([
            'email' => strtolower($email),
            'expires' => date('Y-m-d H:i:s', time() + 1800),
            'now' => date('Y-m-d H:i:s'),
            'hash' => hash('sha256', 'registration-email-token|' . $token),
            'expires2' => date('Y-m-d H:i:s', time() + 3600),
            'now2' => date('Y-m-d H:i:s'),
        ]);

        $tmp = tempnam(sys_get_temp_dir(), 'ktp');
        $image = imagecreatetruecolor(40, 25);
        imagefill($image, 0, 0, imagecolorallocate($image, 30, 90, 200));
        imagepng($image, $tmp);
        imagedestroy($image);

        return array_merge([
            'showroom_slug' => 'focus-motor',
            'name' => 'Budi Santoso',
            'address' => 'Jl. Melati 5, Tangerang',
            'phone_number' => '081234567890',
            'email' => $email,
            'bank_type' => 'BCA',
            'bank_account_number' => '1234-567 890',
            'bank_account_name' => ' Budi   Santoso ',
            'password' => 'rahasia123',
            'email_verification_token' => $token,
            'consent' => '1',
            'ktp' => ['name' => 'ktp.png', 'type' => 'image/png', 'tmp_name' => $tmp, 'error' => UPLOAD_ERR_OK, 'size' => (int) filesize($tmp)],
        ], $overrides);
    }

    /**
     * Showroom Focus Motor (#100, pemilik #1, tanpa batas Marketing) dan
     * showroom lain (#200, pemilik #2).
     *
     * @return array{0: PDO, 1: AffiliateApplicationService}
     */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, name TEXT, phone_number TEXT, email TEXT UNIQUE, password_hash TEXT,
            address TEXT, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (1, 'seller', 'Pemilik Focus', 'pemilik@example.test', 'active', 1),
            (2, 'seller', 'Pemilik Lain', 'lain.pemilik@example.test', 'active', 1),
            (9, 'admin', 'Admin', 'admin@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, header_logo_url TEXT NULL, header_color TEXT NULL,
            is_active INTEGER DEFAULT 1, is_affiliate_application_open INTEGER NOT NULL DEFAULT 1,
            selected_plan_marketing_limit INTEGER NULL, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, created_at) VALUES
            (100, 1, 'focus-motor', 'Focus Motor', '2026-12-26 00:00:00'),
            (200, 2, 'showroom-lain', 'Showroom Lain', '2026-12-01 00:00:00')");
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT,
            commission_type TEXT, commission_percent REAL, commission_flat REAL,
            total_clicks INTEGER DEFAULT 0, total_transactions INTEGER DEFAULT 0, total_commission REAL DEFAULT 0,
            status TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT,
            bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL,
            UNIQUE (seller_user_id, referral_code)
        )');
        $pdo->exec("CREATE TABLE affiliate_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT, seller_user_id INTEGER NOT NULL, showroom_id INTEGER NOT NULL,
            name TEXT NOT NULL, address TEXT NOT NULL, phone_number TEXT NOT NULL, email TEXT NOT NULL,
            bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL, password_hash TEXT NULL, ktp_path TEXT NULL, ktp_deleted_at TEXT NULL, email_verified_at TEXT NOT NULL,
            consented_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', rejection_reason TEXT NULL,
            decided_by_user_id INTEGER NULL, decided_at TEXT NULL, user_id INTEGER NULL, affiliate_id INTEGER NULL,
            created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )");
        $pdo->exec('CREATE TABLE showroom_menu_labels (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, menu_key TEXT NOT NULL,
            label TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, UNIQUE (showroom_id, menu_key)
        )');
        $pdo->exec('CREATE TABLE registration_email_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, code_hash TEXT, attempt_count INTEGER DEFAULT 0,
            expires_at TEXT, verified_at TEXT NULL, token_hash TEXT NULL UNIQUE, token_expires_at TEXT NULL,
            used_at TEXT NULL, revoked_at TEXT NULL, created_at TEXT, updated_at TEXT NULL
        )');

        $this->removeDirectory($this->storageRoot);
        $this->storageRoot = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'aff-app-' . bin2hex(random_bytes(5));
        mkdir($this->storageRoot, 0775, true);
        $storage = new LocalStorageService($this->storageRoot);

        // Master Bank: BCA dan Mandiri aktif, "lama" sudah dinonaktifkan.
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number TEXT)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY AUTOINCREMENT, master_key TEXT NOT NULL, data_json TEXT NOT NULL, api_version_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL)');
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('payments.banks', :json, '2026-12-29 00:00:00')");
        $stmt->execute(['json' => json_encode(['banks' => [
            ['slug' => 'bca', 'bank_name' => 'BCA', 'status' => 'active'],
            ['slug' => 'mandiri', 'bank_name' => 'Bank Mandiri'],
            ['slug' => 'lama', 'bank_name' => 'Bank Lama', 'status' => 'inactive'],
        ]])]);
        $banks = new BankMaster(new MasterDataRepository($pdo));

        $affiliates = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo),
            null,
            null,
            null,
            null,
            $banks
        );

        $service = new AffiliateApplicationService(
            $pdo,
            new AffiliateApplicationRepository($pdo),
            $affiliates,
            new RegistrationEmailVerificationService(new RegistrationEmailCodeRepository($pdo)),
            $storage,
            null,
            null,
            new ShowroomMenuLabelRepository($pdo),
            null,
            $banks
        );

        return [$pdo, $service];
    }

    private function removeDirectory(string $directory): void
    {
        if ($directory === '' || ! is_dir($directory)) {
            return;
        }
        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($directory, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($items as $item) {
            $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
        }
        rmdir($directory);
    }
}
