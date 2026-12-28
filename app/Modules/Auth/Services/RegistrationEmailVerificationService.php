<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Repositories\RegistrationEmailCodeRepository;
use App\Modules\Email\Services\RegistrationEmailCodeEmailService;
use Throwable;

/**
 * Verifikasi email dari tombol "Verifikasi" di formulir Daftar Showroom,
 * SEBELUM akunnya dibuat (keputusan pemilik produk 2026-12-17):
 * - tombolnya hanya aktif untuk email yang bisa dipakai mendaftar, dan server
 *   memeriksanya lagi (AuthService::sendRegistrationEmailCode());
 * - kode 6 angka berlaku 30 menit dan boleh dicoba 5 kali, kirim ulang paling
 *   cepat 60 detik, dan satu email paling banyak menerima 5 kode per 24 jam.
 *   Batas per alamat IP ada di controller (RegistrationEmailCodeSendThrottle
 *   dan RegistrationEmailCodeConfirmThrottle). Bersama-sama batas ini menahan
 *   formulir dipakai untuk membanjiri email orang lain atau menebak kode;
 * - kode cocok menerbitkan token acak 256-bit untuk halaman itu. Token hanya
 *   berlaku untuk email yang sama, 1 jam, dan sekali pakai: register()
 *   memakainya di dalam transaksi pendaftarannya (useToken()).
 */
class RegistrationEmailVerificationService
{
    public const CODE_LENGTH = 6;

    public const CODE_TTL_SECONDS = 1800;

    public const MAX_ATTEMPTS_PER_CODE = 5;

    public const RESEND_COOLDOWN_SECONDS = 60;

    public const MAX_CODES_PER_DAY = 5;

    public const TOKEN_TTL_SECONDS = 3600;

    private const CODE_LIMIT_WINDOW_SECONDS = 86400;

    private const RETENTION_SECONDS = 2592000;

    public const TOKEN_INVALID_MESSAGE = 'Verifikasi email ini sudah tidak berlaku. Tekan "Verifikasi" untuk meminta kode baru.';

    private RegistrationEmailCodeRepository $codes;

    private ?RegistrationEmailCodeEmailService $emails;

    public function __construct(RegistrationEmailCodeRepository $codes, ?RegistrationEmailCodeEmailService $emails = null)
    {
        $this->codes = $codes;
        $this->emails = $emails;
    }

    public static function normalizeEmail(string $email): string
    {
        return strtolower(trim($email));
    }

    /**
     * Membuat dan mengirim kode baru. Kode lama yang belum dipakai dicabut.
     * Kegagalan kirim tidak melempar exception: hasilnya dilaporkan lewat
     * 'sent', dan pendaftar bisa meminta kode lagi setelah jedanya.
     *
     * $reuseValidCode (tombol "Verifikasi" di kolom Email): selama kode
     * terakhir masih bisa dipakai, tidak ada email baru; jawabannya keadaan
     * kode itu ('reused' => true), supaya halaman cukup membuka popup kodenya
     * -- juga di tab atau perangkat lain, dan juga saat batas harian sudah
     * tercapai. Kode baru hanya lewat "Kirim ulang kode" (tanpa flag ini).
     */
    public function send(string $email, bool $reuseValidCode = false, string $purpose = RegistrationEmailCodeEmailService::PURPOSE_SHOWROOM): array
    {
        $email = self::normalizeEmail($email);
        $now = time();

        $valid = $this->usableCode($email, $now);
        if ($reuseValidCode && $valid !== null) {
            return [
                'email' => $email,
                // Status kirim email aslinya tidak disimpan; bila emailnya
                // tidak sampai, "Kirim ulang kode" di popup tetap tersedia.
                'sent' => true,
                'reused' => true,
                'code_length' => self::CODE_LENGTH,
                'code_ttl_minutes' => intdiv(self::CODE_TTL_SECONDS, 60),
                'code_expires_at' => (string) $valid['expires_at'],
                'code_expires_in_seconds' => $this->secondsLeft($valid, $now),
                'resend_after_seconds' => $this->secondsUntilResend($email, $now),
            ];
        }

        $wait = $this->secondsUntilResend($email, $now);

        if ($wait > 0) {
            $message = sprintf('Kode sudah dikirim ke email ini. Tunggu %d detik sebelum meminta kode baru.', $wait);

            // Kode terakhir dibuat kurang dari RESEND_COOLDOWN_SECONDS lalu,
            // jadi sisa umurnya bisa dihitung dari sisa jedanya. Halaman
            // pendaftaran memakainya untuk hitung mundur di bawah tombol
            // "Verifikasi" (mis. setelah dibuka di tab lain).
            throw new ValidationException(['email' => $message], $message, [
                'resend_after_seconds' => $wait,
                'code_sent' => true,
                'code_expires_in_seconds' => self::CODE_TTL_SECONDS - self::RESEND_COOLDOWN_SECONDS + $wait,
            ]);
        }

        if ($this->codes->countSince($email, date('Y-m-d H:i:s', $now - self::CODE_LIMIT_WINDOW_SECONDS)) >= self::MAX_CODES_PER_DAY) {
            // "Gunakan kode terakhir" hanya bila kode itu memang masih bisa
            // dipakai; sisa umurnya ikut dikirim untuk popup dan hitung mundur.
            $message = $valid !== null
                ? sprintf(
                    'Kode verifikasi sudah %d kali dikirim ke email ini dalam 24 jam. Gunakan kode terakhir di email Anda, atau coba lagi besok.',
                    self::MAX_CODES_PER_DAY
                )
                : sprintf(
                    'Kode verifikasi sudah %d kali dikirim ke email ini dalam 24 jam. Coba lagi besok.',
                    self::MAX_CODES_PER_DAY
                );

            throw new ValidationException(['email' => $message], $message, [
                'resend_limit_reached' => true,
                'code_sent' => $valid !== null,
                'code_expires_in_seconds' => $valid !== null ? $this->secondsLeft($valid, $now) : 0,
            ]);
        }

        $nowText = date('Y-m-d H:i:s', $now);
        $this->pruneOldRows($now);

        $code = $this->generateCode();
        $expiresAt = date('Y-m-d H:i:s', $now + self::CODE_TTL_SECONDS);
        $this->codes->revokeOpen($email, $nowText);
        $codeId = $this->codes->create($email, $this->codeHash($email, $code), $expiresAt, $nowText);

        return [
            'email' => $email,
            'sent' => $this->deliver($email, $code, $expiresAt, $codeId, $purpose),
            'code_length' => self::CODE_LENGTH,
            'code_ttl_minutes' => intdiv(self::CODE_TTL_SECONDS, 60),
            'code_expires_at' => $expiresAt,
            'code_expires_in_seconds' => self::CODE_TTL_SECONDS,
            'resend_after_seconds' => self::RESEND_COOLDOWN_SECONDS,
        ];
    }

    /**
     * Kode cocok: token verifikasi terbit. Tidak cocok, kedaluwarsa, atau
     * sudah 5 kali salah: ValidationException (meta code_needs_resend bila
     * kodenya tidak bisa dipakai lagi).
     */
    public function confirm(string $email, string $code): array
    {
        $email = self::normalizeEmail($email);
        $code = preg_replace('/\D+/', '', $code) ?? '';

        if (strlen($code) !== self::CODE_LENGTH) {
            $this->fail('Masukkan 6 angka kode dari email.');
        }

        $row = $this->codes->latestOpen($email);
        $now = time();
        $nowText = date('Y-m-d H:i:s', $now);
        $askNew = 'Tekan "Kirim ulang kode" untuk meminta kode baru.';

        if ($row === null) {
            $this->fail('Belum ada kode yang berlaku untuk email ini. ' . $askNew, true);
        }

        if (strtotime((string) $row['expires_at']) <= $now) {
            $this->fail('Kode ini sudah kedaluwarsa. ' . $askNew, true);
        }

        if (! $this->codes->reserveAttempt((int) $row['id'], self::MAX_ATTEMPTS_PER_CODE, $nowText)) {
            $this->fail(sprintf('Kode ini sudah %d kali salah dimasukkan. %s', self::MAX_ATTEMPTS_PER_CODE, $askNew), true);
        }

        if (! hash_equals((string) $row['code_hash'], $this->codeHash($email, $code))) {
            $remaining = self::MAX_ATTEMPTS_PER_CODE - ((int) $row['attempt_count'] + 1);

            $this->fail(
                $remaining > 0
                    ? sprintf('Kode salah. Sisa %d kali percobaan.', $remaining)
                    : sprintf('Kode salah dan sudah %d kali dicoba. %s', self::MAX_ATTEMPTS_PER_CODE, $askNew),
                $remaining <= 0
            );
        }

        $token = bin2hex(random_bytes(32));
        $tokenExpiresAt = date('Y-m-d H:i:s', $now + self::TOKEN_TTL_SECONDS);

        // Permintaan lain dengan kode yang sama sudah lebih dulu memakainya.
        if (! $this->codes->markVerified((int) $row['id'], $this->tokenHash($token), $tokenExpiresAt, $nowText)) {
            $this->fail('Kode ini sudah dipakai. ' . $askNew, true);
        }

        return [
            'email' => $email,
            'verification_token' => $token,
            'expires_at' => $tokenExpiresAt,
            'expires_in_seconds' => self::TOKEN_TTL_SECONDS,
        ];
    }

    /**
     * Dipanggil register() di dalam transaksi pendaftarannya: token harus
     * milik email yang didaftarkan, belum kedaluwarsa, dan belum pernah
     * dipakai. Transaksi yang gagal ikut membatalkan pemakaiannya.
     */
    public function useToken(string $token, string $email): void
    {
        $token = trim($token);
        $row = $token !== '' ? $this->codes->findByTokenHash($this->tokenHash($token)) : null;
        $now = time();

        $valid = $row !== null
            && hash_equals((string) $row['email'], self::normalizeEmail($email))
            && $row['verified_at'] !== null
            && $row['used_at'] === null
            && strtotime((string) $row['token_expires_at']) > $now;

        if (! $valid || ! $this->codes->markUsed((int) $row['id'], date('Y-m-d H:i:s', $now))) {
            throw new ValidationException(
                ['email' => self::TOKEN_INVALID_MESSAGE],
                self::TOKEN_INVALID_MESSAGE,
                ['email_verification_token_invalid' => true]
            );
        }
    }

    private function deliver(string $email, string $code, string $expiresAt, int $codeId, string $purpose): bool
    {
        if ($this->emails === null) {
            return false;
        }

        try {
            $result = $this->emails->sendCode($email, $code, $expiresAt, intdiv(self::CODE_TTL_SECONDS, 60), $codeId, $purpose);
        } catch (Throwable $exception) {
            error_log(sprintf('[email] kode verifikasi pendaftaran #%d gagal dikirim: %s', $codeId, $exception->getMessage()));

            return false;
        }

        return ($result['status'] ?? null) === 'sent';
    }

    private function pruneOldRows(int $now): void
    {
        try {
            $this->codes->deleteCreatedBefore(date('Y-m-d H:i:s', $now - self::RETENTION_SECONDS));
        } catch (Throwable $exception) {
            error_log('[auth] pembersihan registration_email_codes gagal: ' . $exception->getMessage());
        }
    }

    /**
     * Kode terakhir yang masih bisa dicocokkan: belum cocok, belum dicabut,
     * belum kedaluwarsa, dan belum habis jatah salahnya.
     */
    private function usableCode(string $email, int $now): ?array
    {
        $row = $this->codes->latestOpen($email);
        if ($row === null) {
            return null;
        }

        $expiresAt = strtotime((string) $row['expires_at']);
        if ($expiresAt === false || $expiresAt <= $now) {
            return null;
        }

        return (int) $row['attempt_count'] < self::MAX_ATTEMPTS_PER_CODE ? $row : null;
    }

    private function secondsLeft(array $row, int $now): int
    {
        $expiresAt = strtotime((string) $row['expires_at']);

        return $expiresAt === false ? 0 : max(0, $expiresAt - $now);
    }

    private function secondsUntilResend(string $email, int $now): int
    {
        $latest = $this->codes->latest($email);
        $createdAt = $latest !== null ? strtotime((string) $latest['created_at']) : false;

        if ($createdAt === false) {
            return 0;
        }

        return max(0, $createdAt + self::RESEND_COOLDOWN_SECONDS - $now);
    }

    /**
     * @return never
     */
    private function fail(string $message, bool $needsNewCode = false): void
    {
        throw new ValidationException(['code' => $message], $message, ['code_needs_resend' => $needsNewCode]);
    }

    private function generateCode(): string
    {
        return str_pad((string) random_int(0, 999999), self::CODE_LENGTH, '0', STR_PAD_LEFT);
    }

    private function codeHash(string $email, string $code): string
    {
        return hash('sha256', 'registration-email|' . $email . '|' . $code);
    }

    private function tokenHash(string $token): string
    {
        return hash('sha256', 'registration-email-token|' . $token);
    }
}
