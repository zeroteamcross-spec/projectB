<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Email\Support\EmailLayout;
use Throwable;

/**
 * Email berisi kode 6 angka dari tombol "Verifikasi" di formulir Daftar
 * Showroom, dikirim sebelum akunnya dibuat.
 *
 * Emailnya ke alamat yang belum terbukti milik pengirim formulir, jadi isinya
 * tidak memuat apa pun yang diketik di formulir (nama, nama showroom):
 * formulir ini tidak boleh bisa dipakai mengirim teks bebas ke email orang
 * lain. Kodenya hanya ada di isi email; subjek ikut tersimpan di email_logs.
 */
class RegistrationEmailCodeEmailService
{
    public const TEMPLATE_KEY = 'registration_email_code';

    public const SUBJECT = 'Kode verifikasi email pendaftaran showroom';

    private EmailDispatchService $dispatcher;

    private ?WebConfigService $webConfig;

    public function __construct(EmailDispatchService $dispatcher, ?WebConfigService $webConfig = null)
    {
        $this->dispatcher = $dispatcher;
        $this->webConfig = $webConfig;
    }

    /**
     * @return array{status: string, log_id: int|null, error: string|null}
     */
    public function sendCode(string $email, string $code, string $expiresAt, int $ttlMinutes, int $codeId): array
    {
        $email = trim($email);

        if ($email === '') {
            return ['status' => 'skipped', 'log_id' => null, 'error' => 'Email tujuan kosong.'];
        }

        $layout = EmailLayout::forBrand($this->webConfig);
        $brand = $layout->brand();

        [$text, $html] = $layout->render([
            'paragraphs' => [
                sprintf('Masukkan kode di bawah ini di formulir pendaftaran showroom %s untuk memverifikasi email Anda.', $brand),
            ],
            'rows' => [
                'Kode verifikasi' => $code,
                'Berlaku sampai' => EmailLayout::dateTime($expiresAt),
            ],
            'after' => [
                sprintf('Kode ini berlaku %d menit dan hanya bisa dipakai sekali.', $ttlMinutes),
                'Jangan berikan kode ini kepada siapa pun, termasuk orang yang mengaku dari ' . $brand . '.',
            ],
            'note' => 'Jika Anda tidak sedang mendaftarkan showroom, abaikan email ini. Tanpa kode ini, email Anda tidak bisa dipakai mendaftar.',
        ]);

        try {
            $message = new MailMessage($email, '', self::SUBJECT, $text, $html);
        } catch (Throwable $exception) {
            error_log(sprintf('[email] %s untuk kode #%d tidak dibuat: %s', self::TEMPLATE_KEY, $codeId, $exception->getMessage()));

            return ['status' => 'skipped', 'log_id' => null, 'error' => $exception->getMessage()];
        }

        return $this->dispatcher->dispatch($message, [
            'template_key' => self::TEMPLATE_KEY,
            'user_id' => null,
            'source_type' => 'registration_email_code',
            'source_id' => (string) $codeId,
        ]);
    }
}
