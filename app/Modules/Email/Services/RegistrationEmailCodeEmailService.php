<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Email\Support\EmailLayout;
use Throwable;

/**
 * Email berisi kode 6 angka dari tombol "Verifikasi" di formulir Daftar
 * Showroom atau Daftar Marketing, dikirim sebelum akunnya dibuat. Kodenya
 * sama; hanya kata-katanya yang mengikuti formulirnya ($purpose).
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

    public const MARKETING_SUBJECT = 'Kode verifikasi email pendaftaran Marketing';

    public const PURPOSE_SHOWROOM = 'showroom';

    /** Formulir Daftar Marketing (marketing.carlynk.id/affiliate/daftar/{showroom}). */
    public const PURPOSE_MARKETING = 'marketing';

    public const PURPOSES = [self::PURPOSE_SHOWROOM, self::PURPOSE_MARKETING];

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
    public function sendCode(string $email, string $code, string $expiresAt, int $ttlMinutes, int $codeId, string $purpose = self::PURPOSE_SHOWROOM): array
    {
        $email = trim($email);
        $marketing = $purpose === self::PURPOSE_MARKETING;

        if ($email === '') {
            return ['status' => 'skipped', 'log_id' => null, 'error' => 'Email tujuan kosong.'];
        }

        $layout = EmailLayout::forBrand($this->webConfig);
        $brand = $layout->brand();

        [$text, $html] = $layout->render([
            'paragraphs' => [
                $marketing
                    ? sprintf('Masukkan kode di bawah ini di formulir pendaftaran Marketing showroom di %s untuk memverifikasi email Anda.', $brand)
                    : sprintf('Masukkan kode di bawah ini di formulir pendaftaran showroom %s untuk memverifikasi email Anda.', $brand),
            ],
            'rows' => [
                'Kode verifikasi' => $code,
                'Berlaku sampai' => EmailLayout::dateTime($expiresAt),
            ],
            'after' => [
                sprintf('Kode ini berlaku %d menit dan hanya bisa dipakai sekali.', $ttlMinutes),
                'Jangan berikan kode ini kepada siapa pun, termasuk orang yang mengaku dari ' . $brand . '.',
            ],
            'note' => $marketing
                ? 'Jika Anda tidak sedang mendaftar menjadi Marketing showroom, abaikan email ini. Tanpa kode ini, email Anda tidak bisa dipakai mendaftar.'
                : 'Jika Anda tidak sedang mendaftarkan showroom, abaikan email ini. Tanpa kode ini, email Anda tidak bisa dipakai mendaftar.',
        ]);

        try {
            $message = new MailMessage($email, '', $marketing ? self::MARKETING_SUBJECT : self::SUBJECT, $text, $html);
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
