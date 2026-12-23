<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\TransferProofFile;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\Email\Services\AddonPaymentEmailService;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\BillingCycle;
use App\Modules\Showrooms\Support\MidtransChargeData;
use App\Modules\Showrooms\Support\ShowroomSliderLimit;
use App\Modules\Showrooms\Support\SubscriptionPaymentMode;
use Throwable;

/**
 * Add-on paket showroom (docs/TUGAS_ADDON_MASTER_HARGA.md): Add-on Listing
 * dan Add-on Marketing, dibeli di halaman Langganan oleh showroom yang
 * paketnya aktif.
 *
 * Di tengah masa paket: beli baru = harga per bulan x sisa bulan paket, naik
 * = selisih harga per bulan x sisa bulan (dibulatkan ke bawah, paling sedikit
 * 1). Turun atau berhenti dijadwalkan untuk perpanjangan berikutnya, tanpa
 * uang kembali. Tagihan perpanjangan (dan tagihan setelah ganti paket)
 * dihitung ShowroomAddonBilling bersama tagihan paket.
 *
 * Pembayarannya seperti tagihan paket: Virtual Account atau QRIS Midtrans
 * (terkonfirmasi otomatis lewat callback) atau transfer manual dengan bukti
 * yang diperiksa Admin, mengikuti payments.subscription_destination.
 *
 * Fitur multi-cabang sedang disembunyikan, jadi add-on berlaku untuk
 * showroom utama (cabang pertama) akun pemilik.
 */
class ShowroomAddonService
{
    /** Diawali "SUBSCR-" supaya callback Midtrans tetap masuk ke jalur tagihan paket. */
    public const ORDER_PREFIX = 'SUBSCR-ADDON-';

    private ShowroomRepository $showrooms;

    private ShowroomAddonRepository $addons;

    private ShowroomAddonBilling $billing;

    private MasterDataService $masterData;

    private StorageServiceInterface $storage;

    private MidtransHttpClient $midtransHttp;

    private ?NotificationService $notifications;

    private ?AddonPaymentEmailService $emails;

    /** Jumlah mobil/marketing yang terpakai, untuk peringatan batas turun; null = tidak ditampilkan. */
    private ?ShowroomLimitEnforcer $limits;

    public function __construct(
        ShowroomRepository $showrooms,
        ShowroomAddonRepository $addons,
        ShowroomAddonBilling $billing,
        MasterDataService $masterData,
        StorageServiceInterface $storage,
        MidtransHttpClient $midtransHttp,
        ?NotificationService $notifications = null,
        ?AddonPaymentEmailService $emails = null,
        ?ShowroomLimitEnforcer $limits = null
    ) {
        $this->showrooms = $showrooms;
        $this->addons = $addons;
        $this->billing = $billing;
        $this->masterData = $masterData;
        $this->storage = $storage;
        $this->midtransHttp = $midtransHttp;
        $this->notifications = $notifications;
        $this->emails = $emails;
        $this->limits = $limits;
    }

    public static function isAddonOrderId(string $orderId): bool
    {
        return strpos($orderId, self::ORDER_PREFIX) === 0;
    }

    public function billing(): ShowroomAddonBilling
    {
        return $this->billing;
    }

    // ------------------------------------------------------------------
    // Pemilik showroom
    // ------------------------------------------------------------------

    public function overview(array $user): array
    {
        return $this->buildOverview($this->ownShowroom($user));
    }

    public function purchaseWithProof(array $user, array $data): array
    {
        $showroom = $this->ownShowroom($user);
        SubscriptionPaymentMode::ensureAllowed($this->masterData, 'manual');
        $quote = $this->quote($showroom, (string) ($data['addon_option_id'] ?? ''));
        $showroomId = (int) $showroom['id'];

        $open = $this->openPayment($showroomId);
        if ($open !== null) {
            throw new ValidationException(['payment_method' => $this->openPaymentMessage($open)]);
        }

        if ($quote['amount'] <= 0) {
            return $this->activateWithoutPayment($showroom, $quote);
        }

        // Bukti transfer berupa gambar disimpan sebagai .webp tanpa mengaburkan tulisannya (lihat WebpUpload).
        $proof = WebpUpload::convert($data['proof'], null, WebpUpload::PROOF)['file'];
        $stored = $this->storage->storeUploadedFile($proof, 'showrooms/' . $showroomId . '/addons');
        $now = date('Y-m-d H:i:s');

        try {
            $paymentId = $this->addons->createPayment($this->paymentRow($showroomId, $quote, $now) + [
                'payment_method' => 'manual',
                'status' => 'pending_verification',
                'proof_path' => $stored['file_path'],
                'proof_note' => ($data['note'] ?? '') !== '' ? $data['note'] : null,
                'proof_submitted_at' => $now,
            ]);
        } catch (Throwable $exception) {
            $this->storage->delete($stored['file_path']);
            throw $exception;
        }

        $payment = $this->addons->findPayment($paymentId);
        if ($payment !== null && $this->notifications !== null) {
            $this->notifications->createAddonProofSubmittedNotification($payment);
        }
        if ($this->emails !== null) {
            $this->emails->queueProofSubmitted($paymentId);
        }

        return $this->buildOverview($this->showrooms->findById($showroomId) ?? $showroom);
    }

    /**
     * Pemilik memilih transfer manual untuk satu pilihan add-on dan rekening
     * tujuan tampil di layar: kirim arahan transfer (rekening + jumlah) ke
     * emailnya. Tidak membuat pembayaran. queued = false kalau tidak ada
     * yang perlu ditransfer (pembayaran lain masih berjalan, Rp 0, atau
     * rekening belum diatur Admin).
     *
     * @return array{queued: bool}
     */
    public function sendManualInstructions(array $user, array $data): array
    {
        $showroom = $this->ownShowroom($user);
        SubscriptionPaymentMode::ensureAllowed($this->masterData, 'manual');
        $quote = $this->quote($showroom, (string) ($data['addon_option_id'] ?? ''));
        $destination = SubscriptionPaymentMode::destination($this->masterData);

        if ($this->emails === null
            || $destination === null
            || $quote['amount'] <= 0
            || $this->openPayment((int) $showroom['id']) !== null) {
            return ['queued' => false];
        }

        $this->emails->queueManualInstructions($showroom, $quote, $destination);

        return ['queued' => true];
    }

    /** $data: addon_option_id, bank (bca | bni | bri | mandiri | qris). */
    public function purchaseWithMidtrans(array $user, array $data): array
    {
        $showroom = $this->ownShowroom($user);

        $method = strtolower(trim((string) ($data['bank'] ?? '')));
        $isQris = $method === MidtransChargeData::QRIS;
        if (! $isQris && ! in_array($method, MidtransChargeData::VA_BANKS, true)) {
            throw new ValidationException(['bank' => 'Metode pembayaran tidak didukung.']);
        }

        $quote = $this->quote($showroom, (string) ($data['addon_option_id'] ?? ''));
        $showroomId = (int) $showroom['id'];

        // Bukti transfer yang sedang diperiksa Admin tidak bisa diganti cara
        // bayarnya. Virtual Account/QRIS yang belum dibayar boleh diganti
        // (mis. pilih bank lain atau pilihan add-on lain): yang lama
        // dibatalkan begitu yang baru berhasil dibuat.
        $open = $this->openPayment($showroomId);
        if ($open !== null && $open['status'] === 'pending_verification') {
            throw new ValidationException(['payment_method' => $this->openPaymentMessage($open)]);
        }

        // Pilihan Rp 0 langsung aktif tanpa pembayaran, apa pun metode yang
        // dibuka di Master Pembayaran (halaman Langganan memakai jalur ini
        // untuk tombol "Aktifkan").
        if ($quote['amount'] <= 0) {
            return $this->activateWithoutPayment($showroom, $quote);
        }

        SubscriptionPaymentMode::ensureAllowed($this->masterData, 'midtrans');

        $nowTs = time();
        $orderId = self::ORDER_PREFIX . $showroomId . '-' . $nowTs . '-' . strtoupper(bin2hex(random_bytes(2)));
        [$methodPayload, $expiresAt] = MidtransChargeData::methodPayload($method, $nowTs);
        $name = AddonCatalog::typeLabel($quote['type']) . ' ' . AddonCatalog::label($quote['type'], $quote['quantity'])
            . ' (' . $quote['months'] . ' bulan)';

        $payload = $methodPayload + [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $quote['amount'],
            ],
            'customer_details' => [
                'first_name' => $user['name'] ?? $showroom['name'] ?? 'Showroom',
                'email' => $user['email'] ?? null,
                'phone' => $showroom['phone_number'] ?? null,
            ],
            'item_details' => [[
                'id' => 'ADDON-' . strtoupper($quote['type']) . '-' . $showroomId,
                'price' => $quote['amount'],
                'quantity' => 1,
                // Midtrans membatasi nama item 50 karakter.
                'name' => substr($name, 0, 50),
            ]],
            'metadata' => [
                'purpose' => 'showroom_addon',
                'showroom_id' => $showroomId,
                'addon_type' => $quote['type'],
            ],
        ];

        $response = $this->midtransHttp->post('/v2/charge', $payload);
        $paymentData = $isQris ? MidtransChargeData::qris($response) : MidtransChargeData::virtualAccount($response);
        if ($isQris && $paymentData['qr_code_url'] === null) {
            throw new ValidationException(['bank' => 'Kode QRIS gagal dibuat. Coba lagi beberapa saat lagi.']);
        }
        $paymentData['amount'] = $quote['amount'];
        $now = date('Y-m-d H:i:s', $nowTs);

        if ($open !== null) {
            $this->addons->transitionPayment((int) $open['id'], ['pending_payment'], [
                'status' => 'cancelled',
                'updated_at' => $now,
            ]);
        }

        $paymentId = $this->addons->createPayment($this->paymentRow($showroomId, $quote, $now) + [
            'payment_method' => 'midtrans',
            'status' => 'pending_payment',
            'midtrans_order_id' => $orderId,
            'midtrans_transaction_id' => $response['transaction_id'] ?? null,
            'midtrans_payment_data' => json_encode($paymentData, JSON_UNESCAPED_SLASHES),
            'midtrans_expires_at' => $expiresAt,
        ]);

        // Arahan pembayaran ikut dikirim ke email: nomor VA, atau gambar kode QRIS.
        if ($this->emails !== null) {
            if ($isQris) {
                $this->emails->queueQrisCreated($paymentId);
            } else {
                $this->emails->queueVirtualAccountCreated($paymentId);
            }
        }

        return $this->buildOverview($this->showrooms->findById($showroomId) ?? $showroom);
    }

    /**
     * Rencana add-on untuk perpanjangan berikutnya. $data: action (keep |
     * change | stop), addon_option_id untuk change (pilihan yang lebih kecil).
     */
    public function setRenewal(array $user, string $type, array $data): array
    {
        $showroom = $this->ownShowroom($user);
        $type = strtolower(trim($type));
        if (! in_array($type, AddonCatalog::TYPES, true)) {
            throw new NotFoundException('Jenis add-on tidak dikenal.');
        }

        $row = $this->addons->findForType((int) $showroom['id'], $type);
        if ($row === null || ($row['status'] ?? '') !== 'active') {
            throw new ValidationException(['addon_type' => 'Anda belum punya ' . AddonCatalog::typeLabel($type) . ' yang aktif.']);
        }

        if (ShowroomAddonBilling::planBillInProgress($showroom, time())) {
            throw new ValidationException([
                'renewal' => 'Tagihan perpanjangan paket sedang diproses. Ubah add-on setelah tagihan itu selesai.',
            ]);
        }

        $action = strtolower(trim((string) ($data['action'] ?? '')));
        if (! in_array($action, ['keep', 'change', 'stop'], true)) {
            throw new ValidationException(['action' => 'Pilihan perpanjangan tidak dikenal.']);
        }

        $optionId = null;
        if ($action === 'change') {
            $option = AddonCatalog::findActive($this->billing->options(), (string) ($data['addon_option_id'] ?? ''), $type);
            if ($option === null) {
                throw new ValidationException(['addon_option_id' => 'Pilihan add-on tidak ditemukan atau sudah tidak dijual.']);
            }
            if ($option['id'] === (string) $row['addon_option_id']) {
                $action = 'keep';
            } elseif ($option['quantity'] >= (int) $row['quantity']) {
                throw new ValidationException([
                    'addon_option_id' => 'Pilih jumlah yang lebih kecil dari add-on Anda sekarang. Untuk menambah, beli pilihan yang lebih besar.',
                ]);
            } else {
                $optionId = $option['id'];
            }
        }

        $this->addons->setRenewal((int) $row['id'], $action, $optionId, date('Y-m-d H:i:s'));

        return $this->buildOverview($this->showrooms->findById((int) $showroom['id']) ?? $showroom);
    }

    /** Berkas bukti transfer add-on, untuk pemilik showroom-nya dan Admin. */
    public function proof(array $user, int $paymentId): array
    {
        $payment = $this->addons->findPayment($paymentId);
        if ($payment === null) {
            throw new NotFoundException('Pembayaran add-on tidak ditemukan.');
        }

        $showroom = $this->showrooms->findById((int) $payment['showroom_id']);
        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return TransferProofFile::read($this->storage, $payment['proof_path'] ?? null, 'bukti-addon-' . $paymentId);
    }

    // ------------------------------------------------------------------
    // Admin
    // ------------------------------------------------------------------

    /** Bukti transfer add-on yang menunggu pemeriksaan, untuk halaman Tagihan Berulang. */
    public function pendingPayments(array $actor): array
    {
        AuthPolicy::requireAdmin($actor);

        return array_map(fn (array $row): array => $this->serializePayment($row), $this->addons->findPendingVerification());
    }

    public function confirmPayment(array $actor, int $paymentId): array
    {
        AuthPolicy::requireAdmin($actor);
        $payment = $this->requirePendingVerification($paymentId);
        $now = date('Y-m-d H:i:s');

        $claimed = $this->addons->transitionPayment($paymentId, ['pending_verification'], [
            'status' => 'paid',
            'decided_at' => $now,
            'decided_by' => (int) $actor['id'],
            'updated_at' => $now,
        ]);
        if (! $claimed) {
            throw new ValidationException(['status' => 'Pembayaran add-on ini sudah diputuskan.']);
        }

        $this->applyPaid($payment, $now);
        $this->announcePaid($paymentId, 'admin:' . $now);

        return $this->serializePayment($this->addons->findPayment($paymentId) ?? $payment);
    }

    public function rejectPayment(array $actor, int $paymentId, array $data): array
    {
        AuthPolicy::requireAdmin($actor);
        $payment = $this->requirePendingVerification($paymentId);

        $reason = trim((string) ($data['reason'] ?? ''));
        if ($reason === '') {
            throw new ValidationException(['reason' => 'Alasan penolakan wajib diisi.']);
        }

        $now = date('Y-m-d H:i:s');
        $claimed = $this->addons->transitionPayment($paymentId, ['pending_verification'], [
            'status' => 'rejected',
            'rejected_reason' => mb_substr($reason, 0, 255),
            'decided_at' => $now,
            'decided_by' => (int) $actor['id'],
            'updated_at' => $now,
        ]);
        if (! $claimed) {
            throw new ValidationException(['status' => 'Pembayaran add-on ini sudah diputuskan.']);
        }

        $rejected = $this->addons->findPayment($paymentId) ?? $payment;
        if ($this->notifications !== null) {
            $this->notifications->createAddonPaymentRejectedNotification($rejected);
        }
        if ($this->emails !== null) {
            $this->emails->queueRejected($paymentId);
        }

        return $this->serializePayment($rejected);
    }

    // ------------------------------------------------------------------
    // Midtrans
    // ------------------------------------------------------------------

    /**
     * Callback Midtrans untuk order add-on (diteruskan dari
     * ShowroomService::handleSubscriptionMidtransCallback()). Signature sudah
     * diperiksa MidtransCallbackHandler, jadi pembayaran yang lunas langsung
     * mengaktifkan add-on. Selalu "acknowledged" supaya Midtrans tidak
     * mengulang; hanya callback pertama yang memproses (klaim atomik).
     */
    public function handleMidtransCallback(array $payload): array
    {
        $orderId = (string) ($payload['order_id'] ?? '');
        $payment = $orderId !== '' ? $this->addons->findPaymentByOrderId($orderId) : null;
        $ack = ['acknowledged' => true, 'processed' => false, 'order_id' => $orderId];

        if ($payment === null) {
            return $ack;
        }

        $status = (string) ($payload['transaction_status'] ?? '');
        $isSuccess = in_array($status, ['capture', 'settlement'], true)
            && in_array((string) ($payload['fraud_status'] ?? 'accept'), ['accept', ''], true);
        if (! $isSuccess) {
            return $ack + ['transaction_status' => $status];
        }

        // Jumlah yang dibayar harus sama dengan tagihan add-on yang dibuat.
        if (isset($payload['gross_amount']) && is_numeric($payload['gross_amount'])
            && (int) round((float) $payload['gross_amount']) !== (int) round((float) $payment['amount'])) {
            return $ack + ['amount_mismatch' => true];
        }

        $now = date('Y-m-d H:i:s');
        $paymentData = MidtransChargeData::decode($payment['midtrans_payment_data'] ?? null);
        $paymentData['transaction_status'] = $status;

        // Termasuk "expired"/"cancelled": uangnya sudah masuk, jadi add-on
        // tetap diberikan (lihat applyPaid() untuk pilihan yang lebih kecil).
        $claimed = $this->addons->transitionPayment((int) $payment['id'], ['pending_payment', 'expired', 'cancelled'], [
            'status' => 'paid',
            'midtrans_transaction_id' => $payload['transaction_id'] ?? $payment['midtrans_transaction_id'] ?? null,
            'midtrans_payment_data' => json_encode($paymentData, JSON_UNESCAPED_SLASHES),
            'midtrans_paid_at' => $now,
            'decided_at' => $now,
            'decided_by' => null,
            'updated_at' => $now,
        ]);
        if (! $claimed) {
            return $ack + ['already_processed' => true];
        }

        $this->applyPaid($payment, $now);
        $this->announcePaid((int) $payment['id'], 'midtrans:' . $orderId);

        return ['acknowledged' => true, 'processed' => true, 'order_id' => $orderId];
    }

    // ------------------------------------------------------------------
    // Dipakai ShowroomService
    // ------------------------------------------------------------------

    /** Ada pembayaran add-on yang masih berjalan (bukti diperiksa, atau VA/QRIS belum kedaluwarsa). */
    public function hasOpenPayment(int $showroomId): bool
    {
        return $this->openPayment($showroomId) !== null;
    }

    /**
     * Pembayaran add-on yang sudah diputuskan, untuk digabung ke riwayat
     * pembayaran di halaman Langganan dan di Admin.
     *
     * @return list<array<string, mixed>>
     */
    public function decidedPayments(int $showroomId): array
    {
        $rows = array_filter(
            $this->addons->findPaymentsForShowroom($showroomId, 50),
            static fn (array $row): bool => in_array($row['status'] ?? '', ['paid', 'rejected'], true)
        );

        return array_values(array_map(fn (array $row): array => $this->serializePayment($row), $rows));
    }

    // ------------------------------------------------------------------

    private function ownShowroom(array $user): array
    {
        if (! in_array(($user['role'] ?? null), ['seller', 'super_admin'], true)) {
            throw new ForbiddenException('Hanya pemilik showroom yang dapat mengelola add-on.');
        }

        $showroom = $this->showrooms->findByUserId((int) $user['id']);
        if (! $showroom) {
            throw new NotFoundException('Showroom belum tersedia.');
        }

        return $showroom;
    }

    /** Alasan add-on belum bisa dibeli sekarang; null = bisa. */
    private function purchaseBlockedReason(array $showroom): ?string
    {
        if (trim((string) ($showroom['selected_plan_name'] ?? '')) === '') {
            return 'Pilih paket dulu. Add-on bisa dibeli setelah paket aktif.';
        }
        if (! (bool) ($showroom['is_active'] ?? 1)) {
            return 'Showroom sedang dinonaktifkan, jadi add-on belum bisa dibeli.';
        }

        $status = (string) ($showroom['subscription_payment_status'] ?? 'unpaid');
        if ($status === 'pending_verification') {
            return 'Pembayaran paket Anda sedang diperiksa. Add-on bisa dibeli setelah paket aktif.';
        }
        if ($status !== 'paid') {
            return 'Selesaikan pembayaran paket dulu. Add-on bisa dibeli setelah paket aktif.';
        }

        $dueAt = $showroom['subscription_next_due_at'] ?? null;
        if ($dueAt === null || $dueAt === '') {
            return 'Masa aktif paket Anda belum tercatat. Hubungi Admin untuk membeli add-on.';
        }
        if (strtotime((string) $dueAt) <= time()) {
            return 'Tagihan perpanjangan paket sudah jatuh tempo. Bayar perpanjangan dulu, lalu beli add-on.';
        }

        return null;
    }

    /**
     * Batas tanpa add-on: batas paket untuk listing/marketing (null = tanpa
     * batas), slider gratis untuk slider (sama untuk semua paket).
     */
    private static function planLimit(array $showroom, string $type): ?int
    {
        $limit = match ($type) {
            AddonCatalog::TYPE_SLIDER => ShowroomSliderLimit::FREE,
            AddonCatalog::TYPE_MARKETING => $showroom['selected_plan_marketing_limit'] ?? null,
            default => $showroom['selected_plan_listing_limit'] ?? null,
        };

        return $limit === null || $limit === '' ? null : (int) $limit;
    }

    /** Alasan jenis add-on ini tidak tersedia untuk paket showroom; null = tersedia. */
    private function typeUnavailableReason(array $showroom, ?array $plan, string $type): ?string
    {
        if (! AddonCatalog::planAllows($plan, $type)) {
            return 'Paket Anda belum termasuk ' . AddonCatalog::typeLabel($type) . '.';
        }

        $limit = self::planLimit($showroom, $type);
        if ($limit === null) {
            return $type === AddonCatalog::TYPE_LISTING
                ? 'Paket Anda sudah tanpa batas listing, jadi tidak perlu Add-on Listing.'
                : 'Paket Anda sudah tanpa batas marketing, jadi tidak perlu Add-on Marketing.';
        }

        return null;
    }

    /**
     * Harga membeli atau naik ke pilihan $optionId sekarang. Semua harga
     * dihitung di sini dari Master Harga, tidak pernah dari halaman.
     */
    private function quote(array $showroom, string $optionId): array
    {
        $blocked = $this->purchaseBlockedReason($showroom);
        if ($blocked !== null) {
            throw new ValidationException(['addon_option_id' => $blocked]);
        }

        $option = AddonCatalog::find($this->billing->options(), trim($optionId));
        if ($option === null || $option['status'] !== 'active') {
            throw new ValidationException(['addon_option_id' => 'Pilihan add-on tidak ditemukan atau sudah tidak dijual.']);
        }

        $type = $option['type'];
        $unavailable = $this->typeUnavailableReason($showroom, $this->billing->plan($showroom['selected_plan_name'] ?? null), $type);
        if ($unavailable !== null) {
            throw new ValidationException(['addon_option_id' => $unavailable]);
        }

        $current = $this->addons->findForType((int) $showroom['id'], $type);
        $active = $current !== null && ($current['status'] ?? '') === 'active';
        $periodEndsAt = $this->periodEndsAt($showroom, $active ? $current : null);
        $months = AddonCatalog::purchaseMonths($periodEndsAt, time());

        $quote = [
            'type' => $type,
            'option_id' => $option['id'],
            'quantity' => $option['quantity'],
            'monthly_price' => $option['monthly_price'],
            'months' => $months,
            'period_ends_at' => $periodEndsAt,
            'previous_quantity' => null,
            'previous_monthly_price' => null,
        ];

        if (! $active) {
            return $quote + ['kind' => 'buy', 'amount' => $option['monthly_price'] * $months];
        }

        if ($option['quantity'] <= (int) $current['quantity']) {
            throw new ValidationException([
                'addon_option_id' => 'Pilihan ini tidak lebih besar dari add-on Anda sekarang. Untuk pilihan yang lebih kecil, atur lewat "Ubah saat perpanjangan".',
            ]);
        }

        $previousPrice = (int) round((float) $current['monthly_price']);

        return array_merge($quote, [
            'kind' => 'upgrade',
            'previous_quantity' => (int) $current['quantity'],
            'previous_monthly_price' => $previousPrice,
            'amount' => max(0, $option['monthly_price'] - $previousPrice) * $months,
        ]);
    }

    /**
     * Akhir masa yang dibayar add-on: akhir masa paket. Kalau add-on aktif
     * masih punya masa lebih panjang (sisa yang diperhitungkan saat ganti ke
     * paket yang lebih pendek), masa itu yang dipakai.
     */
    private function periodEndsAt(array $showroom, ?array $activeAddon): string
    {
        $planEnd = (string) $showroom['subscription_next_due_at'];
        $addonEnd = $activeAddon['period_ends_at'] ?? null;

        return $addonEnd !== null && strtotime((string) $addonEnd) > strtotime($planEnd) ? (string) $addonEnd : $planEnd;
    }

    private function paymentRow(int $showroomId, array $quote, string $now): array
    {
        return [
            'showroom_id' => $showroomId,
            'addon_type' => $quote['type'],
            'addon_option_id' => $quote['option_id'],
            'quantity' => $quote['quantity'],
            'monthly_price' => $quote['monthly_price'],
            'previous_quantity' => $quote['previous_quantity'],
            'previous_monthly_price' => $quote['previous_monthly_price'],
            'months' => $quote['months'],
            'amount' => $quote['amount'],
            'period_ends_at' => $quote['period_ends_at'],
            'created_at' => $now,
        ];
    }

    /** Pilihan berharga Rp 0 (atau naik tanpa selisih harga): langsung aktif, tercatat sebagai pembayaran Rp 0. */
    private function activateWithoutPayment(array $showroom, array $quote): array
    {
        $now = date('Y-m-d H:i:s');
        $paymentId = $this->addons->createPayment($this->paymentRow((int) $showroom['id'], $quote, $now) + [
            'payment_method' => 'free',
            'status' => 'paid',
        ]);
        $this->addons->updatePayment($paymentId, ['decided_at' => $now, 'updated_at' => $now]);
        $payment = $this->addons->findPayment($paymentId);
        if ($payment !== null) {
            $this->applyPaid($payment, $now);
        }

        return $this->buildOverview($this->showrooms->findById((int) $showroom['id']) ?? $showroom);
    }

    /**
     * Pembayaran lunas: add-on aktif dengan pilihan ini sampai akhir masa
     * yang dibayar. Pembayaran lama untuk pilihan yang lebih kecil (VA lama
     * yang ternyata tetap dibayar) tidak menurunkan add-on yang sudah lebih
     * besar.
     */
    private function applyPaid(array $payment, string $now): void
    {
        $showroomId = (int) $payment['showroom_id'];
        $type = (string) $payment['addon_type'];
        $current = $this->addons->findForType($showroomId, $type);

        if ($current !== null && ($current['status'] ?? '') === 'active' && (int) $current['quantity'] > (int) $payment['quantity']) {
            return;
        }

        $periodEndsAt = (string) $payment['period_ends_at'];
        if ($current !== null && ($current['status'] ?? '') === 'active' && ! empty($current['period_ends_at'])
            && strtotime((string) $current['period_ends_at']) > strtotime($periodEndsAt)) {
            $periodEndsAt = (string) $current['period_ends_at'];
        }

        $this->addons->activate(
            $showroomId,
            $type,
            (string) $payment['addon_option_id'],
            (int) $payment['quantity'],
            (float) $payment['monthly_price'],
            $periodEndsAt,
            $now
        );
    }

    private function announcePaid(int $paymentId, string $eventKey): void
    {
        $payment = $this->addons->findPayment($paymentId);
        if ($payment !== null && $this->notifications !== null) {
            $this->notifications->createAddonPaymentConfirmedNotification($payment);
        }
        if ($this->emails !== null) {
            $this->emails->queuePaid($paymentId, $eventKey);
        }
    }

    private function requirePendingVerification(int $paymentId): array
    {
        $payment = $this->addons->findPayment($paymentId);
        if ($payment === null) {
            throw new NotFoundException('Pembayaran add-on tidak ditemukan.');
        }
        if (($payment['status'] ?? '') !== 'pending_verification') {
            throw new ValidationException(['status' => 'Pembayaran add-on ini tidak sedang menunggu pemeriksaan.']);
        }

        return $payment;
    }

    /**
     * Pembayaran add-on yang masih berjalan. Virtual Account/QRIS yang lewat
     * batas waktunya ditandai "expired" di sini, saat dibaca.
     */
    private function openPayment(int $showroomId): ?array
    {
        $open = $this->addons->findOpenPayment($showroomId);
        if ($open === null || $open['status'] !== 'pending_payment') {
            return $open;
        }

        $expiresAt = $open['midtrans_expires_at'] ?? null;
        if ($expiresAt !== null && strtotime((string) $expiresAt) > time()) {
            return $open;
        }

        $this->addons->transitionPayment((int) $open['id'], ['pending_payment'], [
            'status' => 'expired',
            'updated_at' => date('Y-m-d H:i:s'),
        ]);

        return null;
    }

    private function openPaymentMessage(array $open): string
    {
        if ($open['status'] === 'pending_verification') {
            return 'Bukti transfer add-on sebelumnya sedang diperiksa Admin. Tunggu hasilnya dulu.';
        }

        $data = MidtransChargeData::decode($open['midtrans_payment_data'] ?? null);

        return ($data['method'] ?? null) === MidtransChargeData::QRIS
            ? 'Kode QRIS untuk add-on sudah dibuat. Bayar dengan kode itu, atau tunggu sampai kedaluwarsa untuk beralih ke transfer manual.'
            : 'Virtual Account untuk add-on sudah dibuat. Bayar ke Virtual Account itu, atau tunggu sampai kedaluwarsa untuk beralih ke transfer manual.';
    }

    private function buildOverview(array $showroom): array
    {
        $showroomId = (int) $showroom['id'];
        $options = $this->billing->options();
        $plan = $this->billing->plan($showroom['selected_plan_name'] ?? null);
        $planMonths = BillingCycle::months($showroom['selected_plan_billing_period'] ?? null);
        $cycleStart = ShowroomAddonBilling::nextCycleStart($showroom, time());
        $blocked = $this->purchaseBlockedReason($showroom);
        $open = $this->openPayment($showroomId);
        $rows = [];
        foreach ($this->addons->findByShowroom($showroomId) as $row) {
            $rows[(string) $row['addon_type']] = $row;
        }
        // Batas setelah tagihan paket berikutnya lunas = batas paket + add-on
        // yang ikut di tagihan itu (perpanjangan, atau tagihan paket baru).
        $usage = $this->limits !== null ? $this->limits->usage($showroom) : null;
        $billedQuantity = [];
        foreach (($this->billing->bill($showroom, false) ?? ['addons' => []])['addons'] as $line) {
            $billedQuantity[$line['addon_type']] = ($billedQuantity[$line['addon_type']] ?? 0) + (int) $line['quantity'];
        }

        $types = [];
        foreach (AddonCatalog::TYPES as $type) {
            $row = $rows[$type] ?? null;
            $active = $row !== null && ($row['status'] ?? '') === 'active';
            $unavailable = $this->typeUnavailableReason($showroom, $plan, $type);
            $periodEndsAt = $blocked === null ? $this->periodEndsAt($showroom, $active ? $row : null) : null;
            $months = $periodEndsAt !== null ? AddonCatalog::purchaseMonths($periodEndsAt, time()) : null;

            $typeOptions = [];
            foreach ($options as $option) {
                if ($option['type'] !== $type || $option['status'] !== 'active') {
                    continue;
                }

                $action = 'buy';
                if ($active) {
                    if ($option['id'] === (string) $row['addon_option_id'] || $option['quantity'] === (int) $row['quantity']) {
                        $action = 'current';
                    } else {
                        $action = $option['quantity'] > (int) $row['quantity'] ? 'upgrade' : 'downgrade';
                    }
                }

                $payAmount = null;
                if ($months !== null && $unavailable === null && in_array($action, ['buy', 'upgrade'], true)) {
                    $perMonth = $action === 'upgrade'
                        ? max(0, $option['monthly_price'] - (int) round((float) $row['monthly_price']))
                        : $option['monthly_price'];
                    $payAmount = $perMonth * $months;
                }

                $typeOptions[] = [
                    'id' => $option['id'],
                    'quantity' => $option['quantity'],
                    'monthly_price' => $option['monthly_price'],
                    'label' => AddonCatalog::label($type, $option['quantity']),
                    'action' => $action,
                    'pay_months' => $payAmount !== null ? $months : null,
                    'pay_amount' => $payAmount,
                ];
            }

            $planLimit = self::planLimit($showroom, $type);

            $types[] = [
                'type' => $type,
                'label' => AddonCatalog::typeLabel($type),
                'available' => $unavailable === null,
                'unavailable_reason' => $unavailable,
                'plan_limit' => $planLimit !== null ? (int) $planLimit : null,
                // Mobil (showroom ini) / marketing aktif (akun pemilik) /
                // slider belum diarsipkan (showroom ini) yang terpakai, dan
                // batasnya setelah tagihan berikutnya lunas.
                // Kelebihannya dinonaktifkan saat itu (ShowroomLimitEnforcer).
                'in_use' => $usage[$type] ?? null,
                'limit_after_payment' => $planLimit !== null ? (int) $planLimit + ($billedQuantity[$type] ?? 0) : null,
                'current' => $active ? $this->serializeAddon($row, $options, $plan, $planMonths, $cycleStart) : null,
                'options' => $typeOptions,
            ];
        }

        $latest = $this->addons->findPaymentsForShowroom($showroomId, 1)[0] ?? null;

        return [
            'showroom_id' => $showroomId,
            'plan_name' => $showroom['selected_plan_name'] ?? null,
            'plan_billing_period' => $showroom['selected_plan_billing_period'] ?? null,
            'period_ends_at' => $showroom['subscription_next_due_at'] ?? null,
            'can_purchase' => $blocked === null,
            'purchase_blocked_reason' => $blocked,
            'renewal_locked_reason' => ShowroomAddonBilling::planBillInProgress($showroom, time())
                ? 'Tagihan perpanjangan paket sedang diproses. Ubah add-on setelah tagihan itu selesai.'
                : null,
            'payment_mode' => SubscriptionPaymentMode::current($this->masterData),
            'types' => $types,
            'open_payment' => $open !== null ? $this->serializePayment($open) : null,
            'latest_payment' => $latest !== null ? $this->serializePayment($latest) : null,
        ];
    }

    private function serializeAddon(array $row, array $options, ?array $plan, int $planMonths, int $cycleStart): array
    {
        $type = (string) $row['addon_type'];
        $action = (string) ($row['renewal_action'] ?? 'keep');
        $renewalOptionId = $action === 'change' ? ($row['renewal_option_id'] ?? null) : (string) $row['addon_option_id'];
        $renewalOption = $action === 'stop' ? null : AddonCatalog::findActive($options, $renewalOptionId, $type);

        // Yang terjadi pada add-on ini saat paket diperpanjang.
        $renewalNote = null;
        if ($action === 'stop') {
            $renewalNote = 'Berhenti saat perpanjangan berikutnya.';
        } elseif (! AddonCatalog::planAllows($plan, $type)) {
            $renewalNote = 'Paket Anda tidak lagi termasuk add-on ini, jadi add-on berhenti saat perpanjangan.';
        } elseif ($renewalOption === null) {
            $renewalNote = 'Pilihan ini sudah tidak dijual, jadi add-on berhenti saat perpanjangan.';
        }
        $renews = $renewalNote === null;
        // Sama dengan ShowroomAddonBilling::cycleLines(): bulan yang masih
        // tercakup masa add-on saat perpanjangan tidak ditagih lagi.
        $renewalMonths = $planMonths - min($planMonths, AddonCatalog::wholeMonthsLeft($row['period_ends_at'] ?? null, $cycleStart));

        return [
            'addon_type' => $type,
            'label' => AddonCatalog::label($type, (int) $row['quantity']),
            'addon_option_id' => (string) $row['addon_option_id'],
            'quantity' => (int) $row['quantity'],
            'monthly_price' => (int) round((float) $row['monthly_price']),
            'period_ends_at' => $row['period_ends_at'] ?? null,
            'started_at' => $row['started_at'] ?? null,
            'renewal_action' => $action,
            'renewal_option_id' => $row['renewal_option_id'] ?? null,
            'renewal_quantity' => $renews ? $renewalOption['quantity'] : null,
            'renewal_label' => $renews ? AddonCatalog::label($type, $renewalOption['quantity']) : null,
            'renewal_monthly_price' => $renews ? $renewalOption['monthly_price'] : null,
            'renewal_months' => $renews ? $renewalMonths : null,
            'renewal_amount' => $renews ? $renewalOption['monthly_price'] * $renewalMonths : 0,
            'renewal_note' => $renewalNote,
        ];
    }

    private function serializePayment(array $row): array
    {
        $type = (string) $row['addon_type'];
        $quantity = (int) $row['quantity'];
        $previous = isset($row['previous_quantity']) ? (int) $row['previous_quantity'] : null;
        $id = (int) $row['id'];

        $payment = [
            'record_type' => 'addon',
            'id' => $id,
            'showroom_id' => (int) $row['showroom_id'],
            'addon_type' => $type,
            'type_label' => AddonCatalog::typeLabel($type),
            'label' => AddonCatalog::label($type, $quantity),
            'kind' => $previous !== null ? 'upgrade' : 'buy',
            'addon_option_id' => (string) $row['addon_option_id'],
            'quantity' => $quantity,
            'previous_quantity' => $previous,
            'previous_label' => $previous !== null ? AddonCatalog::label($type, $previous) : null,
            'monthly_price' => (int) round((float) $row['monthly_price']),
            'previous_monthly_price' => isset($row['previous_monthly_price']) ? (int) round((float) $row['previous_monthly_price']) : null,
            'months' => (int) $row['months'],
            'amount' => (int) round((float) $row['amount']),
            'period_ends_at' => $row['period_ends_at'] ?? null,
            'payment_method' => (string) $row['payment_method'],
            'status' => (string) $row['status'],
            'proof_url' => trim((string) ($row['proof_path'] ?? '')) !== '' ? '/api/showrooms/addon-payments/' . $id . '/proof' : null,
            'proof_note' => $row['proof_note'] ?? null,
            'proof_submitted_at' => $row['proof_submitted_at'] ?? null,
            'midtrans_order_id' => $row['midtrans_order_id'] ?? null,
            'midtrans_payment_data' => MidtransChargeData::decode($row['midtrans_payment_data'] ?? null),
            'midtrans_expires_at' => $row['midtrans_expires_at'] ?? null,
            'midtrans_paid_at' => $row['midtrans_paid_at'] ?? null,
            'decided_at' => $row['decided_at'] ?? null,
            'rejected_reason' => $row['rejected_reason'] ?? null,
            'created_at' => $row['created_at'] ?? null,
        ];

        if (array_key_exists('showroom_name', $row)) {
            $payment += [
                'showroom_name' => $row['showroom_name'] ?? null,
                'showroom_slug' => $row['showroom_slug'] ?? null,
                'seller_name' => $row['seller_name'] ?? null,
                'seller_email' => $row['seller_email'] ?? null,
                'plan_name' => $row['showroom_plan_name'] ?? null,
            ];
        }

        return $payment;
    }
}
