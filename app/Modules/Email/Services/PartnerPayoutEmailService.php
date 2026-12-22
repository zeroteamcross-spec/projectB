<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\Partners\Repositories\PartnerAdminRepository;
use Throwable;

/**
 * Email "Komisi sudah ditransfer" ke Mitra Carlynk, satu-satunya email
 * untuk Mitra (keputusan K8 di docs/RANCANGAN_MITRA_CARLYNK.md). Dikirim
 * setelah admin menandai sebuah pencairan sudah ditransfer.
 *
 * Seperti email pembayaran lain: queue*() hanya mendaftarkan pekerjaan, data
 * dibaca ulang saat dijalankan, dan satu transfer tidak dikirim dua kali.
 */
class PartnerPayoutEmailService
{
    public const TRANSFERRED = 'partner_payout_transferred';

    private const SOURCE_TYPE = 'partner_payout';

    private PartnerAdminRepository $payouts;

    private AuthUserRepository $users;

    private EmailDispatchService $dispatcher;

    private DeferredEmailQueue $queue;

    private ?WebConfigService $webConfig;

    public function __construct(
        PartnerAdminRepository $payouts,
        AuthUserRepository $users,
        EmailDispatchService $dispatcher,
        DeferredEmailQueue $queue,
        ?WebConfigService $webConfig = null
    ) {
        $this->payouts = $payouts;
        $this->users = $users;
        $this->dispatcher = $dispatcher;
        $this->queue = $queue;
        $this->webConfig = $webConfig;
    }

    public function queueTransferred(int $payoutId): void
    {
        $this->queue->defer(function () use ($payoutId): void {
            $payout = $this->payouts->findPayout($payoutId);
            $user = $payout ? $this->users->findById((int) $payout['partner_user_id']) : null;
            $email = trim((string) ($user['email'] ?? ''));
            if (! $payout || $email === '') {
                return;
            }

            $rows = [
                'Jumlah transfer' => EmailLayout::rupiah($payout['amount']),
                'Rekening tujuan' => trim($payout['bank_name'] . ' ' . $payout['bank_account_number']),
                'Atas nama' => (string) $payout['bank_account_name'],
                'Komisi sampai' => self::periodEnd((string) $payout['cutoff_at']),
                'Tanggal transfer' => EmailLayout::dateTime($payout['transferred_at']),
            ];
            $note = trim((string) ($payout['note'] ?? ''));
            if ($note !== '') {
                $rows['Catatan admin'] = $note;
            }

            $name = (string) ($payout['partner_name'] ?: ($user['name'] ?? ''));
            $content = [
                'greeting_name' => $name,
                'paragraphs' => [sprintf(
                    'Komisi Mitra Carlynk Anda sebesar %s sudah kami transfer ke rekening Anda. Terima kasih sudah mengenalkan Carlynk ke showroom.',
                    EmailLayout::rupiah($payout['amount'])
                )],
                'rows' => $rows,
                'action' => ['label' => 'Lihat bukti transfer', 'url' => self::partnerUrl('/mitra/komisi')],
                'note' => 'Bukti transfer dan rincian komisinya ada di halaman Komisi akun Mitra Anda.',
            ];

            try {
                [$text, $html] = EmailLayout::forBrand($this->webConfig)->render($content);
                $message = new MailMessage($email, $name, 'Komisi Mitra Carlynk sudah ditransfer', $text, $html);
            } catch (Throwable $exception) {
                error_log(sprintf('[email] %s %d tidak dibuat: %s', self::TRANSFERRED, $payoutId, $exception->getMessage()));

                return;
            }

            $this->dispatcher->dispatchOnce($message, [
                'template_key' => self::TRANSFERRED,
                'user_id' => (int) $payout['partner_user_id'],
                'source_type' => self::SOURCE_TYPE,
                'source_id' => (string) $payoutId,
            ]);
        });
    }

    /** "Minggu, 27 Des 2026": hari terakhir komisi yang ikut transfer ini. */
    private static function periodEnd(string $cutoff): string
    {
        $timestamp = strtotime($cutoff);
        if ($timestamp === false) {
            return '-';
        }
        $days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $last = $timestamp - 86400;

        return sprintf('%s, %d %s %s', $days[(int) date('w', $last)], (int) date('j', $last), $months[(int) date('n', $last) - 1], date('Y', $last));
    }

    /** Halaman akun Mitra ada di host Mitra (mitra.carlynk.id) bila sudah diatur. */
    private static function partnerUrl(string $path): string
    {
        $host = trim((string) config('app.role_hosts.mitra', ''));
        if ($host === '') {
            return EmailLayout::url($path);
        }
        $scheme = parse_url((string) config('app.url', ''), PHP_URL_SCHEME) ?: 'https';

        return $scheme . '://' . $host . '/' . ltrim($path, '/');
    }
}
