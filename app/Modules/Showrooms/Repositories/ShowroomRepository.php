<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Repositories;

use PDO;

class ShowroomRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    private const SUBSCRIPTION_COLUMNS = 'subscription_payment_status, subscription_proof_path, subscription_proof_note,
                    subscription_proof_submitted_at, subscription_confirmed_at, subscription_confirmed_by,
                    subscription_rejected_at, subscription_rejected_reason, subscription_next_due_at,
                    subscription_payment_method, subscription_midtrans_order_id, subscription_midtrans_transaction_id,
                    subscription_midtrans_payment_data, subscription_midtrans_expires_at, subscription_midtrans_paid_at';

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, slug, custom_domain, custom_domain_status, custom_domain_requested_at,
                    custom_domain_verified_at, custom_domain_activated_at,
                    name, address, city_name, phone_number, bank_account_number,
                    bank_type, bank_account_name, icon_url, header_logo_url, header_color, tab_title,
                    instagram_url, facebook_url, youtube_url, tiktok_url,
                    selected_plan_name, selected_plan_price, selected_plan_renewal_price, selected_plan_renewal_base_price,
                    selected_plan_billing_period,
                    selected_plan_listing_limit, selected_plan_allows_multi_branch, selected_plan_staff_limit, selected_plan_marketing_limit,
                    selected_plan_allows_custom_domain,
                    selected_plan_selected_at,
                    ' . self::SUBSCRIPTION_COLUMNS . ',
                    is_active, deactivated_reason, deactivated_at, deactivated_by,
                    created_at, updated_at
             FROM showrooms
             WHERE id = :id
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $showroom = $stmt->fetch();

        return $showroom ?: null;
    }

    /**
     * Sejak fitur multi-cabang, satu user boleh punya lebih dari satu
     * showroom -- method ini TETAP LIMIT 1 dengan sengaja (kompatibilitas
     * mundur untuk jalur registrasi dan endpoint singular /showrooms/me lama,
     * lihat ShowroomService::mine()/upsertMine()), jadi artinya sekarang
     * "cabang PERTAMA milik user ini" (created_at paling awal), bukan lagi
     * "satu-satunya showroom milik user ini". Kode baru yang perlu tahu
     * semua cabang harus pakai findAllByUserId().
     */
    public function findByUserId(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, slug, custom_domain, custom_domain_status, custom_domain_requested_at,
                    custom_domain_verified_at, custom_domain_activated_at,
                    name, address, city_name, phone_number, bank_account_number,
                    bank_type, bank_account_name, icon_url, header_logo_url, header_color, tab_title,
                    instagram_url, facebook_url, youtube_url, tiktok_url,
                    selected_plan_name, selected_plan_price, selected_plan_renewal_price, selected_plan_renewal_base_price,
                    selected_plan_billing_period,
                    selected_plan_listing_limit, selected_plan_allows_multi_branch, selected_plan_staff_limit, selected_plan_marketing_limit,
                    selected_plan_allows_custom_domain,
                    selected_plan_selected_at,
                    ' . self::SUBSCRIPTION_COLUMNS . ',
                    is_active, deactivated_reason, deactivated_at, deactivated_by,
                    created_at, updated_at
             FROM showrooms
             WHERE user_id = :user_id
             AND deleted_at IS NULL
             ORDER BY created_at ASC
             LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);
        $showroom = $stmt->fetch();

        return $showroom ?: null;
    }

    /**
     * Semua cabang milik satu user, urut dari yang paling lama -- cabang
     * pertama (index 0) selalu yang menentukan gerbang paket/pembayaran untuk
     * cabang tambahan (lihat ShowroomService::createBranch()).
     */
    public function findAllByUserId(int $userId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, slug, custom_domain, custom_domain_status, custom_domain_requested_at,
                    custom_domain_verified_at, custom_domain_activated_at,
                    name, address, city_name, phone_number, bank_account_number,
                    bank_type, bank_account_name, icon_url, header_logo_url, header_color, tab_title,
                    instagram_url, facebook_url, youtube_url, tiktok_url,
                    selected_plan_name, selected_plan_price, selected_plan_renewal_price, selected_plan_renewal_base_price,
                    selected_plan_billing_period,
                    selected_plan_listing_limit, selected_plan_allows_multi_branch, selected_plan_staff_limit, selected_plan_marketing_limit,
                    selected_plan_allows_custom_domain,
                    selected_plan_selected_at,
                    ' . self::SUBSCRIPTION_COLUMNS . ',
                    is_active, deactivated_reason, deactivated_at, deactivated_by,
                    created_at, updated_at
             FROM showrooms
             WHERE user_id = :user_id
             AND deleted_at IS NULL
             ORDER BY created_at ASC'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetchAll();
    }

    /**
     * Dipakai halaman showroom publik -- is_active DISERTAKAN (supaya
     * frontend bisa mengarahkan ke halaman maintenance) tapi
     * deactivated_reason SENGAJA TIDAK, itu catatan internal admin, bukan
     * untuk dibaca buyer.
     */
    public function findPublicContextBySlug(string $slug): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, sh.slug, sh.name, sh.address, sh.city_name, sh.phone_number,
                    sh.icon_url, sh.header_logo_url, sh.header_color, sh.tab_title, sh.is_active,
                    sh.instagram_url, sh.facebook_url, sh.youtube_url, sh.tiktok_url,
                    u.name AS seller_name, u.email AS seller_email, u.phone_number AS seller_phone_number,
                    u.is_approved AS seller_is_approved
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id
             WHERE sh.slug = :slug
             AND sh.deleted_at IS NULL
             AND u.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);
        $showroom = $stmt->fetch();

        return $showroom ?: null;
    }

    public function slugExists(string $slug, ?int $ignoreShowroomId = null): bool
    {
        $sql = 'SELECT id FROM showrooms WHERE slug = :slug AND deleted_at IS NULL';
        $params = ['slug' => $slug];

        if ($ignoreShowroomId !== null) {
            $sql .= ' AND id <> :id';
            $params['id'] = $ignoreShowroomId;
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        return (bool) $stmt->fetch();
    }

    /** Showroom yang memegang alamat ini, dengan status persetujuan pemiliknya. */
    public function findSlugHolder(string $slug): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, u.is_approved AS owner_is_approved
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id
             WHERE sh.slug = :slug
             AND sh.deleted_at IS NULL
             AND u.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);
        $holder = $stmt->fetch();

        return $holder ?: null;
    }

    /**
     * Pindahkan showroom pendaftaran ke alamat sementara supaya alamatnya bisa
     * dipakai pendaftar lain (RegistrationSlugReleaseService). Syarat
     * "pembayaran kedaluwarsa tanpa dibayar" diperiksa lagi di sini: kalau
     * pemiliknya baru saja membuat pembayaran baru atau sudah membayar,
     * tidak ada yang diubah.
     */
    public function releaseLapsedRegistrationSlug(int $id, string $slug, string $placeholder, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            "UPDATE showrooms
             SET slug = :placeholder,
                 updated_at = :updated_at
             WHERE id = :id
             AND slug = :slug
             AND deleted_at IS NULL
             AND subscription_payment_method = 'midtrans'
             AND subscription_midtrans_paid_at IS NULL
             AND subscription_payment_status IN ('unpaid', 'rejected')
             AND subscription_midtrans_expires_at IS NOT NULL
             AND subscription_midtrans_expires_at <= :now"
        );
        $stmt->execute([
            'placeholder' => $placeholder,
            'updated_at' => $now,
            'id' => $id,
            'slug' => $slug,
            'now' => $now,
        ]);

        return $stmt->rowCount() === 1;
    }

    public function customDomainExists(string $domain, ?int $ignoreShowroomId = null): bool
    {
        $sql = 'SELECT id FROM showrooms WHERE custom_domain = :domain AND deleted_at IS NULL';
        $params = ['domain' => $domain];

        if ($ignoreShowroomId !== null) {
            $sql .= ' AND id <> :id';
            $params['id'] = $ignoreShowroomId;
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        return (bool) $stmt->fetch();
    }

    /**
     * Hanya showroom yang domainnya SUDAH 'active' yang boleh benar-benar
     * melayani trafik lewat domain itu -- 'pending_dns'/'verified' belum
     * disiapkan admin di nginx/SSL, lihat ShowroomService::activateCustomDomain().
     * Paketnya juga harus termasuk Domain Custom (Support\PlanCustomDomain):
     * domain aktif di paket tanpa fitur itu berhenti melayani pengunjung.
     */
    public function findByCustomDomain(string $domain): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, slug FROM showrooms
             WHERE custom_domain = :domain
             AND custom_domain_status = \'active\'
             AND (selected_plan_allows_custom_domain IS NULL OR selected_plan_allows_custom_domain <> 0)
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['domain' => $domain]);
        $showroom = $stmt->fetch();

        return $showroom ?: null;
    }

    /**
     * Pemilik ini sudah pernah membayar paket untuk salah satu showroomnya:
     * status siklus sekarang lunas, pernah dikonfirmasi Admin, atau punya
     * riwayat pembayaran lunas. Riwayat dibutuhkan karena ganti paket
     * mengembalikan status siklus ke "belum bayar". Lihat SellerRegistration.
     */
    public function ownerHasPaidOnce(int $userId): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT 1
             FROM showrooms s
             WHERE s.user_id = :user_id
             AND s.deleted_at IS NULL
             AND (
                 s.subscription_payment_status = \'paid\'
                 OR s.subscription_confirmed_at IS NOT NULL
                 OR EXISTS (
                     SELECT 1 FROM showroom_subscription_payments p
                     WHERE p.showroom_id = s.id AND p.status = \'paid\'
                 )
             )
             LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetchColumn() !== false;
    }

    /**
     * Domain yang sudah aktif, tapi paket showroomnya tidak termasuk Domain
     * Custom. Pengunjung domain itu diarahkan ke halaman showroom di
     * carlynk.id (public/index.php), bukan dilayani lewat domainnya.
     */
    public function findPlanLockedCustomDomain(string $domain): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, slug FROM showrooms
             WHERE custom_domain = :domain
             AND custom_domain_status = \'active\'
             AND selected_plan_allows_custom_domain = 0
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['domain' => $domain]);
        $showroom = $stmt->fetch();

        return $showroom ?: null;
    }

    public function updateCustomDomainRequest(int $id, string $domain, string $requestedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET custom_domain = :domain,
                 custom_domain_status = \'pending_dns\',
                 custom_domain_requested_at = :requested_at,
                 custom_domain_verified_at = NULL,
                 custom_domain_activated_at = NULL,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute(['id' => $id, 'domain' => $domain, 'requested_at' => $requestedAt, 'updated_at' => $requestedAt]);
    }

    public function updateCustomDomainVerified(int $id, string $verifiedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET custom_domain_status = \'verified\',
                 custom_domain_verified_at = :verified_at,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute(['id' => $id, 'verified_at' => $verifiedAt, 'updated_at' => $verifiedAt]);
    }

    public function updateCustomDomainActivated(int $id, string $activatedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET custom_domain_status = \'active\',
                 custom_domain_activated_at = :activated_at,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute(['id' => $id, 'activated_at' => $activatedAt, 'updated_at' => $activatedAt]);
    }

    public function clearCustomDomain(int $id, string $clearedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET custom_domain = NULL,
                 custom_domain_status = NULL,
                 custom_domain_requested_at = NULL,
                 custom_domain_verified_at = NULL,
                 custom_domain_activated_at = NULL,
                 updated_at = :cleared_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute(['id' => $id, 'cleared_at' => $clearedAt]);
    }

    public function create(int $userId, array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO showrooms
                (user_id, slug, name, address, city_name, phone_number, bank_account_number,
                 bank_type, bank_account_name, icon_url, header_logo_url, header_color, tab_title, created_at, updated_at)
             VALUES
                (:user_id, :slug, :name, :address, :city_name, :phone_number, :bank_account_number,
                 :bank_type, :bank_account_name, :icon_url, :header_logo_url, :header_color, :tab_title, :created_at, :updated_at)'
        );

        $stmt->execute([
            'user_id' => $userId,
            'slug' => $data['slug'],
            'name' => $data['name'],
            'address' => $data['address'] ?? null,
            'city_name' => $data['city_name'] ?? null,
            'phone_number' => $data['phone_number'] ?? null,
            'bank_account_number' => $data['bank_account_number'] ?? null,
            'bank_type' => $data['bank_type'] ?? null,
            'bank_account_name' => $data['bank_account_name'] ?? null,
            'icon_url' => $data['icon_url'] ?? null,
            'header_logo_url' => $data['header_logo_url'] ?? null,
            'header_color' => $data['header_color'] ?? null,
            'tab_title' => $data['tab_title'] ?? null,
            'created_at' => date('Y-m-d H:i:s'),
            'updated_at' => null,
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function update(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET slug = :slug,
                 name = :name,
                 address = :address,
                 city_name = :city_name,
                 phone_number = :phone_number,
                 bank_account_number = :bank_account_number,
                 bank_type = :bank_type,
                 bank_account_name = :bank_account_name,
                 icon_url = :icon_url,
                 header_logo_url = :header_logo_url,
                 header_color = :header_color,
                 tab_title = :tab_title,
                 instagram_url = :instagram_url,
                 facebook_url = :facebook_url,
                 youtube_url = :youtube_url,
                 tiktok_url = :tiktok_url,
                 selected_plan_name = :selected_plan_name,
                 selected_plan_price = :selected_plan_price,
                 selected_plan_renewal_price = :selected_plan_renewal_price,
                 selected_plan_renewal_base_price = :selected_plan_renewal_base_price,
                 selected_plan_billing_period = :selected_plan_billing_period,
                 selected_plan_listing_limit = :selected_plan_listing_limit,
                 selected_plan_allows_multi_branch = :selected_plan_allows_multi_branch,
                 selected_plan_staff_limit = :selected_plan_staff_limit,
                 selected_plan_marketing_limit = :selected_plan_marketing_limit,
                 selected_plan_allows_custom_domain = :selected_plan_allows_custom_domain,
                 selected_plan_selected_at = :selected_plan_selected_at,
                 subscription_payment_status = :subscription_payment_status,
                 subscription_proof_path = :subscription_proof_path,
                 subscription_proof_note = :subscription_proof_note,
                 subscription_proof_submitted_at = :subscription_proof_submitted_at,
                 subscription_confirmed_at = :subscription_confirmed_at,
                 subscription_confirmed_by = :subscription_confirmed_by,
                 subscription_rejected_at = :subscription_rejected_at,
                 subscription_rejected_reason = :subscription_rejected_reason,
                 subscription_next_due_at = :subscription_next_due_at,
                 subscription_payment_method = :subscription_payment_method,
                 subscription_midtrans_order_id = :subscription_midtrans_order_id,
                 subscription_midtrans_transaction_id = :subscription_midtrans_transaction_id,
                 subscription_midtrans_payment_data = :subscription_midtrans_payment_data,
                 subscription_midtrans_expires_at = :subscription_midtrans_expires_at,
                 subscription_midtrans_paid_at = :subscription_midtrans_paid_at,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );

        $stmt->execute([
            'id' => $id,
            'slug' => $data['slug'],
            'name' => $data['name'],
            'address' => $data['address'] ?? null,
            'city_name' => $data['city_name'] ?? null,
            'phone_number' => $data['phone_number'] ?? null,
            'bank_account_number' => $data['bank_account_number'] ?? null,
            'bank_type' => $data['bank_type'] ?? null,
            'bank_account_name' => $data['bank_account_name'] ?? null,
            'icon_url' => $data['icon_url'] ?? null,
            'header_logo_url' => $data['header_logo_url'] ?? null,
            'header_color' => $data['header_color'] ?? null,
            'tab_title' => $data['tab_title'] ?? null,
            'instagram_url' => $data['instagram_url'] ?? null,
            'facebook_url' => $data['facebook_url'] ?? null,
            'youtube_url' => $data['youtube_url'] ?? null,
            'tiktok_url' => $data['tiktok_url'] ?? null,
            'selected_plan_name' => $data['selected_plan_name'] ?? null,
            'selected_plan_price' => $data['selected_plan_price'] ?? null,
            'selected_plan_renewal_price' => $data['selected_plan_renewal_price'] ?? null,
            'selected_plan_renewal_base_price' => $data['selected_plan_renewal_base_price'] ?? null,
            'selected_plan_billing_period' => $data['selected_plan_billing_period'] ?? null,
            'selected_plan_listing_limit' => $data['selected_plan_listing_limit'] ?? null,
            'selected_plan_allows_multi_branch' => (int) ($data['selected_plan_allows_multi_branch'] ?? 0),
            'selected_plan_staff_limit' => (int) ($data['selected_plan_staff_limit'] ?? 0),
            'selected_plan_marketing_limit' => $data['selected_plan_marketing_limit'] ?? null,
            // NULL = termasuk Domain Custom (lihat Support\PlanCustomDomain).
            'selected_plan_allows_custom_domain' => isset($data['selected_plan_allows_custom_domain'])
                ? (int) (bool) $data['selected_plan_allows_custom_domain']
                : null,
            'selected_plan_selected_at' => $data['selected_plan_selected_at'] ?? null,
            'subscription_payment_status' => $data['subscription_payment_status'] ?? 'unpaid',
            'subscription_proof_path' => $data['subscription_proof_path'] ?? null,
            'subscription_proof_note' => $data['subscription_proof_note'] ?? null,
            'subscription_proof_submitted_at' => $data['subscription_proof_submitted_at'] ?? null,
            'subscription_confirmed_at' => $data['subscription_confirmed_at'] ?? null,
            'subscription_confirmed_by' => $data['subscription_confirmed_by'] ?? null,
            'subscription_rejected_at' => $data['subscription_rejected_at'] ?? null,
            'subscription_rejected_reason' => $data['subscription_rejected_reason'] ?? null,
            'subscription_next_due_at' => $data['subscription_next_due_at'] ?? null,
            'subscription_payment_method' => $data['subscription_payment_method'] ?? 'manual',
            'subscription_midtrans_order_id' => $data['subscription_midtrans_order_id'] ?? null,
            'subscription_midtrans_transaction_id' => $data['subscription_midtrans_transaction_id'] ?? null,
            'subscription_midtrans_payment_data' => $data['subscription_midtrans_payment_data'] ?? null,
            'subscription_midtrans_expires_at' => $data['subscription_midtrans_expires_at'] ?? null,
            'subscription_midtrans_paid_at' => $data['subscription_midtrans_paid_at'] ?? null,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    /**
     * Sesi VA baru dibuat lewat Midtrans -- belum tentu sudah dibayar,
     * status pembayaran sengaja TIDAK disentuh di sini (tetap seperti
     * sebelumnya) sampai callback Midtrans mengonfirmasi.
     */
    public function updateSubscriptionMidtransCharge(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET subscription_payment_method = \'midtrans\',
                 subscription_midtrans_order_id = :subscription_midtrans_order_id,
                 subscription_midtrans_transaction_id = :subscription_midtrans_transaction_id,
                 subscription_midtrans_payment_data = :subscription_midtrans_payment_data,
                 subscription_midtrans_expires_at = :subscription_midtrans_expires_at,
                 subscription_midtrans_paid_at = NULL,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );

        // paid_at dikosongkan: VA baru belum dibayar. Tanpa ini, waktu bayar
        // VA siklus sebelumnya tertinggal dan terbaca seolah VA baru sudah
        // lunas (lihat claimSubscriptionMidtransPaid()).
        $stmt->execute([
            'id' => $id,
            'subscription_midtrans_order_id' => $data['subscription_midtrans_order_id'],
            'subscription_midtrans_transaction_id' => $data['subscription_midtrans_transaction_id'] ?? null,
            'subscription_midtrans_payment_data' => $data['subscription_midtrans_payment_data'] ?? null,
            'subscription_midtrans_expires_at' => $data['subscription_midtrans_expires_at'] ?? null,
            'updated_at' => $data['updated_at'],
        ]);
    }

    public function findBySubscriptionMidtransOrderId(string $orderId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, slug, name, selected_plan_name, selected_plan_price, selected_plan_renewal_price,
                    selected_plan_renewal_base_price, selected_plan_billing_period, ' . self::SUBSCRIPTION_COLUMNS . '
             FROM showrooms
             WHERE subscription_midtrans_order_id = :order_id
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['order_id' => $orderId]);
        $showroom = $stmt->fetch();

        return $showroom ?: null;
    }

    /**
     * Menyimpan hasil callback Midtrans sukses sebelum
     * ShowroomService::handleSubscriptionMidtransCallback() menyelesaikan
     * konfirmasi otomatis. Hanya berhasil sekali
     * per order: baris diubah hanya kalau order Midtrans-nya masih order
     * yang sedang berjalan dan belum tercatat lunas. Callback yang sama yang
     * datang lagi (Midtrans mengulang notifikasi) tidak mengubah apa pun.
     * UPDATE bersyarat ini atomik, jadi dua callback yang datang bersamaan
     * pun hanya satu yang menang.
     *
     * $stalePaidAt dipakai hanya untuk data lama yang paid_at-nya tertinggal
     * dari order sebelumnya: klaim berhasil kalau paid_at masih persis nilai
     * lama itu.
     *
     * @return bool true kalau callback ini yang mencatat pembayaran
     */
    public function claimSubscriptionMidtransPaid(int $id, string $orderId, array $data, ?string $stalePaidAt = null): bool
    {
        $paidCondition = $stalePaidAt === null
            ? 'subscription_midtrans_paid_at IS NULL'
            : 'subscription_midtrans_paid_at = :stale_paid_at';
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET subscription_payment_status = \'pending_verification\',
                 subscription_proof_submitted_at = :subscription_proof_submitted_at,
                 subscription_midtrans_transaction_id = :subscription_midtrans_transaction_id,
                 subscription_midtrans_payment_data = :subscription_midtrans_payment_data,
                 subscription_midtrans_paid_at = :subscription_midtrans_paid_at,
                 subscription_rejected_at = NULL,
                 subscription_rejected_reason = NULL,
                 updated_at = :updated_at
             WHERE id = :id
             AND subscription_midtrans_order_id = :order_id
             AND ' . $paidCondition . '
             AND deleted_at IS NULL'
        );

        $params = [
            'id' => $id,
            'order_id' => $orderId,
            'subscription_proof_submitted_at' => $data['subscription_proof_submitted_at'],
            'subscription_midtrans_transaction_id' => $data['subscription_midtrans_transaction_id'] ?? null,
            'subscription_midtrans_payment_data' => $data['subscription_midtrans_payment_data'] ?? null,
            'subscription_midtrans_paid_at' => $data['subscription_midtrans_paid_at'],
            'updated_at' => $data['updated_at'],
        ];
        if ($stalePaidAt !== null) {
            $params['stale_paid_at'] = $stalePaidAt;
        }
        $stmt->execute($params);

        return $stmt->rowCount() === 1;
    }

    /** true kalau showroom (cabang) ini pernah punya pembayaran paket yang lunas. */
    public function hasPaidSubscriptionPayment(int $showroomId): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT 1 FROM showroom_subscription_payments
             WHERE showroom_id = :showroom_id
             AND status = \'paid\'
             LIMIT 1'
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchColumn() !== false;
    }

    /**
     * Pembayaran paket lunas terakhir -- harga yang BENAR-BENAR dibayar,
     * karena selected_plan_price bisa sudah pindah ke harga perpanjangan.
     */
    public function findLatestPaidSubscriptionPayment(int $showroomId): ?array
    {
        $stmt = $this->pdo->prepare(
            // *: termasuk addons_amount/addons_data (add-on yang ikut dibayar).
            'SELECT *
             FROM showroom_subscription_payments
             WHERE showroom_id = :showroom_id
             AND status = \'paid\'
             ORDER BY decided_at DESC, id DESC
             LIMIT 1'
        );
        $stmt->execute(['showroom_id' => $showroomId]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public function hasPaidSubscriptionPaymentForOrder(int $showroomId, string $orderId): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT 1 FROM showroom_subscription_payments
             WHERE showroom_id = :showroom_id
             AND midtrans_order_id = :order_id
             AND status = \'paid\'
             LIMIT 1'
        );
        $stmt->execute(['showroom_id' => $showroomId, 'order_id' => $orderId]);

        return $stmt->fetchColumn() !== false;
    }

    public function updateSubscriptionSubmission(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET subscription_payment_status = \'pending_verification\',
                 subscription_payment_method = \'manual\',
                 subscription_proof_path = :subscription_proof_path,
                 subscription_proof_note = :subscription_proof_note,
                 subscription_proof_submitted_at = :subscription_proof_submitted_at,
                 subscription_rejected_at = NULL,
                 subscription_rejected_reason = NULL,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );

        $stmt->execute([
            'id' => $id,
            'subscription_proof_path' => $data['subscription_proof_path'],
            'subscription_proof_note' => $data['subscription_proof_note'] ?? null,
            'subscription_proof_submitted_at' => $data['subscription_proof_submitted_at'],
            'updated_at' => $data['updated_at'],
        ]);
    }

    /**
     * Pembayaran siklus ini lunas. Kalau showroom baru saja membayar harga
     * promo "Pembayaran pertama", harga perpanjangannya (harga asli) sekaligus
     * menjadi harga paket untuk siklus berikutnya -- lihat
     * ShowroomService::planPricesFor(). Urutan SET ini penting: MySQL
     * mengevaluasi SET dari kiri ke kanan, jadi selected_plan_price harus
     * dibaca dari selected_plan_renewal_price SEBELUM kolom itu dikosongkan.
     *
     * $data['next_plan_price'] (opsional): tagihan siklus berikutnya untuk
     * showroom promo yang perpanjangannya didiskon (PromoRenewalPricing);
     * mengalahkan kedua kolom di atas.
     */
    public function updateSubscriptionConfirmation(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET subscription_payment_status = \'paid\',
                 subscription_confirmed_at = :subscription_confirmed_at,
                 subscription_confirmed_by = :subscription_confirmed_by,
                 subscription_next_due_at = :subscription_next_due_at,
                 selected_plan_price = COALESCE(:next_plan_price, selected_plan_renewal_price, selected_plan_price),
                 selected_plan_renewal_price = NULL,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );

        $stmt->execute([
            'id' => $id,
            'subscription_confirmed_at' => $data['subscription_confirmed_at'],
            'subscription_confirmed_by' => $data['subscription_confirmed_by'],
            'subscription_next_due_at' => $data['subscription_next_due_at'],
            'next_plan_price' => $data['next_plan_price'] ?? null,
            'updated_at' => $data['updated_at'],
        ]);
    }

    /**
     * Jumlah showroom (belum dihapus) per paket dan periode tagihan yang
     * dipilihnya, untuk "Dipakai N showroom" di Master Harga.
     *
     * @return list<array{plan_name: string, billing_period: string|null, showroom_count: int}>
     */
    public function countByPlan(): array
    {
        $stmt = $this->pdo->query(
            'SELECT selected_plan_name AS plan_name, selected_plan_billing_period AS billing_period, COUNT(*) AS showroom_count
             FROM showrooms
             WHERE deleted_at IS NULL
             AND selected_plan_name IS NOT NULL
             AND selected_plan_name <> \'\'
             GROUP BY selected_plan_name, selected_plan_billing_period'
        );

        return array_map(static function (array $row): array {
            return [
                'plan_name' => (string) $row['plan_name'],
                'billing_period' => $row['billing_period'] !== null ? (string) $row['billing_period'] : null,
                'showroom_count' => (int) $row['showroom_count'],
            ];
        }, $stmt->fetchAll());
    }

    /**
     * Showroom yang sudah melewati pembayaran pertamanya (siklusnya pernah
     * dikonfirmasi, atau paketnya dipilih setelah pernah membayar) dan
     * tagihan berikutnya belum mulai dibayar: selected_plan_price-nya adalah
     * tagihan perpanjangan berikutnya, yang mengikuti Master Harga terbaru
     * (PromoRenewalPricing). Yang sedang diperiksa Admin atau punya Virtual
     * Account/QRIS yang masih bisa dibayar tidak ikut: tagihannya sudah
     * dibuat.
     */
    public function findPromoRenewalsAwaitingBill(string $now): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, selected_plan_name, selected_plan_price, selected_plan_renewal_price,
                    selected_plan_renewal_base_price, selected_plan_billing_period, subscription_confirmed_at
             FROM showrooms
             WHERE deleted_at IS NULL
             AND (selected_plan_renewal_base_price IS NOT NULL OR subscription_confirmed_at IS NOT NULL)
             AND selected_plan_renewal_price IS NULL
             AND (subscription_payment_status IS NULL OR subscription_payment_status <> \'pending_verification\')
             AND NOT (subscription_midtrans_order_id IS NOT NULL
                      AND subscription_midtrans_paid_at IS NULL
                      AND subscription_midtrans_expires_at IS NOT NULL
                      AND subscription_midtrans_expires_at > :now)'
        );
        $stmt->execute(['now' => $now]);

        return $stmt->fetchAll();
    }

    /**
     * Mengganti tagihan perpanjangan berikutnya -- hanya selama pembayaran
     * pertama sudah lewat dan tagihan ini belum mulai dibayar (seperti
     * findPromoRenewalsAwaitingBill()), supaya tagihan yang baru saja mulai
     * dibayar tidak ikut berubah. $paidBefore: pemanggil sudah memastikan
     * showroom ini punya riwayat pembayaran lunas (data lama yang memilih
     * paket lain tanpa harga normal tersimpan).
     */
    public function updatePromoRenewalPrice(int $id, float $price, string $now, bool $paidBefore = false): bool
    {
        $paidCheck = $paidBefore
            ? ''
            : 'AND (selected_plan_renewal_base_price IS NOT NULL OR subscription_confirmed_at IS NOT NULL)';
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET selected_plan_price = :price,
                 updated_at = :now
             WHERE id = :id
             AND deleted_at IS NULL
             ' . $paidCheck . '
             AND selected_plan_renewal_price IS NULL
             AND (subscription_payment_status IS NULL OR subscription_payment_status <> \'pending_verification\')
             AND NOT (subscription_midtrans_order_id IS NOT NULL
                      AND subscription_midtrans_paid_at IS NULL
                      AND subscription_midtrans_expires_at IS NOT NULL
                      AND subscription_midtrans_expires_at > :now_check)'
        );
        $stmt->execute(['id' => $id, 'price' => $price, 'now' => $now, 'now_check' => $now]);

        return $stmt->rowCount() > 0;
    }

    /**
     * Showroom yang sudah disetujui Admin, siklus tagihannya sudah jatuh
     * tempo (subscription_next_due_at terlewati) atau sedang menunggu
     * verifikasi pembayaran paket. Tagihan jatuh tempo tetap dibatasi ke
     * showroom yang SUDAH disetujui, tetapi pembayaran pending_verification
     * juga harus masuk meskipun approval akun belum selesai: notifikasi bukti
     * pembayaran paket pertama memang membuka halaman ini.
     */
    public function findDueSubscriptions(): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, sh.slug, sh.name, sh.address, sh.city_name, sh.phone_number,
                    sh.bank_account_number, sh.bank_type, sh.bank_account_name,
                    sh.icon_url, sh.header_logo_url, sh.header_color, sh.tab_title,
                    sh.selected_plan_name, sh.selected_plan_price, sh.selected_plan_billing_period, sh.selected_plan_selected_at,
                    ' . self::SUBSCRIPTION_COLUMNS . ',
                    sh.is_active, sh.deactivated_reason, sh.deactivated_by,
                    sh.created_at, sh.updated_at,
                    u.name AS seller_name, u.email AS seller_email
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id
             WHERE sh.deleted_at IS NULL
             AND u.deleted_at IS NULL
             AND (
                 (
                     u.account_status = \'active\'
                     AND u.is_approved = 1
                     AND sh.subscription_next_due_at IS NOT NULL
                     AND sh.subscription_next_due_at <= NOW()
                 )
                 OR sh.subscription_payment_status = \'pending_verification\'
             )
             ORDER BY COALESCE(sh.updated_at, sh.created_at) DESC, sh.id DESC'
        );
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * Showroom yang layak di-suspend otomatis -- beda dari
     * findDueSubscriptions() (antrean review admin, tanpa ambang waktu):
     * di sini jatuh temponya harus sudah lewat $cutoffAt, dan is_active
     * masih 1 (supaya proses ini idempoten -- showroom yang sudah
     * disuspend, baik otomatis maupun manual oleh admin, tidak diproses
     * ulang). $cutoffAt dihitung di ShowroomService::suspendOverdue()
     * (bukan DATE_SUB/NOW() di SQL) -- pola yang sama dipakai
     * TransactionService::expirePendingTransactions(), dan portable ke
     * sqlite yang dipakai tests/run.php.
     *
     * Cabang OR kedua menutup celah ganti paket: applyShowroomUpdate()
     * sengaja meng-null-kan subscription_next_due_at begitu paket
     * berganti (lihat komentarnya -- tagihan siklus lama tidak berlaku
     * untuk paket baru), tapi itu juga berarti cabang pertama di atas
     * (yang mensyaratkan next_due_at IS NOT NULL) tidak akan PERNAH
     * cocok untuk showroom yang ganti paket lalu tidak pernah membayar
     * paket barunya -- next_due_at baru terisi lagi setelah admin
     * mengonfirmasi pembayaran. Tanpa cabang ini showroom itu tetap
     * is_active dan menikmati fitur paket baru (mis. batas listing yang
     * lebih longgar) selamanya tanpa pernah membayar. selected_plan_selected_at
     * dipakai sebagai jangkar waktu penggantinya, dengan grace period yang sama.
     */
    public function findOverdueForAutoSuspend(string $cutoffAt): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, sh.name, sh.slug, sh.selected_plan_name,
                    sh.subscription_payment_status, sh.subscription_next_due_at
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id
             WHERE sh.deleted_at IS NULL
             AND u.deleted_at IS NULL
             AND u.account_status = \'active\'
             AND u.is_approved = 1
             AND sh.is_active = 1
             AND (
                 (sh.subscription_next_due_at IS NOT NULL AND sh.subscription_next_due_at <= :cutoff_at)
                 OR (
                     sh.subscription_payment_status = \'unpaid\'
                     AND sh.subscription_next_due_at IS NULL
                     AND sh.selected_plan_selected_at IS NOT NULL
                     AND sh.selected_plan_selected_at <= :cutoff_at_2
                 )
             )
             ORDER BY sh.subscription_next_due_at ASC'
        );
        $stmt->execute(['cutoff_at' => $cutoffAt, 'cutoff_at_2' => $cutoffAt]);

        return $stmt->fetchAll();
    }

    public function updateSubscriptionRejection(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET subscription_payment_status = \'rejected\',
                 subscription_proof_path = NULL,
                 subscription_midtrans_order_id = NULL,
                 subscription_midtrans_transaction_id = NULL,
                 subscription_midtrans_payment_data = NULL,
                 subscription_midtrans_expires_at = NULL,
                 subscription_midtrans_paid_at = NULL,
                 subscription_rejected_at = :subscription_rejected_at,
                 subscription_rejected_reason = :subscription_rejected_reason,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );

        $stmt->execute([
            'id' => $id,
            'subscription_rejected_at' => $data['subscription_rejected_at'],
            'subscription_rejected_reason' => $data['subscription_rejected_reason'],
            'updated_at' => $data['updated_at'],
        ]);
    }

    /**
     * Menyimpan satu baris riwayat -- dipanggil tepat sebelum kolom
     * subscription_* di showrooms ditimpa siklus berikutnya (lihat
     * ShowroomService::confirmSubscriptionPayment()/rejectSubscriptionPayment()),
     * supaya data siklus yang baru diputuskan tidak hilang.
     */
    public function insertSubscriptionPaymentHistory(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO showroom_subscription_payments
                (showroom_id, plan_name, plan_price, plan_billing_period, payment_method,
                 proof_path, proof_note, proof_submitted_at,
                 midtrans_order_id, midtrans_transaction_id, midtrans_payment_data, midtrans_paid_at,
                 status, decided_at, decided_by, rejected_reason, created_at)
             VALUES
                (:showroom_id, :plan_name, :plan_price, :plan_billing_period, :payment_method,
                 :proof_path, :proof_note, :proof_submitted_at,
                 :midtrans_order_id, :midtrans_transaction_id, :midtrans_payment_data, :midtrans_paid_at,
                 :status, :decided_at, :decided_by, :rejected_reason, :created_at)'
        );

        $stmt->execute([
            'showroom_id' => $data['showroom_id'],
            'plan_name' => $data['plan_name'] ?? null,
            'plan_price' => $data['plan_price'] ?? null,
            'plan_billing_period' => $data['plan_billing_period'] ?? null,
            'payment_method' => $data['payment_method'] ?? 'manual',
            'proof_path' => $data['proof_path'] ?? null,
            'proof_note' => $data['proof_note'] ?? null,
            'proof_submitted_at' => $data['proof_submitted_at'] ?? null,
            'midtrans_order_id' => $data['midtrans_order_id'] ?? null,
            'midtrans_transaction_id' => $data['midtrans_transaction_id'] ?? null,
            'midtrans_payment_data' => $data['midtrans_payment_data'] ?? null,
            'midtrans_paid_at' => $data['midtrans_paid_at'] ?? null,
            'status' => $data['status'],
            'decided_at' => $data['decided_at'],
            'decided_by' => $data['decided_by'] ?? null,
            'rejected_reason' => $data['rejected_reason'] ?? null,
            'created_at' => $data['created_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /**
     * Menonaktifkan/mengaktifkan kembali showroom -- $reason cuma dipakai
     * saat menonaktifkan (dikosongkan lagi otomatis saat diaktifkan, supaya
     * catatan lama tidak nyangkut seolah-olah masih berlaku).
     */
    public function updateActivation(int $id, bool $isActive, ?string $reason, ?int $actorUserId, string $updatedAt): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms
             SET is_active = :is_active,
                 deactivated_reason = :deactivated_reason,
                 deactivated_at = :deactivated_at,
                 deactivated_by = :deactivated_by,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );

        $stmt->execute([
            'id' => $id,
            'is_active' => $isActive ? 1 : 0,
            'deactivated_reason' => $isActive ? null : $reason,
            'deactivated_at' => $isActive ? null : $updatedAt,
            'deactivated_by' => $isActive ? null : $actorUserId,
            'updated_at' => $updatedAt,
        ]);
    }

    public function findSubscriptionPaymentProofPath(int $showroomId, int $paymentId): ?string
    {
        $stmt = $this->pdo->prepare(
            'SELECT proof_path FROM showroom_subscription_payments
             WHERE id = :id
             AND showroom_id = :showroom_id
             LIMIT 1'
        );
        $stmt->execute(['id' => $paymentId, 'showroom_id' => $showroomId]);
        $path = $stmt->fetchColumn();

        return is_string($path) ? $path : null;
    }

    public function findSubscriptionPaymentHistory(int $showroomId): array
    {
        $stmt = $this->pdo->prepare(
            // sp.*: termasuk addons_amount/addons_data (add-on yang ikut
            // dibayar bersama paket, scripts/sql/20261218_showroom_addons.sql).
            'SELECT sp.*,
                    u.name AS decided_by_name
             FROM showroom_subscription_payments AS sp
             LEFT JOIN users AS u ON u.id = sp.decided_by
             WHERE sp.showroom_id = :showroom_id
             ORDER BY sp.decided_at DESC'
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll();
    }
}
