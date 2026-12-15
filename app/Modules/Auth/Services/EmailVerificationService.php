<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Repositories\EmailVerificationCodeRepository;
use App\Modules\Email\Services\EmailVerificationEmailService;
use Throwable;

/**
 * Konfirmasi email pendaftaran showroom mandiri dengan kode 6 angka.
 *
 * Aturan bisnis yang dipilih pemilik produk (2026-12-15):
 * - setelah mengisi formulir, pendaftar hanya bisa memasukkan kode; memilih
 *   paket, membayar, dan login baru bisa setelah emailnya dikonfirmasi;
 * - batas konfirmasi 24 jam sejak mendaftar. Lewat dari itu email dan alamat
 *   halamannya boleh dipakai mendaftar lagi, dan pendaftaran lama yang belum
 *   dikonfirmasi dan belum membayar dihapus;
 * - showroom yang sudah ada sebelum fitur ini dianggap sudah terkonfirmasi.
 *
 * Enam angka mudah ditebak kalau tidak dibatasi, jadi tiap kode hanya boleh
 * dicoba 5 kali dan berlaku 30 menit, dan satu pendaftaran paling banyak
 * menerima 10 kode. Hash di database hanya supaya kode tidak terbaca
 * langsung dari tabel atau cadangan; perlindungan utamanya batas-batas itu.
 */
class EmailVerificationService
{
    public const CODE_LENGTH = 6;

    public const CODE_TTL_SECONDS = 1800;

    public const MAX_ATTEMPTS_PER_CODE = 5;

    public const RESEND_COOLDOWN_SECONDS = 60;

    public const MAX_CODES_PER_REGISTRATION = 10;

    public const REGISTRATION_TTL_SECONDS = 86400;

    private EmailVerificationCodeRepository $codes;

    private AuthUserRepository $users;

    private ?EmailVerificationEmailService $emails;

    public function __construct(
        EmailVerificationCodeRepository $codes,
        AuthUserRepository $users,
        ?EmailVerificationEmailService $emails = null
    ) {
        $this->codes = $codes;
        $this->users = $users;
        $this->emails = $emails;
    }

    /**
     * Akun ini pendaftaran showroom yang emailnya belum dikonfirmasi. Baris
     * dari skema lama tanpa kolom email_verified_at dianggap terkonfirmasi.
     */
    public static function isPending(array $user): bool
    {
        return ($user['role'] ?? null) === 'seller'
            && array_key_exists('email_verified_at', $user)
            && $user['email_verified_at'] === null;
    }

    public static function deadlineTimestamp(array $user): int
    {
        $createdAt = strtotime((string) ($user['created_at'] ?? ''));

        return ($createdAt !== false ? $createdAt : time()) + self::REGISTRATION_TTL_SECONDS;
    }

    public static function isExpired(array $user, ?int $now = null): bool
    {
        return ($now ?? time()) >= self::deadlineTimestamp($user);
    }

    /**
     * Membuat kode baru, mencabut kode yang masih terbuka, lalu mengirimnya ke
     * email akun. Kegagalan kirim tidak melempar exception: pendaftar bisa
     * meminta kode lagi, jadi hasilnya cukup dilaporkan lewat 'sent'.
     */
    public function issue(array $user, bool $enforceCooldown = true): array
    {
        $userId = (int) ($user['id'] ?? 0);
        $now = time();

        if ($enforceCooldown) {
            $wait = $this->secondsUntilResend($userId, $now);

            if ($wait > 0) {
                throw new ValidationException(
                    ['code' => sprintf('Tunggu %d detik sebelum meminta kode baru.', $wait)],
                    sprintf('Tunggu %d detik sebelum meminta kode baru.', $wait),
                    ['resend_after_seconds' => $wait]
                );
            }
        }

        if ($this->codes->countForUser($userId) >= self::MAX_CODES_PER_REGISTRATION) {
            $message = 'Kode konfirmasi sudah terlalu sering dikirim untuk pendaftaran ini. '
                . 'Gunakan kode terakhir di email Anda, atau daftar ulang setelah batas 24 jam lewat.';

            throw new ValidationException(['code' => $message], $message, ['resend_limit_reached' => true]);
        }

        $code = $this->generateCode();
        $nowText = date('Y-m-d H:i:s', $now);
        // Kode tidak pernah berlaku lebih lama dari batas pendaftarannya.
        $expiresAt = date('Y-m-d H:i:s', min($now + self::CODE_TTL_SECONDS, self::deadlineTimestamp($user)));

        $this->codes->revokeOpen($userId, $nowText);
        $codeId = $this->codes->create($userId, (string) ($user['email'] ?? ''), $this->hash($userId, $code), $expiresAt, $nowText);

        return $this->state($user, ['sent' => $this->send($user, $code, $expiresAt, $codeId)]);
    }

    /**
     * Dipanggil tepat setelah pendaftaran tersimpan. Pendaftaran tidak boleh
     * gagal hanya karena kodenya tidak bisa dibuat atau dikirim.
     */
    public function issueAfterRegistration(array $user): array
    {
        try {
            return $this->issue($user, false);
        } catch (Throwable $exception) {
            error_log(sprintf('[auth] kode konfirmasi email untuk user #%d gagal dibuat: %s', (int) ($user['id'] ?? 0), $exception->getMessage()));

            return $this->fallbackState($user, false);
        }
    }

    /**
     * Cocok: kode ditandai terpakai dan email akun ditandai terkonfirmasi.
     * Tidak cocok, kedaluwarsa, atau sudah 5 kali salah: ValidationException.
     */
    public function verify(array $user, string $code): void
    {
        $userId = (int) ($user['id'] ?? 0);
        $code = preg_replace('/\D+/', '', $code) ?? '';

        if (strlen($code) !== self::CODE_LENGTH) {
            $this->fail('Masukkan 6 angka kode dari email.');
        }

        $row = $this->codes->latestOpen($userId);
        $now = time();
        $nowText = date('Y-m-d H:i:s', $now);
        $askNew = 'Tekan "Kirim ulang kode" untuk meminta kode baru.';

        if ($row === null) {
            $this->fail('Belum ada kode yang berlaku. ' . $askNew, true);
        }

        if (strtotime((string) $row['expires_at']) <= $now) {
            $this->fail('Kode ini sudah kedaluwarsa. ' . $askNew, true);
        }

        if (! $this->codes->reserveAttempt((int) $row['id'], self::MAX_ATTEMPTS_PER_CODE, $nowText)) {
            $this->fail(sprintf('Kode ini sudah %d kali salah dimasukkan. %s', self::MAX_ATTEMPTS_PER_CODE, $askNew), true);
        }

        if (! hash_equals((string) $row['code_hash'], $this->hash($userId, $code))) {
            $remaining = self::MAX_ATTEMPTS_PER_CODE - ((int) $row['attempt_count'] + 1);

            $this->fail(
                $remaining > 0
                    ? sprintf('Kode salah. Sisa %d kali percobaan.', $remaining)
                    : sprintf('Kode salah dan sudah %d kali dicoba. %s', self::MAX_ATTEMPTS_PER_CODE, $askNew),
                $remaining <= 0
            );
        }

        // Kalau permintaan lain memakai kode yang sama lebih dulu, email itu
        // tetap terkonfirmasi olehnya; menandai ulang tidak mengubah apa pun.
        $this->codes->consume((int) $row['id'], $nowText);
        $this->users->markEmailVerified($userId, $nowText);
    }

    /**
     * Ringkasan untuk respons API dan halaman konfirmasi.
     */
    public function state(array $user, array $extra = []): array
    {
        $userId = (int) ($user['id'] ?? 0);
        $now = time();
        $open = $this->codes->latestOpen($userId);
        $openExpiresAt = $open !== null ? strtotime((string) $open['expires_at']) : false;

        return array_merge($this->fallbackState($user, null), [
            'code_expires_at' => $openExpiresAt !== false && $openExpiresAt > $now ? (string) $open['expires_at'] : null,
            'resend_after_seconds' => $this->secondsUntilResend($userId, $now),
        ], $extra);
    }

    /**
     * Pendaftaran yang lewat 24 jam tanpa konfirmasi dan belum membayar
     * dihapus begitu emailnya dipakai lagi. true bila ada yang dihapus.
     */
    public function releaseStaleRegistrationForEmail(string $email): bool
    {
        $email = trim($email);
        $user = $email !== '' ? $this->users->findByEmail($email) : null;

        return $user !== null && $this->releaseIfStale($user);
    }

    /**
     * Sama seperti di atas, untuk alamat halaman (slug) showroom.
     */
    public function releaseStaleRegistrationForSlug(string $slug): bool
    {
        $ownerId = $this->users->findShowroomOwnerIdBySlug($slug);
        $user = $ownerId !== null ? $this->users->findById($ownerId) : null;

        return $user !== null && $this->releaseIfStale($user);
    }

    private function releaseIfStale(array $user): bool
    {
        if (! self::isPending($user) || ! self::isExpired($user)) {
            return false;
        }

        return $this->users->deleteUnverifiedRegistration((int) $user['id']);
    }

    private function send(array $user, string $code, string $expiresAt, int $codeId): bool
    {
        if ($this->emails === null) {
            return false;
        }

        $showroom = $this->users->findShowroomSummaryByUserId((int) ($user['id'] ?? 0));

        try {
            $result = $this->emails->sendCode(
                $user,
                (string) ($showroom['name'] ?? ''),
                $code,
                $expiresAt,
                date('Y-m-d H:i:s', self::deadlineTimestamp($user)),
                $codeId
            );
        } catch (Throwable $exception) {
            error_log(sprintf('[email] kode konfirmasi untuk user #%d gagal dikirim: %s', (int) ($user['id'] ?? 0), $exception->getMessage()));

            return false;
        }

        return ($result['status'] ?? null) === 'sent';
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

    private function fallbackState(array $user, ?bool $sent): array
    {
        $state = [
            'required' => true,
            'email' => (string) ($user['email'] ?? ''),
            'deadline_at' => date('Y-m-d H:i:s', self::deadlineTimestamp($user)),
            'expired' => self::isExpired($user),
            'code_length' => self::CODE_LENGTH,
            'code_ttl_minutes' => intdiv(self::CODE_TTL_SECONDS, 60),
            'code_expires_at' => null,
            'resend_after_seconds' => 0,
        ];

        if ($sent !== null) {
            $state['sent'] = $sent;
        }

        return $state;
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

    private function hash(int $userId, string $code): string
    {
        return hash('sha256', 'email-verification|' . $userId . '|' . $code);
    }
}
