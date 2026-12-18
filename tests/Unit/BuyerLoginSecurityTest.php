<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\UnauthorizedException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\GoogleAuthRepository;
use App\Modules\Auth\Repositories\GoogleOAuthSessionRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\GoogleAuthService;
use App\Modules\Auth\Services\LoginThrottle;
use App\Modules\Auth\Support\BuyerOriginShowroom;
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
            $this->passwordLoginNeedsAShowroom();
            $this->googleLoginNeedsAShowroom();
            $this->sessionsBelongToOneShowroom();
            $this->googleSessionsBelongToTheOpenedShowroom();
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

    /**
     * Pembeli tanpa showroom yang dibuka hanya boleh masuk bila akunnya sudah
     * punya showroom (yang masih ada); masuk dari showroom mencatatnya.
     */
    private function passwordLoginNeedsAShowroom(): void
    {
        [$pdo, $auth] = $this->services();
        $this->insertUser($pdo, 'buyer', 'tanpa@example.test', 201, null);
        $this->insertUser($pdo, 'buyer', 'punya@example.test', 202);
        $this->insertUser($pdo, 'buyer', 'tutup@example.test', 203, 2);
        $this->insertUser($pdo, 'seller', 'pemilik@example.test', 204, null);

        $this->assertSame(BuyerOriginShowroom::MESSAGE, $this->refusal($auth, 'tanpa@example.test'));
        $this->assertSame(BuyerOriginShowroom::MESSAGE, $this->refusal($auth, 'tanpa@example.test', 'tidak-ada'), 'An unknown showroom does not count.');
        $this->assertSame(BuyerOriginShowroom::MESSAGE, $this->refusal($auth, 'tutup@example.test'), 'A deleted showroom does not count.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_auth_tokens')->fetchColumn(), 'A refused login gets no session.');

        $result = $auth->login(['email' => 'tanpa@example.test', 'password' => 'sandi-lama', 'showroom_slug' => ' Toko-Jaya ']);
        $this->assertSame('toko-jaya', $result['user']['home_showroom_slug'], 'Logging in from a showroom records it.');
        $this->assertSame(1, (int) $pdo->query('SELECT home_showroom_id FROM users WHERE id = 201')->fetchColumn());
        $this->assertSame(200, $this->loginStatus($auth, 'tanpa@example.test', 'sandi-lama'), 'Afterwards it may log in without a showroom.');

        $this->assertSame(200, $this->loginStatus($auth, 'punya@example.test', 'sandi-lama'));
        $this->assertSame('seller', $auth->login(['email' => 'pemilik@example.test', 'password' => 'sandi-lama'])['user']['role'], 'Only buyers need a showroom.');
        $this->assertSame(401, $this->loginStatus($auth, 'tanpa@example.test', 'sandi-salah'), 'A wrong password still says only that.');
    }

    private function googleLoginNeedsAShowroom(): void
    {
        [$pdo, , $google] = $this->services();
        $this->insertUser($pdo, 'buyer', 'lama@example.test', 301, null);
        $this->insertUser($pdo, 'buyer', 'pelanggan@example.test', 302);

        $refused = $this->googleRefusal($google, 'baru@example.test', false);
        $this->assertSame([BuyerOriginShowroom::MESSAGE, ['google_reason' => BuyerOriginShowroom::REASON]], $refused);
        $this->assertSame(0, (int) $pdo->query("SELECT COUNT(*) FROM users WHERE email = 'baru@example.test'")->fetchColumn(), 'No account is made without a showroom.');

        $this->assertSame(BuyerOriginShowroom::MESSAGE, $this->googleRefusal($google, 'lama@example.test', false)[0]);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_oauth_identities WHERE user_id = 301')->fetchColumn(), 'A refused account is not linked to Google.');

        $this->assertSame(302, (int) $this->linkGoogle($google, 'buyer', 'pelanggan@example.test', false)['user']['id'], 'An account with a showroom may log in from anywhere.');
        $this->assertSame(301, (int) $this->linkGoogle($google, 'buyer', 'lama@example.test', true)['user']['id']);
        $this->assertSame(true, $this->linkGoogle($google, 'buyer', 'baru@example.test', true)['is_new'], 'From a showroom a new buyer is still made.');
    }

    /**
     * Akun pembeli terikat per showroom: setiap sesi hanya berlaku di
     * showroom tempat ia login (BuyerSessionShowroom).
     */
    private function sessionsBelongToOneShowroom(): void
    {
        [$pdo, $auth] = $this->services();
        $this->insertUser($pdo, 'buyer', 'dua@example.test', 401);
        $this->insertUser($pdo, 'buyer', 'yatim@example.test', 402, null);
        $this->insertUser($pdo, 'seller', 'pemilik@example.test', 403, null);
        $tokenShowroom = static fn (string $raw): ?int => ($value = $pdo->query(
            "SELECT showroom_id FROM user_auth_tokens WHERE selector = '" . explode(':', $raw)[0] . "'"
        )->fetchColumn()) === null ? null : (int) $value;

        $first = $auth->login(['email' => 'dua@example.test', 'password' => 'sandi-lama', 'showroom_slug' => 'toko-jaya']);
        $this->assertSame('toko-jaya', $first['user']['session_showroom_slug']);
        $this->assertSame(1, $tokenShowroom($first['remember_token']['value']));
        $firstSession = $auth->authenticateRememberToken($first['remember_token']['value'])['user'];
        $this->assertSame([1, 'toko-jaya'], [$firstSession['session_showroom_id'], $firstSession['session_showroom_slug']]);

        $second = $auth->login(['email' => 'dua@example.test', 'password' => 'sandi-lama', 'showroom_slug' => 'toko-baru']);
        $this->assertSame('toko-baru', $auth->authenticateRememberToken($second['remember_token']['value'])['user']['session_showroom_slug']);
        $this->assertSame(
            'toko-jaya',
            $auth->authenticateRememberToken($first['remember_token']['value'])['user']['session_showroom_slug'],
            'A session elsewhere stays at the showroom it logged in to.'
        );
        $this->assertSame('toko-baru', $auth->login(['email' => 'dua@example.test', 'password' => 'sandi-lama'])['user']['session_showroom_slug'], 'Without an opened showroom the account showroom is used.');

        // Sesi dari sebelum aturan ini: diikat ke showroom akun saat dipakai.
        $legacy = $this->legacyToken($pdo, 401, 'lamaselector');
        $this->assertSame('toko-baru', $auth->authenticateRememberToken($legacy)['user']['session_showroom_slug']);
        $this->assertSame(3, $tokenShowroom($legacy));
        $pdo->exec('UPDATE users SET home_showroom_id = 1 WHERE id = 401');
        $this->assertSame('toko-baru', $auth->authenticateRememberToken($legacy)['user']['session_showroom_slug'], 'Once bound, a session keeps its showroom.');

        $orphan = $this->legacyToken($pdo, 402, 'yatimselect');
        $this->expectException(UnauthorizedException::class, static function () use ($auth, $orphan): void {
            $auth->authenticateRememberToken($orphan);
        });
        $closed = $this->legacyToken($pdo, 401, 'tutupselect', 2);
        $this->expectException(UnauthorizedException::class, static function () use ($auth, $closed): void {
            $auth->authenticateRememberToken($closed);
        });
        $this->assertSame(2, (int) $pdo->query("SELECT COUNT(*) FROM user_auth_tokens WHERE revoked_at IS NOT NULL AND selector IN ('yatimselect', 'tutupselect')")->fetchColumn(), 'Refused sessions are ended.');

        $seller = $auth->login(['email' => 'pemilik@example.test', 'password' => 'sandi-lama']);
        $this->assertTrue(! array_key_exists('session_showroom_slug', $seller['user']), 'Only buyer sessions carry a showroom.');
        $this->assertSame(null, $tokenShowroom($seller['remember_token']['value']));
    }

    private function googleSessionsBelongToTheOpenedShowroom(): void
    {
        [, , $google] = $this->services();
        $sessionShowroom = new ReflectionMethod($google, 'buyerSessionShowroomId');
        $sessionShowroom->setAccessible(true);
        $buyer = ['id' => 1, 'role' => 'buyer', 'home_showroom_id' => 1];

        $this->assertSame(3, $sessionShowroom->invoke($google, $buyer, 3), 'The opened showroom wins.');
        $this->assertSame(1, $sessionShowroom->invoke($google, $buyer, null), 'Otherwise the account showroom.');
        $this->assertSame(null, $sessionShowroom->invoke($google, ['id' => 2, 'role' => 'seller', 'home_showroom_id' => 1], 3));
    }

    /** Sesi tanpa showroom seperti yang dibuat sebelum sesi terikat showroom. */
    private function legacyToken(PDO $pdo, int $userId, string $selector, ?int $showroomId = null): string
    {
        $stmt = $pdo->prepare(
            "INSERT INTO user_auth_tokens (user_id, showroom_id, selector, hashed_validator, expires_at, created_at)
             VALUES (:user_id, :showroom_id, :selector, :hash, '2099-01-01 00:00:00', '2026-12-01 00:00:00')"
        );
        $stmt->execute(['user_id' => $userId, 'showroom_id' => $showroomId, 'selector' => $selector, 'hash' => hash('sha256', 'rahasia')]);

        return $selector . ':rahasia';
    }

    private function refusal(AuthService $auth, string $email, ?string $showroomSlug = null): string
    {
        try {
            $auth->login(['email' => $email, 'password' => 'sandi-lama'] + ($showroomSlug !== null ? ['showroom_slug' => $showroomSlug] : []));
        } catch (ForbiddenException $exception) {
            return $exception->getMessage();
        }

        return '(masuk)';
    }

    private function googleRefusal(GoogleAuthService $google, string $email, bool $fromShowroom): array
    {
        try {
            $this->linkGoogle($google, 'buyer', $email, $fromShowroom);
        } catch (ForbiddenException $exception) {
            return [$exception->getMessage(), $exception->meta()];
        }

        return ['(masuk)', []];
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

    private function linkGoogle(GoogleAuthService $google, string $role, string $email, bool $fromShowroom = false): array
    {
        $resolve = new ReflectionMethod($google, 'resolveUser');
        $resolve->setAccessible(true);

        return $resolve->invoke($google, $role, [
            'provider' => 'google',
            'provider_user_id' => 'sub-' . $email,
            'provider_email' => $email,
            'provider_name' => 'Pemilik Email',
            'avatar_url' => null,
        ], $fromShowroom);
    }

    /** Pembeli uji punya showroom 1 (toko-jaya) kecuali $homeShowroomId diberi null. */
    private function insertUser(PDO $pdo, string $role, string $email, int $id = 1, ?int $homeShowroomId = 1): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (id, role, name, email, password_hash, home_showroom_id, account_status, is_approved)
             VALUES (:id, :role, 'Uji', :email, :password_hash, :home_showroom_id, 'active', 1)"
        );
        $stmt->execute([
            'id' => $id,
            'role' => $role,
            'email' => $email,
            'password_hash' => password_hash('sandi-lama', PASSWORD_BCRYPT, ['cost' => 4]),
            'home_showroom_id' => $role === 'buyer' ? $homeShowroomId : null,
        ]);
    }

    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, role TEXT, name TEXT, phone_number TEXT, email TEXT, buyer_username TEXT, password_hash TEXT, home_showroom_id INTEGER, address TEXT, account_status TEXT, otp_code TEXT, otp_expires_at TEXT, security_key TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, provider_user_id TEXT, provider_email TEXT, provider_name TEXT, avatar_url TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        // Dibaca saat pemilik showroom diserialisasi (registration_complete).
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, subscription_payment_status TEXT, subscription_confirmed_at TEXT, deleted_at TEXT)');
        // Showroom asal pembeli uji; nomor 2 sudah dihapus.
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, deleted_at) VALUES (1, 900, 'toko-jaya', NULL), (2, 901, 'tutup', '2026-12-01 00:00:00'), (3, 902, 'toko-baru', NULL)");
        $pdo->exec('CREATE TABLE showroom_subscription_payments (id INTEGER PRIMARY KEY, showroom_id INTEGER, status TEXT)');
        $pdo->exec('CREATE TABLE user_auth_tokens (id INTEGER PRIMARY KEY, user_id INTEGER, showroom_id INTEGER NULL, selector TEXT, hashed_validator TEXT, expires_at TEXT, last_used_at TEXT, revoked_at TEXT, created_at TEXT, updated_at TEXT)');
        $tokens = new AuthTokenRepository($pdo);
        $showrooms = new ShowroomRepository($pdo);

        return [
            $pdo,
            new AuthService($pdo, new AuthUserRepository($pdo), $tokens, $showrooms, null, new LoginThrottle($this->directory, 10, 900)),
            new GoogleAuthService($pdo, new GoogleAuthRepository($pdo), $tokens, new GoogleOAuthSessionRepository($pdo), $showrooms),
        ];
    }
}
