<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\UnauthorizedException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\GoogleAuthRepository;
use App\Modules\Auth\Repositories\GoogleOAuthSessionRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\GoogleAuthService;
use App\Modules\Auth\Services\LoginThrottle;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use ReflectionMethod;
use Tests\TestCase;

class BuyerLoginSecurityTest extends TestCase
{
    private string $directory;

    public function run(): void
    {
        $this->directory = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'login-attempts-' . bin2hex(random_bytes(6));

        try {
            $this->linkingGoogleEndsPasswordLoginAndOldSessions();
            $this->repeatGoogleLoginKeepsOtherSessions();
            $this->linkedSellerKeepsPasswordLogin();
            $this->tenWrongPasswordsLockTheAccount();
            $this->correctPasswordResetsTheCounter();
            $this->lockEndsAfterTheWaitingTime();
            $this->loginReturnPathStaysOnTheSite();
        } finally {
            foreach (glob($this->directory . DIRECTORY_SEPARATOR . '*') ?: [] as $file) {
                @unlink($file);
            }
            @rmdir($this->directory);
        }
    }

    private function linkingGoogleEndsPasswordLoginAndOldSessions(): void
    {
        [$pdo, $auth, $google] = $this->services();
        $this->insertUser($pdo, 'buyer', 'korban@example.test');
        $oldSession = $auth->login(['email' => 'korban@example.test', 'password' => 'sandi-lama'])['remember_token']['value'];
        $this->assertSame(1, (int) $auth->authenticateRememberToken($oldSession)['user']['id']);

        $this->linkGoogle($google, 'buyer', 'korban@example.test');

        $this->expectException(UnauthorizedException::class, static function () use ($auth, $oldSession): void {
            $auth->authenticateRememberToken($oldSession);
        });

        $meta = [];
        try {
            $auth->login(['email' => 'korban@example.test', 'password' => 'sandi-lama']);
        } catch (UnauthorizedException $exception) {
            $meta = $exception->meta();
        }
        $this->assertSame(['google_login_required' => true], $meta, 'A linked buyer must be sent to Google login.');
    }

    private function repeatGoogleLoginKeepsOtherSessions(): void
    {
        [$pdo, , $google] = $this->services();
        $this->insertUser($pdo, 'buyer', 'pembeli@example.test');
        $this->linkGoogle($google, 'buyer', 'pembeli@example.test');
        $pdo->exec("INSERT INTO user_auth_tokens (user_id, selector) VALUES (1, 'hp-lain')");

        $this->linkGoogle($google, 'buyer', 'pembeli@example.test');

        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_auth_tokens WHERE revoked_at IS NOT NULL')->fetchColumn());
    }

    private function linkedSellerKeepsPasswordLogin(): void
    {
        [$pdo, $auth, $google] = $this->services();
        $this->insertUser($pdo, 'seller', 'pemilik@example.test');
        $this->linkGoogle($google, 'seller', 'pemilik@example.test');

        $result = $auth->login(['email' => 'pemilik@example.test', 'password' => 'sandi-lama']);
        $this->assertSame('seller', $result['user']['role']);
    }

    private function tenWrongPasswordsLockTheAccount(): void
    {
        [$pdo, $auth] = $this->services();
        $this->insertUser($pdo, 'buyer', 'kunci@example.test', 101);
        $this->insertUser($pdo, 'buyer', 'lain@example.test', 102);

        $this->assertSame(array_fill(0, 10, 401), $this->wrongLogins($auth, 'kunci@example.test', 10));
        $this->assertSame(429, $this->loginStatus($auth, 'kunci@example.test', 'sandi-lama'), 'The right password must wait too.');
        $this->assertSame(200, $this->loginStatus($auth, 'lain@example.test', 'sandi-lama'), 'Other accounts stay open.');

        // Email yang tidak terdaftar dibatasi sama, supaya tidak bisa dibedakan.
        $this->assertSame(array_fill(0, 10, 401), $this->wrongLogins($auth, 'tidak-ada@example.test', 10));
        $this->assertSame(429, $this->loginStatus($auth, 'TIDAK-ADA@example.test', 'apa-saja'));
    }

    private function correctPasswordResetsTheCounter(): void
    {
        [$pdo, $auth] = $this->services();
        $this->insertUser($pdo, 'buyer', 'lupa@example.test', 103);

        $this->wrongLogins($auth, 'lupa@example.test', 9);
        $this->assertSame(200, $this->loginStatus($auth, 'lupa@example.test', 'sandi-lama'));
        $this->assertSame(array_fill(0, 10, 401), $this->wrongLogins($auth, 'lupa@example.test', 10));
    }

    private function lockEndsAfterTheWaitingTime(): void
    {
        $throttle = new LoginThrottle($this->directory, 1, 900);
        $throttle->hit('user:104');
        $this->expectException(HttpException::class, static function () use ($throttle): void {
            $throttle->hit('user:104');
        });

        file_put_contents(
            $this->directory . DIRECTORY_SEPARATOR . hash('sha256', 'user:104') . '.json',
            (string) json_encode(['attempts' => 1, 'expires_at' => time() - 1])
        );
        $throttle->hit('user:104');
    }

    private function loginReturnPathStaysOnTheSite(): void
    {
        [, , $google] = $this->services();
        $safe = new ReflectionMethod($google, 'safeNextPath');
        $safe->setAccessible(true);

        foreach (['/buyer/favorites', '/sinar-jaya/checkout/12?dari=https://carlynk.id/a'] as $path) {
            $this->assertSame($path, $safe->invoke($google, $path));
        }

        foreach (['//example.com', '/\\example.com', "/\t/example.com", "/a\r\nSet-Cookie: x=1", 'https://example.com', 'javascript:alert(1)', '', null] as $path) {
            $this->assertSame(null, $safe->invoke($google, $path), 'Must be rejected: ' . json_encode($path));
        }
    }

    /** @return list<int> */
    private function wrongLogins(AuthService $auth, string $email, int $times): array
    {
        $statuses = [];
        for ($i = 0; $i < $times; $i++) {
            $statuses[] = $this->loginStatus($auth, $email, 'sandi-salah');
        }

        return $statuses;
    }

    private function loginStatus(AuthService $auth, string $email, string $password): int
    {
        try {
            $auth->login(['email' => $email, 'password' => $password]);

            return 200;
        } catch (HttpException $exception) {
            return $exception->statusCode();
        }
    }

    private function linkGoogle(GoogleAuthService $google, string $role, string $email): void
    {
        $resolve = new ReflectionMethod($google, 'resolveUser');
        $resolve->setAccessible(true);
        $resolve->invoke($google, $role, [
            'provider' => 'google',
            'provider_user_id' => 'sub-' . $email,
            'provider_email' => $email,
            'provider_name' => 'Pemilik Email',
            'avatar_url' => null,
        ]);
    }

    private function insertUser(PDO $pdo, string $role, string $email, int $id = 1): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (id, role, name, email, password_hash, account_status, is_approved)
             VALUES (:id, :role, 'Uji', :email, :password_hash, 'active', 1)"
        );
        $stmt->execute([
            'id' => $id,
            'role' => $role,
            'email' => $email,
            'password_hash' => password_hash('sandi-lama', PASSWORD_BCRYPT, ['cost' => 4]),
        ]);
    }

    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, role TEXT, name TEXT, phone_number TEXT, email TEXT, buyer_username TEXT, password_hash TEXT, address TEXT, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, provider_user_id TEXT, provider_email TEXT, provider_name TEXT, avatar_url TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        // Dibaca saat pemilik showroom diserialisasi (registration_complete).
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, subscription_payment_status TEXT, subscription_confirmed_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE showroom_subscription_payments (id INTEGER PRIMARY KEY, showroom_id INTEGER, status TEXT)');
        $pdo->exec('CREATE TABLE user_auth_tokens (id INTEGER PRIMARY KEY, user_id INTEGER, selector TEXT, hashed_validator TEXT, expires_at TEXT, last_used_at TEXT, revoked_at TEXT, created_at TEXT, updated_at TEXT)');
        $tokens = new AuthTokenRepository($pdo);
        $showrooms = new ShowroomRepository($pdo);

        return [
            $pdo,
            new AuthService($pdo, new AuthUserRepository($pdo), $tokens, $showrooms, null, new LoginThrottle($this->directory, 10, 900)),
            new GoogleAuthService($pdo, new GoogleAuthRepository($pdo), $tokens, new GoogleOAuthSessionRepository($pdo), $showrooms),
        ];
    }
}
