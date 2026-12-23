<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\GoogleAuthRepository;
use App\Modules\Auth\Repositories\GoogleOAuthSessionRepository;
use App\Modules\Auth\Services\GoogleAuthService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Partners\Repositories\PartnerRepository;
use App\Modules\Partners\Services\PartnerService;
use App\Modules\Partners\Support\PartnerReferralCode;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use ReflectionMethod;
use Tests\TestCase;

/**
 * Mitra Carlynk mendaftar sendiri lewat Google di host Mitra
 * (docs/RANCANGAN_MITRA_CARLYNK.md). Email Google baru belum dibuatkan akun:
 * akunnya lahir saat formulir data diri dikirim, bersama baris partners.
 * Email yang sudah dipakai peran lain ditolak.
 */
class PartnerGoogleSignupTest extends TestCase
{
    private const TAKEN = 'Email ini sudah dipakai akun lain di Carlynk. Gunakan email Google lain untuk menjadi Mitra.';

    public function run(): void
    {
        $this->partnerGoogleLoginIsOpenForNewAccounts();
        $this->newEmailIsSentToTheSignupFormWithoutAnAccount();
        $this->emailOfAnotherRoleIsRefused();
        $this->signupTokenCarriesTheGoogleProfile();
        $this->invalidFormCreatesNothing();
        $this->signupCreatesAnActivePartnerAndSignsIn();
        $this->signupIgnoresBankFields();
        $this->takenReferralCodeIsRefused();
        $this->secondSubmitSignsInTheSameAccount();
        $this->existingPartnerSignsInWithGoogle();
        $this->referralCodeRules();
        $this->partnerOnlyEndpointsRefuseOtherRoles();
    }

    private function partnerGoogleLoginIsOpenForNewAccounts(): void
    {
        [, $google] = $this->services();
        $partner = $google->status()['roles']['partner'];

        $this->assertTrue($partner['enabled'] === true, 'Mitra Google login must be on.');
        $this->assertTrue($partner['auto_register'] === true, 'Mitra sign up themselves.');
    }

    private function newEmailIsSentToTheSignupFormWithoutAnAccount(): void
    {
        [$pdo, $google] = $this->services();

        $resolved = $this->resolve($google, 'mitra.baru@example.test');
        $this->assertSame(null, $resolved['user'], 'No account yet.');
        $this->assertSame('mitra.baru@example.test', $resolved['profile']['provider_email']);
        $this->assertSame(0, $this->count($pdo, 'users'), 'No user is created before the form.');
        $this->assertSame(0, $this->count($pdo, 'user_oauth_identities'), 'No Google link before the form.');
    }

    private function emailOfAnotherRoleIsRefused(): void
    {
        foreach (['seller', 'affiliate_admin', 'buyer', 'seller_staff', 'admin'] as $index => $role) {
            [$pdo, $google] = $this->services();
            $email = 'peran' . $index . '@example.test';
            $this->insertUser($pdo, 10 + $index, $role, $email);

            try {
                $this->resolve($google, $email);
                throw new \RuntimeException('Expected a refusal for ' . $role);
            } catch (ForbiddenException $exception) {
                $this->assertSame(self::TAKEN, $exception->getMessage(), 'Message for ' . $role);
                $this->assertSame(['google_reason' => 'partner_email_taken'], $exception->meta());
            }

            $this->assertSame(0, $this->count($pdo, 'user_oauth_identities'), 'A refused account is not linked: ' . $role);
        }
    }

    private function signupTokenCarriesTheGoogleProfile(): void
    {
        [, $google] = $this->services();
        $token = $this->call($google, 'partnerSignupToken', [$this->profile('token@example.test')]);

        $this->assertSame(
            ['email' => 'token@example.test', 'name' => 'Pemilik Email'],
            $google->partnerSignupContext($token)
        );
        $this->assertSame(null, $google->partnerSignupContext($token . 'x'), 'A changed token is refused.');
        $this->assertSame(null, $google->partnerSignupContext(null));
    }

    private function invalidFormCreatesNothing(): void
    {
        [$pdo, $google] = $this->services();

        try {
            $this->call($google, 'signUpPartner', [$this->profile('salah@example.test'), [
                'full_name' => '',
                'phone_number' => '08ab',
                'city_name' => '',
                'bank_type' => 'bank-tidak-ada',
                'bank_account_number' => '12',
                'bank_account_name' => '',
                'referral_code' => '-A',
            ]]);
            throw new \RuntimeException('Expected validation errors.');
        } catch (ValidationException $exception) {
            // Rekening tidak diperiksa saat daftar: diisi nanti di Profil.
            $this->assertSame(
                ['full_name', 'phone_number', 'city_name', 'referral_code'],
                array_keys($exception->errors())
            );
        }

        $this->assertSame(0, $this->count($pdo, 'users'));
        $this->assertSame(0, $this->count($pdo, 'partners'));
    }

    private function signupCreatesAnActivePartnerAndSignsIn(): void
    {
        [$pdo, $google] = $this->services();

        $result = $this->call($google, 'signUpPartner', [$this->profile('andi@example.test'), $this->form()]);

        $this->assertSame('/mitra', $result['redirect_path']);
        $this->assertSame('partner', $result['user']['role']);
        $this->assertTrue(is_array($result['remember_token']) && $result['remember_token']['value'] !== '', 'The Mitra is signed in.');

        $user = $pdo->query("SELECT * FROM users WHERE email = 'andi@example.test'")->fetch();
        $this->assertSame('partner', $user['role']);
        $this->assertSame('active', $user['account_status']);
        $this->assertSame(1, (int) $user['is_approved'], 'No admin approval needed.');
        $this->assertSame('Andi Pratama', $user['name']);

        $partner = $pdo->query('SELECT * FROM partners WHERE user_id = ' . (int) $user['id'])->fetch();
        $this->assertSame('andi-jualmobil', $partner['referral_code'], 'Code is stored in lower case.');
        $this->assertSame('6281234567890', $partner['phone_number'], 'WhatsApp starting with 0 becomes 62, digits only.');
        $this->assertSame([null, null, null], [$partner['bank_type'], $partner['bank_account_number'], $partner['bank_account_name']], 'No bank account at sign-up.');
        $this->assertSame('Bandung', $partner['city_name']);
        $this->assertSame('active', $partner['status']);
        $this->assertSame(1, $this->count($pdo, 'user_oauth_identities'), 'Google account is linked.');
        $this->assertSame(1, $this->count($pdo, 'user_auth_tokens'));

        $me = (new PartnerService(new PartnerRepository($pdo), new MasterDataRepository($pdo)))->me($user);
        $this->assertSame([null, null, false], [$me['bank_name'], $me['bank_account_number'], $me['has_bank_account']]);
        $this->assertSame('andi@example.test', $me['email']);
    }

    private function signupIgnoresBankFields(): void
    {
        [$pdo, $google] = $this->services();

        $this->call($google, 'signUpPartner', [$this->profile('budi@example.test'), $this->form([
            'referral_code' => 'budi-mobil',
            'bank_type' => 'BCA',
            'bank_account_number' => '1234 5678 90',
            'bank_account_name' => 'Budi',
        ])]);

        $partner = $pdo->query("SELECT p.* FROM partners p JOIN users u ON u.id = p.user_id WHERE u.email = 'budi@example.test'")->fetch();
        $this->assertSame([null, null, null], [$partner['bank_type'], $partner['bank_account_number'], $partner['bank_account_name']], 'Bank fields sent anyway are not stored.');
    }

    private function takenReferralCodeIsRefused(): void
    {
        [$pdo, $google] = $this->services();
        $this->call($google, 'signUpPartner', [$this->profile('pertama@example.test'), $this->form()]);

        $this->expectException(ValidationException::class, function () use ($google): void {
            $this->call($google, 'signUpPartner', [$this->profile('kedua@example.test'), $this->form()]);
        }, 'referral_code');

        $this->assertSame(1, $this->count($pdo, 'partners'));
        $this->assertSame(1, $this->count($pdo, 'users'), 'The second account is not created.');
    }

    private function secondSubmitSignsInTheSameAccount(): void
    {
        [$pdo, $google] = $this->services();
        $first = $this->call($google, 'signUpPartner', [$this->profile('ganda@example.test'), $this->form()]);
        $second = $this->call($google, 'signUpPartner', [$this->profile('ganda@example.test'), $this->form(['referral_code' => 'kode-lain'])]);

        $this->assertSame($first['user']['id'], $second['user']['id']);
        $this->assertSame(1, $this->count($pdo, 'partners'), 'The form is not stored twice.');
        $this->assertSame(2, $this->count($pdo, 'user_auth_tokens'));
    }

    private function existingPartnerSignsInWithGoogle(): void
    {
        [, $google] = $this->services();
        $this->call($google, 'signUpPartner', [$this->profile('lama@example.test'), $this->form()]);

        $resolved = $this->resolve($google, 'lama@example.test');
        $this->assertSame('partner', $resolved['user']['role']);
        $this->assertSame(false, $resolved['is_new']);
        $this->assertSame('/mitra', $this->call($google, 'homeForRole', ['partner']));
        $this->assertSame('mitra', $this->call($google, 'slugForRole', ['partner']));
        $this->assertSame('partner', $this->call($google, 'normalizeRole', ['mitra']));
    }

    private function referralCodeRules(): void
    {
        $this->assertSame('andi-01', PartnerReferralCode::normalize('  Andi-01 '));
        foreach (['abc', 'andi-jualmobil', 'a1b', str_repeat('a', 30)] as $good) {
            $this->assertSame(null, PartnerReferralCode::error($good), 'Valid: ' . $good);
        }
        foreach (['', 'ab', '-abc', 'abc-', 'ab--cd', 'ab_cd', 'ab cd', str_repeat('a', 31)] as $bad) {
            $this->assertTrue(PartnerReferralCode::error($bad) !== null, 'Invalid: ' . $bad);
        }
    }

    private function partnerOnlyEndpointsRefuseOtherRoles(): void
    {
        [$pdo] = $this->services();
        $service = new PartnerService(new PartnerRepository($pdo), new MasterDataRepository($pdo));

        $this->expectException(ForbiddenException::class, function () use ($service): void {
            $service->me(['id' => 1, 'role' => 'affiliate_admin']);
        });
    }

    private function form(array $overrides = []): array
    {
        return $overrides + [
            'full_name' => '  Andi   Pratama ',
            'phone_number' => '0812-3456-7890',
            'city_name' => 'Bandung',
            'referral_code' => 'Andi-JualMobil',
        ];
    }

    private function profile(string $email): array
    {
        return [
            'provider' => 'google',
            'provider_user_id' => 'sub-' . $email,
            'provider_email' => $email,
            'provider_name' => 'Pemilik Email',
            'avatar_url' => null,
        ];
    }

    private function resolve(GoogleAuthService $google, string $email): array
    {
        return $this->call($google, 'resolveUser', ['partner', $this->profile($email)]);
    }

    private function call(object $target, string $method, array $arguments)
    {
        $reflection = new ReflectionMethod($target, $method);
        $reflection->setAccessible(true);

        return $reflection->invokeArgs($target, $arguments);
    }

    private function count(PDO $pdo, string $table): int
    {
        return (int) $pdo->query('SELECT COUNT(*) FROM ' . $table)->fetchColumn();
    }

    private function insertUser(PDO $pdo, int $id, string $role, string $email): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (id, role, name, phone_number, email, password_hash, account_status, is_approved)
             VALUES (:id, :role, 'Uji', NULL, :email, 'x', 'active', 1)"
        );
        $stmt->execute(['id' => $id, 'role' => $role, 'email' => $email]);
    }

    /** @return array{0: PDO, 1: GoogleAuthService} */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, name TEXT, phone_number TEXT, email TEXT UNIQUE, buyer_username TEXT, password_hash TEXT, address TEXT, account_status TEXT, otp_code TEXT, otp_expires_at TEXT, security_key TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, provider_user_id TEXT, provider_email TEXT, provider_name TEXT, avatar_url TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT, UNIQUE (provider, provider_user_id))');
        $pdo->exec('CREATE TABLE user_auth_tokens (id INTEGER PRIMARY KEY, user_id INTEGER, showroom_id INTEGER NULL, selector TEXT, hashed_validator TEXT, expires_at TEXT, last_used_at TEXT, revoked_at TEXT, created_at TEXT, updated_at TEXT)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, address TEXT, phone_number TEXT, custom_domain TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE partners (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE, referral_code TEXT UNIQUE, full_name TEXT, phone_number TEXT, city_name TEXT, bank_type TEXT, bank_account_number TEXT, bank_account_name TEXT, status TEXT, total_clicks INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number INTEGER)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY, master_key TEXT, data_json TEXT, api_version_id INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $banks = json_encode(['banks' => [
            ['id' => 'bank_bca', 'slug' => 'bca', 'bank_name' => 'BCA', 'bank_code' => '014', 'status' => 'active'],
            ['id' => 'bank_lama', 'slug' => 'lama', 'bank_name' => 'Bank Lama', 'bank_code' => '999', 'status' => 'inactive'],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('payments.banks', :data, '2026-12-22 08:00:00')");
        $stmt->execute(['data' => $banks]);

        $partners = new PartnerService(new PartnerRepository($pdo), new MasterDataRepository($pdo));

        return [
            $pdo,
            new GoogleAuthService(
                $pdo,
                new GoogleAuthRepository($pdo),
                new AuthTokenRepository($pdo),
                new GoogleOAuthSessionRepository($pdo),
                new ShowroomRepository($pdo),
                null,
                $partners
            ),
        ];
    }
}
