<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Email\Support\EmailLayout;
use Throwable;

/**
 * Email berisi kode 6 angka untuk membuat password baru akun pemilik
 * showroom yang lupa password.
 *
 * Kode hanya ada di isi email. Subjek ikut tersimpan di email_logs, jadi
 * sengaja tidak memuat kodenya.
 */
class PasswordResetEmailService
{
    public const TEMPLATE_KEY = 'password_reset_code';

    public const SUBJECT = 'Kode untuk membuat password baru akun showroom';

    private EmailDispatchService $dispatcher;

    private ?WebConfigService $webConfig;

    public function __construct(EmailDispatchService $dispatcher, ?WebConfigService $webConfig = null)
    {
        $this->dispatcher = $dispatcher;
        $this->webConfig = $webConfig;
    }

    /**
     * @param array $user baris users (minimal id, name, email)
     *
     * @return array{status: string, log_id: int|null, error: string|null}
     */
    public function sendCode(array $user, string $showroomName, string $code, string $expiresAt, int $ttlMinutes, int $codeId): array
    {
        $email = trim((string) ($user['email'] ?? ''));

        if ($email === '') {
            return ['status' => 'skipped', 'log_id' => null, 'error' => 'Akun tidak memiliki email.'];
        }

        $layout = EmailLayout::forBrand($this->webConfig);
        $brand = $layout->brand();
        $showroomName = trim($showroomName);

        [$text, $html] = $layout->render([
            'greeting_name' => (string) ($user['name'] ?? ''),
            'paragraphs' => [
                sprintf(
                    'Kami menerima permintaan untuk membuat password baru akun showroom %s di %s. '
                        . 'Masukkan kode di bawah ini di halaman "Lupa password?", lalu buat password baru Anda.',
                    $showroomName !== '' ? $showroomName : 'Anda',
                    $brand
                ),
            ],
            'rows' => [
                'Kode' => $code,
                'Berlaku sampai' => EmailLayout::dateTime($expiresAt),
            ],
            'after' => [
                sprintf('Kode ini berlaku %d menit dan hanya bisa dipakai sekali.', $ttlMinutes),
                'Jangan berikan kode ini kepada siapa pun, termasuk orang yang mengaku dari ' . $brand . '.',
            ],
            'note' => 'Jika Anda tidak meminta password baru, abaikan email ini. Password Anda tidak berubah.',
        ]);

        try {
            $message = new MailMessage($email, trim((string) ($user['name'] ?? '')), self::SUBJECT, $text, $html);
        } catch (Throwable $exception) {
            error_log(sprintf('[email] %s untuk user #%d tidak dibuat: %s', self::TEMPLATE_KEY, (int) ($user['id'] ?? 0), $exception->getMessage()));

            return ['status' => 'skipped', 'log_id' => null, 'error' => $exception->getMessage()];
        }

        return $this->dispatcher->dispatch($message, [
            'template_key' => self::TEMPLATE_KEY,
            'user_id' => isset($user['id']) ? (int) $user['id'] : null,
            'source_type' => 'password_reset_code',
            'source_id' => (string) $codeId,
        ]);
    }
}
