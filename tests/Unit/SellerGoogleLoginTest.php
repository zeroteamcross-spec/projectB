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
 * Login Google di halaman login showroom: hanya untuk akun showroom yang sudah
 * terdaftar. Email baru diminta mendaftar lewat Daftar Showroom, dan showroom
 * lama tidak dipaksa mengisi formulir lama yang menulis ulang slug-nya.
 */
class SellerGoogleLoginTest extends TestCase
{
    public function run(): void
    {
        $this->showroomGoogleLoginIsOn();
        $this->newEmailIsAskedToRegisterFirst();
        $this->registeredShowroomSignsInWithoutTheOldForm();
        $this->marketingAndStaffAreSentToTheirOwnLogin();
        $this->buyerStillRegistersWithGoogle();
    }

    private function showroomGoogleLoginIsOn(): void
    {
        [, $google] = $this->services();
        $seller = $google->status()['roles']['seller'];

        $this->assertTrue($seller['enabled'] === true, 'Showroom Google login must be on.');
        $this->assertTrue($seller['auto_register'] === false, 'Showroom Google login must not create accounts.');
    }

    private function newEmailIsAskedToRegisterFirst(): void
    {
        [$pdo, $google] = $this->services();

        try {
            $this->resolve($google, 'seller', 'baru@example.test');
            throw new \RuntimeException('A new email must not get a showroom account.');
        } catch (ForbiddenException $exception) {
            $this->assertSame(['google_reason' => 'showroom_not_registered'], $exception->meta());
            $this->assertTrue(strpos($exception->getMessage(), 'belum terdaftar sebagai showroom') !== false);
        }

        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(), 'No user is created.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_oauth_identities')->fetchColumn(), 'No Google link is created.');
    }

    private function registeredShowroomSignsInWithoutTheOldForm(): void
    {
        [$pdo, $google] = $this->services();
        // Nomor HP disimpan seperti diketik saat mendaftar, tidak berawalan 62.
        $this->insertUser($pdo, 1, 'seller', 'pemilik@example.test', '0812 3456 7890');
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name) VALUES (10, 1, 'jaya-motor', 'Jaya Motor')");

        $resolved = $this->resolve($google, 'seller', 'pemilik@example.test');
        $this->assertSame(1, (int) $resolved['user']['id']);
        $this->assertSame(false, $resolved['is_new']);
        $this->assertSame(false, $this->completionRequired($google, $resolved['user']), 'A registered showroom goes straight in.');
        $this->assertSame('jaya-motor', (string) $pdo->query('SELECT slug FROM showrooms WHERE id = 10')->fetchColumn());

        // Akun seller lama dari Google yang belum punya showroom sama sekali
        // masih melengkapi datanya dulu.
        $this->insertUser($pdo, 2, 'seller', 'lama@example.test', null);
        $stub = $this->resolve($google, 'seller', 'lama@example.test');
        $this->assertSame(true, $this->completionRequired($google, $stub['user']));
    }

    /**
     * Di halaman Login Showroom, Google marketing diarahkan ke Login Marketing
     * dan staf showroom tetap memakai email dan password.
     */
    private function marketingAndStaffAreSentToTheirOwnLogin(): void
    {
        [$pdo, $google] = $this->services();
        $this->insertUser($pdo, 3, 'affiliate_admin', 'marketing@example.test', null);
        $this->insertUser($pdo, 4, 'seller_staff', 'staf@example.test', null);

        $expected = [
            'marketing@example.test' => 'Akun marketing masuk dengan Google lewat halaman Login Marketing.',
            'staf@example.test' => 'Akun staf showroom masuk dengan email dan password, bukan Google.',
        ];

        foreach ($expected as $email => $message) {
            try {
                $this->resolve($google, 'seller', $email);
                throw new \RuntimeException('Marketing and staff must not sign in with showroom Google: ' . $email);
            } catch (ForbiddenException $exception) {
                $this->assertSame($message, $exception->getMessage());
            }
        }
    }

    private function buyerStillRegistersWithGoogle(): void
    {
        [$pdo, $google] = $this->services();
        // Dari halaman showroom: tanpa showroom akun pembeli baru tidak dibuat
        // (lihat BuyerLoginSecurityTest).
        $resolved = $this->resolve($google, 'buyer', 'pembeli@example.test', true);

        $this->assertSame(true, $resolved['is_new']);
        $this->assertSame('buyer', (string) $pdo->query("SELECT role FROM users WHERE email = 'pembeli@example.test'")->fetchColumn());
    }

    private function resolve(GoogleAuthService $google, string $role, string $email, bool $fromShowroom = false): array
    {
        $method = new ReflectionMethod($google, 'resolveUser');
        $method->setAccessible(true);

        return $method->invoke($google, $role, [
            'provider' => 'google',
            'provider_user_id' => 'sub-' . $email,
            'provider_email' => $email,
            'provider_name' => 'Pemilik Email',
            'avatar_url' => null,
        ], $fromShowroom);
    }

    private function completionRequired(GoogleAuthService $google, array $user): bool
    {
        $method = new ReflectionMethod($google, 'profileCompletionRequired');
        $method->setAccessible(true);

        return $method->invoke($google, $user);
    }

    private function insertUser(PDO $pdo, int $id, string $role, string $email, ?string $phone): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (id, role, name, phone_number, email, password_hash, account_status, is_approved)
             VALUES (:id, :role, 'Uji', :phone, :email, 'x', 'active', 1)"
        );
        $stmt->execute(['id' => $id, 'role' => $role, 'phone' => $phone, 'email' => $email]);
    }

    /** @return array{0: PDO, 1: GoogleAuthService} */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, name TEXT, phone_number TEXT, email TEXT, buyer_username TEXT, password_hash TEXT, address TEXT, account_status TEXT, otp_code TEXT, otp_expires_at TEXT, security_key TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, provider_user_id TEXT, provider_email TEXT, provider_name TEXT, avatar_url TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_auth_tokens (id INTEGER PRIMARY KEY, user_id INTEGER, showroom_id INTEGER NULL, selector TEXT, hashed_validator TEXT, expires_at TEXT, last_used_at TEXT, revoked_at TEXT, created_at TEXT, updated_at TEXT)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, address TEXT, phone_number TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $tokens = new AuthTokenRepository($pdo);

        return [
            $pdo,
            new GoogleAuthService($pdo, new GoogleAuthRepository($pdo), $tokens, new GoogleOAuthSessionRepository($pdo), new ShowroomRepository($pdo)),
        ];
    }
}
