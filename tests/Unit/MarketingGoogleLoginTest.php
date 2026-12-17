<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\GoogleAuthRepository;
use App\Modules\Auth\Repositories\GoogleOAuthSessionRepository;
use App\Modules\Auth\Services\GoogleAuthService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use ReflectionMethod;
use Tests\TestCase;

/**
 * Login Google di halaman Login Marketing: hanya untuk akun marketing yang
 * sudah dibuat showroom-nya dan masih aktif. Email tanpa akun marketing dan
 * akun yang dinonaktifkan showroom mendapat jawaban yang sama, yang tampil
 * sebagai popup di halaman login.
 */
class MarketingGoogleLoginTest extends TestCase
{
    private const INACTIVE = 'Akun tidak aktif, silahkan hubungi Showroom anda';

    public function run(): void
    {
        $this->marketingGoogleLoginIsOn();
        $this->newEmailGetsTheInactivePopup();
        $this->activeMarketingSignsIn();
        $this->deactivatedMarketingGetsTheInactivePopup();
        $this->deletedMarketingWithGoogleLinkGetsTheInactivePopup();
        $this->staffAndOwnerAreSentToTheirOwnLogin();
        $this->failuresReturnToTheMarketingLoginPage();
    }

    private function marketingGoogleLoginIsOn(): void
    {
        [, $google] = $this->services();
        $affiliate = $google->status()['roles']['affiliate'];

        $this->assertTrue($affiliate['enabled'] === true, 'Marketing Google login must be on.');
        $this->assertTrue($affiliate['auto_register'] === false, 'Marketing Google login must not create accounts.');
    }

    private function newEmailGetsTheInactivePopup(): void
    {
        [$pdo, $google] = $this->services();

        $this->assertInactive($google, 'baru@example.test');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(), 'No user is created.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_oauth_identities')->fetchColumn(), 'No Google link is created.');
    }

    private function activeMarketingSignsIn(): void
    {
        [$pdo, $google] = $this->services();
        $this->insertUser($pdo, 1, 'affiliate_admin', 'marketing@example.test', 'active');

        $resolved = $this->resolve($google, 'marketing@example.test');
        $this->assertSame(1, (int) $resolved['user']['id']);
        $this->assertSame(false, $resolved['is_new']);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM user_oauth_identities WHERE user_id = 1')->fetchColumn(), 'The Google account is linked.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_auth_tokens WHERE revoked_at IS NOT NULL')->fetchColumn(), 'Other sessions stay signed in.');
    }

    private function deactivatedMarketingGetsTheInactivePopup(): void
    {
        [$pdo, $google] = $this->services();
        // AffiliateService menyimpan marketing nonaktif sebagai 'suspended'.
        $this->insertUser($pdo, 2, 'affiliate_admin', 'nonaktif@example.test', 'suspended');

        $this->assertInactive($google, 'nonaktif@example.test');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_oauth_identities')->fetchColumn(), 'A refused account is not linked.');
    }

    private function deletedMarketingWithGoogleLinkGetsTheInactivePopup(): void
    {
        [$pdo, $google] = $this->services();
        $this->insertUser($pdo, 3, 'affiliate_admin', 'dihapus@example.test', 'active');
        $this->resolve($google, 'dihapus@example.test');
        $pdo->exec("UPDATE users SET deleted_at = '2026-12-17 08:00:00' WHERE id = 3");

        $this->assertInactive($google, 'dihapus@example.test');
    }

    private function staffAndOwnerAreSentToTheirOwnLogin(): void
    {
        [$pdo, $google] = $this->services();
        $this->insertUser($pdo, 4, 'seller_staff', 'staf@example.test', 'active');
        $this->insertUser($pdo, 5, 'seller', 'pemilik@example.test', 'active');

        $expected = [
            'staf@example.test' => 'Akun staf showroom masuk dengan email dan password, bukan Google.',
            'pemilik@example.test' => 'Akun Google ini terdaftar sebagai Seller. Silakan gunakan halaman Google Login Seller.',
        ];

        foreach ($expected as $email => $message) {
            try {
                $this->resolve($google, $email);
                throw new \RuntimeException('Only marketing accounts sign in here: ' . $email);
            } catch (ForbiddenException $exception) {
                $this->assertSame($message, $exception->getMessage());
            }
        }
    }

    private function failuresReturnToTheMarketingLoginPage(): void
    {
        [, $google] = $this->services();
        $query = ['message' => self::INACTIVE, 'reason' => 'marketing_account_inactive'];

        // Tanpa ROLE_HOST_* di lingkungan uji, config/google.php memakai
        // daftar host lama garasi-mobil.com.
        $this->assertSame(
            '/login/affiliate?google=error&message=Akun+tidak+aktif%2C+silahkan+hubungi+Showroom+anda&reason=marketing_account_inactive',
            $google->loginFailurePath('marketing.garasi-mobil.com', $query)
        );
        $this->assertSame(
            '/google-login/complete?status=error&message=Google+Login+dibatalkan.',
            $google->loginFailurePath('showroom.garasi-mobil.com', ['message' => 'Google Login dibatalkan.'])
        );
    }

    private function assertInactive(GoogleAuthService $google, string $email): void
    {
        try {
            $this->resolve($google, $email);
            throw new \RuntimeException('Expected the inactive marketing answer for ' . $email);
        } catch (ForbiddenException $exception) {
            $this->assertSame(self::INACTIVE, $exception->getMessage());
            $this->assertSame(['google_reason' => 'marketing_account_inactive'], $exception->meta());
        }
    }

    private function resolve(GoogleAuthService $google, string $email): array
    {
        $method = new ReflectionMethod($google, 'resolveUser');
        $method->setAccessible(true);

        return $method->invoke($google, 'affiliate_admin', [
            'provider' => 'google',
            'provider_user_id' => 'sub-' . $email,
            'provider_email' => $email,
            'provider_name' => 'Pemilik Email',
            'avatar_url' => null,
        ]);
    }

    private function insertUser(PDO $pdo, int $id, string $role, string $email, string $status): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (id, role, name, phone_number, email, password_hash, account_status, is_approved)
             VALUES (:id, :role, 'Uji', NULL, :email, 'x', :status, :approved)"
        );
        $stmt->execute([
            'id' => $id,
            'role' => $role,
            'email' => $email,
            'status' => $status,
            'approved' => $status === 'active' ? 1 : 0,
        ]);
    }

    /** @return array{0: PDO, 1: GoogleAuthService} */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, name TEXT, phone_number TEXT, email TEXT, buyer_username TEXT, password_hash TEXT, address TEXT, account_status TEXT, otp_code TEXT, otp_expires_at TEXT, security_key TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, provider_user_id TEXT, provider_email TEXT, provider_name TEXT, avatar_url TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_auth_tokens (id INTEGER PRIMARY KEY, user_id INTEGER, selector TEXT, hashed_validator TEXT, expires_at TEXT, last_used_at TEXT, revoked_at TEXT, created_at TEXT, updated_at TEXT)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, address TEXT, phone_number TEXT, custom_domain TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $tokens = new AuthTokenRepository($pdo);

        return [
            $pdo,
            new GoogleAuthService($pdo, new GoogleAuthRepository($pdo), $tokens, new GoogleOAuthSessionRepository($pdo), new ShowroomRepository($pdo)),
        ];
    }
}
