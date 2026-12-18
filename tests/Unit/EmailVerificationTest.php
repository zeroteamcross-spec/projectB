<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\UnauthorizedException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailException;
use App\Infrastructure\Mail\MailMessage;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\EmailVerificationCodeRepository;
use App\Modules\Auth\Repositories\GoogleAuthRepository;
use App\Modules\Auth\Repositories\GoogleOAuthSessionRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\EmailVerificationService;
use App\Modules\Auth\Services\GoogleAuthService;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\EmailVerificationEmailService;
use App\Modules\Email\Services\ShowroomRegistrationEmailService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use ReflectionMethod;
use Tests\TestCase;
use Throwable;

/**
 * Pendaftaran showroom mandiri wajib konfirmasi email dengan kode 6 angka.
 * Aturan yang diuji di sini dipilih pemilik produk pada 2026-12-15:
 * belum bisa lanjut (pilih paket, bayar, login) sebelum email dikonfirmasi,
 * dan setelah 24 jam email serta alamat halamannya boleh didaftarkan ulang.
 */
class EmailVerificationTest extends TestCase
{
    private const PASSWORD = 'RahasiaKu123';

    public function run(): void
    {
        $this->selfRegistrationWaitsForTheEmailCode();
        $this->registrationSucceedsWhenTheCodeEmailFails();
        $this->unverifiedSellerCannotLogIn();
        $this->rightCodeConfirmsLogsInAndSendsTheRegistrationEmail();
        $this->wrongCodeCountsDownThenLocksTheCode();
        $this->wrongPasswordIsRejectedBeforeTheCodeIsChecked();
        $this->resendWaitsForTheCooldownAndReplacesTheOldCode();
        $this->changingTheEmailSendsANewCodeThere();
        $this->pendingRegistrationHoldsItsEmailFor24Hours();
        $this->staleRegistrationIsReplacedByANewOne();
        $this->staleRegistrationReleasesItsSlug();
        $this->paidRegistrationIsNeverDeleted();
        $this->expiredRegistrationCannotBeConfirmed();
        $this->superAdminCreatedSellerNeedsNoCode();
        $this->duplicateEmailFromTheDatabaseIsAValidationError();
        $this->accountsWithoutTheColumnCountAsVerified();
        $this->googleDoesNotTakeOverAPendingRegistration();
    }

    private function selfRegistrationWaitsForTheEmailCode(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $result = $auth->register($this->sellerPayload());

        $this->assertSame(null, $result['remember_token'] ?? null, 'No session before the email is confirmed.');
        $this->assertSame(true, $result['email_verification']['required'] ?? null);
        $this->assertSame(true, $result['email_verification']['sent'] ?? null, 'The code email must be sent right away.');
        $this->assertSame('pemilik@contoh.id', $result['email_verification']['email'] ?? null);

        $user = $pdo->query('SELECT * FROM users LIMIT 1')->fetch();
        $this->assertSame(null, $user['email_verified_at'], 'A self-registered showroom starts unconfirmed.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_auth_tokens')->fetchColumn());

        $this->assertSame(1, count($mailer->sent), 'Only the code email is sent at registration.');
        $message = $mailer->sent[0];
        $code = $this->codeFrom($message);
        $this->assertSame(EmailVerificationEmailService::SUBJECT, $message->subject());
        $this->assertTrue(strpos($message->subject(), $code) === false, 'The code must not be in the subject (it is logged).');

        $row = $pdo->query('SELECT * FROM email_verification_codes LIMIT 1')->fetch();
        $this->assertTrue($row['code_hash'] !== $code && strpos((string) $row['code_hash'], $code) === false, 'Only a hash of the code is stored.');

        $log = $pdo->query('SELECT * FROM email_logs LIMIT 1')->fetch();
        $this->assertSame(EmailVerificationEmailService::TEMPLATE_KEY, $log['template_key']);
        $this->assertSame('email_verification_code', $log['source_type']);
    }

    private function registrationSucceedsWhenTheCodeEmailFails(): void
    {
        [$pdo, $auth] = $this->make('Connection refused');
        $result = $auth->register($this->sellerPayload());

        $this->assertSame(false, $result['email_verification']['sent'] ?? null, 'The page must learn that the code did not go out.');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM showrooms')->fetchColumn(), 'Registration is kept so the code can be resent.');
        $this->assertSame('failed', $pdo->query('SELECT status FROM email_logs')->fetchColumn());
    }

    private function unverifiedSellerCannotLogIn(): void
    {
        [, $auth] = $this->make();
        $auth->register($this->sellerPayload());

        $exception = $this->catchException(function () use ($auth): void {
            $auth->login(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD]);
        });

        $this->assertTrue($exception instanceof ForbiddenException, 'Login must be refused until the email is confirmed.');
        $this->assertSame(true, $exception->meta()['email_verification_required'] ?? null);
        $this->assertSame(false, $exception->meta()['email_verification_expired'] ?? null);
        $this->assertSame('pemilik@contoh.id', $exception->meta()['email_verification']['email'] ?? null);
    }

    private function rightCodeConfirmsLogsInAndSendsTheRegistrationEmail(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->register($this->sellerPayload());
        $code = $this->codeFrom($mailer->sent[0]);

        $result = $auth->confirmEmailVerification(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD, 'code' => $code]);

        $this->assertNotNull($result['remember_token'] ?? null, 'Confirming the email signs the owner in.');
        $this->assertNotNull($pdo->query('SELECT email_verified_at FROM users LIMIT 1')->fetchColumn());
        $this->assertSame(2, count($mailer->sent), 'The registration email follows the confirmation.');
        $this->assertSame('Pendaftaran showroom Toko Jaya Motor sudah kami terima', $mailer->sent[1]->subject());

        $login = $auth->login(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD]);
        $this->assertNotNull($login['remember_token'] ?? null, 'A confirmed owner can log in.');

        $again = $this->catchException(function () use ($auth, $code): void {
            $auth->confirmEmailVerification(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD, 'code' => $code]);
        });
        $this->assertTrue($again instanceof ValidationException, 'A confirmed account cannot be confirmed again.');
        $this->assertSame(true, $again->meta()['email_already_verified'] ?? null);
    }

    private function wrongCodeCountsDownThenLocksTheCode(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->register($this->sellerPayload());
        $code = $this->codeFrom($mailer->sent[0]);
        $wrong = $code === '000000' ? '111111' : '000000';
        $confirm = function (string $value) use ($auth): Throwable {
            return $this->catchException(function () use ($auth, $value): void {
                $auth->confirmEmailVerification(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD, 'code' => $value]);
            });
        };

        $first = $confirm($wrong);
        $this->assertTrue($first instanceof ValidationException);
        $this->assertSame('Kode salah. Sisa 4 kali percobaan.', $first->errors()['code'] ?? null);

        $confirm('12');
        $this->assertSame(1, (int) $pdo->query('SELECT attempt_count FROM email_verification_codes')->fetchColumn(), 'A code of the wrong length costs no attempt.');

        for ($i = 0; $i < 3; $i++) {
            $confirm($wrong);
        }
        $last = $confirm($wrong);
        $this->assertSame(true, $last->meta()['code_needs_resend'] ?? null, 'The fifth wrong code asks for a new one.');

        $locked = $confirm($code);
        $this->assertTrue($locked instanceof ValidationException, 'After 5 wrong tries even the right code is refused.');
        $this->assertSame(null, $pdo->query('SELECT email_verified_at FROM users')->fetchColumn());
    }

    private function wrongPasswordIsRejectedBeforeTheCodeIsChecked(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->register($this->sellerPayload());
        $code = $this->codeFrom($mailer->sent[0]);

        $exception = $this->catchException(function () use ($auth, $code): void {
            $auth->confirmEmailVerification(['email' => 'pemilik@contoh.id', 'password' => 'salah-sekali', 'code' => $code]);
        });

        $this->assertTrue($exception instanceof UnauthorizedException);
        $this->assertSame(0, (int) $pdo->query('SELECT attempt_count FROM email_verification_codes')->fetchColumn());
        $this->assertSame(null, $pdo->query('SELECT email_verified_at FROM users')->fetchColumn());
    }

    private function resendWaitsForTheCooldownAndReplacesTheOldCode(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->register($this->sellerPayload());
        $oldCode = $this->codeFrom($mailer->sent[0]);
        $credentials = ['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD];

        $tooSoon = $this->catchException(function () use ($auth, $credentials): void {
            $auth->resendEmailVerification($credentials);
        });
        $this->assertTrue($tooSoon instanceof ValidationException, 'A new code needs a short wait.');
        $this->assertTrue(($tooSoon->meta()['resend_after_seconds'] ?? 0) > 0);

        $this->age($pdo, 'email_verification_codes', 120);
        $result = $auth->resendEmailVerification($credentials);
        $this->assertSame(true, $result['email_verification']['sent'] ?? null);
        $this->assertSame(EmailVerificationService::RESEND_COOLDOWN_SECONDS, $result['email_verification']['resend_after_seconds'] ?? null);
        $newCode = $this->codeFrom($mailer->sent[1]);

        if ($newCode !== $oldCode) {
            $old = $this->catchException(function () use ($auth, $credentials, $oldCode): void {
                $auth->confirmEmailVerification($credentials + ['code' => $oldCode]);
            });
            $this->assertTrue($old instanceof ValidationException, 'The previous code stops working once a new one is sent.');
        }

        $auth->confirmEmailVerification($credentials + ['code' => $newCode]);
        $this->assertNotNull($pdo->query('SELECT email_verified_at FROM users')->fetchColumn());
    }

    private function changingTheEmailSendsANewCodeThere(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->register($this->sellerPayload());
        $auth->register($this->sellerPayload('lain@contoh.id', 'toko-lain'));

        $taken = $this->catchException(function () use ($auth): void {
            $auth->changeRegistrationEmail(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD, 'new_email' => 'lain@contoh.id']);
        });
        $this->assertTrue($taken instanceof ValidationException && isset($taken->errors()['new_email']), 'Another account keeps its email.');

        $result = $auth->changeRegistrationEmail(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD, 'new_email' => 'benar@contoh.id']);
        $this->assertSame('benar@contoh.id', $result['email_verification']['email'] ?? null);
        $this->assertSame('benar@contoh.id', $pdo->query("SELECT email FROM users WHERE name = 'Pemilik' ORDER BY id LIMIT 1")->fetchColumn());

        $message = end($mailer->sent);
        $this->assertSame('benar@contoh.id', $message->toAddress(), 'The new code goes to the corrected address.');
        $auth->confirmEmailVerification(['email' => 'benar@contoh.id', 'password' => self::PASSWORD, 'code' => $this->codeFrom($message)]);
        $this->assertNotNull($pdo->query("SELECT email_verified_at FROM users WHERE email = 'benar@contoh.id'")->fetchColumn());
    }

    private function pendingRegistrationHoldsItsEmailFor24Hours(): void
    {
        [$pdo, $auth] = $this->make();
        $auth->register($this->sellerPayload());

        $exception = $this->catchException(function () use ($auth): void {
            $auth->register($this->sellerPayload('pemilik@contoh.id', 'toko-baru'));
        });

        $this->assertTrue($exception instanceof ValidationException && isset($exception->errors()['email']));
        $this->assertSame(true, $exception->meta()['email_verification_pending'] ?? null);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());
    }

    private function staleRegistrationIsReplacedByANewOne(): void
    {
        [$pdo, $auth] = $this->make();
        $auth->register($this->sellerPayload());
        $oldId = (int) $pdo->query('SELECT id FROM users')->fetchColumn();
        $this->age($pdo, 'users', 25 * 3600);

        $auth->register($this->sellerPayload());

        $ids = $pdo->query('SELECT id FROM users')->fetchAll(PDO::FETCH_COLUMN);
        $this->assertSame(1, count($ids), 'The stale registration is deleted, the new one kept.');
        $this->assertTrue((int) $ids[0] !== $oldId);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM showrooms')->fetchColumn());
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM email_verification_codes WHERE user_id = ' . $oldId)->fetchColumn());
    }

    private function staleRegistrationReleasesItsSlug(): void
    {
        [$pdo, $auth] = $this->make();
        $auth->register($this->sellerPayload());
        $this->age($pdo, 'users', 25 * 3600);

        $auth->register($this->sellerPayload('orang-lain@contoh.id', 'Toko Jaya Motor'));

        $this->assertSame('orang-lain@contoh.id', $pdo->query('SELECT email FROM users')->fetchColumn());
        $this->assertSame('toko-jaya-motor', $pdo->query('SELECT slug FROM showrooms')->fetchColumn());
    }

    private function paidRegistrationIsNeverDeleted(): void
    {
        [$pdo, $auth] = $this->make();
        $auth->register($this->sellerPayload());
        $this->age($pdo, 'users', 25 * 3600);
        $pdo->exec("UPDATE showrooms SET subscription_payment_status = 'pending_verification'");

        $exception = $this->catchException(function () use ($auth): void {
            $auth->register($this->sellerPayload());
        });

        $this->assertTrue($exception instanceof ValidationException && isset($exception->errors()['email']));
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(), 'A registration with a payment stays.');
    }

    private function expiredRegistrationCannotBeConfirmed(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->register($this->sellerPayload());
        $code = $this->codeFrom($mailer->sent[0]);
        $this->age($pdo, 'users', 25 * 3600);

        $exception = $this->catchException(function () use ($auth, $code): void {
            $auth->confirmEmailVerification(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD, 'code' => $code]);
        });
        $this->assertTrue($exception instanceof ForbiddenException);
        $this->assertSame(true, $exception->meta()['email_verification_expired'] ?? null);

        $login = $this->catchException(function () use ($auth): void {
            $auth->login(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD]);
        });
        $this->assertSame(true, $login->meta()['email_verification_expired'] ?? null, 'Login explains that the registration expired.');
    }

    private function superAdminCreatedSellerNeedsNoCode(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $result = $auth->register($this->sellerPayload(), ['email_verified' => true]);

        $this->assertSame(null, $result['email_verification'] ?? null);
        $this->assertNotNull($pdo->query('SELECT email_verified_at FROM users')->fetchColumn(), 'The column default marks it confirmed.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM email_verification_codes')->fetchColumn());
        $this->assertSame(1, count($mailer->sent));
        $this->assertSame('Pendaftaran showroom Toko Jaya Motor sudah kami terima', $mailer->sent[0]->subject());
        $this->assertSame(null, $result['remember_token'] ?? null, 'The super admin never receives the new account\'s session.');

        $login = $auth->login(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD]);
        $this->assertNotNull($login['remember_token'] ?? null);
    }

    private function duplicateEmailFromTheDatabaseIsAValidationError(): void
    {
        [$pdo, $auth] = $this->make();
        // A soft-deleted account still holds the unique email, but the
        // availability check skips deleted rows: the insert itself collides.
        $pdo->exec("INSERT INTO users (role, name, email, password_hash, account_status, is_approved, created_at, deleted_at)
            VALUES ('seller', 'Lama', 'pemilik@contoh.id', 'x', 'pending', 0, '2026-01-01 00:00:00', '2026-02-01 00:00:00')");

        $exception = $this->catchException(function () use ($auth): void {
            $auth->register($this->sellerPayload());
        });

        $this->assertTrue($exception instanceof ValidationException, 'A unique-index collision is a 422, not a 500. Got: ' . get_class($exception));
        $this->assertSame('Email sudah digunakan', $exception->errors()['email'] ?? null);
    }

    private function accountsWithoutTheColumnCountAsVerified(): void
    {
        $this->assertSame(false, EmailVerificationService::isPending(['role' => 'seller']), 'Rows from the old schema are not pending.');
        $this->assertSame(false, EmailVerificationService::isPending(['role' => 'buyer', 'email_verified_at' => null]), 'Only showroom registrations wait for a code.');
        $this->assertSame(true, EmailVerificationService::isPending(['role' => 'seller', 'email_verified_at' => null]));
    }

    private function googleDoesNotTakeOverAPendingRegistration(): void
    {
        [$pdo, $auth, , $verification] = $this->make();
        $auth->register($this->sellerPayload());
        $google = new GoogleAuthService(
            $pdo,
            new GoogleAuthRepository($pdo),
            new AuthTokenRepository($pdo),
            new GoogleOAuthSessionRepository($pdo),
            new ShowroomRepository($pdo),
            $verification
        );
        $resolve = new ReflectionMethod(GoogleAuthService::class, 'resolveUser');
        $resolve->setAccessible(true);
        $profile = [
            'provider' => 'google',
            'provider_user_id' => 'google-123',
            'provider_email' => 'pemilik@contoh.id',
            'provider_name' => 'Pemilik Asli',
            'avatar_url' => null,
        ];

        $blocked = $this->catchException(function () use ($resolve, $google, $profile): void {
            $resolve->invoke($google, 'seller', $profile);
        });
        $this->assertTrue($blocked instanceof ForbiddenException, 'Google must not attach to an unconfirmed registration.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_oauth_identities')->fetchColumn());

        // Lewat 24 jam pendaftaran lama dihapus. Login Google showroom tidak
        // membuat akun baru: pemilik email diminta mendaftar lewat Daftar Showroom.
        $this->age($pdo, 'users', 25 * 3600);
        $afterRelease = $this->catchException(function () use ($resolve, $google, $profile): void {
            $resolve->invoke($google, 'seller', $profile);
        });
        $this->assertTrue($afterRelease instanceof ForbiddenException, 'A released email is asked to register again.');
        $this->assertSame(['google_reason' => 'showroom_not_registered'], $afterRelease->meta());
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(), 'The stale registration is gone and no account is made.');
    }

    private function sellerPayload(string $email = 'pemilik@contoh.id', string $slug = 'Toko Jaya Motor'): array
    {
        return [
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => $email,
            'password' => self::PASSWORD,
            'showroom' => ['name' => 'Toko Jaya Motor', 'slug' => $slug, 'city_name' => 'Surabaya'],
        ];
    }

    private function codeFrom(MailMessage $message): string
    {
        $this->assertTrue(preg_match('/\b(\d{6})\b/', $message->textBody(), $match) === 1, 'The email must contain a 6-digit code.');

        return $match[1];
    }

    private function catchException(callable $callback): Throwable
    {
        try {
            $callback();
        } catch (Throwable $exception) {
            return $exception;
        }

        $this->assertTrue(false, 'Expected an exception.');

        throw new \LogicException('unreachable');
    }

    /** Moves every timestamp of a table back, as if it was written $seconds ago. */
    private function age(PDO $pdo, string $table, int $seconds): void
    {
        $stmt = $pdo->query("SELECT id, created_at FROM {$table}");
        $update = $pdo->prepare("UPDATE {$table} SET created_at = :created_at WHERE id = :id");

        foreach ($stmt->fetchAll() as $row) {
            $update->execute([
                'created_at' => date('Y-m-d H:i:s', strtotime((string) $row['created_at']) - $seconds),
                'id' => $row['id'],
            ]);
        }

        if ($table === 'email_verification_codes') {
            $pdo->exec("UPDATE email_verification_codes SET expires_at = '2999-01-01 00:00:00' WHERE consumed_at IS NULL AND revoked_at IS NULL");
        }
    }

    /**
     * @return array{0: PDO, 1: AuthService, 2: object, 3: EmailVerificationService}
     */
    private function make(?string $mailFailure = null): array
    {
        $pdo = $this->sqlite();
        $pdo->exec("CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            name TEXT NOT NULL,
            phone_number TEXT NULL,
            email TEXT NULL UNIQUE,
            email_verified_at TEXT NULL DEFAULT CURRENT_TIMESTAMP,
            buyer_username TEXT NULL,
            password_hash TEXT NULL,
            address TEXT NULL,
            avatar_url TEXT NULL,
            account_status TEXT NOT NULL,
            is_approved INTEGER NOT NULL DEFAULT 0,
            otp_code TEXT NULL,
            otp_expires_at TEXT NULL,
            security_key TEXT NULL,
            home_showroom_id INTEGER NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )");
        $pdo->exec("CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            address TEXT NULL,
            city_name TEXT NULL,
            phone_number TEXT NULL,
            bank_account_number TEXT NULL,
            bank_type TEXT NULL,
            bank_account_name TEXT NULL,
            subscription_payment_status TEXT NOT NULL DEFAULT 'unpaid',
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )");
        $pdo->exec('CREATE TABLE user_auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL, showroom_id INTEGER NULL,
            selector TEXT NULL,
            hashed_validator TEXT NULL,
            expires_at TEXT NULL,
            last_used_at TEXT NULL,
            revoked_at TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec("CREATE TABLE email_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NULL,
            recipient_email TEXT NOT NULL,
            template_key TEXT NOT NULL,
            subject TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            attempt_count INTEGER NOT NULL DEFAULT 0,
            error_message TEXT NULL,
            source_type TEXT NULL,
            source_id TEXT NULL,
            last_attempt_at TEXT NULL,
            sent_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )");
        $pdo->exec('CREATE TABLE email_verification_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            email TEXT NOT NULL,
            code_hash TEXT NOT NULL,
            attempt_count INTEGER NOT NULL DEFAULT 0,
            expires_at TEXT NOT NULL,
            consumed_at TEXT NULL,
            revoked_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE user_oauth_identities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            provider TEXT NOT NULL,
            provider_user_id TEXT NOT NULL,
            provider_email TEXT NULL,
            provider_name TEXT NULL,
            avatar_url TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');

        $mailer = $this->fakeMailer($mailFailure);
        $dispatcher = new EmailDispatchService($mailer, new EmailLogRepository($pdo));
        $users = new AuthUserRepository($pdo);
        $verification = new EmailVerificationService(
            new EmailVerificationCodeRepository($pdo),
            $users,
            new EmailVerificationEmailService($dispatcher)
        );
        $auth = new AuthService(
            $pdo,
            $users,
            new AuthTokenRepository($pdo),
            new ShowroomRepository($pdo),
            new ShowroomRegistrationEmailService($dispatcher),
            null,
            $verification
        );

        return [$pdo, $auth, $mailer, $verification];
    }

    private function fakeMailer(?string $failWith = null): MailerInterface
    {
        return new class($failWith) implements MailerInterface {
            /** @var MailMessage[] */
            public array $sent = [];

            private ?string $failWith;

            public function __construct(?string $failWith)
            {
                $this->failWith = $failWith;
            }

            public function isConfigured(): bool
            {
                return true;
            }

            public function send(MailMessage $message): void
            {
                if ($this->failWith !== null) {
                    throw new MailException($this->failWith);
                }

                $this->sent[] = $message;
            }
        };
    }
}
