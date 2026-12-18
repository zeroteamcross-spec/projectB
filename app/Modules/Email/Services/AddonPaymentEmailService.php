<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\MidtransChargeData;
use Throwable;

/**
 * Email pembayaran add-on paket di tengah masa paket (ShowroomAddonService):
 * ke pemilik showroom, dan ke admin untuk bukti transfer yang perlu
 * diperiksa. Add-on yang ikut tagihan perpanjangan paket masuk ke email
 * tagihan paket (SubscriptionPaymentEmailService).
 *
 * Seperti SubscriptionPaymentEmailService: queue*() hanya mendaftarkan
 * pekerjaan, data dibaca ulang saat dijalankan, dan kejadian yang sama tidak
 * dikirim dua kali ke penerima yang sama.
 */
class AddonPaymentEmailService
{
    public const VA_CREATED = 'addon_va_created';
    public const QRIS_CREATED = 'addon_qris_created';
    public const MANUAL_INSTRUCTIONS = 'addon_manual_instructions';
    public const PAID = 'addon_paid';
    public const REJECTED = 'addon_rejected';
    public const PROOF_SUBMITTED = 'addon_proof_submitted';

    private const SOURCE_TYPE = 'showroom_addon_payment';

    private ShowroomAddonRepository $addons;

    private AuthUserRepository $users;

    private NotificationRepository $admins;

    private EmailDispatchService $dispatcher;

    private DeferredEmailQueue $queue;

    private ?WebConfigService $webConfig;

    public function __construct(
        ShowroomAddonRepository $addons,
        AuthUserRepository $users,
        NotificationRepository $admins,
        EmailDispatchService $dispatcher,
        DeferredEmailQueue $queue,
        ?WebConfigService $webConfig = null
    ) {
        $this->addons = $addons;
        $this->users = $users;
        $this->admins = $admins;
        $this->dispatcher = $dispatcher;
        $this->queue = $queue;
        $this->webConfig = $webConfig;
    }

    public function queueVirtualAccountCreated(int $paymentId): void
    {
        $this->queue->defer(function () use ($paymentId): void {
            $payment = $this->addons->findPayment($paymentId);
            if (! $payment || ($payment['status'] ?? null) !== 'pending_payment') {
                return;
            }

            $data = MidtransChargeData::decode($payment['midtrans_payment_data'] ?? null);
            $rows = $this->rows($payment);
            $rows['Bank'] = strtoupper(trim((string) ($data['bank'] ?? ''))) ?: '-';
            $rows['Nomor Virtual Account'] = trim((string) ($data['va_number'] ?? '')) ?: 'lihat di halaman Langganan';
            $rows['Bayar sebelum'] = EmailLayout::dateTime($payment['midtrans_expires_at'] ?? null);

            $this->sendToOwner($payment, sprintf('Nomor Virtual Account untuk %s', $this->name($payment)), [
                'paragraphs' => [sprintf(
                    'Berikut nomor Virtual Account untuk membayar %s showroom %s. Add-on langsung aktif begitu pembayaran kami terima.',
                    $this->name($payment),
                    $this->showroomName($payment)
                )],
                'rows' => $rows,
                'action' => ['label' => 'Lihat tagihan', 'url' => EmailLayout::url('/seller/billing')],
                'note' => 'Nomor ini hanya berlaku sampai batas waktu di atas. Setelah itu, buat pembayaran baru di halaman Langganan.',
            ], self::VA_CREATED, (string) $paymentId);
        });
    }

    /** Kode QRIS dibuat untuk pembelian add-on: kodenya ikut di email (berlaku 15 menit). */
    public function queueQrisCreated(int $paymentId): void
    {
        $this->queue->defer(function () use ($paymentId): void {
            $payment = $this->addons->findPayment($paymentId);
            if (! $payment || ($payment['status'] ?? null) !== 'pending_payment') {
                return;
            }

            $data = MidtransChargeData::decode($payment['midtrans_payment_data'] ?? null);
            $qrCodeUrl = trim((string) ($data['qr_code_url'] ?? ''));
            if ($qrCodeUrl === '') {
                return;
            }
            $rows = $this->rows($payment);
            $rows['Metode pembayaran'] = 'QRIS';
            $rows['Bayar sebelum'] = EmailLayout::dateTime($payment['midtrans_expires_at'] ?? null);

            $this->sendToOwner($payment, sprintf('Kode QRIS untuk %s', $this->name($payment)), [
                'paragraphs' => [sprintf(
                    'Berikut kode QRIS untuk membayar %s showroom %s. Pindai dengan aplikasi bank atau e-wallet yang mendukung QRIS. Add-on langsung aktif begitu pembayaran kami terima.',
                    $this->name($payment),
                    $this->showroomName($payment)
                )],
                'rows' => $rows,
                'image' => ['url' => $qrCodeUrl, 'alt' => 'Kode QRIS', 'caption' => 'Pindai kode ini untuk membayar'],
                'action' => ['label' => 'Lihat tagihan', 'url' => EmailLayout::url('/seller/billing')],
                'note' => 'Kode ini hanya berlaku sampai batas waktu di atas. Setelah itu, buat pembayaran baru di halaman Langganan.',
            ], self::QRIS_CREATED, (string) $paymentId);
        });
    }

    /**
     * Pemilik memilih transfer manual untuk satu pilihan add-on dan rekening
     * tujuan tampil di layar. Belum ada baris pembayaran (dibuat saat bukti
     * diunggah), jadi rinciannya dari hitungan harga saat itu. Satu kali per
     * pilihan, jumlah, dan masa yang sama.
     *
     * @param array<string, mixed> $quote ShowroomAddonService::quote()
     * @param array{bank_name: string, account_number: string, account_holder: string} $destination
     */
    public function queueManualInstructions(array $showroom, array $quote, array $destination): void
    {
        $payment = [
            'addon_type' => $quote['type'],
            'quantity' => $quote['quantity'],
            'monthly_price' => $quote['monthly_price'],
            'previous_quantity' => $quote['previous_quantity'],
            'previous_monthly_price' => $quote['previous_monthly_price'],
            'months' => $quote['months'],
            'amount' => $quote['amount'],
            'showroom_user_id' => (int) ($showroom['user_id'] ?? 0),
            'showroom_name' => (string) ($showroom['name'] ?? ''),
        ];
        // Diringkas: source_id maks. 120 karakter, id pilihan bisa 64.
        $sourceId = 'showroom:' . (int) ($showroom['id'] ?? 0) . ':manual:' . substr(hash('sha256', implode('|', [
            (string) $quote['option_id'],
            (int) $quote['amount'],
            (string) $quote['period_ends_at'],
        ])), 0, 24);

        $this->queue->defer(function () use ($payment, $destination, $sourceId): void {
            $rows = $this->rows($payment);
            $rows['Bank tujuan'] = $destination['bank_name'] !== '' ? $destination['bank_name'] : '-';
            $rows['Nomor rekening'] = $destination['account_number'];
            $rows['Atas nama'] = $destination['account_holder'] !== '' ? $destination['account_holder'] : '-';

            $this->sendToOwner($payment, sprintf('Arahan transfer untuk %s', $this->name($payment)), [
                'paragraphs' => [sprintf(
                    'Anda memilih transfer manual untuk membeli %s showroom %s. Transfer %s ke rekening di bawah ini.',
                    $this->name($payment),
                    $this->showroomName($payment),
                    EmailLayout::rupiah((float) $payment['amount'])
                )],
                'rows' => $rows,
                'action' => ['label' => 'Unggah bukti transfer', 'url' => EmailLayout::url('/seller/billing')],
                'after' => ['Setelah transfer, unggah foto atau PDF bukti transfer di bagian Add-on halaman Langganan. Admin akan mencocokkannya dengan mutasi rekening lalu mengaktifkan add-on Anda.'],
                'note' => 'Transfer tepat sesuai jumlah di atas supaya pembayaran Anda mudah dicocokkan.',
            ], self::MANUAL_INSTRUCTIONS, $sourceId);
        });
    }

    public function queuePaid(int $paymentId, string $eventKey): void
    {
        $this->queue->defer(function () use ($paymentId, $eventKey): void {
            $payment = $this->addons->findPayment($paymentId);
            if (! $payment || ($payment['status'] ?? null) !== 'paid') {
                return;
            }

            $rows = $this->rows($payment);
            $rows['Dikonfirmasi'] = EmailLayout::dateTime($payment['decided_at'] ?? null);
            $rows['Berlaku sampai'] = EmailLayout::dateTime($payment['period_ends_at'] ?? null);

            $this->sendToOwner($payment, sprintf('%s sudah aktif', $this->name($payment)), [
                'paragraphs' => [sprintf(
                    'Pembayaran %s untuk showroom %s sudah kami terima. Add-on ini aktif sampai akhir masa paket Anda dan ikut tagihan perpanjangan paket berikutnya.',
                    $this->name($payment),
                    $this->showroomName($payment)
                )],
                'rows' => $rows,
                'action' => ['label' => 'Buka halaman Langganan', 'url' => EmailLayout::url('/seller/billing')],
                'note' => 'Simpan email ini sebagai bukti pembayaran Anda.',
            ], self::PAID, $paymentId . ':' . $eventKey);
        });
    }

    public function queueRejected(int $paymentId): void
    {
        $this->queue->defer(function () use ($paymentId): void {
            $payment = $this->addons->findPayment($paymentId);
            if (! $payment || ($payment['status'] ?? null) !== 'rejected') {
                return;
            }

            $rows = $this->rows($payment);
            $rows['Alasan penolakan'] = trim((string) ($payment['rejected_reason'] ?? '')) ?: '-';

            $this->sendToOwner($payment, sprintf('Pembayaran %s belum bisa dikonfirmasi', $this->name($payment)), [
                'paragraphs' => [sprintf(
                    'Admin belum bisa mengonfirmasi pembayaran %s untuk showroom %s.',
                    $this->name($payment),
                    $this->showroomName($payment)
                )],
                'rows' => $rows,
                'action' => ['label' => 'Buka halaman Langganan', 'url' => EmailLayout::url('/seller/billing')],
                'after' => ['Periksa alasan di atas, lalu beli lagi add-on ini dengan bukti transfer yang benar atau lewat Virtual Account atau QRIS.'],
            ], self::REJECTED, (string) $paymentId);
        });
    }

    public function queueProofSubmitted(int $paymentId): void
    {
        $this->queue->defer(function () use ($paymentId): void {
            $payment = $this->addons->findPayment($paymentId);
            if (! $payment || ($payment['status'] ?? null) !== 'pending_verification') {
                return;
            }

            $rows = ['Showroom' => $this->showroomName($payment)] + $this->rows($payment);
            $rows['Bukti diunggah'] = EmailLayout::dateTime($payment['proof_submitted_at'] ?? null);
            $note = trim((string) ($payment['proof_note'] ?? ''));
            if ($note !== '') {
                $rows['Catatan'] = $note;
            }

            $layout = $this->layout();
            foreach ($this->admins->listActiveAdmins() as $admin) {
                $this->send($layout, $admin, sprintf('Bukti transfer add-on %s menunggu pemeriksaan', $this->showroomName($payment)), [
                    'paragraphs' => [
                        sprintf('Showroom %s mengunggah bukti transfer pembayaran %s.', $this->showroomName($payment), $this->name($payment)),
                        'Cocokkan dengan mutasi rekening, lalu konfirmasi atau tolak di halaman Tagihan Berulang.',
                    ],
                    'rows' => $rows,
                    'action' => ['label' => 'Periksa bukti transfer', 'url' => EmailLayout::url('/admin/subscriptions-due')],
                ], self::PROOF_SUBMITTED, (string) $paymentId);
            }
        });
    }

    /** Baris rincian pembayaran add-on. */
    private function rows(array $payment): array
    {
        $type = (string) ($payment['addon_type'] ?? '');
        $rows = [
            'Add-on' => $this->name($payment),
            'Harga per bulan' => EmailLayout::rupiah((float) ($payment['monthly_price'] ?? 0)),
        ];

        if (isset($payment['previous_quantity'])) {
            $rows['Sebelumnya'] = AddonCatalog::label($type, (int) $payment['previous_quantity'])
                . ' (' . EmailLayout::rupiah((float) ($payment['previous_monthly_price'] ?? 0)) . '/bulan)';
        }

        $rows['Lama'] = (int) ($payment['months'] ?? 0) . ' bulan (sisa masa paket)';
        $rows['Jumlah bayar'] = EmailLayout::rupiah((float) ($payment['amount'] ?? 0));

        return $rows;
    }

    private function name(array $payment): string
    {
        $type = (string) ($payment['addon_type'] ?? '');

        return AddonCatalog::typeLabel($type) . ' ' . AddonCatalog::label($type, (int) ($payment['quantity'] ?? 0));
    }

    private function showroomName(array $payment): string
    {
        $name = trim((string) ($payment['showroom_name'] ?? ''));

        return $name !== '' ? $name : 'Anda';
    }

    private function sendToOwner(array $payment, string $subject, array $content, string $templateKey, string $sourceId): void
    {
        $owner = $this->users->findById((int) ($payment['showroom_user_id'] ?? 0));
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
            error_log(sprintf('[email] %s add-on %s tidak dibuat: %s', $templateKey, $sourceId, $exception->getMessage()));

            return;
        }

        $this->dispatcher->dispatchOnce($message, [
            'template_key' => $templateKey,
            'user_id' => isset($user['id']) ? (int) $user['id'] : null,
            'source_type' => self::SOURCE_TYPE,
            'source_id' => $sourceId,
        ]);
    }

    private function layout(): EmailLayout
    {
        return EmailLayout::forBrand($this->webConfig);
    }
}
