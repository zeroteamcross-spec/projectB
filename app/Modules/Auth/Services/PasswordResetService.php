<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\PasswordResetCodeRepository;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\Email\Services\PasswordResetEmailService;
use App\Modules\Users\Repositories\UserRepository;
use PDO;
use Throwable;

/**
 * Lupa password untuk pemilik showroom: kode 6 angka dikirim ke email akun,
 * lalu kode itu ditukar dengan password baru.
 *
 * Hanya role seller. Pembeli masuk dengan Google, password marketing dan staf
 * diatur pemilik showroom-nya, dan akun admin sengaja tidak diberi jalan ini.
 *
 * Tidak boleh ada jawaban yang membedakan "email ini akun showroom" dari
 * "email ini tidak terdaftar":
 * - meminta kode selalu dijawab dengan kalimat dan data yang sama. Jeda kirim
 *   ulang dan batas harian diterapkan diam-diam, dan emailnya baru dikirim
 *   setelah respons selesai, supaya lama respons juga tidak membedakannya;
 * - semua kode yang ditolak (tidak ada, salah, kedaluwarsa, sudah 5 kali
 *   salah) mendapat pesan yang sama. Sisa percobaan sengaja tidak disebut:
 *   email yang bukan akun showroom tidak punya hitungan untuk ditiru.
 *
 * Batasnya sama dengan konfirmasi email pendaftaran (EmailVerificationService):
 * kode berlaku 30 menit, 5 percobaan per kode, kirim ulang paling cepat 60
 * detik. Satu akun paling banyak menerima 5 kode per 24 jam.
 */
class PasswordResetService
{
    public const CODE_LENGTH = 6;

    public const CODE_TTL_SECONDS = 1800;

    public const MAX_ATTEMPTS_PER_CODE = 5;

    public const RESEND_COOLDOWN_SECONDS = 60;

    public const MAX_CODES_PER_DAY = 5;

    private const CODE_LIMIT_WINDOW_SECONDS = 86400;

    public const REQUEST_MESSAGE = 'Jika email ini terdaftar sebagai akun showroom, kode sudah kami kirim.';

    public const CODE_FORMAT_MESSAGE = 'Masukkan 6 angka kode dari email.';

    public const INVALID_CODE_MESSAGE = 'Kode salah atau sudah tidak berlaku. Periksa lagi kode di email terbaru dari kami, '
        . 'atau tekan "Kirim ulang kode" untuk meminta kode baru.';

    public const SUCCESS_MESSAGE = 'Password berhasil diganti. Silakan masuk dengan password baru.';

    private PDO $pdo;

    private PasswordResetCodeRepository $codes;

    private AuthUserRepository $users;

    private UserRepository $passwords;

    private AuthTokenRepository $tokens;

    private ?PasswordResetEmailService $emails;

    private ?DeferredEmailQueue $queue;

    private ?LoginThrottle $loginThrottle;

    public function __construct(
        PDO $pdo,
        PasswordResetCodeRepository $codes,
        AuthUserRepository $users,
        UserRepository $passwords,
        AuthTokenRepository $tokens,
        ?PasswordResetEmailService $emails = null,
        ?DeferredEmailQueue $queue = null,
        ?LoginThrottle $loginThrottle = null
    ) {
        $this->pdo = $pdo;
        $this->codes = $codes;
        $this->users = $users;
        $this->passwords = $passwords;
        $this->tokens = $tokens;
        $this->emails = $emails;
        $this->queue = $queue;
        $this->loginThrottle = $loginThrottle;
    }

    /** Akun yang boleh memakai lupa password: pemilik showroom saja. */
    public static function canReset(array $user): bool
    {
        return ($user['role'] ?? null) === 'seller';
    }

    /**
     * Mengirim kode bila email ini milik akun pemilik showroom. Jawabannya
     * selalu sama, ada akun atau tidak.
     */
    public function requestCode(string $email): array
    {
        $email = trim($email);
        $user = $email !== '' ? $this->users->findByEmail($email) : null;

        if ($user !== null && self::canReset($user)) {
            // Kegagalan di sini hanya terjadi untuk akun showroom, jadi tidak
            // boleh terlihat berbeda dari email yang tidak terdaftar.
            try {
                $this->issue($user);
            } catch (Throwable $exception) {
                error_log(sprintf('[auth] kode lupa password untuk user #%d gagal dibuat: %s', (int) $user['id'], $exception->getMessage()));
            }
        }

        return $this->publicState();
    }

    /**
     * Kode cocok: password diganti, kode habis dipakai, dan semua sesi akun
     * itu diakhiri. Tidak membuat sesi baru: pemilik masuk lagi dengan
     * password barunya. Status konfirmasi email pendaftaran tidak disentuh.
     */
    public function confirm(string $email, string $code, string $newPassword): void
    {
        $code = preg_replace('/\D+/', '', $code) ?? '';

        if (strlen($code) !== self::CODE_LENGTH) {
            throw new ValidationException(['code' => self::CODE_FORMAT_MESSAGE], self::CODE_FORMAT_MESSAGE);
        }

        $email = trim($email);
        $user = $email !== '' ? $this->users->findByEmail($email) : null;
        $row = $user !== null && self::canReset($user) ? $this->codes->latestOpen((int) $user['id']) : null;
        $now = time();
        $nowText = date('Y-m-d H:i:s', $now);

        if ($row === null || strtotime((string) $row['expires_at']) <= $now) {
            throw $this->invalidCode();
        }

        $userId = (int) $user['id'];

        if (! $this->codes->reserveAttempt((int) $row['id'], self::MAX_ATTEMPTS_PER_CODE, $nowText)) {
            throw $this->invalidCode();
        }

        if (! hash_equals((string) $row['code_hash'], $this->hash($userId, $code))) {
            throw $this->invalidCode();
        }

        $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);

        try {
            $this->pdo->beginTransaction();

            // Dua permintaan dengan kode benar yang datang bersamaan: hanya
            // yang berhasil memakai kodenya yang boleh mengganti password.
            if (! $this->codes->consume((int) $row['id'], $nowText)) {
                throw $this->invalidCode();
            }

            $this->passwords->updatePasswordHash($userId, $passwordHash);
            // Termasuk sesi orang yang mungkin sudah memegang password lama.
            $this->tokens->revokeByUserId($userId);

            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        // Pemilik yang lupa password biasanya sudah beberapa kali salah
        // memasukkannya. Jeda login karena itu dihapus, supaya password baru
        // langsung bisa dipakai.
        if ($this->loginThrottle !== null) {
            $this->loginThrottle->clear('user:' . $userId);
        }
    }

    /**
     * Data yang sama untuk setiap permintaan kode, supaya jawabannya tidak
     * membocorkan apakah emailnya terdaftar.
     */
    public function publicState(): array
    {
        return [
            'code_length' => self::CODE_LENGTH,
            'code_ttl_minutes' => intdiv(self::CODE_TTL_SECONDS, 60),
            'resend_after_seconds' => self::RESEND_COOLDOWN_SECONDS,
        ];
    }

    /**
     * Kode baru mencabut kode lama yang masih terbuka. Selama jeda kirim
     * ulang, atau setelah batas harian tercapai, tidak ada kode baru: kode
     * terakhir di email tetap berlaku sampai waktunya habis.
     */
    private function issue(array $user): void
    {
        $userId = (int) $user['id'];
        $now = time();

        if ($this->secondsUntilResend($userId, $now) > 0) {
            return;
        }

        $windowStart = date('Y-m-d H:i:s', $now - self::CODE_LIMIT_WINDOW_SECONDS);

        if ($this->codes->countSince($userId, $windowStart) >= self::MAX_CODES_PER_DAY) {
            error_log(sprintf('[auth] user #%d sudah menerima %d kode lupa password dalam 24 jam; permintaan baru diabaikan.', $userId, self::MAX_CODES_PER_DAY));

            return;
        }

        $code = $this->generateCode();
        $nowText = date('Y-m-d H:i:s', $now);
        $expiresAt = date('Y-m-d H:i:s', $now + self::CODE_TTL_SECONDS);

        $this->codes->revokeOpen($userId, $nowText);
        $codeId = $this->codes->create($userId, (string) ($user['email'] ?? ''), $this->hash($userId, $code), $expiresAt, $nowText);

        $this->send($user, $code, $expiresAt, $codeId);
    }

    /**
     * Kode selalu dikirim ke alamat yang tersimpan di akun, bukan ke teks
     * yang diketik. Dengan antrean, email baru dikirim setelah respons
     * selesai. Kegagalan kirim hanya dicatat (email_logs / error_log).
     */
    private function send(array $user, string $code, string $expiresAt, int $codeId): void
    {
        if ($this->emails === null) {
            return;
        }

        $emails = $this->emails;
        $users = $this->users;
        $ttlMinutes = intdiv(self::CODE_TTL_SECONDS, 60);
        $job = static function () use ($emails, $users, $user, $code, $expiresAt, $ttlMinutes, $codeId): void {
            $showroom = $users->findShowroomSummaryByUserId((int) ($user['id'] ?? 0));
            $emails->sendCode($user, (string) ($showroom['name'] ?? ''), $code, $expiresAt, $ttlMinutes, $codeId);
        };

        if ($this->queue !== null) {
            $this->queue->defer($job);

            return;
        }

        try {
            $job();
        } catch (Throwable $exception) {
            error_log(sprintf('[email] kode lupa password untuk user #%d gagal dikirim: %s', (int) ($user['id'] ?? 0), $exception->getMessage()));
        }
    }

    private function secondsUntilResend(int $userId, int $now): int
    {
        $latest = $this->codes->latest($userId);
        $createdAt = $latest !== null ? strtotime((string) $latest['created_at']) : false;

        if ($createdAt === false) {
            return 0;
        }

        return max(0, $createdAt + self::RESEND_COOLDOWN_SECONDS - $now);
    }

    private function invalidCode(): ValidationException
    {
        return new ValidationException(['code' => self::INVALID_CODE_MESSAGE], self::INVALID_CODE_MESSAGE);
    }

    private function generateCode(): string
    {
        return str_pad((string) random_int(0, 999999), self::CODE_LENGTH, '0', STR_PAD_LEFT);
    }

    private function hash(int $userId, string $code): string
    {
        return hash('sha256', 'password-reset|' . $userId . '|' . $code);
    }
}
