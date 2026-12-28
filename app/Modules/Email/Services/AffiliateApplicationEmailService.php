<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Affiliate\Repositories\AffiliateApplicationRepository;
use App\Modules\Email\Support\EmailLayout;
use Throwable;

/**
 * Email pendaftaran Marketing mandiri (docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md):
 * - ke pemilik showroom: ada pendaftar Marketing baru;
 * - ke calon Marketing: tanda terima, disetujui, atau ditolak.
 *
 * queue*() hanya mendaftarkan pekerjaan; data dibaca ulang saat dijalankan
 * (setelah jawaban dikirim), dan satu kejadian tidak dikirim dua kali.
 */
class AffiliateApplicationEmailService
{
    public const OWNER_NEW = 'affiliate_application_owner_new';

    public const RECEIVED = 'affiliate_application_received';

    public const APPROVED = 'affiliate_application_approved';

    public const REJECTED = 'affiliate_application_rejected';

    private const SOURCE_TYPE = 'affiliate_application';

    private AffiliateApplicationRepository $applications;

    private EmailDispatchService $dispatcher;

    private DeferredEmailQueue $queue;

    private ?WebConfigService $webConfig;

    public function __construct(
        AffiliateApplicationRepository $applications,
        EmailDispatchService $dispatcher,
        DeferredEmailQueue $queue,
        ?WebConfigService $webConfig = null
    ) {
        $this->applications = $applications;
        $this->dispatcher = $dispatcher;
        $this->queue = $queue;
        $this->webConfig = $webConfig;
    }

    /** Formulir terkirim: pemberitahuan ke pemilik showroom dan tanda terima ke pendaftar. */
    public function queueSubmitted(int $applicationId): void
    {
        $this->queue->defer(function () use ($applicationId): void {
            [$application, $showroom] = $this->load($applicationId);
            if ($application === null) {
                return;
            }
            $showroomName = self::showroomName($showroom);

            $ownerEmail = trim((string) ($showroom['owner_email'] ?? ''));
            if ($ownerEmail !== '') {
                $this->send(self::OWNER_NEW, $applicationId, (int) $application['seller_user_id'], $ownerEmail, (string) ($showroom['owner_name'] ?? ''),
                    sprintf('Ada pendaftar Marketing baru: %s', (string) $application['name']),
                    [
                        'greeting_name' => (string) ($showroom['owner_name'] ?? ''),
                        'paragraphs' => [sprintf(
                            'Ada orang yang mendaftar menjadi Marketing %s lewat link pendaftaran Marketing Anda. Periksa datanya, lalu setujui atau tolak.',
                            $showroomName
                        )],
                        'rows' => [
                            'Nama' => (string) $application['name'],
                            'Nomor WA' => (string) $application['phone_number'],
                            'Email' => (string) $application['email'],
                            'Alamat' => (string) $application['address'],
                            'Dikirim' => EmailLayout::dateTime($application['created_at'] ?? null),
                        ],
                        'action' => ['label' => 'Periksa Pendaftaran', 'url' => self::hostUrl('seller', '/seller/affiliates?applications=pending')],
                        'note' => 'Foto KTP pendaftar bisa dilihat di menu Marketing pada dasbor showroom Anda.',
                    ]
                );
            }

            $this->send(self::RECEIVED, $applicationId, null, (string) $application['email'], (string) $application['name'],
                sprintf('Pendaftaran Marketing %s sudah kami terima', $showroomName),
                [
                    'greeting_name' => (string) $application['name'],
                    'paragraphs' => [sprintf(
                        'Terima kasih sudah mendaftar menjadi Marketing %s. Pendaftaran Anda sedang diperiksa oleh showroom. Hasilnya akan kami kirim ke email ini.',
                        $showroomName
                    )],
                    'rows' => [
                        'Showroom' => $showroomName,
                        'Nama' => (string) $application['name'],
                        'Nomor WA' => (string) $application['phone_number'],
                    ],
                    'note' => 'Jika Anda tidak merasa mendaftar, abaikan email ini.',
                ]
            );
        });
    }

    public function queueApproved(int $applicationId, string $referralCode): void
    {
        $this->queue->defer(function () use ($applicationId, $referralCode): void {
            [$application, $showroom] = $this->load($applicationId);
            if ($application === null) {
                return;
            }
            $showroomName = self::showroomName($showroom);
            $slug = trim((string) ($showroom['slug'] ?? ''));

            $this->send(self::APPROVED, $applicationId, isset($application['user_id']) ? (int) $application['user_id'] : null,
                (string) $application['email'], (string) $application['name'],
                sprintf('Selamat, Anda sudah menjadi Marketing %s', $showroomName),
                [
                    'greeting_name' => (string) $application['name'],
                    'paragraphs' => [
                        sprintf('Pendaftaran Anda sudah disetujui. Mulai sekarang Anda adalah Marketing %s.', $showroomName),
                        'Masuk dengan email ini dan kata sandi yang Anda buat saat mendaftar. Jika email Anda Gmail, Anda juga bisa masuk dengan Google.',
                    ],
                    'rows' => [
                        'Showroom' => $showroomName,
                        'Email login' => (string) $application['email'],
                        'Link Marketing Anda' => $slug !== '' ? self::hostUrl('default', '/' . $slug . '/' . $referralCode) : '-',
                    ],
                    'action' => ['label' => 'Masuk sebagai Marketing', 'url' => self::hostUrl('affiliate', '/login/affiliate')],
                    'note' => 'Lupa kata sandi? Minta showroom Anda membuatkan kata sandi baru dari menu Marketing.',
                ]
            );
        });
    }

    public function queueRejected(int $applicationId): void
    {
        $this->queue->defer(function () use ($applicationId): void {
            [$application, $showroom] = $this->load($applicationId);
            if ($application === null) {
                return;
            }
            $showroomName = self::showroomName($showroom);
            $reason = trim((string) ($application['rejection_reason'] ?? ''));
            $content = [
                'greeting_name' => (string) $application['name'],
                'paragraphs' => [sprintf(
                    'Terima kasih sudah mendaftar menjadi Marketing %s. Mohon maaf, pendaftaran Anda belum bisa diterima.',
                    $showroomName
                )],
                'note' => 'Data pendaftaran dan foto KTP Anda akan kami hapus dalam 30 hari.',
            ];
            if ($reason !== '') {
                $content['rows'] = ['Alasan dari showroom' => $reason];
            }

            $this->send(self::REJECTED, $applicationId, null, (string) $application['email'], (string) $application['name'],
                sprintf('Pendaftaran Marketing %s belum bisa diterima', $showroomName),
                $content
            );
        });
    }

    /**
     * @return array{0: ?array, 1: ?array}
     */
    private function load(int $applicationId): array
    {
        $application = $this->applications->findById($applicationId);
        if ($application === null || trim((string) ($application['email'] ?? '')) === '') {
            return [null, null];
        }

        return [$application, $this->applications->findMainShowroomForSeller((int) $application['seller_user_id'])];
    }

    private function send(string $template, int $applicationId, ?int $userId, string $email, string $name, string $subject, array $content): void
    {
        try {
            [$text, $html] = EmailLayout::forBrand($this->webConfig)->render($content);
            $message = new MailMessage($email, $name, $subject, $text, $html);
        } catch (Throwable $exception) {
            error_log(sprintf('[email] %s %d tidak dibuat: %s', $template, $applicationId, $exception->getMessage()));

            return;
        }

        $this->dispatcher->dispatchOnce($message, [
            'template_key' => $template,
            'user_id' => $userId,
            'source_type' => self::SOURCE_TYPE,
            'source_id' => (string) $applicationId,
        ]);
    }

    private static function showroomName(?array $showroom): string
    {
        $name = trim((string) ($showroom['name'] ?? ''));

        return $name !== '' ? $name : 'showroom';
    }

    /** Alamat lengkap di host peran (showroom.carlynk.id, marketing.carlynk.id) bila sudah diatur. */
    private static function hostUrl(string $role, string $path): string
    {
        $host = trim((string) config('app.role_hosts.' . $role, ''));
        if ($host === '') {
            return EmailLayout::url($path);
        }
        $scheme = parse_url((string) config('app.url', ''), PHP_URL_SCHEME) ?: 'https';

        return $scheme . '://' . $host . '/' . ltrim($path, '/');
    }
}
