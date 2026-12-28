<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailException;
use App\Infrastructure\Mail\MailMessage;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\EmailVerificationCodeRepository;
use App\Modules\Auth\Repositories\RegistrationEmailCodeRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\EmailVerificationService;
use App\Modules\Auth\Services\RegistrationEmailVerificationService;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\EmailVerificationEmailService;
use App\Modules\Email\Services\RegistrationEmailCodeEmailService;
use App\Modules\Email\Services\ShowroomRegistrationEmailService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use Tests\TestCase;
use Throwable;

/**
 * Tombol "Verifikasi" di kolom Email formulir Daftar Showroom (keputusan
 * pemilik produk 2026-12-17): email diverifikasi dengan kode 6 angka sebelum
 * akunnya dibuat, lalu pendaftaran membawa token verifikasinya dan akunnya
 * langsung tersimpan sebagai terkonfirmasi.
 */
class RegistrationEmailVerificationTest extends TestCase
{
    private const PASSWORD = 'RahasiaKu123';

    public function run(): void
    {
        $this->codeGoesOnlyToAnEmailThatCanRegister();
        $this->codeEmailCarriesNothingTypedInTheForm();
        $this->marketingSignupCodeEmailSpeaksOfMarketing();
        $this->resendWaitsForTheCooldownAndRevokesTheOldCode();
        $this->oneEmailGetsAtMostFiveCodesADay();
        $this->verifyButtonReusesAValidCodeWithoutANewEmail();
        $this->dailyLimitStillOpensTheLastValidCode();
        $this->wrongCodeCountsDownThenLocksTheCode();
        $this->expiredCodeIsRejected();
        $this->rightCodeIssuesATokenForAVerifiedRegistrationWithASession();
        $this->tokenWorksOnlyOnce();
        $this->tokenIsBoundToItsEmail();
        $this->expiredTokenIsRejected();
        $this->failedRegistrationKeepsTheTokenUnused();
        $this->emailCaseDoesNotMatter();
        $this->registrationWithoutATokenStillWaitsForTheEmailCode();
        $this->oldRowsArePrunedWhenANewCodeIsMade();
    }

    private function codeGoesOnlyToAnEmailThatCanRegister(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $this->seedUser($pdo, 'sudah@contoh.id');

        $exception = $this->catchException(function () use ($auth): void {
            $auth->sendRegistrationEmailCode('sudah@contoh.id');
        });
        $this->assertTrue($exception instanceof ValidationException, 'A registered email gets no code.');
        $this->assertSame(true, $exception->meta()['email_unavailable'] ?? null);
        $this->assertSame(0, count($mailer->sent), 'Nothing is sent to a registered email.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM registration_email_codes')->fetchColumn());

        $state = $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $this->assertSame(true, $state['sent'] ?? null);
        $this->assertSame(60, $state['resend_after_seconds'] ?? null);
        $this->assertSame(1800, $state['code_expires_in_seconds'] ?? null);
        $this->assertSame(1, count($mailer->sent));

        $message = $mailer->sent[0];
        $code = $this->codeFrom($message);
        $this->assertSame('pemilik@contoh.id', $message->toAddress());
        $this->assertSame(RegistrationEmailCodeEmailService::SUBJECT, $message->subject());
        $this->assertTrue(strpos($message->subject(), $code) === false, 'The code must not be in the subject (it is logged).');

        $row = $pdo->query('SELECT * FROM registration_email_codes LIMIT 1')->fetch();
        $this->assertTrue(strpos((string) $row['code_hash'], $code) === false, 'Only a hash of the code is stored.');
        $this->assertTrue(! array_key_exists('code', $state) && strpos(json_encode($state), $code) === false, 'The response never carries the code.');

        $log = $pdo->query('SELECT * FROM email_logs LIMIT 1')->fetch();
        $this->assertSame(RegistrationEmailCodeEmailService::TEMPLATE_KEY, $log['template_key']);
        $this->assertSame('registration_email_code', $log['source_type']);
        $this->assertSame(null, $log['user_id']);
    }

    private function codeEmailCarriesNothingTypedInTheForm(): void
    {
        [, $auth, $mailer] = $this->make();
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $body = $mailer->sent[0]->textBody() . $mailer->sent[0]->htmlBody();

        $this->assertTrue(strpos($body, 'Halo Bapak/Ibu') !== false, 'No name from the form in the greeting.');
        $this->assertTrue(strpos($body, 'Toko Jaya Motor') === false);
    }

    /**
     * Daftar Marketing (2026-12-28) memakai kode yang sama, tetapi emailnya
     * berbicara tentang pendaftaran Marketing, bukan showroom.
     */
    private function marketingSignupCodeEmailSpeaksOfMarketing(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->sendRegistrationEmailCode('calon@contoh.id', true, RegistrationEmailCodeEmailService::PURPOSE_MARKETING);
        $message = $mailer->sent[0];
        $body = $message->textBody() . $message->htmlBody();

        $this->assertSame(RegistrationEmailCodeEmailService::MARKETING_SUBJECT, $message->subject());
        $this->assertTrue(strpos($body, 'formulir pendaftaran Marketing showroom') !== false, 'The body names the Marketing form.');
        $this->assertTrue(strpos($body, 'mendaftar menjadi Marketing showroom') !== false);
        $this->assertTrue(stripos($body, 'mendaftarkan showroom') === false, 'No showroom-signup wording.');
        $this->assertSame(1, count($mailer->sent));
        $this->assertSame(RegistrationEmailCodeEmailService::TEMPLATE_KEY, $pdo->query('SELECT template_key FROM email_logs LIMIT 1')->fetchColumn());

        // Tanpa purpose tetap kata-kata Daftar Showroom.
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $this->assertSame(RegistrationEmailCodeEmailService::SUBJECT, $mailer->sent[1]->subject());
    }

    private function resendWaitsForTheCooldownAndRevokesTheOldCode(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $oldCode = $this->codeFrom($mailer->sent[0]);

        $exception = $this->catchException(function () use ($auth): void {
            $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        });
        $this->assertTrue($exception instanceof ValidationException);
        $wait = (int) ($exception->meta()['resend_after_seconds'] ?? 0);
        $this->assertTrue($wait > 0 && $wait <= 60, 'The page learns how long to wait.');
        $this->assertSame(1800 - 60 + $wait, $exception->meta()['code_expires_in_seconds'] ?? null, 'The page learns how long the sent code still lasts.');
        $this->assertSame(1, count($mailer->sent));

        $this->age($pdo, 61);
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $newCode = $this->codeFrom($mailer->sent[1]);

        if ($oldCode !== $newCode) {
            $old = $this->catchException(function () use ($auth, $oldCode): void {
                $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $oldCode);
            });
            $this->assertTrue($old instanceof ValidationException, 'The replaced code no longer works.');
        }

        $result = $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $newCode);
        $this->assertSame(64, strlen((string) ($result['verification_token'] ?? '')));
    }

    private function oneEmailGetsAtMostFiveCodesADay(): void
    {
        [$pdo, $auth, $mailer] = $this->make();

        for ($i = 0; $i < RegistrationEmailVerificationService::MAX_CODES_PER_DAY; $i++) {
            $auth->sendRegistrationEmailCode('pemilik@contoh.id');
            $this->age($pdo, 61);
        }

        $exception = $this->catchException(function () use ($auth): void {
            $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        });
        $this->assertTrue($exception instanceof ValidationException);
        $this->assertSame(true, $exception->meta()['resend_limit_reached'] ?? null);
        $this->assertSame(RegistrationEmailVerificationService::MAX_CODES_PER_DAY, count($mailer->sent));

        // Another address is not held back by this one.
        $auth->sendRegistrationEmailCode('lain@contoh.id');
        $this->assertSame(RegistrationEmailVerificationService::MAX_CODES_PER_DAY + 1, count($mailer->sent));
    }

    /**
     * Tombol "Verifikasi" (reuse_valid_code): selama kode terakhir masih bisa
     * dipakai, tidak ada email baru -- juga dari tab atau perangkat lain.
     */
    private function verifyButtonReusesAValidCodeWithoutANewEmail(): void
    {
        [$pdo, $auth, $mailer] = $this->make();

        $first = $auth->sendRegistrationEmailCode('pemilik@contoh.id', true);
        $this->assertSame(true, $first['sent'] ?? null);
        $this->assertSame(false, $first['reused'] ?? false, 'With no code yet the button sends the first one.');
        $this->assertSame(1, count($mailer->sent));
        $code = $this->codeFrom($mailer->sent[0]);

        $this->age($pdo, 120);
        $again = $auth->sendRegistrationEmailCode('pemilik@contoh.id', true);
        $this->assertSame(true, $again['reused'] ?? null);
        $this->assertSame(1, count($mailer->sent), 'No new email while the last code is still valid.');
        $left = (int) ($again['code_expires_in_seconds'] ?? 0);
        $this->assertTrue($left > 1700 && $left <= 1800, 'The page learns how long the code still lasts.');
        $this->assertSame(0, $again['resend_after_seconds'] ?? null);
        $this->assertTrue(! array_key_exists('code', $again) && strpos((string) json_encode($again), $code) === false, 'The response never carries the code.');

        // "Kirim ulang kode" (without the flag) still makes a new code.
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $this->assertSame(2, count($mailer->sent));

        // An expired code is not reused.
        $pdo->exec("UPDATE registration_email_codes SET expires_at = '2000-01-01 00:00:00'");
        $this->age($pdo, 120);
        $afterExpiry = $auth->sendRegistrationEmailCode('pemilik@contoh.id', true);
        $this->assertSame(false, $afterExpiry['reused'] ?? false);
        $this->assertSame(3, count($mailer->sent));

        // Nor is a code locked by wrong tries.
        $pdo->exec('UPDATE registration_email_codes SET attempt_count = ' . RegistrationEmailVerificationService::MAX_ATTEMPTS_PER_CODE);
        $this->age($pdo, 120);
        $afterLock = $auth->sendRegistrationEmailCode('pemilik@contoh.id', true);
        $this->assertSame(false, $afterLock['reused'] ?? false);
        $this->assertSame(4, count($mailer->sent));
    }

    /**
     * Batas 5 kode sehari tidak menahan kode terakhir yang masih berlaku:
     * tombol "Verifikasi" tetap membuka popupnya.
     */
    private function dailyLimitStillOpensTheLastValidCode(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        for ($i = 0; $i < RegistrationEmailVerificationService::MAX_CODES_PER_DAY; $i++) {
            $auth->sendRegistrationEmailCode('pemilik@contoh.id');
            $this->age($pdo, 61);
        }

        $state = $auth->sendRegistrationEmailCode('pemilik@contoh.id', true);
        $this->assertSame(true, $state['reused'] ?? null, 'The button reuses the last code instead of being refused.');
        $this->assertSame(RegistrationEmailVerificationService::MAX_CODES_PER_DAY, count($mailer->sent));

        $refused = $this->catchException(function () use ($auth): void {
            $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        });
        $this->assertTrue($refused instanceof ValidationException, '"Kirim ulang kode" is refused past the limit.');
        $this->assertSame(true, $refused->meta()['resend_limit_reached'] ?? null);
        $this->assertSame(true, $refused->meta()['code_sent'] ?? null);
        $this->assertTrue((int) ($refused->meta()['code_expires_in_seconds'] ?? 0) > 0);
        $this->assertTrue(strpos($refused->getMessage(), 'Gunakan kode terakhir') !== false);

        $pdo->exec("UPDATE registration_email_codes SET expires_at = '2000-01-01 00:00:00'");
        $expired = $this->catchException(function () use ($auth): void {
            $auth->sendRegistrationEmailCode('pemilik@contoh.id', true);
        });
        $this->assertTrue($expired instanceof ValidationException);
        $this->assertSame(false, $expired->meta()['code_sent'] ?? null);
        $this->assertTrue(strpos($expired->getMessage(), 'Gunakan kode terakhir') === false, 'No promise of a code that no longer works.');
        $this->assertTrue(strpos($expired->getMessage(), 'Coba lagi besok') !== false);
        $this->assertSame(RegistrationEmailVerificationService::MAX_CODES_PER_DAY, count($mailer->sent));
    }

    private function wrongCodeCountsDownThenLocksTheCode(): void
    {
        [, $auth, $mailer] = $this->make();
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $code = $this->codeFrom($mailer->sent[0]);
        $wrong = $code === '000000' ? '111111' : '000000';

        $first = $this->catchException(function () use ($auth, $wrong): void {
            $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $wrong);
        });
        $this->assertTrue($first instanceof ValidationException);
        $this->assertTrue(strpos($first->getMessage(), 'Sisa 4') !== false, 'The page tells how many tries are left.');

        for ($i = 1; $i < RegistrationEmailVerificationService::MAX_ATTEMPTS_PER_CODE; $i++) {
            $this->catchException(function () use ($auth, $wrong): void {
                $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $wrong);
            });
        }

        $locked = $this->catchException(function () use ($auth, $code): void {
            $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $code);
        });
        $this->assertTrue($locked instanceof ValidationException, 'After 5 wrong tries even the right code is refused.');
        $this->assertSame(true, $locked->meta()['code_needs_resend'] ?? null);
    }

    private function expiredCodeIsRejected(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->sendRegistrationEmailCode('pemilik@contoh.id');
        $code = $this->codeFrom($mailer->sent[0]);
        $pdo->exec("UPDATE registration_email_codes SET expires_at = '2000-01-01 00:00:00'");

        $exception = $this->catchException(function () use ($auth, $code): void {
            $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $code);
        });
        $this->assertTrue($exception instanceof ValidationException);
        $this->assertSame(true, $exception->meta()['code_needs_resend'] ?? null);
    }

    private function rightCodeIssuesATokenForAVerifiedRegistrationWithASession(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $token = $this->verify($auth, $mailer, 'pemilik@contoh.id');

        $row = $pdo->query('SELECT * FROM registration_email_codes LIMIT 1')->fetch();
        $this->assertTrue($row['verified_at'] !== null);
        $this->assertTrue($row['token_hash'] !== $token && strpos((string) $row['token_hash'], $token) === false, 'Only a hash of the token is stored.');

        $result = $auth->register($this->sellerPayload('pemilik@contoh.id', $token));
        $this->assertTrue(! isset($result['email_verification']), 'No second code after registering.');
        $this->assertTrue(is_array($result['remember_token'] ?? null), 'The new owner is signed in right away.');

        $user = $pdo->query('SELECT * FROM users LIMIT 1')->fetch();
        $this->assertTrue($user['email_verified_at'] !== null, 'The account is saved as confirmed.');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM user_auth_tokens')->fetchColumn());
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM email_verification_codes')->fetchColumn(), 'The old after-registration code is not sent.');
        $this->assertTrue($pdo->query('SELECT used_at FROM registration_email_codes LIMIT 1')->fetchColumn() !== null);

        $templates = $pdo->query('SELECT template_key FROM email_logs ORDER BY id')->fetchAll(PDO::FETCH_COLUMN);
        $this->assertSame([RegistrationEmailCodeEmailService::TEMPLATE_KEY, 'showroom_registration_received'], $templates);

        // Login works with the password from the form.
        $login = $auth->login(['email' => 'pemilik@contoh.id', 'password' => self::PASSWORD]);
        $this->assertSame('pemilik@contoh.id', $login['user']['email'] ?? null);
    }

    private function tokenWorksOnlyOnce(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $token = $this->verify($auth, $mailer, 'pemilik@contoh.id');
        $auth->register($this->sellerPayload('pemilik@contoh.id', $token));
        $pdo->exec('DELETE FROM showrooms');
        $pdo->exec('DELETE FROM users');

        $exception = $this->catchException(function () use ($auth, $token): void {
            $auth->register($this->sellerPayload('pemilik@contoh.id', $token, 'Toko Kedua'));
        });
        $this->assertTrue($exception instanceof ValidationException);
        $this->assertSame(true, $exception->meta()['email_verification_token_invalid'] ?? null);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());
    }

    private function tokenIsBoundToItsEmail(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $token = $this->verify($auth, $mailer, 'pemilik@contoh.id');

        $exception = $this->catchException(function () use ($auth, $token): void {
            $auth->register($this->sellerPayload('orang.lain@contoh.id', $token));
        });
        $this->assertTrue($exception instanceof ValidationException, 'A token for one email cannot confirm another.');
        $this->assertSame(RegistrationEmailVerificationService::TOKEN_INVALID_MESSAGE, $exception->errors()['email'] ?? null);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());

        $made = $this->catchException(function () use ($auth): void {
            $auth->register($this->sellerPayload('pemilik@contoh.id', str_repeat('a', 64)));
        });
        $this->assertTrue($made instanceof ValidationException, 'A made-up token is refused.');
    }

    private function expiredTokenIsRejected(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $token = $this->verify($auth, $mailer, 'pemilik@contoh.id');
        $pdo->exec("UPDATE registration_email_codes SET token_expires_at = '2000-01-01 00:00:00'");

        $exception = $this->catchException(function () use ($auth, $token): void {
            $auth->register($this->sellerPayload('pemilik@contoh.id', $token));
        });
        $this->assertTrue($exception instanceof ValidationException);
        $this->assertSame(true, $exception->meta()['email_verification_token_invalid'] ?? null);
    }

    private function failedRegistrationKeepsTheTokenUnused(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $token = $this->verify($auth, $mailer, 'pemilik@contoh.id');
        $pdo->exec("CREATE TRIGGER showroom_gagal BEFORE INSERT ON showrooms WHEN NEW.name = 'Gagal' BEGIN SELECT RAISE(ABORT, 'gagal'); END");

        $this->catchException(function () use ($auth, $token): void {
            $auth->register($this->sellerPayload('pemilik@contoh.id', $token, 'Gagal'));
        });
        $this->assertSame(null, $pdo->query('SELECT used_at FROM registration_email_codes LIMIT 1')->fetchColumn(), 'The failed registration rolled the token back.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());

        $result = $auth->register($this->sellerPayload('pemilik@contoh.id', $token));
        $this->assertTrue(is_array($result['remember_token'] ?? null), 'The same token still registers once.');
    }

    private function emailCaseDoesNotMatter(): void
    {
        [$pdo, $auth, $mailer] = $this->make();
        $auth->sendRegistrationEmailCode('  Pemilik@Contoh.ID ');
        $code = $this->codeFrom($mailer->sent[0]);
        $result = $auth->confirmRegistrationEmailCode('pemilik@contoh.id', $code);

        $auth->register($this->sellerPayload('PEMILIK@contoh.id', (string) $result['verification_token']));
        $this->assertTrue($pdo->query('SELECT email_verified_at FROM users LIMIT 1')->fetchColumn() !== null);
    }

    private function registrationWithoutATokenStillWaitsForTheEmailCode(): void
    {
        [$pdo, $auth] = $this->make();
        $result = $auth->register($this->sellerPayload('pemilik@contoh.id', null));

        $this->assertSame(true, $result['email_verification']['required'] ?? null, 'Without a token the old code step stays.');
        $this->assertSame(null, $result['remember_token'] ?? null);
        $this->assertSame(null, $pdo->query('SELECT email_verified_at FROM users LIMIT 1')->fetchColumn());
    }

    private function oldRowsArePrunedWhenANewCodeIsMade(): void
    {
        [$pdo, $auth] = $this->make();
        $auth->sendRegistrationEmailCode('lama@contoh.id');
        $this->age($pdo, 31 * 86400);
        $auth->sendRegistrationEmailCode('baru@contoh.id');

        $emails = $pdo->query('SELECT email FROM registration_email_codes')->fetchAll(PDO::FETCH_COLUMN);
        $this->assertSame(['baru@contoh.id'], $emails, 'Emails of people who never registered are not kept.');
    }

    private function verify(AuthService $auth, object $mailer, string $email): string
    {
        $auth->sendRegistrationEmailCode($email);
        $code = $this->codeFrom($mailer->sent[count($mailer->sent) - 1]);
        $result = $auth->confirmRegistrationEmailCode($email, $code);

        return (string) $result['verification_token'];
    }

    private function sellerPayload(string $email, ?string $token, string $showroomName = 'Toko Jaya Motor'): array
    {
        $payload = [
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => $email,
            'password' => self::PASSWORD,
            'showroom' => ['name' => $showroomName, 'slug' => $showroomName, 'city_name' => 'Surabaya'],
        ];

        if ($token !== null) {
            $payload['email_verification_token'] = $token;
        }

        return $payload;
    }

    private function seedUser(PDO $pdo, string $email): void
    {
        $stmt = $pdo->prepare("INSERT INTO users (role, name, email, password_hash, account_status, is_approved, created_at)
            VALUES ('seller', 'Ada', :email, 'x', 'active', 1, :now)");
        $stmt->execute(['email' => $email, 'now' => date('Y-m-d H:i:s')]);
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

    /** Moves every code back in time, as if it was made $seconds ago. */
    private function age(PDO $pdo, int $seconds): void
    {
        $rows = $pdo->query('SELECT id, created_at FROM registration_email_codes')->fetchAll();
        $update = $pdo->prepare('UPDATE registration_email_codes SET created_at = :created_at WHERE id = :id');

        foreach ($rows as $row) {
            $update->execute([
                'created_at' => date('Y-m-d H:i:s', strtotime((string) $row['created_at']) - $seconds),
                'id' => $row['id'],
            ]);
        }
    }

    /**
     * @return array{0: PDO, 1: AuthService, 2: object}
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
        $pdo->exec('CREATE TABLE registration_email_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            code_hash TEXT NOT NULL,
            attempt_count INTEGER NOT NULL DEFAULT 0,
            expires_at TEXT NOT NULL,
            verified_at TEXT NULL,
            token_hash TEXT NULL UNIQUE,
            token_expires_at TEXT NULL,
            used_at TEXT NULL,
            revoked_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NULL
        )');

        $mailer = $this->fakeMailer($mailFailure);
        $dispatcher = new EmailDispatchService($mailer, new EmailLogRepository($pdo));
        $users = new AuthUserRepository($pdo);
        $auth = new AuthService(
            $pdo,
            $users,
            new AuthTokenRepository($pdo),
            new ShowroomRepository($pdo),
            new ShowroomRegistrationEmailService($dispatcher),
            null,
            new EmailVerificationService(new EmailVerificationCodeRepository($pdo), $users, new EmailVerificationEmailService($dispatcher)),
            new RegistrationEmailVerificationService(new RegistrationEmailCodeRepository($pdo), new RegistrationEmailCodeEmailService($dispatcher))
        );

        return [$pdo, $auth, $mailer];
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
