<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailException;
use App\Infrastructure\Mail\MailMessage;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\PasswordResetCodeRepository;
use App\Modules\Auth\Requests\PasswordResetConfirmRequest;
use App\Modules\Auth\Services\LoginThrottle;
use App\Modules\Auth\Services\PasswordResetService;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\PasswordResetEmailService;
use App\Modules\Users\Repositories\UserRepository;
use PDO;
use Tests\TestCase;
use Throwable;

/**
 * Lupa password pemilik showroom: kode 6 angka lewat email ditukar dengan
 * password baru. Hanya role seller, dan jawabannya tidak boleh membedakan
 * email yang terdaftar dari yang tidak.
 */
class PasswordResetTest extends TestCase
{
    private const OLD_PASSWORD = 'PasswordLama1';

    private const NEW_PASSWORD = 'PasswordBaru2';

    /** @var string[] */
    private array $throttleDirs = [];

    public function run(): void
    {
        try {
            $this->unknownEmailGetsTheSameResponse();
            $this->nonSellerGetsNoCode();
            $this->rightCodeChangesThePasswordAndEndsEverySession();
            $this->wrongCodeCountsAttemptsAndStopsAfterFive();
            $this->expiredCodeIsRefused();
            $this->resendWaitsForTheCooldownAndReplacesTheOldCode();
            $this->codesPerDayAreCapped();
            $this->mailFailureDoesNotChangeTheAnswer();
            $this->newPasswordFollowsTheRegistrationRules();
        } finally {
            foreach ($this->throttleDirs as $dir) {
                foreach (glob($dir . DIRECTORY_SEPARATOR . '*.json') ?: [] as $file) {
                    @unlink($file);
                }
                @rmdir($dir);
            }
        }
    }

    private function unknownEmailGetsTheSameResponse(): void
    {
        [$pdo, $reset, $mailer, $queue] = $this->make();
        $this->seller($pdo, 'pemilik@contoh.id');

        $forSeller = $reset->requestCode('pemilik@contoh.id');
        $forUnknown = $reset->requestCode('tidak-ada@contoh.id');
        $forBlank = $reset->requestCode('   ');

        $this->assertSame($forSeller, $forUnknown, 'An unknown email must get exactly the same answer as a showroom account.');
        $this->assertSame($forSeller, $forBlank);
        $this->assertSame(PasswordResetService::RESEND_COOLDOWN_SECONDS, $forSeller['resend_after_seconds'] ?? null);
        $this->assertSame(0, count($mailer->sent), 'The email goes out after the response, not during it.');

        $queue->flush();
        $this->assertSame(1, count($mailer->sent), 'Only the showroom account receives a code.');
        $this->assertSame('pemilik@contoh.id', $mailer->sent[0]->toAddress());
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM password_reset_codes')->fetchColumn());
    }

    private function nonSellerGetsNoCode(): void
    {
        [$pdo, $reset, $mailer, $queue] = $this->make();
        $expected = $reset->publicState();

        foreach (['buyer', 'affiliate_admin', 'seller_staff', 'admin', 'super_admin'] as $index => $role) {
            $email = 'akun' . $index . '@contoh.id';
            $this->user($pdo, $role, $email);

            $this->assertSame($expected, $reset->requestCode($email), "A {$role} account gets the same answer.");
        }

        $queue->flush();
        $this->assertSame(0, count($mailer->sent), 'Only showroom owners (role seller) can reset by email.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM password_reset_codes')->fetchColumn());

        // Tanpa kode yang berlaku, kode tebakan untuk akun admin ditolak sama
        // seperti untuk email lain.
        $refused = $this->catchException(function () use ($reset): void {
            $reset->confirm('akun3@contoh.id', '123456', self::NEW_PASSWORD);
        });
        $this->assertSame(PasswordResetService::INVALID_CODE_MESSAGE, $refused->errors()['code'] ?? null);
    }

    private function rightCodeChangesThePasswordAndEndsEverySession(): void
    {
        $throttle = $this->loginThrottle();
        [$pdo, $reset, $mailer, $queue] = $this->make(null, $throttle);
        // Pendaftaran yang belum mengonfirmasi email: lupa password tidak
        // boleh ikut mengonfirmasinya.
        $userId = $this->seller($pdo, 'pemilik@contoh.id', null);
        $tokens = new AuthTokenRepository($pdo);
        $tokens->create($userId, 'aaa111', hash('sha256', 'satu'), '2999-01-01 00:00:00');
        $tokens->create($userId, 'bbb222', hash('sha256', 'dua'), '2999-01-01 00:00:00');
        $otherId = $this->seller($pdo, 'lain@contoh.id');
        $tokens->create($otherId, 'ccc333', hash('sha256', 'tiga'), '2999-01-01 00:00:00');

        // Pemilik sudah beberapa kali salah password sampai login dijeda.
        for ($i = 0; $i < 3; $i++) {
            $throttle->hit('user:' . $userId);
        }
        $this->assertTrue($this->catchException(fn () => $throttle->hit('user:' . $userId)) instanceof HttpException);

        $reset->requestCode('pemilik@contoh.id');
        $queue->flush();
        $message = $mailer->sent[0];
        $code = $this->codeFrom($message);

        $this->assertSame(PasswordResetEmailService::SUBJECT, $message->subject());
        $this->assertTrue(strpos($message->subject(), $code) === false, 'The code must not be in the subject (it is logged).');
        $this->assertTrue(strpos($message->textBody(), '30 menit') !== false, 'The email says how long the code lasts.');
        $this->assertTrue(strpos($message->textBody(), 'abaikan email ini') !== false, 'The email says it can be ignored.');

        $row = $pdo->query('SELECT * FROM password_reset_codes LIMIT 1')->fetch();
        $this->assertTrue(strpos((string) $row['code_hash'], $code) === false, 'Only a hash of the code is stored.');
        $this->assertSame(hash('sha256', 'password-reset|' . $userId . '|' . $code), $row['code_hash']);

        $log = $pdo->query('SELECT * FROM email_logs LIMIT 1')->fetch();
        $this->assertSame(PasswordResetEmailService::TEMPLATE_KEY, $log['template_key']);
        $this->assertSame('password_reset_code', $log['source_type']);
        $this->assertSame((string) $row['id'], (string) $log['source_id']);
        $this->assertSame('sent', $log['status']);

        $reset->confirm('pemilik@contoh.id', $code, self::NEW_PASSWORD);

        $hash = (string) $pdo->query('SELECT password_hash FROM users WHERE id = ' . $userId)->fetchColumn();
        $this->assertTrue(password_verify(self::NEW_PASSWORD, $hash), 'The new password works.');
        $this->assertTrue(! password_verify(self::OLD_PASSWORD, $hash), 'The old password stops working.');
        $this->assertSame(0, (int) $pdo->query("SELECT COUNT(*) FROM user_auth_tokens WHERE user_id = {$userId} AND revoked_at IS NULL")->fetchColumn(), 'Every session of the account ends.');
        $this->assertSame(1, (int) $pdo->query("SELECT COUNT(*) FROM user_auth_tokens WHERE user_id = {$otherId} AND revoked_at IS NULL")->fetchColumn(), 'Other accounts keep their sessions.');
        $this->assertNotNull($pdo->query('SELECT consumed_at FROM password_reset_codes')->fetchColumn(), 'The code is used up.');
        $this->assertSame(null, $pdo->query('SELECT email_verified_at FROM users WHERE id = ' . $userId)->fetchColumn(), 'Registration state is left alone.');

        try {
            $throttle->hit('user:' . $userId);
        } catch (HttpException $exception) {
            $this->assertTrue(false, 'The login pause must be lifted so the new password works right away.');
        }

        $again = $this->catchException(function () use ($reset, $code): void {
            $reset->confirm('pemilik@contoh.id', $code, 'PasswordKetiga3');
        });
        $this->assertTrue($again instanceof ValidationException, 'A code works only once.');
        $hash = (string) $pdo->query('SELECT password_hash FROM users WHERE id = ' . $userId)->fetchColumn();
        $this->assertTrue(password_verify(self::NEW_PASSWORD, $hash));
    }

    private function wrongCodeCountsAttemptsAndStopsAfterFive(): void
    {
        [$pdo, $reset, $mailer, $queue] = $this->make();
        $userId = $this->seller($pdo, 'pemilik@contoh.id');
        $reset->requestCode('pemilik@contoh.id');
        $queue->flush();
        $code = $this->codeFrom($mailer->sent[0]);
        $wrong = $code === '000000' ? '111111' : '000000';
        $confirm = function (string $value) use ($reset): Throwable {
            return $this->catchException(function () use ($reset, $value): void {
                $reset->confirm('pemilik@contoh.id', $value, self::NEW_PASSWORD);
            });
        };
        $attempts = static fn (): int => (int) $pdo->query('SELECT attempt_count FROM password_reset_codes')->fetchColumn();

        $first = $confirm($wrong);
        $this->assertTrue($first instanceof ValidationException);
        $this->assertSame(PasswordResetService::INVALID_CODE_MESSAGE, $first->errors()['code'] ?? null);
        $this->assertSame(1, $attempts());

        $short = $confirm('12');
        $this->assertSame(PasswordResetService::CODE_FORMAT_MESSAGE, $short->errors()['code'] ?? null);
        $this->assertSame(1, $attempts(), 'A code of the wrong length costs no attempt.');

        for ($i = 0; $i < 4; $i++) {
            $this->assertSame(PasswordResetService::INVALID_CODE_MESSAGE, $confirm($wrong)->errors()['code'] ?? null);
        }
        $this->assertSame(PasswordResetService::MAX_ATTEMPTS_PER_CODE, $attempts());

        $locked = $confirm($code);
        $this->assertTrue($locked instanceof ValidationException, 'After 5 wrong tries even the right code is refused.');
        $this->assertSame(PasswordResetService::INVALID_CODE_MESSAGE, $locked->errors()['code'] ?? null, 'Same message: no hint about the account.');
        $this->assertSame(PasswordResetService::MAX_ATTEMPTS_PER_CODE, $attempts(), 'A locked code is not counted further.');

        $hash = (string) $pdo->query('SELECT password_hash FROM users WHERE id = ' . $userId)->fetchColumn();
        $this->assertTrue(password_verify(self::OLD_PASSWORD, $hash), 'The password is unchanged.');
    }

    private function expiredCodeIsRefused(): void
    {
        [$pdo, $reset, $mailer, $queue] = $this->make();
        $userId = $this->seller($pdo, 'pemilik@contoh.id');
        $reset->requestCode('pemilik@contoh.id');
        $queue->flush();
        $code = $this->codeFrom($mailer->sent[0]);
        $pdo->exec("UPDATE password_reset_codes SET expires_at = '" . date('Y-m-d H:i:s', time() - 1) . "'");

        $expired = $this->catchException(function () use ($reset, $code): void {
            $reset->confirm('pemilik@contoh.id', $code, self::NEW_PASSWORD);
        });

        $this->assertTrue($expired instanceof ValidationException, 'An expired code is refused.');
        $this->assertSame(PasswordResetService::INVALID_CODE_MESSAGE, $expired->errors()['code'] ?? null);
        $this->assertSame(0, (int) $pdo->query('SELECT attempt_count FROM password_reset_codes')->fetchColumn());
        $hash = (string) $pdo->query('SELECT password_hash FROM users WHERE id = ' . $userId)->fetchColumn();
        $this->assertTrue(password_verify(self::OLD_PASSWORD, $hash));
    }

    private function resendWaitsForTheCooldownAndReplacesTheOldCode(): void
    {
        [$pdo, $reset, $mailer, $queue] = $this->make();
        $this->seller($pdo, 'pemilik@contoh.id');

        $first = $reset->requestCode('pemilik@contoh.id');
        $tooSoon = $reset->requestCode('pemilik@contoh.id');
        $queue->flush();

        $this->assertSame($first, $tooSoon, 'Asking again too soon gets the same answer, no error that reveals the account.');
        $this->assertSame(1, count($mailer->sent), 'No second email inside the cooldown.');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM password_reset_codes')->fetchColumn());
        $oldCode = $this->codeFrom($mailer->sent[0]);

        $this->age($pdo, PasswordResetService::RESEND_COOLDOWN_SECONDS + 1);
        $reset->requestCode('pemilik@contoh.id');
        $queue->flush();

        $this->assertSame(2, count($mailer->sent), 'After the cooldown a new code is sent.');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM password_reset_codes WHERE revoked_at IS NOT NULL')->fetchColumn(), 'The old code is revoked.');
        $newCode = $this->codeFrom($mailer->sent[1]);

        if ($newCode !== $oldCode) {
            $old = $this->catchException(function () use ($reset, $oldCode): void {
                $reset->confirm('pemilik@contoh.id', $oldCode, self::NEW_PASSWORD);
            });
            $this->assertTrue($old instanceof ValidationException, 'The previous code stops working once a new one is sent.');
        }

        $reset->confirm('pemilik@contoh.id', $newCode, self::NEW_PASSWORD);
        $this->assertTrue(password_verify(self::NEW_PASSWORD, (string) $pdo->query('SELECT password_hash FROM users')->fetchColumn()));
    }

    private function codesPerDayAreCapped(): void
    {
        [$pdo, $reset, $mailer, $queue] = $this->make();
        $this->seller($pdo, 'pemilik@contoh.id');

        for ($i = 0; $i < PasswordResetService::MAX_CODES_PER_DAY + 2; $i++) {
            $this->assertSame($reset->publicState(), $reset->requestCode('pemilik@contoh.id'));
            $this->age($pdo, PasswordResetService::RESEND_COOLDOWN_SECONDS + 1);
        }
        $queue->flush();

        $this->assertSame(PasswordResetService::MAX_CODES_PER_DAY, count($mailer->sent), 'At most 5 codes per account per 24 hours.');
        $this->assertSame(PasswordResetService::MAX_CODES_PER_DAY, (int) $pdo->query('SELECT COUNT(*) FROM password_reset_codes')->fetchColumn());

        // Lewat 24 jam batasnya pulih.
        $this->age($pdo, 86400);
        $reset->requestCode('pemilik@contoh.id');
        $queue->flush();
        $this->assertSame(PasswordResetService::MAX_CODES_PER_DAY + 1, count($mailer->sent));
    }

    private function mailFailureDoesNotChangeTheAnswer(): void
    {
        [$pdo, $reset, , $queue] = $this->make('Connection refused');
        $this->seller($pdo, 'pemilik@contoh.id');

        $this->assertSame($reset->publicState(), $reset->requestCode('pemilik@contoh.id'));
        $queue->flush();

        $this->assertSame('failed', $pdo->query('SELECT status FROM email_logs')->fetchColumn(), 'The failure is logged, not thrown.');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM password_reset_codes')->fetchColumn());
    }

    private function newPasswordFollowsTheRegistrationRules(): void
    {
        $validate = function (array $body): array {
            try {
                (new PasswordResetConfirmRequest(new Request('POST', '/api/auth/password-reset/confirm', '/api/auth/password-reset/confirm', [], $body)))->validate();
            } catch (ValidationException $exception) {
                return $exception->errors();
            }

            return [];
        };
        $base = ['email' => 'pemilik@contoh.id', 'code' => '123456'];

        $this->assertSame([], $validate($base + ['new_password' => 'abcdef', 'new_password_confirmation' => 'abcdef']), 'Six characters are enough, as at registration.');
        $this->assertSame('Password baru minimal 6 karakter.', $validate($base + ['new_password' => 'abcde', 'new_password_confirmation' => 'abcde'])['new_password'] ?? null);
        $this->assertSame('Konfirmasi password baru tidak sama.', $validate($base + ['new_password' => 'abcdef', 'new_password_confirmation' => 'abcdeg'])['new_password_confirmation'] ?? null);
    }

    private function seller(PDO $pdo, string $email, ?string $verifiedAt = '2026-01-01 00:00:00'): int
    {
        $userId = $this->user($pdo, 'seller', $email, $verifiedAt);
        $stmt = $pdo->prepare("INSERT INTO showrooms (user_id, slug, name, created_at) VALUES (:user_id, :slug, 'Toko Jaya Motor', '2026-01-01 00:00:00')");
        $stmt->execute(['user_id' => $userId, 'slug' => 'toko-' . $userId]);

        return $userId;
    }

    private function user(PDO $pdo, string $role, string $email, ?string $verifiedAt = '2026-01-01 00:00:00'): int
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (role, name, email, email_verified_at, password_hash, account_status, is_approved, created_at)
             VALUES (:role, 'Pemilik', :email, :verified_at, :password_hash, 'active', 1, '2026-01-01 00:00:00')"
        );
        $stmt->execute([
            'role' => $role,
            'email' => $email,
            'verified_at' => $verifiedAt,
            'password_hash' => password_hash(self::OLD_PASSWORD, PASSWORD_DEFAULT),
        ]);

        return (int) $pdo->lastInsertId();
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

    /** Moves every code back in time, as if it was sent $seconds ago. Open codes stay valid. */
    private function age(PDO $pdo, int $seconds): void
    {
        $update = $pdo->prepare('UPDATE password_reset_codes SET created_at = :created_at WHERE id = :id');

        foreach ($pdo->query('SELECT id, created_at FROM password_reset_codes')->fetchAll() as $row) {
            $update->execute([
                'created_at' => date('Y-m-d H:i:s', strtotime((string) $row['created_at']) - $seconds),
                'id' => $row['id'],
            ]);
        }
    }

    private function loginThrottle(): LoginThrottle
    {
        $dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'pb-password-reset-test-' . bin2hex(random_bytes(4));
        $this->throttleDirs[] = $dir;

        return new LoginThrottle($dir, 3, 900);
    }

    /**
     * @return array{0: PDO, 1: PasswordResetService, 2: object, 3: DeferredEmailQueue}
     */
    private function make(?string $mailFailure = null, ?LoginThrottle $loginThrottle = null): array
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
        $pdo->exec('CREATE TABLE password_reset_codes (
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

        $mailer = $this->fakeMailer($mailFailure);
        $queue = new DeferredEmailQueue($pdo, false);
        $reset = new PasswordResetService(
            $pdo,
            new PasswordResetCodeRepository($pdo),
            new AuthUserRepository($pdo),
            new UserRepository($pdo),
            new AuthTokenRepository($pdo),
            new PasswordResetEmailService(new EmailDispatchService($mailer, new EmailLogRepository($pdo))),
            $queue,
            $loginThrottle
        );

        return [$pdo, $reset, $mailer, $queue];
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
