<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use Throwable;

/**
 * Email pembayaran paket langganan showroom: ke pemilik showroom, dan ke
 * admin untuk bukti transfer yang perlu diperiksa.
 *
 * Seperti TransactionPaymentEmailService: method queue*() hanya mendaftarkan
 * pekerjaan, data showroom dibaca ulang saat pekerjaan dijalankan, dan
 * kejadian yang sama tidak dikirim dua kali ke penerima yang sama.
 */
class SubscriptionPaymentEmailService
{
    public const INVOICE = 'subscription_invoice';
    public const VA_CREATED = 'subscription_va_created';
    public const PAID = 'subscription_paid';
    public const REJECTED = 'subscription_rejected';
    public const PROOF_SUBMITTED = 'subscription_proof_submitted';

    private const SOURCE_TYPE = 'showroom_subscription';

    private ShowroomRepository $showrooms;

    private AuthUserRepository $users;

    private NotificationRepository $admins;

    private EmailDispatchService $dispatcher;

    private DeferredEmailQueue $queue;

    private ?WebConfigService $webConfig;

    public function __construct(
        ShowroomRepository $showrooms,
        AuthUserRepository $users,
        NotificationRepository $admins,
        EmailDispatchService $dispatcher,
        DeferredEmailQueue $queue,
        ?WebConfigService $webConfig = null
    ) {
        $this->showrooms = $showrooms;
        $this->users = $users;
        $this->admins = $admins;
        $this->dispatcher = $dispatcher;
        $this->queue = $queue;
        $this->webConfig = $webConfig;
    }

    /**
     * Pemilik baru memilih (atau mengganti) paket: tagihan paket dibuat.
     */
    public function queuePlanSelected(int $showroomId): void
    {
        $this->queue->defer(function () use ($showroomId): void {
            $showroom = $this->showrooms->findById($showroomId);
            if (! $showroom
                || ($showroom['subscription_payment_status'] ?? null) !== 'unpaid'
                || trim((string) ($showroom['selected_plan_name'] ?? '')) === ''
                || (int) ($showroom['selected_plan_price'] ?? 0) <= 0) {
                return;
            }

            $this->sendToOwner(
                $showroom,
                sprintf('Tagihan paket %s untuk %s', $showroom['selected_plan_name'], $this->showroomName($showroom)),
                [
                    'paragraphs' => [sprintf(
                        'Paket %s untuk showroom %s sudah dipilih. Selesaikan pembayarannya supaya showroom Anda bisa aktif dan tayang.',
                        $showroom['selected_plan_name'],
                        $this->showroomName($showroom)
                    )],
                    'rows' => $this->planRows($showroom),
                    'action' => ['label' => 'Bayar tagihan', 'url' => EmailLayout::url('/seller/billing')],
                    'after' => ['Anda bisa membayar lewat Virtual Account, QRIS, atau transfer manual (unggah bukti transfer) di halaman Tagihan.'],
                ],
                self::INVOICE,
                $showroomId . ':plan:' . (string) ($showroom['selected_plan_selected_at'] ?? '')
            );
        });
    }

    /**
     * Virtual Account Midtrans dibuat untuk tagihan paket.
     */
    public function queueVirtualAccountCreated(int $showroomId): void
    {
        $this->queue->defer(function () use ($showroomId): void {
            $showroom = $this->showrooms->findById($showroomId);
            $orderId = trim((string) ($showroom['subscription_midtrans_order_id'] ?? ''));
            if (! $showroom || $orderId === '' || ! empty($showroom['subscription_midtrans_paid_at'])) {
                return;
            }

            $paymentData = json_decode((string) ($showroom['subscription_midtrans_payment_data'] ?? ''), true);
            $paymentData = is_array($paymentData) ? $paymentData : [];

            $rows = $this->planRows($showroom);
            $rows['Bank'] = strtoupper(trim((string) ($paymentData['bank'] ?? ''))) ?: '-';
            $rows['Nomor Virtual Account'] = trim((string) ($paymentData['va_number'] ?? '')) ?: 'lihat di halaman Tagihan';
            $rows['Bayar sebelum'] = EmailLayout::dateTime($showroom['subscription_midtrans_expires_at'] ?? null);

            $this->sendToOwner(
                $showroom,
                sprintf('Nomor Virtual Account untuk paket %s', (string) ($showroom['selected_plan_name'] ?? '')),
                [
                    'paragraphs' => [sprintf(
                        'Berikut nomor Virtual Account untuk membayar paket showroom %s. Pembayaran akan terkonfirmasi otomatis begitu kami menerimanya.',
                        $this->showroomName($showroom)
                    )],
                    'rows' => $rows,
                    'action' => ['label' => 'Lihat tagihan', 'url' => EmailLayout::url('/seller/billing')],
                    'note' => 'Nomor ini hanya berlaku sampai batas waktu di atas. Setelah itu, buat Virtual Account baru di halaman Tagihan.',
                ],
                self::VA_CREATED,
                $showroomId . ':' . $orderId
            );
        });
    }

    /**
     * Pembayaran paket terkonfirmasi, oleh admin atau otomatis lewat Midtrans.
     * $eventKey membedakan satu pembayaran dari yang lain (order id Midtrans,
     * atau waktu konfirmasi admin), supaya callback Midtrans yang datang dua
     * kali tidak menghasilkan dua email.
     */
    public function queuePaid(int $showroomId, string $eventKey): void
    {
        $this->queue->defer(function () use ($showroomId, $eventKey): void {
            $showroom = $this->showrooms->findById($showroomId);
            if (! $showroom || ($showroom['subscription_payment_status'] ?? null) !== 'paid') {
                return;
            }

            // Harga dari riwayat pembayaran, bukan selected_plan_price: setelah
            // pembayaran pertama paket promo "Pembayaran pertama" dikonfirmasi,
            // selected_plan_price sudah berisi harga perpanjangan.
            $paid = $this->showrooms->findLatestPaidSubscriptionPayment($showroomId);
            $paidPrice = $paid !== null && $paid['plan_price'] !== null ? (float) $paid['plan_price'] : null;
            $rows = $this->planRows($showroom, $paidPrice);
            $rows['Dikonfirmasi'] = EmailLayout::dateTime($showroom['subscription_confirmed_at'] ?? null);
            if (! empty($showroom['subscription_next_due_at'])) {
                $rows['Berlaku sampai'] = EmailLayout::dateTime($showroom['subscription_next_due_at']);
            }

            $this->sendToOwner(
                $showroom,
                sprintf('Pembayaran paket %s berhasil', (string) ($showroom['selected_plan_name'] ?? '')),
                [
                    'paragraphs' => [sprintf(
                        'Pembayaran paket untuk showroom %s sudah kami terima dan terkonfirmasi. Terima kasih.',
                        $this->showroomName($showroom)
                    )],
                    'rows' => $rows,
                    'action' => ['label' => 'Buka dashboard', 'url' => EmailLayout::url('/seller/billing')],
                    'note' => 'Simpan email ini sebagai bukti pembayaran Anda.',
                ],
                self::PAID,
                $showroomId . ':' . $eventKey
            );
        });
    }

    public function queueRejected(int $showroomId): void
    {
        $this->queue->defer(function () use ($showroomId): void {
            $showroom = $this->showrooms->findById($showroomId);
            $rejectedAt = trim((string) ($showroom['subscription_rejected_at'] ?? ''));
            if (! $showroom || ($showroom['subscription_payment_status'] ?? null) !== 'rejected' || $rejectedAt === '') {
                return;
            }

            $rows = $this->planRows($showroom);
            $rows['Alasan penolakan'] = trim((string) ($showroom['subscription_rejected_reason'] ?? '')) ?: '-';

            $this->sendToOwner(
                $showroom,
                sprintf('Pembayaran paket %s belum bisa dikonfirmasi', (string) ($showroom['selected_plan_name'] ?? '')),
                [
                    'paragraphs' => [sprintf(
                        'Admin belum bisa mengonfirmasi pembayaran paket untuk showroom %s.',
                        $this->showroomName($showroom)
                    )],
                    'rows' => $rows,
                    'action' => ['label' => 'Unggah ulang bukti', 'url' => EmailLayout::url('/seller/billing')],
                    'after' => ['Periksa alasan di atas, lalu unggah bukti transfer yang benar atau bayar lewat Virtual Account atau QRIS.'],
                ],
                self::REJECTED,
                $showroomId . ':' . $rejectedAt
            );
        });
    }

    /**
     * Pemilik mengunggah bukti transfer paket: admin perlu memeriksanya.
     */
    public function queueProofSubmitted(int $showroomId): void
    {
        $this->queue->defer(function () use ($showroomId): void {
            $showroom = $this->showrooms->findById($showroomId);
            $submittedAt = trim((string) ($showroom['subscription_proof_submitted_at'] ?? ''));
            if (! $showroom
                || ($showroom['subscription_payment_status'] ?? null) !== 'pending_verification'
                || trim((string) ($showroom['subscription_proof_path'] ?? '')) === ''
                || $submittedAt === '') {
                return;
            }

            $rows = ['Showroom' => $this->showroomName($showroom)] + $this->planRows($showroom);
            $rows['Bukti diunggah'] = EmailLayout::dateTime($submittedAt);
            $note = trim((string) ($showroom['subscription_proof_note'] ?? ''));
            if ($note !== '') {
                $rows['Catatan'] = $note;
            }

            $layout = $this->layout();
            foreach ($this->admins->listActiveAdmins() as $admin) {
                $this->send(
                    $layout,
                    $admin,
                    sprintf('Bukti transfer paket %s menunggu pemeriksaan', $this->showroomName($showroom)),
                    [
                        'paragraphs' => [
                            sprintf('Showroom %s mengunggah bukti transfer pembayaran paket.', $this->showroomName($showroom)),
                            'Cocokkan dengan mutasi rekening, lalu konfirmasi atau tolak di halaman langganan jatuh tempo.',
                        ],
                        'rows' => $rows,
                        'action' => ['label' => 'Periksa bukti transfer', 'url' => EmailLayout::url('/admin/subscriptions-due')],
                    ],
                    self::PROOF_SUBMITTED,
                    $showroomId . ':' . $submittedAt
                );
            }
        });
    }

    private function sendToOwner(array $showroom, string $subject, array $content, string $templateKey, string $sourceId): void
    {
        $owner = $this->users->findById((int) ($showroom['user_id'] ?? 0));
        if (! $owner) {
            return;
        }

        $this->send($this->layout(), $owner, $subject, $content, $templateKey, $sourceId);
    }

    private function send(EmailLayout $layout, array $user, string $subject, array $content, string $templateKey, string $sourceId): void
    {
        $email = trim((string) ($user['email'] ?? ''));
        if ($email === '') {
            return;
        }

        $name = (string) ($user['name'] ?? '');
        $content['greeting_name'] = $name;

        try {
            [$text, $html] = $layout->render($content);
            $message = new MailMessage($email, $name, $subject, $text, $html);
        } catch (Throwable $exception) {
            error_log(sprintf('[email] %s showroom %s tidak dibuat: %s', $templateKey, $sourceId, $exception->getMessage()));

            return;
        }

        $this->dispatcher->dispatchOnce($message, [
            'template_key' => $templateKey,
            'user_id' => isset($user['id']) ? (int) $user['id'] : null,
            'source_type' => self::SOURCE_TYPE,
            'source_id' => $sourceId,
        ]);
    }

    /**
     * $paidPrice: jumlah yang dibayar untuk email bukti bayar. Tanpa itu,
     * "Harga" adalah tagihan siklus berjalan (selected_plan_price).
     */
    private function planRows(array $showroom, ?float $paidPrice = null): array
    {
        $currentPrice = (float) ($showroom['selected_plan_price'] ?? 0);
        $rows = [
            'Paket' => trim((string) ($showroom['selected_plan_name'] ?? '')) ?: '-',
            'Harga' => EmailLayout::rupiah($paidPrice ?? $currentPrice),
        ];

        $period = trim((string) ($showroom['selected_plan_billing_period'] ?? ''));
        if ($period !== '') {
            $rows['Periode'] = $period;
        }

        // Paket promo "Pembayaran pertama": sebutkan harga perpanjangannya.
        // Sebelum lunas harganya ada di selected_plan_renewal_price; sesudah
        // lunas sudah pindah ke selected_plan_price (beda dari yang dibayar).
        $renewalPrice = $showroom['selected_plan_renewal_price'] ?? null;
        if ($renewalPrice === null && $paidPrice !== null && abs($currentPrice - $paidPrice) >= 0.01) {
            $renewalPrice = $currentPrice;
        }
        if ($renewalPrice !== null) {
            $rows['Harga perpanjangan'] = EmailLayout::rupiah($renewalPrice);
        }

        return $rows;
    }

    private function showroomName(array $showroom): string
    {
        $name = trim((string) ($showroom['name'] ?? ''));

        return $name !== '' ? $name : 'Anda';
    }

    private function layout(): EmailLayout
    {
        return EmailLayout::forBrand($this->webConfig);
    }
}
