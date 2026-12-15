<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Email\Support\EmailLayout;
use Throwable;

/**
 * Email berisi kode 6 angka untuk mengonfirmasi email pendaftaran showroom.
 *
 * Kode hanya ada di isi email. Subjek ikut tersimpan di email_logs, jadi
 * sengaja tidak memuat kodenya.
 */
class EmailVerificationEmailService
{
    public const TEMPLATE_KEY = 'showroom_email_verification_code';

    public const SUBJECT = 'Kode konfirmasi email pendaftaran showroom';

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
    public function sendCode(
        array $user,
        string $showroomName,
        string $code,
        string $expiresAt,
        string $deadlineAt,
        int $codeId
    ): array {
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
                    'Masukkan kode di bawah ini di halaman pendaftaran %s untuk mengonfirmasi email showroom %s.',
                    $brand,
                    $showroomName !== '' ? $showroomName : 'Anda'
                ),
            ],
            'rows' => [
                'Kode konfirmasi' => $code,
                'Berlaku sampai' => EmailLayout::dateTime($expiresAt),
            ],
            'after' => [
                'Jangan berikan kode ini kepada siapa pun, termasuk orang yang mengaku dari ' . $brand . '.',
                'Pendaftaran yang belum dikonfirmasi sampai ' . EmailLayout::dateTime($deadlineAt)
                    . ' tidak berlaku lagi, dan email ini bisa dipakai untuk mendaftar ulang.',
            ],
            'note' => 'Jika Anda tidak merasa mendaftarkan showroom, abaikan email ini.',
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
            'source_type' => 'email_verification_code',
            'source_id' => (string) $codeId,
        ]);
    }
}
