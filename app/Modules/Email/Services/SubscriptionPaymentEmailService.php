<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomAddonBilling;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\PromoRenewalPricing;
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
    public const QRIS_CREATED = 'subscription_qris_created';
    public const MANUAL_INSTRUCTIONS = 'subscription_manual_instructions';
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

    /** Add-on yang ikut tagihan paket; null = tanpa add-on (tes lama). */
    private ?ShowroomAddonRepository $addons;

    /** Diskon perpanjangan promo dibaca dari Master Harga (PromoRenewalPricing). */
    private ?MasterDataService $masterData;

    public function __construct(
        ShowroomRepository $showrooms,
        AuthUserRepository $users,
        NotificationRepository $admins,
        EmailDispatchService $dispatcher,
        DeferredEmailQueue $queue,
        ?WebConfigService $webConfig = null,
        ?ShowroomAddonRepository $addons = null,
        ?MasterDataService $masterData = null
    ) {
        $this->showrooms = $showrooms;
        $this->users = $users;
        $this->admins = $admins;
        $this->dispatcher = $dispatcher;
        $this->queue = $queue;
        $this->webConfig = $webConfig;
        $this->addons = $addons;
        $this->masterData = $masterData;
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

            $rows = $this->planRows($showroom) + $this->addonRows($this->billedAddonLines($showroomId), (float) ($showroom['selected_plan_price'] ?? 0));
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
     * Kode QRIS Midtrans dibuat untuk tagihan paket: kodenya ikut di email
     * supaya bisa dipindai dari layar lain. Berlaku singkat (15 menit).
     */
    public function queueQrisCreated(int $showroomId): void
    {
        $this->queue->defer(function () use ($showroomId): void {
            $showroom = $this->showrooms->findById($showroomId);
            $orderId = trim((string) ($showroom['subscription_midtrans_order_id'] ?? ''));
            if (! $showroom || $orderId === '' || ! empty($showroom['subscription_midtrans_paid_at'])) {
                return;
            }

            $paymentData = json_decode((string) ($showroom['subscription_midtrans_payment_data'] ?? ''), true);
            $qrCodeUrl = is_array($paymentData) ? trim((string) ($paymentData['qr_code_url'] ?? '')) : '';
            if ($qrCodeUrl === '') {
                return;
            }

            $rows = $this->billRows($showroom, $this->billedAddonLines($showroomId));
            $rows['Metode pembayaran'] = 'QRIS';
            $rows['Bayar sebelum'] = EmailLayout::dateTime($showroom['subscription_midtrans_expires_at'] ?? null);

            $this->sendToOwner(
                $showroom,
                sprintf('Kode QRIS untuk paket %s', (string) ($showroom['selected_plan_name'] ?? '')),
                [
                    'paragraphs' => [sprintf(
                        'Berikut kode QRIS untuk membayar paket showroom %s. Pindai dengan aplikasi bank atau e-wallet yang mendukung QRIS. Pembayaran akan terkonfirmasi otomatis begitu kami menerimanya.',
                        $this->showroomName($showroom)
                    )],
                    'rows' => $rows,
                    'image' => ['url' => $qrCodeUrl, 'alt' => 'Kode QRIS', 'caption' => 'Pindai kode ini untuk membayar'],
                    'action' => ['label' => 'Lihat tagihan', 'url' => EmailLayout::url('/seller/billing')],
                    'note' => 'Kode ini hanya berlaku sampai batas waktu di atas. Setelah itu, buat kode QRIS baru di halaman Tagihan.',
                ],
                self::QRIS_CREATED,
                $showroomId . ':' . $orderId
            );
        });
    }

    /**
     * Pemilik memilih transfer manual dan rekening tujuan tampil di layar:
     * arahan yang sama dikirim ke emailnya. Satu kali per tagihan (paket
     * yang dipilih, siklus, dan total yang sama).
     *
     * @param list<array<string, mixed>> $addonLines add-on yang ikut tagihan ini
     * @param array{bank_name: string, account_number: string, account_holder: string} $destination
     */
    public function queueManualInstructions(int $showroomId, array $addonLines, array $destination): void
    {
        $this->queue->defer(function () use ($showroomId, $addonLines, $destination): void {
            $showroom = $this->showrooms->findById($showroomId);
            $status = (string) ($showroom['subscription_payment_status'] ?? 'unpaid');
            if (! $showroom || trim((string) ($showroom['selected_plan_name'] ?? '')) === '' || $status === 'pending_verification') {
                return;
            }

            $rows = $this->billRows($showroom, $addonLines);
            $total = $rows['Total tagihan'];
            $rows['Bank tujuan'] = $destination['bank_name'] !== '' ? $destination['bank_name'] : '-';
            $rows['Nomor rekening'] = $destination['account_number'];
            $rows['Atas nama'] = $destination['account_holder'] !== '' ? $destination['account_holder'] : '-';

            $this->sendToOwner(
                $showroom,
                sprintf('Arahan transfer untuk paket %s', (string) $showroom['selected_plan_name']),
                [
                    'paragraphs' => [sprintf(
                        'Anda memilih transfer manual untuk membayar paket showroom %s. Transfer %s ke rekening di bawah ini.',
                        $this->showroomName($showroom),
                        $total
                    )],
                    'rows' => $rows,
                    'action' => ['label' => 'Unggah bukti transfer', 'url' => EmailLayout::url('/seller/billing')],
                    'after' => ['Setelah transfer, unggah foto atau PDF bukti transfer di halaman Tagihan. Admin akan mencocokkannya dengan mutasi rekening lalu mengonfirmasi pembayaran Anda.'],
                    'note' => 'Transfer tepat sesuai total di atas supaya pembayaran Anda mudah dicocokkan.',
                ],
                self::MANUAL_INSTRUCTIONS,
                // Tagihan yang sama = paket yang dipilih, siklus, penolakan
                // terakhir, dan total yang sama (diringkas: source_id maks. 120).
                $showroomId . ':manual:' . substr(hash('sha256', implode('|', [
                    (string) ($showroom['selected_plan_name'] ?? ''),
                    (string) ($showroom['selected_plan_selected_at'] ?? ''),
                    (string) ($showroom['subscription_next_due_at'] ?? ''),
                    (string) ($showroom['subscription_rejected_at'] ?? ''),
                    preg_replace('/\D/', '', $total),
                ])), 0, 24)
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
            if ($paid !== null) {
                $rows += $this->addonRows(
                    ShowroomAddonBilling::historyLines($paid['addons_data'] ?? null),
                    $paidPrice ?? (float) ($showroom['selected_plan_price'] ?? 0)
                );
            }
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

            $rows = $this->planRows($showroom)
                + $this->addonRows($this->billedAddonLines($showroomId), (float) ($showroom['selected_plan_price'] ?? 0));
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

            $rows = ['Showroom' => $this->showroomName($showroom)] + $this->planRows($showroom)
                + $this->addonRows($this->billedAddonLines($showroomId), (float) ($showroom['selected_plan_price'] ?? 0));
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

    /** Paket Master Harga; kosong kalau tidak bisa dibaca (email tetap terkirim). */
    private function pricingPlans(): array
    {
        if ($this->masterData === null) {
            return [];
        }

        try {
            $plans = $this->masterData->get('pricing.plans')['data']['plans'] ?? [];

            return is_array($plans) ? array_values($plans) : [];
        } catch (Throwable $exception) {
            return [];
        }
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
        if ($renewalPrice !== null) {
            $renewalPrice = PromoRenewalPricing::upcomingRenewalPrice($showroom, $this->pricingPlans());
        }
        if ($renewalPrice === null && $paidPrice !== null && abs($currentPrice - $paidPrice) >= 0.01) {
            $renewalPrice = $currentPrice;
        }
        if ($renewalPrice !== null) {
            $rows['Harga perpanjangan'] = EmailLayout::rupiah($renewalPrice);
        }

        return $rows;
    }

    /**
     * Add-on yang dibekukan di tagihan paket yang sedang dibayar
     * (ShowroomAddonBilling::freeze()).
     *
     * @return list<array<string, mixed>>
     */
    private function billedAddonLines(int $showroomId): array
    {
        if ($this->addons === null) {
            return [];
        }

        $lines = [];
        foreach ($this->addons->findByShowroom($showroomId) as $row) {
            if (($row['billed_at'] ?? null) === null) {
                continue;
            }
            $lines[] = [
                'addon_type' => (string) $row['addon_type'],
                'quantity' => (int) $row['billed_quantity'],
                'months' => (int) $row['billed_months'],
                'amount' => (float) $row['billed_amount'],
            ];
        }

        return $lines;
    }

    /**
     * Satu baris per add-on ("Add-on Listing +20 listing" => "Rp 700.000
     * (7 bulan)") dan total tagihan (harga paket + add-on). Kosong bila
     * tagihan tanpa add-on.
     */
    private function addonRows(array $lines, float $planAmount): array
    {
        if ($lines === []) {
            return [];
        }

        $rows = [];
        $total = $planAmount;
        foreach ($lines as $line) {
            $type = (string) $line['addon_type'];
            $label = AddonCatalog::typeLabel($type) . ' ' . AddonCatalog::label($type, (int) $line['quantity']);
            $rows[$label] = EmailLayout::rupiah($line['amount']) . ' (' . (int) $line['months'] . ' bulan)';
            $total += (float) $line['amount'];
        }
        $rows['Total tagihan'] = EmailLayout::rupiah($total);

        return $rows;
    }

    /**
     * Rincian tagihan paket berjalan: paket, add-on yang ikut, dan selalu
     * baris "Total tagihan" (juga tanpa add-on).
     */
    private function billRows(array $showroom, array $addonLines): array
    {
        $planAmount = (float) ($showroom['selected_plan_price'] ?? 0);
        $rows = $this->planRows($showroom) + $this->addonRows($addonLines, $planAmount);
        if (! isset($rows['Total tagihan'])) {
            $rows['Total tagihan'] = EmailLayout::rupiah($planAmount);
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
