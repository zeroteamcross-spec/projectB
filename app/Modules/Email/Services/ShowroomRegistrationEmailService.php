<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use Throwable;

/**
 * Email ke pemilik showroom bahwa pendaftarannya sudah diterima dan sedang
 * menunggu persetujuan admin. Dipanggil sekali setelah registrasi seller
 * berhasil di-commit (AuthService::register()).
 */
class ShowroomRegistrationEmailService
{
    public const TEMPLATE_KEY = 'showroom_registration_received';

    private EmailDispatchService $dispatcher;

    private ?WebConfigService $webConfig;

    public function __construct(EmailDispatchService $dispatcher, ?WebConfigService $webConfig = null)
    {
        $this->dispatcher = $dispatcher;
        $this->webConfig = $webConfig;
    }

    /**
     * @param array $owner    baris users (minimal id, name, email)
     * @param array $showroom data showroom yang didaftarkan (minimal name, slug)
     *
     * @return array{status: string, log_id: int|null, error: string|null}
     */
    public function sendRegistrationReceived(array $owner, array $showroom): array
    {
        $email = trim((string) ($owner['email'] ?? ''));

        if ($email === '') {
            return ['status' => 'skipped', 'log_id' => null, 'error' => 'Pemilik showroom tidak memiliki email.'];
        }

        $brand = $this->brandName();
        $ownerName = trim((string) ($owner['name'] ?? ''));
        $showroomName = trim((string) ($showroom['name'] ?? ''));
        $slug = trim((string) ($showroom['slug'] ?? ''));

        $subject = sprintf('Pendaftaran showroom %s sudah kami terima', $showroomName !== '' ? $showroomName : 'Anda');

        try {
            $message = new MailMessage(
                $email,
                $ownerName,
                $subject,
                $this->textBody($brand, $ownerName, $showroomName, $slug, $email),
                $this->htmlBody($brand, $ownerName, $showroomName, $slug, $email)
            );
        } catch (Throwable $exception) {
            error_log(sprintf('[email] %s untuk user #%d tidak dibuat: %s', self::TEMPLATE_KEY, (int) ($owner['id'] ?? 0), $exception->getMessage()));

            return ['status' => 'skipped', 'log_id' => null, 'error' => $exception->getMessage()];
        }

        return $this->dispatcher->dispatch($message, [
            'template_key' => self::TEMPLATE_KEY,
            'user_id' => isset($owner['id']) ? (int) $owner['id'] : null,
            'source_type' => 'user_registration',
            'source_id' => isset($owner['id']) ? (string) $owner['id'] : null,
        ]);
    }

    private function textBody(string $brand, string $ownerName, string $showroomName, string $slug, string $email): string
    {
        $lines = [
            'Halo ' . ($ownerName !== '' ? $ownerName : 'Bapak/Ibu') . ',',
            '',
            sprintf('Terima kasih telah mendaftarkan showroom di %s. Pendaftaran Anda sudah kami terima dan sedang menunggu persetujuan admin.', $brand),
            '',
            'Ringkasan pendaftaran:',
            '- Nama showroom: ' . ($showroomName !== '' ? $showroomName : '-'),
            '- Alamat halaman: ' . ($slug !== '' ? $slug : '-'),
            '- Email login: ' . $email,
            '',
            'Selama menunggu persetujuan, Anda tetap dapat masuk ke akun dengan email di atas untuk melanjutkan pemilihan paket.',
            '',
            'Jika Anda tidak merasa mendaftar, abaikan email ini.',
            '',
            'Salam,',
            'Tim ' . $brand,
        ];

        return implode("\n", $lines);
    }

    private function htmlBody(string $brand, string $ownerName, string $showroomName, string $slug, string $email): string
    {
        $e = static function (string $value): string {
            return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        };

        $rows = '';
        foreach ([
            'Nama showroom' => $showroomName !== '' ? $showroomName : '-',
            'Alamat halaman' => $slug !== '' ? $slug : '-',
            'Email login' => $email,
        ] as $label => $value) {
            $rows .= '<tr><td style="padding:6px 12px 6px 0;color:#6b7280;">' . $e($label) . '</td>'
                . '<td style="padding:6px 0;color:#111827;font-weight:600;">' . $e($value) . '</td></tr>';
        }

        return '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>' . $e($brand) . '</title></head>'
            . '<body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#111827;">'
            . '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:28px;">'
            . '<p style="margin:0 0 16px;font-size:18px;font-weight:700;">' . $e($brand) . '</p>'
            . '<p style="margin:0 0 12px;">Halo ' . $e($ownerName !== '' ? $ownerName : 'Bapak/Ibu') . ',</p>'
            . '<p style="margin:0 0 16px;">Terima kasih telah mendaftarkan showroom di ' . $e($brand) . '. '
            . 'Pendaftaran Anda sudah kami terima dan sedang <strong>menunggu persetujuan admin</strong>.</p>'
            . '<table role="presentation" style="border-collapse:collapse;margin:0 0 16px;">' . $rows . '</table>'
            . '<p style="margin:0 0 16px;">Selama menunggu persetujuan, Anda tetap dapat masuk ke akun dengan email di atas untuk melanjutkan pemilihan paket.</p>'
            . '<p style="margin:0 0 16px;color:#6b7280;font-size:13px;">Jika Anda tidak merasa mendaftar, abaikan email ini.</p>'
            . '<p style="margin:0;">Salam,<br>Tim ' . $e($brand) . '</p>'
            . '</div></body></html>';
    }

    private function brandName(): string
    {
        if ($this->webConfig !== null) {
            try {
                $name = trim((string) ($this->webConfig->theme()['brand']['appName'] ?? ''));

                if ($name !== '') {
                    return $name;
                }
            } catch (Throwable $exception) {
                // Pakai APP_NAME di bawah.
            }
        }

        return (string) config('app.name', 'BeliMobil');
    }
}
