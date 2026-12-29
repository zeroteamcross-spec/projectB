<?php

declare(strict_types=1);

namespace App\Modules\Notifications\Services;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Support\CommissionPayoutDeadline;
use App\Modules\Auth\Support\BuyerSessionShowroom;
use App\Modules\DealerVisits\Support\DealerVisitTime;
use App\Modules\Notifications\Mappers\NotificationMapper;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Showrooms\Services\ShowroomWaNotifier;
use App\Modules\Showrooms\Support\AddonCatalog;
use PDOException;

class NotificationService
{
    // Superadmin memakai shell/menu admin yang sama dan selalu memuat
    // snapshot notifikasi di header. Ia tetap perlu scope notifikasi sendiri
    // agar endpoint tersebut tidak menghasilkan 422 hanya karena role-nya
    // lebih tinggi dari admin biasa.
    private const ROLES = ['seller', 'buyer', 'affiliate_admin', 'admin', 'super_admin', 'seller_staff', 'partner'];

    private const TYPES = [
        'transaction_paid',
        'transaction_processing',
        'transaction_completed',
        'transaction_returned',
        'transaction_new',
        'message_new',
        'offer',
        'listing_approved',
        'listing_rejected',
        'inspection_needed',
        'commission_accrued',
        'settlement_paid',
        'security_alert',
        'system_message',
        'manual_transfer_submitted',
        'manual_transfer_rejected',
        'subscription_proof_submitted',
        'subscription_payment_confirmed',
        'subscription_payment_rejected',
        'subscription_suspended',
        'custom_domain_verified',
        'addon_proof_submitted',
        'addon_payment_confirmed',
        'addon_payment_rejected',
        'subscription_limit_reduced',
        // Mitra Carlynk: komisi dari pembayaran pertama showroom bawaannya,
        // showroom baru yang mendaftar lewat linknya, dan komisi yang sudah
        // ditransfer admin.
        'partner_commission_accrued',
        'partner_showroom_registered',
        'partner_payout_transferred',
        // Pendaftaran Marketing mandiri: ada pendaftar baru untuk pemilik
        // showroom (AffiliateApplicationService::submit()).
        'affiliate_application_new',
        // Alur pelunasan (Booking Fee -> pelunasan -> serah terima):
        // pelunasan tercatat (dicatat showroom, transfer dikonfirmasi, atau
        // VA dibayar) dan bukti transfer pelunasan dikirim/ditolak.
        'transaction_completion_paid',
        'completion_transfer_submitted',
        'completion_transfer_rejected',
        // Visit Dealer: pembeli menjadwalkan datang ke dealer (ke pemilik
        // showroom dan Marketing pembawanya) dan pelanggan sudah datang
        // (ke Marketing pembawanya).
        'dealer_visit_scheduled',
        'dealer_visit_visited',
    ];

    private const ICON_KEYS = [
        'payment',
        'transaction',
        'message',
        'offer',
        'security',
        'commission',
        'settlement',
        'inspection',
        'listing',
        'system',
        'showroom',
    ];

    private NotificationRepository $notifications;

    /**
     * Notifikasi WA (tugas 084): kejadian yang juga bisa dikirim lewat
     * WhatsApp showroom ikut didaftarkan di sini. ShowroomWaNotifier baru
     * mengirim setelah request selesai dan hanya bila pemilik showroom
     * menyalakannya di halaman WA Gateway.
     */
    private ?ShowroomWaNotifier $waNotifier;

    public function __construct(NotificationRepository $notifications, ?ShowroomWaNotifier $waNotifier = null)
    {
        $this->notifications = $notifications;
        $this->waNotifier = $waNotifier;
    }

    private function queueWaTransaction(string $eventKey, array $transaction): void
    {
        $transactionId = (int) ($transaction['id'] ?? 0);
        if ($this->waNotifier !== null && $transactionId > 0) {
            $this->waNotifier->transaction($eventKey, $transactionId);
        }
    }

    public function create(array $data): array
    {
        $targetUserId = (int) ($data['user_id'] ?? 0);
        $targetUser = $targetUserId > 0 ? $this->notifications->findUserById($targetUserId) : null;

        if (! $targetUser) {
            throw new ValidationException(['user_id' => 'Target user notifikasi tidak valid.']);
        }

        $role = $this->normalizeRole((string) ($data['role'] ?? $targetUser['role']));
        if ($role !== (string) $targetUser['role']) {
            throw new ValidationException(['role' => 'Role notifikasi tidak sesuai dengan user target.']);
        }

        $type = (string) ($data['type'] ?? '');
        if (! in_array($type, self::TYPES, true)) {
            throw new ValidationException(['type' => 'Type notifikasi tidak valid.']);
        }

        $iconKey = $data['icon_key'] ?? null;
        if ($iconKey !== null && $iconKey !== '' && ! in_array((string) $iconKey, self::ICON_KEYS, true)) {
            throw new ValidationException(['icon_key' => 'Icon key notifikasi tidak valid.']);
        }

        $payload = [
            'user_id' => $targetUserId,
            'role' => $role,
            'showroom_id' => $this->notificationShowroomId($data, $role),
            'type' => $type,
            'title' => $this->requiredString($data, 'title', 160),
            'body' => $this->requiredString($data, 'body', 600),
            'data_json' => $this->encodeData($data['data'] ?? $data['data_json'] ?? []),
            'link_url' => $this->nullableString($data['link_url'] ?? null, 300),
            'icon_key' => $iconKey === null || $iconKey === '' ? null : (string) $iconKey,
            'priority' => $this->priority((string) ($data['priority'] ?? 'normal')),
            'source_type' => $this->nullableString($data['source_type'] ?? null, 80),
            'source_id' => $this->nullableString($data['source_id'] ?? null, 120),
            'actor_user_id' => isset($data['actor_user_id']) ? (int) $data['actor_user_id'] : null,
            'is_read' => 0,
            'read_at' => null,
            'expires_at' => $this->nullableString($data['expires_at'] ?? null, 25),
            'created_at' => date('Y-m-d H:i:s'),
            'updated_at' => null,
            'deleted_at' => null,
        ];

        $notificationId = $this->notifications->create($payload);

        return NotificationMapper::notification(
            $this->notifications->findForUser($notificationId, $targetUserId, $role)
        );
    }

    public function createOnce(array $data): array
    {
        $targetUserId = (int) ($data['user_id'] ?? 0);
        $targetUser = $targetUserId > 0 ? $this->notifications->findUserById($targetUserId) : null;
        $role = $this->normalizeRole((string) ($data['role'] ?? ($targetUser['role'] ?? '')));
        $type = (string) ($data['type'] ?? '');
        $sourceType = trim((string) ($data['source_type'] ?? ''));
        $sourceId = trim((string) ($data['source_id'] ?? ''));

        if ($targetUser && $sourceType !== '' && $sourceId !== '') {
            $existing = $this->notifications->findBySourceForUser($targetUserId, $role, $type, $sourceType, $sourceId);
            if ($existing) {
                return NotificationMapper::notification($existing);
            }
        }

        try {
            return $this->create($data);
        } catch (PDOException $exception) {
            if ($this->isDuplicateKey($exception) && $targetUser && $sourceType !== '' && $sourceId !== '') {
                $existing = $this->notifications->findBySourceForUser($targetUserId, $role, $type, $sourceType, $sourceId);
                if ($existing) {
                    return NotificationMapper::notification($existing);
                }
            }

            throw $exception;
        }
    }

    /**
     * Pembayaran masuk. Transaksi Booking Fee (dp_paid): Booking Fee diterima
     * dan mobil dipesan, pelunasan menyusul. Transaksi bayar penuh (paid):
     * pembayaran lunas. Pelunasan transaksi Booking Fee memakai
     * createTransactionCompletionPaidNotifications().
     */
    public function createTransactionPaidNotifications(array $transaction): array
    {
        $this->queueWaTransaction(($transaction['transaction_status'] ?? null) === 'dp_paid' ? 'transaction.booking_fee_paid' : 'transaction.paid_in_full', $transaction);
        $transactionId = (int) ($transaction['id'] ?? 0);
        $status = $transaction['transaction_status'] ?? null;
        if ($transactionId <= 0 || ! in_array($status, ['dp_paid', 'paid'], true)) {
            return [];
        }

        $carLabel = $this->transactionCarLabel($transaction);
        $code = (string) ($transaction['transaction_code'] ?? ('#' . $transactionId));
        $unit = $carLabel ?: $code;

        if ($status === 'dp_paid') {
            return $this->notifyTransactionStage($transaction, 'transaction_paid', [
                'buyer' => ['Booking Fee Diterima', sprintf('Booking Fee untuk %s sudah diterima. Mobil dipesan untuk Anda, lanjutkan pelunasan dengan showroom.', $unit), 'high'],
                'seller' => ['Booking Fee Dibayar', sprintf('Booking Fee untuk %s sudah dibayar. Hubungi pembeli untuk pelunasan.', $unit), 'high'],
                'admin' => ['Booking Fee Masuk', sprintf('Booking Fee transaksi %s untuk %s sudah dibayar.', $code, $carLabel ?: 'unit terkait'), 'normal'],
            ]);
        }

        return $this->notifyTransactionStage($transaction, 'transaction_paid', [
            'buyer' => ['Pembayaran Berhasil', sprintf('Pembayaran untuk transaksi %s sudah diterima.', $unit), 'high'],
            'seller' => ['Transaksi Dibayar', sprintf('Buyer telah menyelesaikan pembayaran untuk %s. Segera proses transaksi.', $unit), 'high'],
            'admin' => ['Pembayaran Transaksi Masuk', sprintf('Transaksi %s untuk %s sudah lunas.', $code, $carLabel ?: 'unit terkait'), 'normal'],
        ]);
    }

    /** Pelunasan transaksi Booking Fee dicatat showroom: transaksi lunas. */
    public function createTransactionCompletionPaidNotifications(array $transaction): array
    {
        $this->queueWaTransaction('transaction.paid_in_full', $transaction);
        $transactionId = (int) ($transaction['id'] ?? 0);
        if ($transactionId <= 0 || ($transaction['transaction_status'] ?? null) !== 'paid') {
            return [];
        }

        $carLabel = $this->transactionCarLabel($transaction);
        $code = (string) ($transaction['transaction_code'] ?? ('#' . $transactionId));
        $unit = $carLabel ?: $code;

        return $this->notifyTransactionStage($transaction, 'transaction_completion_paid', [
            'buyer' => ['Pelunasan Diterima', sprintf('Pelunasan %s sudah diterima showroom. Tunggu serah terima unit.', $unit), 'high'],
            'seller' => ['Transaksi Lunas', sprintf('Pelunasan %s sudah dicatat. Langkah berikutnya serah terima unit.', $unit), 'normal'],
            'admin' => ['Transaksi Lunas', sprintf('Transaksi %s untuk %s sudah lunas.', $code, $carLabel ?: 'unit terkait'), 'normal'],
        ]);
    }

    /**
     * Notifikasi satu langkah transaksi ke pembeli, showroom, staf cabang,
     * dan admin aktif. $texts per penerima: [judul, isi, prioritas]; penerima
     * tanpa teks dilewati. createOnce() menjaga tiap langkah hanya sekali.
     */
    private function notifyTransactionStage(array $transaction, string $type, array $texts): array
    {
        $transactionId = (int) ($transaction['id'] ?? 0);
        $source = [
            'type' => $type,
            'source_type' => 'transaction',
            'source_id' => (string) $transactionId,
        ];
        $data = $this->transactionNotificationData($transaction);
        $created = [];
        $notify = function (int $userId, string $role, array $text, string $link, string $icon) use (&$created, $source, $data): void {
            $created[] = $this->createOnce(array_merge($source, [
                'user_id' => $userId,
                'role' => $role,
                'title' => $text[0],
                'body' => $text[1],
                'data' => $data,
                'link_url' => $link,
                'icon_key' => $icon,
                'priority' => $text[2] ?? 'normal',
            ]));
        };

        $buyerUserId = (int) ($transaction['buyer_user_id'] ?? 0);
        if ($buyerUserId > 0 && isset($texts['buyer'])) {
            $notify($buyerUserId, 'buyer', $texts['buyer'], '/buyer/transactions/' . $transactionId, 'payment');
        }

        $sellerUserId = (int) ($transaction['seller_user_id'] ?? 0);
        if ($sellerUserId > 0 && isset($texts['seller'])) {
            $notify($sellerUserId, 'seller', $texts['seller'], '/seller/transactions/' . $transactionId, 'transaction');
        }

        if (isset($texts['admin'])) {
            foreach ($this->notifications->listActiveAdmins() as $admin) {
                $notify((int) $admin['id'], 'admin', $texts['admin'], '/admin/transactions', 'payment');
            }
        }

        if (isset($texts['seller'])) {
            foreach ($this->staffForShowroom($transaction['showroom_id'] ?? null) as $staff) {
                $notify((int) $staff['id'], 'seller_staff', $texts['seller'], '/seller/transactions/' . $transactionId, 'transaction');
            }
        }

        return $created;
    }

    /**
     * Staf cabang bersangkutan -- dipakai di samping penerima seller/admin
     * yang sudah ada, tidak pernah menggantikannya. Kosong kalau showroom_id
     * tidak diketahui atau cabang belum punya staf aktif.
     */
    private function staffForShowroom($showroomId): array
    {
        $showroomId = (int) ($showroomId ?? 0);

        return $showroomId > 0 ? $this->notifications->listActiveStaffByShowroomId($showroomId) : [];
    }

    public function createManualTransferSubmittedNotification(array $transaction): ?array
    {
        $this->queueWaTransaction('transaction.booking_fee_proof_submitted', $transaction);
        $sellerUserId = (int) ($transaction['seller_user_id'] ?? 0);
        if ($sellerUserId <= 0) {
            return null;
        }

        $carLabel = $this->transactionCarLabel($transaction);
        $code = (string) ($transaction['transaction_code'] ?? ('#' . (int) ($transaction['id'] ?? 0)));

        return $this->create([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'manual_transfer_submitted',
            'title' => 'Bukti Transfer Manual Masuk',
            'body' => sprintf('Buyer mengunggah bukti transfer untuk %s. Cek mutasi rekening lalu konfirmasi.', $carLabel ?: $code),
            'data' => $this->transactionNotificationData($transaction),
            'link_url' => '/seller/transactions',
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    /** Pembeli mengunggah bukti transfer pelunasan: showroom (dan stafnya) memeriksa mutasi. */
    public function createCompletionTransferSubmittedNotification(array $transaction): array
    {
        $this->queueWaTransaction('transaction.completion_proof_submitted', $transaction);
        $carLabel = $this->transactionCarLabel($transaction);
        $code = (string) ($transaction['transaction_code'] ?? ('#' . (int) ($transaction['id'] ?? 0)));
        $transactionId = (int) ($transaction['id'] ?? 0);
        $text = [
            'type' => 'completion_transfer_submitted',
            'title' => 'Bukti Pelunasan Masuk',
            'body' => sprintf('Pembeli mengunggah bukti transfer pelunasan %s. Cek mutasi rekening lalu konfirmasi.', $carLabel ?: $code),
            'data' => $this->transactionNotificationData($transaction),
            'link_url' => '/seller/transactions/' . $transactionId,
            'icon_key' => 'payment',
            'priority' => 'high',
        ];

        $created = [];
        $sellerUserId = (int) ($transaction['seller_user_id'] ?? 0);
        if ($sellerUserId > 0) {
            $created[] = $this->create(array_merge($text, ['user_id' => $sellerUserId, 'role' => 'seller']));
        }
        foreach ($this->staffForShowroom($transaction['showroom_id'] ?? null) as $staff) {
            $created[] = $this->create(array_merge($text, ['user_id' => (int) $staff['id'], 'role' => 'seller_staff']));
        }

        return $created;
    }

    /** Showroom menolak bukti transfer pelunasan: pembeli mengunggah ulang. */
    public function createCompletionTransferRejectedNotification(array $transaction): ?array
    {
        $buyerUserId = (int) ($transaction['buyer_user_id'] ?? 0);
        if ($buyerUserId <= 0) {
            return null;
        }

        $carLabel = $this->transactionCarLabel($transaction);
        $code = (string) ($transaction['transaction_code'] ?? ('#' . (int) ($transaction['id'] ?? 0)));
        $reason = trim((string) ($transaction['completion_transfer_rejected_reason'] ?? ''));

        return $this->create([
            'user_id' => $buyerUserId,
            'role' => 'buyer',
            'type' => 'completion_transfer_rejected',
            'title' => 'Bukti Pelunasan Ditolak',
            'body' => $reason !== ''
                ? sprintf('Bukti transfer pelunasan %s ditolak: %s. Unggah ulang buktinya.', $carLabel ?: $code, $reason)
                : sprintf('Bukti transfer pelunasan %s ditolak showroom. Unggah ulang buktinya.', $carLabel ?: $code),
            'data' => $this->transactionNotificationData($transaction),
            'link_url' => '/buyer/transactions/' . (int) ($transaction['id'] ?? 0),
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    public function createManualTransferRejectedNotification(array $transaction): ?array
    {
        $buyerUserId = (int) ($transaction['buyer_user_id'] ?? 0);
        if ($buyerUserId <= 0) {
            return null;
        }

        $carLabel = $this->transactionCarLabel($transaction);
        $code = (string) ($transaction['transaction_code'] ?? ('#' . (int) ($transaction['id'] ?? 0)));
        $reason = trim((string) ($transaction['manual_transfer_rejected_reason'] ?? ''));

        return $this->create([
            'user_id' => $buyerUserId,
            'role' => 'buyer',
            'type' => 'manual_transfer_rejected',
            'title' => 'Bukti Transfer Ditolak',
            'body' => $reason !== ''
                ? sprintf('Bukti transfer untuk %s ditolak: %s. Unggah ulang buktinya.', $carLabel ?: $code, $reason)
                : sprintf('Bukti transfer untuk %s ditolak showroom. Unggah ulang buktinya.', $carLabel ?: $code),
            'data' => $this->transactionNotificationData($transaction),
            'link_url' => '/buyer/transactions',
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    /** Buyer diberi tahu saat showroom meretur transaksinya. */
    public function createTransactionReturnedNotification(array $transaction): ?array
    {
        $this->queueWaTransaction('transaction.returned', $transaction);
        $transactionId = (int) ($transaction['id'] ?? 0);
        $buyerUserId = (int) ($transaction['buyer_user_id'] ?? 0);
        if ($transactionId <= 0 || $buyerUserId <= 0 || ($transaction['transaction_status'] ?? null) !== 'returned') {
            return null;
        }

        $label = $this->transactionCarLabel($transaction) ?: (string) ($transaction['transaction_code'] ?? ('#' . $transactionId));
        // Alasan bisa sampai 500 karakter, sedangkan isi notifikasi maksimal 600.
        $reason = rtrim(mb_substr(trim((string) ($transaction['return_reason'] ?? '')), 0, 300), '. ');

        return $this->createOnce([
            'user_id' => $buyerUserId,
            'role' => 'buyer',
            'type' => 'transaction_returned',
            'source_type' => 'transaction',
            'source_id' => (string) $transactionId,
            'title' => 'Transaksi Diretur',
            'body' => $reason !== ''
                ? sprintf('Transaksi %s diretur showroom: %s. Hubungi showroom untuk informasi lebih lanjut.', $label, $reason)
                : sprintf('Transaksi %s diretur showroom. Hubungi showroom untuk informasi lebih lanjut.', $label),
            'data' => $this->transactionNotificationData($transaction),
            'link_url' => '/buyer/transactions/' . $transactionId,
            'icon_key' => 'transaction',
            'priority' => 'high',
        ]);
    }

    /**
     * Showroom sudah lolos cek DNS otomatis (ShowroomService::checkCustomDomainDns())
     * -- admin perlu menyiapkan nginx+SSL manual (lihat Runbook di plan
     * groovy-napping-thacker.md) sebelum menekan Aktifkan Domain.
     */
    public function createCustomDomainVerifiedNotification(array $showroom): array
    {
        $showroomId = (int) ($showroom['id'] ?? 0);
        if ($showroomId <= 0) {
            return [];
        }

        $name = trim((string) ($showroom['name'] ?? '')) ?: ('Showroom #' . $showroomId);
        $domain = (string) ($showroom['custom_domain'] ?? '');
        $created = [];

        foreach ($this->notifications->listActiveAdmins() as $admin) {
            $created[] = $this->create([
                'user_id' => (int) $admin['id'],
                'role' => 'admin',
                'type' => 'custom_domain_verified',
                'title' => 'Domain Custom Terverifikasi',
                'body' => sprintf('%s -- domain %s sudah lolos cek DNS, siap disiapkan & diaktifkan.', $name, $domain),
                'data' => [
                    'showroom_id' => $showroomId,
                    'custom_domain' => $domain,
                ],
                'link_url' => '/admin/users?user_id=' . (int) ($showroom['user_id'] ?? 0),
                'icon_key' => 'system',
                'priority' => 'normal',
            ]);
        }

        return $created;
    }

    /**
     * Admin sebelumnya tidak pernah tahu ada bukti perpanjangan/pembayaran
     * paket baru masuk kecuali membuka Tagihan Berulang secara manual --
     * confirmSubscriptionPayment()/rejectSubscriptionPayment() tidak pernah
     * dipanggil kalau tidak ada yang sadar ada yang perlu ditinjau.
     */
    /**
     * Pendaftar Marketing baru lewat link pendaftaran showroom: pemberitahuan
     * ke pemilik showroom itu, sekali per pendaftaran.
     */
    public function createAffiliateApplicationSubmittedNotification(array $application): ?array
    {
        if ($this->waNotifier !== null && (int) ($application['id'] ?? 0) > 0) {
            $this->waNotifier->applicationSubmitted((int) $application['id']);
        }
        $applicationId = (int) ($application['id'] ?? 0);
        $ownerId = (int) ($application['seller_user_id'] ?? 0);
        if ($applicationId <= 0 || $ownerId <= 0) {
            return null;
        }

        $name = trim((string) ($application['name'] ?? ''));

        return $this->createOnce([
            'user_id' => $ownerId,
            'role' => 'seller',
            'showroom_id' => isset($application['showroom_id']) ? (int) $application['showroom_id'] : null,
            'type' => 'affiliate_application_new',
            'title' => 'Pendaftar Marketing Baru',
            'body' => sprintf('%s mendaftar menjadi Marketing showroom Anda. Periksa datanya, lalu setujui atau tolak.', $name !== '' ? $name : 'Seseorang'),
            'data' => ['affiliate_application_id' => $applicationId],
            'link_url' => '/seller/affiliates?applications=pending',
            'icon_key' => 'system',
            'priority' => 'normal',
            'source_type' => 'affiliate_application',
            'source_id' => (string) $applicationId,
        ]);
    }

    public function createSubscriptionProofSubmittedNotification(array $showroom): array
    {
        $showroomId = (int) ($showroom['id'] ?? 0);
        if ($showroomId <= 0) {
            return [];
        }

        $data = $this->showroomSubscriptionNotificationData($showroom);
        $name = trim((string) ($showroom['name'] ?? '')) ?: ('Showroom #' . $showroomId);
        $planName = $showroom['selected_plan_name'] ?? null;
        $created = [];

        foreach ($this->notifications->listActiveAdmins() as $admin) {
            $created[] = $this->create([
                'user_id' => (int) $admin['id'],
                'role' => 'admin',
                'type' => 'subscription_proof_submitted',
                'title' => 'Bukti Pembayaran Paket Masuk',
                'body' => $planName
                    ? sprintf('%s mengunggah bukti pembayaran paket %s. Segera tinjau.', $name, $planName)
                    : sprintf('%s mengunggah bukti pembayaran paket. Segera tinjau.', $name),
                'data' => $data,
                'link_url' => '/admin/subscriptions-due',
                'icon_key' => 'payment',
                'priority' => 'normal',
            ]);
        }

        return $created;
    }

    /**
     * Dipakai baik dari konfirmasi manual Admin maupun pembayaran Midtrans
     * otomatis (lihat ShowroomService::confirmSubscriptionPayment()/
     * handleSubscriptionMidtransCallback()) -- keduanya sama-sama berujung
     * "pembayaran dikonfirmasi" dari sudut pandang showroom, cuma beda siapa
     * yang memutuskan.
     */
    public function createSubscriptionPaymentConfirmedNotification(array $showroom): ?array
    {
        $sellerUserId = (int) ($showroom['user_id'] ?? 0);
        if ($sellerUserId <= 0) {
            return null;
        }

        $planName = $showroom['selected_plan_name'] ?? null;

        return $this->create([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'subscription_payment_confirmed',
            'title' => 'Pembayaran Paket Dikonfirmasi',
            'body' => $planName
                ? sprintf('Pembayaran paket %s sudah dikonfirmasi. Showroom Anda tetap aktif.', $planName)
                : 'Pembayaran paket Anda sudah dikonfirmasi. Showroom Anda tetap aktif.',
            'data' => $this->showroomSubscriptionNotificationData($showroom),
            'link_url' => '/seller/billing',
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    public function createSubscriptionPaymentRejectedNotification(array $showroom): ?array
    {
        $sellerUserId = (int) ($showroom['user_id'] ?? 0);
        if ($sellerUserId <= 0) {
            return null;
        }

        $reason = trim((string) ($showroom['subscription_rejected_reason'] ?? ''));

        return $this->create([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'subscription_payment_rejected',
            'title' => 'Bukti Pembayaran Paket Ditolak',
            'body' => $reason !== ''
                ? sprintf('Bukti pembayaran paket ditolak: %s. Unggah ulang buktinya.', $reason)
                : 'Bukti pembayaran paket ditolak Admin. Unggah ulang buktinya.',
            'data' => $this->showroomSubscriptionNotificationData($showroom),
            'link_url' => '/seller/billing',
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    /**
     * Bukti transfer add-on paket masuk (ShowroomAddonService): Admin perlu
     * memeriksanya di Tagihan Berulang. $payment = baris
     * ShowroomAddonRepository::findPayment().
     */
    public function createAddonProofSubmittedNotification(array $payment): array
    {
        $paymentId = (int) ($payment['id'] ?? 0);
        if ($paymentId <= 0) {
            return [];
        }

        $name = trim((string) ($payment['showroom_name'] ?? '')) ?: ('Showroom #' . (int) ($payment['showroom_id'] ?? 0));
        $created = [];

        foreach ($this->notifications->listActiveAdmins() as $admin) {
            $created[] = $this->createOnce([
                'user_id' => (int) $admin['id'],
                'role' => 'admin',
                'type' => 'addon_proof_submitted',
                'title' => 'Bukti Pembayaran Add-on Masuk',
                'body' => sprintf('%s mengunggah bukti pembayaran %s. Segera tinjau.', $name, $this->addonName($payment)),
                'data' => $this->addonPaymentNotificationData($payment),
                'link_url' => '/admin/subscriptions-due',
                'icon_key' => 'payment',
                'priority' => 'normal',
                'source_type' => 'showroom_addon_payment',
                'source_id' => (string) $paymentId,
            ]);
        }

        return $created;
    }

    /** Pembayaran add-on lunas, dikonfirmasi Admin atau otomatis lewat Midtrans. */
    public function createAddonPaymentConfirmedNotification(array $payment): ?array
    {
        $sellerUserId = (int) ($payment['showroom_user_id'] ?? 0);
        if ($sellerUserId <= 0) {
            return null;
        }

        return $this->createOnce([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'addon_payment_confirmed',
            'title' => 'Add-on Aktif',
            'body' => sprintf('Pembayaran %s sudah dikonfirmasi. Add-on Anda sudah aktif.', $this->addonName($payment)),
            'data' => $this->addonPaymentNotificationData($payment),
            'link_url' => '/seller/billing',
            'icon_key' => 'payment',
            'priority' => 'high',
            'source_type' => 'showroom_addon_payment',
            'source_id' => (string) (int) ($payment['id'] ?? 0),
        ]);
    }

    public function createAddonPaymentRejectedNotification(array $payment): ?array
    {
        $sellerUserId = (int) ($payment['showroom_user_id'] ?? 0);
        if ($sellerUserId <= 0) {
            return null;
        }

        $reason = trim((string) ($payment['rejected_reason'] ?? ''));

        return $this->createOnce([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'addon_payment_rejected',
            'title' => 'Bukti Pembayaran Add-on Ditolak',
            'body' => $reason !== ''
                ? sprintf('Bukti pembayaran %s ditolak: %s.', $this->addonName($payment), $reason)
                : sprintf('Bukti pembayaran %s ditolak Admin.', $this->addonName($payment)),
            'data' => $this->addonPaymentNotificationData($payment),
            'link_url' => '/seller/billing',
            'icon_key' => 'payment',
            'priority' => 'high',
            'source_type' => 'showroom_addon_payment',
            'source_id' => (string) (int) ($payment['id'] ?? 0),
        ]);
    }

    /** "Add-on Listing +20 listing". */
    private function addonName(array $payment): string
    {
        $type = (string) ($payment['addon_type'] ?? '');

        return AddonCatalog::typeLabel($type) . ' ' . AddonCatalog::label($type, (int) ($payment['quantity'] ?? 0));
    }

    private function addonPaymentNotificationData(array $payment): array
    {
        return [
            'showroom_id' => isset($payment['showroom_id']) ? (int) $payment['showroom_id'] : null,
            'addon_payment_id' => isset($payment['id']) ? (int) $payment['id'] : null,
            'addon_type' => $payment['addon_type'] ?? null,
            'status' => $payment['status'] ?? null,
        ];
    }

    /**
     * Dikirim dari ShowroomService::suspendOverdue() -- showroom yang
     * menunggak lebih dari masa toleransinya dinonaktifkan otomatis.
     */
    public function createSubscriptionSuspendedNotification(array $showroom): ?array
    {
        $sellerUserId = (int) ($showroom['user_id'] ?? 0);
        if ($sellerUserId <= 0) {
            return null;
        }

        $planName = $showroom['selected_plan_name'] ?? null;

        return $this->create([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'subscription_suspended',
            'title' => 'Showroom Disuspend',
            'body' => $planName
                ? sprintf('Tagihan paket %s menunggak lebih dari 14 hari. Showroom Anda dinonaktifkan sementara -- segera lunasi tagihan.', $planName)
                : 'Tagihan paket Anda menunggak lebih dari 14 hari. Showroom Anda dinonaktifkan sementara -- segera lunasi tagihan.',
            'data' => $this->showroomSubscriptionNotificationData($showroom),
            'link_url' => '/seller/billing',
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    /**
     * Dikirim dari ShowroomLimitEnforcer: tagihan paket lunas dengan batas
     * listing/marketing/slider yang lebih kecil, jadi kelebihannya
     * dinonaktifkan.
     *
     * @param array{listing_limit: ?int, marketing_limit: ?int, slider_limit?: ?int, archived_car_ids: list<int>, deactivated_affiliate_ids: list<int>, archived_slider_ids?: list<int>} $result
     */
    public function createSubscriptionLimitReducedNotification(array $showroom, array $result): ?array
    {
        $sellerUserId = (int) ($showroom['user_id'] ?? 0);
        $cars = count($result['archived_car_ids'] ?? []);
        $marketing = count($result['deactivated_affiliate_ids'] ?? []);
        $sliders = count($result['archived_slider_ids'] ?? []);
        if ($sellerUserId <= 0 || ($cars === 0 && $marketing === 0 && $sliders === 0)) {
            return null;
        }

        $limits = [];
        if ($cars > 0) {
            $limits[] = sprintf('%d listing mobil', (int) $result['listing_limit']);
        }
        if ($marketing > 0) {
            $limits[] = sprintf('%d marketing aktif', (int) $result['marketing_limit']);
        }
        if ($sliders > 0) {
            $limits[] = sprintf('%d slider', (int) ($result['slider_limit'] ?? 0));
        }
        $changes = [];
        if ($cars > 0) {
            $changes[] = sprintf('%d mobil diarsipkan', $cars);
        }
        if ($marketing > 0) {
            $changes[] = sprintf('%d marketing dinonaktifkan', $marketing);
        }
        if ($sliders > 0) {
            $changes[] = sprintf('%d slider diarsipkan', $sliders);
        }

        return $this->create([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'subscription_limit_reduced',
            'title' => 'Batas Paket Turun',
            'body' => sprintf(
                'Batas paket Anda sekarang %s, jadi %s otomatis. Anda bisa mengganti mana yang aktif, selama jumlahnya tidak melebihi batas.',
                implode(' dan ', $limits),
                implode(' dan ', $changes)
            ),
            'data' => array_merge($this->showroomSubscriptionNotificationData($showroom), [
                'archived_car_ids' => array_values($result['archived_car_ids'] ?? []),
                'deactivated_affiliate_ids' => array_values($result['deactivated_affiliate_ids'] ?? []),
                'archived_slider_ids' => array_values($result['archived_slider_ids'] ?? []),
                'listing_limit' => $result['listing_limit'] ?? null,
                'marketing_limit' => $result['marketing_limit'] ?? null,
                'slider_limit' => $result['slider_limit'] ?? null,
            ]),
            'link_url' => $cars > 0 ? '/seller/cars' : ($marketing > 0 ? '/seller/affiliates' : '/seller/sliders'),
            'icon_key' => 'payment',
            'priority' => 'high',
        ]);
    }

    /** YYYY-MM-DD -> "9 Jan 2027". */
    private function indonesianDate(string $date): string
    {
        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        [$year, $month, $day] = array_map('intval', explode('-', substr($date, 0, 10)) + [0, 0, 0]);

        return $month >= 1 && $month <= 12 ? sprintf('%d %s %d', $day, $months[$month - 1], $year) : $date;
    }

    /**
     * Visit Dealer: pembeli menjadwalkan (atau mengubah jadwal) datang ke
     * dealer. Pemilik showroom dan Marketing pembawanya diberi tahu, juga lewat
     * WA Gateway bila dinyalakan. Satu notifikasi per jadwal (jadwal baru =
     * notifikasi baru). $visit: baris DealerVisitRepository::find().
     */
    public function createDealerVisitScheduledNotifications(array $visit, ?array $affiliate = null): void
    {
        $visitId = (int) ($visit['id'] ?? 0);
        $scheduledAt = (string) ($visit['scheduled_at'] ?? '');
        if ($visitId <= 0 || $scheduledAt === '') {
            return;
        }
        $sourceId = $visitId . '@' . preg_replace('/\D+/', '', $scheduledAt);
        if ($this->waNotifier !== null) {
            $this->waNotifier->dealerVisit('visit.scheduled', $visitId, $sourceId);
        }
        $name = trim((string) ($visit['customer_name'] ?? '')) ?: 'Pembeli';
        $car = trim(implode(' ', array_filter([$visit['brand_name'] ?? '', $visit['model_name'] ?? '']))) ?: 'mobil';
        $when = DealerVisitTime::label($scheduledAt);
        $showroomId = (int) ($visit['showroom_id'] ?? 0);
        $data = ['dealer_visit_id' => $visitId, 'car_id' => (int) ($visit['car_id'] ?? 0) ?: null, 'scheduled_at' => $scheduledAt];

        $ownerUserId = (int) ($visit['showroom_owner_user_id'] ?? 0);
        if ($ownerUserId > 0) {
            $this->createOnce([
                'user_id' => $ownerUserId,
                'role' => 'seller',
                'showroom_id' => $showroomId ?: null,
                'type' => 'dealer_visit_scheduled',
                'title' => 'Jadwal Visit Dealer',
                'body' => sprintf('%s akan datang %s untuk melihat %s.', $name, $when, $car),
                'data' => $data,
                'link_url' => '/seller/customers?tab=visit',
                'icon_key' => 'showroom',
                'priority' => 'high',
                'source_type' => 'dealer_visit',
                'source_id' => $sourceId,
            ]);
        }

        $affiliateUserId = (int) ($affiliate['user_id'] ?? 0);
        if ($affiliateUserId > 0) {
            $this->createOnce([
                'user_id' => $affiliateUserId,
                'role' => 'affiliate_admin',
                'type' => 'dealer_visit_scheduled',
                'title' => 'Pelanggan menjadwalkan Visit Dealer',
                'body' => sprintf('Pelanggan Anda, %s, akan datang ke %s %s untuk melihat %s.', $name, (string) ($visit['showroom_name'] ?? 'showroom'), $when, $car),
                'data' => $data,
                'link_url' => '/affiliate/pelanggan?tab=visit',
                'icon_key' => 'showroom',
                'priority' => 'normal',
                'source_type' => 'dealer_visit',
                'source_id' => $sourceId,
            ]);
        }
    }

    /** Visit Dealer: pelanggan sudah datang (dicatat pemilik showroom); ke Marketing pembawanya. */
    public function createDealerVisitVisitedNotification(array $visit, ?array $affiliate = null): ?array
    {
        $visitId = (int) ($visit['id'] ?? 0);
        if ($visitId <= 0) {
            return null;
        }
        if ($this->waNotifier !== null && (int) ($visit['affiliate_id'] ?? 0) > 0) {
            $this->waNotifier->dealerVisit('visit.visited', $visitId, (string) $visitId);
        }
        $affiliateUserId = (int) ($affiliate['user_id'] ?? 0);
        if ($affiliateUserId <= 0) {
            return null;
        }
        $name = trim((string) ($visit['customer_name'] ?? '')) ?: 'Pelanggan';
        $car = trim(implode(' ', array_filter([$visit['brand_name'] ?? '', $visit['model_name'] ?? ''])));
        $body = sprintf('Pelanggan Anda, %s, sudah datang ke %s', $name, (string) ($visit['showroom_name'] ?? 'showroom'));
        $body .= $car !== '' ? ' untuk melihat ' . $car . '.' : '.';

        return $this->createOnce([
            'user_id' => $affiliateUserId,
            'role' => 'affiliate_admin',
            'type' => 'dealer_visit_visited',
            'title' => 'Pelanggan datang ke dealer',
            'body' => $body,
            'data' => ['dealer_visit_id' => $visitId, 'visited_at' => $visit['visited_at'] ?? null],
            'link_url' => '/affiliate/pelanggan?tab=visit',
            'icon_key' => 'showroom',
            'priority' => 'normal',
            'source_type' => 'dealer_visit',
            'source_id' => (string) $visitId,
        ]);
    }

    public function createCommissionAccruedNotification(array $ledger, array $affiliate, array $transaction = []): ?array
    {
        if ($this->waNotifier !== null && (int) ($ledger['id'] ?? 0) > 0) {
            $this->waNotifier->commissionAccrued((int) $ledger['id']);
        }
        $ledgerId = (int) ($ledger['id'] ?? 0);
        $affiliateUserId = (int) ($affiliate['user_id'] ?? 0);

        if ($ledgerId <= 0 || $affiliateUserId <= 0) {
            return null;
        }

        $transactionId = (int) ($ledger['transaction_id'] ?? ($transaction['id'] ?? 0));
        $carLabel = $this->transactionCarLabel($transaction);
        $bodySubject = $carLabel ?: (($transaction['transaction_code'] ?? null) ? 'transaksi ' . $transaction['transaction_code'] : 'transaksi referral');
        // Komisi terbit saat pelunasan; batas cair 14 hari kerja sesudahnya.
        $dueDate = CommissionPayoutDeadline::dueDate($ledger['accrued_at'] ?? null);
        $body = sprintf('Komisi dari %s sudah tercatat.', $bodySubject);
        if ($dueDate !== null) {
            $body .= ' Cair paling lambat ' . $this->indonesianDate($dueDate) . '.';
        }

        return $this->createOnce([
            'user_id' => $affiliateUserId,
            'role' => 'affiliate_admin',
            'type' => 'commission_accrued',
            'title' => 'Komisi Masuk',
            'body' => $body,
            'data' => [
                'ledger_id' => $ledgerId,
                'affiliate_id' => (int) ($ledger['affiliate_id'] ?? $affiliate['id'] ?? 0),
                'transaction_id' => $transactionId ?: null,
                'commission_amount' => isset($ledger['commission_amount'])
                    ? (float) $ledger['commission_amount']
                    : (isset($ledger['amount']) ? (float) $ledger['amount'] : null),
            ],
            'link_url' => '/affiliate/ledger',
            'icon_key' => 'commission',
            'priority' => 'normal',
            'source_type' => 'affiliate_commission',
            'source_id' => (string) $ledgerId,
        ]);
    }

    public function createListingApprovedNotification(array $car): ?array
    {
        return $this->createListingStatusNotification(
            $car,
            'listing_approved',
            'Listing Disetujui',
            sprintf('Listing %s sudah aktif dan terlihat oleh buyer.', $this->carLabel($car) ?: ('mobil #' . ($car['id'] ?? ''))),
            'high'
        );
    }

    public function createListingRejectedNotification(array $car): ?array
    {
        return $this->createListingStatusNotification(
            $car,
            'listing_rejected',
            'Listing Ditolak',
            sprintf('Listing %s perlu diperbaiki sebelum dapat dipublikasikan kembali.', $this->carLabel($car) ?: ('mobil #' . ($car['id'] ?? ''))),
            'normal'
        );
    }

    public function createInspectionNeededNotification(array $car): ?array
    {
        $carId = (int) ($car['id'] ?? 0);
        $sellerUserId = (int) ($car['seller_user_id'] ?? 0);

        if ($carId <= 0 || $sellerUserId <= 0) {
            return null;
        }

        $sellerNotification = $this->createOnce([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => 'inspection_needed',
            'title' => 'Inspeksi Perlu Dilengkapi',
            'body' => sprintf('Lengkapi inspeksi untuk %s agar listing lebih siap diproses.', $this->carLabel($car) ?: ('mobil #' . $carId)),
            'data' => $this->carNotificationData($car),
            'link_url' => '/seller/inspection',
            'icon_key' => 'inspection',
            'priority' => 'normal',
            'source_type' => 'car_inspection',
            'source_id' => (string) $carId,
        ]);

        foreach ($this->staffForShowroom($car['showroom_id'] ?? null) as $staff) {
            $this->createOnce([
                'user_id' => (int) $staff['id'],
                'role' => 'seller_staff',
                'type' => 'inspection_needed',
                'title' => 'Inspeksi Perlu Dilengkapi',
                'body' => sprintf('Lengkapi inspeksi untuk %s agar listing lebih siap diproses.', $this->carLabel($car) ?: ('mobil #' . $carId)),
                'data' => $this->carNotificationData($car),
                'link_url' => '/seller/inspection',
                'icon_key' => 'inspection',
                'priority' => 'normal',
                'source_type' => 'car_inspection',
                'source_id' => (string) $carId,
            ]);
        }

        return $sellerNotification;
    }

    /** Unit sudah diserahkan ke pembeli: transaksi selesai. */
    public function createTransactionCompletedNotifications(array $transaction): array
    {
        $this->queueWaTransaction('transaction.completed', $transaction);
        $transactionId = (int) ($transaction['id'] ?? 0);
        if ($transactionId <= 0 || ($transaction['transaction_status'] ?? null) !== 'completed') {
            return [];
        }

        $carLabel = $this->transactionCarLabel($transaction);
        $unit = $carLabel ?: (string) ($transaction['transaction_code'] ?? ('#' . $transactionId));

        return $this->notifyTransactionStage($transaction, 'transaction_completed', [
            'buyer' => ['Unit Sudah Diserahkan', sprintf('Unit %s sudah diserahkan. Terima kasih sudah membeli.', $unit), 'normal'],
            'seller' => ['Transaksi Selesai', sprintf('Serah terima %s sudah dicatat. Transaksi selesai.', $unit), 'normal'],
        ]);
    }

    public function createSettlementPaidNotification(array $settlement, array $affiliate): ?array
    {
        if ($this->waNotifier !== null && (int) ($settlement['id'] ?? 0) > 0 && ($settlement['status'] ?? null) === 'settled') {
            $this->waNotifier->settlementPaid((int) $settlement['id']);
        }
        $settlementId = (int) ($settlement['id'] ?? 0);
        $affiliateUserId = (int) ($affiliate['user_id'] ?? 0);

        if ($settlementId <= 0 || $affiliateUserId <= 0 || ($settlement['status'] ?? null) !== 'settled') {
            return null;
        }

        return $this->createOnce([
            'user_id' => $affiliateUserId,
            'role' => 'affiliate_admin',
            'type' => 'settlement_paid',
            'title' => 'Settlement Dibayar',
            'body' => sprintf('Settlement affiliate senilai Rp%s sudah dibayar.', number_format((float) ($settlement['requested_amount'] ?? 0), 0, ',', '.')),
            'data' => [
                'settlement_batch_id' => $settlementId,
                'affiliate_id' => (int) ($settlement['affiliate_id'] ?? $affiliate['id'] ?? 0),
                'requested_amount' => isset($settlement['requested_amount']) ? (float) $settlement['requested_amount'] : null,
                'ledger_count' => isset($settlement['ledger_count']) ? (int) $settlement['ledger_count'] : null,
            ],
            'link_url' => '/affiliate/settlements',
            'icon_key' => 'settlement',
            'priority' => 'normal',
            'source_type' => 'affiliate_settlement',
            'source_id' => (string) $settlementId,
        ]);
    }

    public function snapshot(array $user, int $limit = 5): array
    {
        $scope = $this->scope($user);
        $limit = max(1, min($limit, 10));

        return [
            'unread_count' => $this->notifications->unreadCountForUser($scope['user_id'], $scope['role'], $scope['showroom_id']),
            'items' => array_map(
                static fn (array $row): array => NotificationMapper::snapshotNotification($row),
                $this->notifications->latestForUser($scope['user_id'], $scope['role'], $limit, $scope['showroom_id'])
            ),
        ];
    }

    public function list(array $user, array $filters = []): array
    {
        $scope = $this->scope($user);
        $status = $this->status((string) ($filters['status'] ?? 'all'));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 50));
        $cursor = isset($filters['cursor']) && is_numeric($filters['cursor']) ? (int) $filters['cursor'] : null;
        $rows = $this->notifications->listForUser(
            $scope['user_id'],
            $scope['role'],
            ['status' => $status],
            $limit + 1,
            $cursor,
            $scope['showroom_id']
        );
        $hasNext = count($rows) > $limit;
        $items = array_slice($rows, 0, $limit);
        $last = $items[count($items) - 1] ?? null;

        return [
            'items' => array_map(
                static fn (array $row): array => NotificationMapper::notification($row),
                $items
            ),
            'next_cursor' => $hasNext && $last ? (string) $last['id'] : null,
            'unread_count' => $this->notifications->unreadCountForUser($scope['user_id'], $scope['role'], $scope['showroom_id']),
        ];
    }

    public function markRead(array $user, int $notificationId): array
    {
        $scope = $this->scope($user);
        $notification = $this->notifications->findForUser($notificationId, $scope['user_id'], $scope['role'], $scope['showroom_id']);

        if (! $notification) {
            throw new NotFoundException('Notifikasi tidak ditemukan.');
        }

        $readAt = date('Y-m-d H:i:s');
        $this->notifications->markRead($notificationId, $scope['user_id'], $scope['role'], $readAt, $scope['showroom_id']);
        $updated = $this->notifications->findForUser($notificationId, $scope['user_id'], $scope['role'], $scope['showroom_id']);

        return [
            'id' => $notificationId,
            'is_read' => true,
            'read_at' => $updated['read_at'] ?? $readAt,
            'unread_count' => $this->notifications->unreadCountForUser($scope['user_id'], $scope['role'], $scope['showroom_id']),
        ];
    }

    public function markAllRead(array $user): array
    {
        $scope = $this->scope($user);
        $updatedCount = $this->notifications->markAllRead($scope['user_id'], $scope['role'], date('Y-m-d H:i:s'), $scope['showroom_id']);

        return [
            'updated_count' => $updatedCount,
            'unread_count' => 0,
        ];
    }

    private function scope(array $user): array
    {
        $userId = (int) ($user['id'] ?? 0);
        $role = $this->normalizeRole((string) ($user['role'] ?? ''));

        if ($userId <= 0 || ! in_array($role, self::ROLES, true)) {
            throw new ValidationException(['auth' => 'User notifikasi tidak valid.']);
        }

        return [
            'user_id' => $userId,
            'role' => $role,
            // Pembeli hanya melihat notifikasi showroom tempat ia login
            // (BuyerSessionShowroom); tanpa showroom sesi: tidak ada.
            'showroom_id' => $role === 'buyer' ? (BuyerSessionShowroom::id($user) ?? 0) : null,
        ];
    }

    /**
     * Showroom sebuah notifikasi, supaya notifikasi pembeli hanya tampil di
     * showroom tempat ia login. Notifikasi pembeli selalu tentang
     * transaksinya, jadi showroomnya showroom transaksi itu. Peran lain
     * tidak dibatasi showroom: null bila tidak disebutkan.
     */
    private function notificationShowroomId(array $data, string $role): ?int
    {
        if (isset($data['showroom_id']) && (int) $data['showroom_id'] > 0) {
            return (int) $data['showroom_id'];
        }

        if ($role !== 'buyer') {
            return null;
        }

        $details = is_array($data['data'] ?? null) ? $data['data'] : [];
        $transactionId = (int) ($details['transaction_id'] ?? 0);

        return $transactionId > 0 ? $this->notifications->findTransactionShowroomId($transactionId) : null;
    }

    private function showroomSubscriptionNotificationData(array $showroom): array
    {
        return [
            'showroom_id' => isset($showroom['id']) ? (int) $showroom['id'] : null,
            'plan_name' => $showroom['selected_plan_name'] ?? null,
            'subscription_payment_status' => $showroom['subscription_payment_status'] ?? null,
        ];
    }

    private function transactionNotificationData(array $transaction): array
    {
        return [
            'transaction_id' => (int) ($transaction['id'] ?? 0),
            'transaction_code' => $transaction['transaction_code'] ?? null,
            'car_id' => isset($transaction['car_id']) ? (int) $transaction['car_id'] : null,
            'seller_id' => isset($transaction['seller_user_id']) ? (int) $transaction['seller_user_id'] : null,
            'buyer_id' => isset($transaction['buyer_user_id']) ? (int) $transaction['buyer_user_id'] : null,
        ];
    }

    private function createListingStatusNotification(
        array $car,
        string $type,
        string $title,
        string $body,
        string $priority
    ): ?array {
        $carId = (int) ($car['id'] ?? 0);
        $sellerUserId = (int) ($car['seller_user_id'] ?? 0);

        if ($carId <= 0 || $sellerUserId <= 0) {
            return null;
        }

        return $this->createOnce([
            'user_id' => $sellerUserId,
            'role' => 'seller',
            'type' => $type,
            'title' => $title,
            'body' => $body,
            'data' => $this->carNotificationData($car),
            'link_url' => '/seller/cars',
            'icon_key' => 'listing',
            'priority' => $priority,
            'source_type' => 'car',
            'source_id' => (string) $carId,
        ]);
    }

    private function carNotificationData(array $car): array
    {
        return [
            'car_id' => isset($car['id']) ? (int) $car['id'] : null,
            'seller_id' => isset($car['seller_user_id']) ? (int) $car['seller_user_id'] : null,
            'listing_status' => $car['listing_status'] ?? null,
            'inspection_summary_status' => $car['inspection_summary_status'] ?? null,
        ];
    }

    private function carLabel(array $car): string
    {
        return trim(implode(' ', array_filter([
            $car['brand_name'] ?? null,
            $car['model_name'] ?? null,
            $car['sub_model_name'] ?? null,
        ])));
    }

    private function transactionCarLabel(array $transaction): string
    {
        return trim(implode(' ', array_filter([
            $transaction['brand_name'] ?? null,
            $transaction['model_name'] ?? null,
            $transaction['sub_model_name'] ?? null,
        ])));
    }

    private function isDuplicateKey(PDOException $exception): bool
    {
        return $exception->getCode() === '23000';
    }

    private function normalizeRole(string $role): string
    {
        return $role === 'affiliate' ? 'affiliate_admin' : $role;
    }

    private function status(string $status): string
    {
        if (! in_array($status, ['all', 'unread', 'read'], true)) {
            throw new ValidationException(['status' => 'Filter status notifikasi tidak valid.']);
        }

        return $status;
    }

    private function priority(string $priority): string
    {
        if (! in_array($priority, ['low', 'normal', 'high'], true)) {
            throw new ValidationException(['priority' => 'Priority notifikasi tidak valid.']);
        }

        return $priority;
    }

    private function requiredString(array $data, string $key, int $maxLength): string
    {
        $value = trim((string) ($data[$key] ?? ''));

        if ($value === '') {
            throw new ValidationException([$key => 'Field ' . $key . ' wajib diisi.']);
        }

        if (strlen($value) > $maxLength) {
            throw new ValidationException([$key => 'Field ' . $key . ' terlalu panjang.']);
        }

        return $value;
    }

    private function nullableString($value, int $maxLength): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        $value = trim((string) $value);

        if (strlen($value) > $maxLength) {
            throw new ValidationException(['value' => 'Nilai string terlalu panjang.']);
        }

        return $value;
    }

    private function encodeData($data): ?string
    {
        if ($data === null || $data === '' || $data === []) {
            return null;
        }

        if (is_string($data)) {
            json_decode($data, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new ValidationException(['data_json' => 'Data JSON notifikasi tidak valid.']);
            }

            return $data;
        }

        if (! is_array($data)) {
            throw new ValidationException(['data' => 'Data notifikasi harus berupa object/array.']);
        }

        return json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
}
