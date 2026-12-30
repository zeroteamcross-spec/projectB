<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Repositories;

use PDO;

class AffiliateRepository
{
    /**
     * Showroom yang mewakili seorang marketing: showroom utama pemiliknya,
     * yaitu cabang yang paling dulu dibuat -- aturan yang sama dengan
     * ShowroomRepository::findByUserId().
     *
     * Marketing terikat ke akun pemilik (affiliates.seller_user_id), bukan ke
     * cabang tertentu. Dulu showroom digabung lewat user_id saja, jadi pemilik
     * dengan dua cabang melihat setiap marketing dua kali, dan link marketing
     * memakai nama, logo, warna, serta nomor cabang mana pun yang kebetulan
     * dikembalikan database lebih dulu.
     */
    private const MAIN_SHOWROOM_JOIN = 'LEFT JOIN showrooms AS sh ON sh.id = (
                 SELECT main_sh.id
                 FROM showrooms AS main_sh
                 WHERE main_sh.user_id = a.seller_user_id
                 AND main_sh.deleted_at IS NULL
                 ORDER BY main_sh.created_at ASC, main_sh.id ASC
                 LIMIT 1
             )';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function findUser(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, role, name, email, account_status, is_approved
             FROM users
             WHERE id = :id
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch();

        return $user ?: null;
    }

    public function emailExists(string $email, ?int $ignoreUserId = null): bool
    {
        $sql = 'SELECT id FROM users WHERE email = :email AND deleted_at IS NULL';
        $params = ['email' => $email];

        if ($ignoreUserId !== null) {
            $sql .= ' AND id <> :id';
            $params['id'] = $ignoreUserId;
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        return (bool) $stmt->fetch();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.user_id, a.seller_user_id, a.referral_code,
                    a.commission_type, a.commission_percent, a.commission_flat,
                    a.total_clicks, a.total_transactions, a.total_commission,
                    a.status, a.created_at, a.updated_at,
                    a.bank_type, a.bank_account_number, a.bank_account_name,
                    u.name AS user_name, u.email AS user_email, u.role AS user_role, u.phone_number AS user_phone_number,
                    s.name AS seller_name, s.email AS seller_email,
                    sh.id AS showroom_id, sh.name AS showroom_name
             FROM affiliates AS a
             INNER JOIN users AS u ON u.id = a.user_id
             INNER JOIN users AS s ON s.id = a.seller_user_id
             ' . self::MAIN_SHOWROOM_JOIN . '
             WHERE a.id = :id
             AND a.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $affiliate = $stmt->fetch();

        return $affiliate ?: null;
    }

    /**
     * URL marketing unik per showroom (seller_user_id), jadi kode yang sama bisa
     * dipakai beberapa showroom. Dengan $sellerUserId: marketing showroom itu.
     * Tanpa: tautan lama yang tidak membawa nama showroom (/af/{kode}), dan
     * yang dipakai adalah pemilik kode paling lama -- dulu kode unik di
     * seluruh Carlynk, jadi tautan lama itu selalu miliknya.
     */
    public function findByReferralCode(string $referralCode, ?int $sellerUserId = null): ?array
    {
        $sql = 'SELECT id, user_id, seller_user_id, referral_code, commission_type,
                       commission_percent, commission_flat, total_clicks,
                       total_transactions, total_commission, status, created_at, updated_at
                FROM affiliates
                WHERE referral_code = :referral_code
                AND deleted_at IS NULL';
        $params = ['referral_code' => $referralCode];

        if ($sellerUserId !== null) {
            $sql .= ' AND seller_user_id = :seller_user_id';
            $params['seller_user_id'] = $sellerUserId;
        }

        $stmt = $this->pdo->prepare($sql . ' ORDER BY id ASC LIMIT 1');
        $stmt->execute($params);
        $affiliate = $stmt->fetch();

        return $affiliate ?: null;
    }

    /**
     * Pelanggan Marketing ini (Data Pelanggan, customer_contacts) untuk slide
     * Data pelanggan di Dashboard: total pelanggan dan total chat semua waktu
     * (sama dengan halaman Pelanggan), chat terakhir, dan pelanggan baru per
     * hari sejak $since, dihitung dari tanggal chat pertamanya (created_at).
     *
     * @return array{total: int, chats: int, last_contacted_at: string|null, daily: array<string, int>}
     */
    public function customerCountsByAffiliate(int $affiliateId, string $since): array
    {
        $summary = $this->pdo->prepare('SELECT COUNT(*) AS total, COALESCE(SUM(contact_count), 0) AS chats, MAX(last_contacted_at) AS last_contacted_at
            FROM customer_contacts WHERE affiliate_id = :affiliate_id');
        $summary->execute(['affiliate_id' => $affiliateId]);
        $totals = $summary->fetch(PDO::FETCH_ASSOC) ?: [];

        $stmt = $this->pdo->prepare(
            'SELECT SUBSTR(created_at, 1, 10) AS day, COUNT(*) AS total
             FROM customer_contacts
             WHERE affiliate_id = :affiliate_id
             AND created_at >= :since
             GROUP BY SUBSTR(created_at, 1, 10)'
        );
        $stmt->execute(['affiliate_id' => $affiliateId, 'since' => $since]);
        $daily = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $daily[(string) $row['day']] = (int) $row['total'];
        }

        return [
            'total' => (int) ($totals['total'] ?? 0),
            'chats' => (int) ($totals['chats'] ?? 0),
            'last_contacted_at' => ($totals['last_contacted_at'] ?? null) !== null ? (string) $totals['last_contacted_at'] : null,
            'daily' => $daily,
        ];
    }

    /**
     * Tahap transaksi lewat link Marketing ini, semua waktu (tugas 090/091).
     * Aturannya sama dengan Report Penjualan showroom: Booking Fee = DP yang
     * sudah dibayar (termasuk yang kemudian diretur), Pelunasan = lunas atau
     * sudah diserahterimakan. Posisi saat ini: dp_paid = masih di Booking Fee,
     * paid = lunas menunggu serah terima, completed = unit sudah diserahkan.
     * Visit = pelanggan dari Marketing ini yang tercatat datang ke dealer
     * (Visit Dealer, dicatat showroom), bukan klik link.
     *
     * @param string|null $today tanggal hari ini (Y-m-d, WIB) untuk "datang hari ini"
     * @return array<string, int>
     */
    public function journeyCountsByAffiliate(int $affiliateId, ?string $today = null): array
    {
        $visitStmt = $this->pdo->prepare(
            "SELECT COUNT(*) AS visits,
                COALESCE(SUM(CASE WHEN visited_at >= :today_start THEN 1 ELSE 0 END), 0) AS today_visits
             FROM dealer_visits
             WHERE affiliate_id = :affiliate_id AND visit_status = 'visited' AND visited_at IS NOT NULL AND deleted_at IS NULL"
        );
        $visitStmt->execute(['affiliate_id' => $affiliateId, 'today_start' => ($today ?? date('Y-m-d')) . ' 00:00:00']);
        $visits = $visitStmt->fetch(PDO::FETCH_ASSOC) ?: [];

        $paidOff = "transaction_status IN ('paid', 'completed')";
        $stmt = $this->pdo->prepare(
            "SELECT
                COALESCE(SUM(CASE WHEN payment_type = 'dp' AND paid_at IS NOT NULL THEN 1 ELSE 0 END), 0) AS booking_fee,
                COALESCE(SUM(CASE WHEN transaction_status = 'dp_paid' THEN 1 ELSE 0 END), 0) AS booking_fee_waiting,
                COALESCE(SUM(CASE WHEN {$paidOff} THEN 1 ELSE 0 END), 0) AS paid_off,
                COALESCE(SUM(CASE WHEN {$paidOff} AND completion_method = 'cash' THEN 1 ELSE 0 END), 0) AS paid_off_cash,
                COALESCE(SUM(CASE WHEN {$paidOff} AND completion_method = 'credit' THEN 1 ELSE 0 END), 0) AS paid_off_credit,
                COALESCE(SUM(CASE WHEN transaction_status = 'paid' THEN 1 ELSE 0 END), 0) AS awaiting_delivery,
                COALESCE(SUM(CASE WHEN transaction_status = 'completed' THEN 1 ELSE 0 END), 0) AS delivered
             FROM transactions
             WHERE affiliate_id = :affiliate_id AND deleted_at IS NULL"
        );
        $stmt->execute(['affiliate_id' => $affiliateId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];

        return array_map('intval', [
            'visits' => $visits['visits'] ?? 0,
            'today_visits' => $visits['today_visits'] ?? 0,
        ] + $row);
    }

    public function findByUserId(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.user_id, a.seller_user_id, a.referral_code,
                    a.commission_type, a.commission_percent, a.commission_flat,
                    a.total_clicks, a.total_transactions, a.total_commission,
                    a.status, a.created_at, a.updated_at,
                    a.bank_type, a.bank_account_number, a.bank_account_name,
                    u.name AS user_name, u.email AS user_email, u.role AS user_role, u.phone_number AS user_phone_number,
                    s.name AS seller_name, s.email AS seller_email, s.phone_number AS seller_phone_number,
                    sh.id AS showroom_id, sh.slug AS showroom_slug, sh.name AS showroom_name, sh.address AS showroom_address, sh.phone_number AS showroom_phone_number,
                    sh.header_logo_url AS showroom_header_logo_url, sh.header_color AS showroom_header_color,
                    sh.icon_url AS showroom_icon_url, sh.tab_title AS showroom_tab_title, sh.city_name AS showroom_city_name
             FROM affiliates AS a
             INNER JOIN users AS u ON u.id = a.user_id
             INNER JOIN users AS s ON s.id = a.seller_user_id
             ' . self::MAIN_SHOWROOM_JOIN . '
             WHERE a.user_id = :user_id
             AND a.deleted_at IS NULL
             ORDER BY a.created_at DESC, a.id DESC
             LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);
        $affiliate = $stmt->fetch();

        return $affiliate ?: null;
    }

    /** $sellerUserId: lihat findByReferralCode(). */
    public function findPublicContextByReferralCode(string $referralCode, ?int $sellerUserId = null): ?array
    {
        $sellerFilter = $sellerUserId !== null ? ' AND a.seller_user_id = :seller_user_id' : '';
        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.user_id, a.seller_user_id, a.referral_code, a.status,
                    u.name AS affiliate_name, u.email AS affiliate_email, u.phone_number AS affiliate_phone_number,
                    s.name AS seller_name, s.email AS seller_email, s.phone_number AS seller_phone_number,
                    sh.id AS showroom_id, sh.slug AS showroom_slug, sh.name AS showroom_name, sh.address AS showroom_address, sh.phone_number AS showroom_phone_number, sh.header_logo_url AS showroom_header_logo_url, sh.header_color AS showroom_header_color, sh.icon_url AS showroom_icon_url, sh.tab_title AS showroom_tab_title, sh.city_name AS showroom_city_name, sh.is_active AS showroom_is_active,
                    sh.instagram_url AS showroom_instagram_url, sh.facebook_url AS showroom_facebook_url, sh.youtube_url AS showroom_youtube_url, sh.tiktok_url AS showroom_tiktok_url,
                    sh.is_affiliate_chat_to_showroom AS showroom_is_affiliate_chat_to_showroom,
                    s.is_approved AS seller_is_approved
             FROM affiliates AS a
             INNER JOIN users AS u ON u.id = a.user_id
             INNER JOIN users AS s ON s.id = a.seller_user_id
             ' . self::MAIN_SHOWROOM_JOIN . '
             WHERE a.referral_code = :referral_code
             AND a.deleted_at IS NULL' . $sellerFilter . '
             ORDER BY a.id ASC
             LIMIT 1'
        );
        $params = ['referral_code' => $referralCode];

        if ($sellerUserId !== null) {
            $params['seller_user_id'] = $sellerUserId;
        }

        $stmt->execute($params);
        $affiliate = $stmt->fetch();

        return $affiliate ?: null;
    }

    /**
     * Saklar "Alihkan chat ke Showroom" di showroom utama pemilik, beserta
     * nomor WhatsApp yang dipakai saat saklar menyala. Null = pemilik belum
     * punya showroom.
     */
    public function findChatSettingForSeller(int $sellerUserId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.is_affiliate_chat_to_showroom, sh.phone_number, u.phone_number AS seller_phone_number
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id
             WHERE sh.user_id = :seller_user_id
             AND sh.deleted_at IS NULL
             ORDER BY sh.created_at ASC, sh.id ASC
             LIMIT 1'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public function setChatToShowroom(int $showroomId, bool $enabled): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms SET is_affiliate_chat_to_showroom = :enabled, updated_at = :updated_at WHERE id = :id'
        );
        $stmt->execute(['enabled' => $enabled ? 1 : 0, 'updated_at' => date('Y-m-d H:i:s'), 'id' => $showroomId]);
    }

    /** Pemilik showroom (users.id) dari slug showroom, atau null. */
    public function findSellerUserIdByShowroomSlug(string $showroomSlug): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT user_id FROM showrooms WHERE slug = :slug AND deleted_at IS NULL ORDER BY id ASC LIMIT 1'
        );
        $stmt->execute(['slug' => $showroomSlug]);
        $userId = $stmt->fetchColumn();

        return $userId === false || $userId === null ? null : (int) $userId;
    }

    /**
     * Sudah dipakai di showroom ini (seller_user_id). Sama dengan indeks unik
     * uq_affiliates_seller_referral_code, baris yang sudah dihapus ikut
     * dihitung: indeks itu juga menghitungnya.
     */
    public function referralCodeTakenInShowroom(int $sellerUserId, string $referralCode, ?int $ignoreAffiliateId = null): bool
    {
        $sql = 'SELECT id FROM affiliates WHERE seller_user_id = :seller_user_id AND referral_code = :referral_code';
        $params = ['seller_user_id' => $sellerUserId, 'referral_code' => $referralCode];

        if ($ignoreAffiliateId !== null) {
            $sql .= ' AND id <> :id';
            $params['id'] = $ignoreAffiliateId;
        }

        $stmt = $this->pdo->prepare($sql . ' LIMIT 1');
        $stmt->execute($params);

        return (bool) $stmt->fetch();
    }

    /**
     * Dipakai di showroom mana pun. Hanya untuk kode acak buatan sistem
     * (generateReferralCode), yang memang dibuat unik di seluruh Carlynk.
     */
    public function referralCodeExists(string $referralCode, ?int $ignoreAffiliateId = null): bool
    {
        $sql = 'SELECT id FROM affiliates WHERE referral_code = :referral_code AND deleted_at IS NULL';
        $params = ['referral_code' => $referralCode];

        if ($ignoreAffiliateId !== null) {
            $sql .= ' AND id <> :id';
            $params['id'] = $ignoreAffiliateId;
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        return (bool) $stmt->fetch();
    }

    public function relationExists(int $userId, int $sellerUserId, ?int $ignoreAffiliateId = null): bool
    {
        $sql = 'SELECT id FROM affiliates
                WHERE user_id = :user_id
                AND seller_user_id = :seller_user_id
                AND deleted_at IS NULL';
        $params = [
            'user_id' => $userId,
            'seller_user_id' => $sellerUserId,
        ];

        if ($ignoreAffiliateId !== null) {
            $sql .= ' AND id <> :id';
            $params['id'] = $ignoreAffiliateId;
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        return (bool) $stmt->fetch();
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO affiliates
                (user_id, seller_user_id, referral_code, commission_type,
                 commission_percent, commission_flat, total_clicks,
                 total_transactions, total_commission, status, created_at, updated_at, deleted_at)
             VALUES
                (:user_id, :seller_user_id, :referral_code, :commission_type,
                 :commission_percent, :commission_flat, 0, 0, 0.00, :status, :created_at, NULL, NULL)'
        );
        $stmt->execute($data);

        return (int) $this->pdo->lastInsertId();
    }

    public function createAffiliateUser(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO users
                (role, name, phone_number, email, password_hash, address, account_status,
                 is_approved, created_at, updated_at, deleted_at)
             VALUES
                (:role, :name, :phone_number, :email, :password_hash, :address, :account_status,
                 :is_approved, :created_at, :updated_at, NULL)'
        );
        $stmt->execute($data);

        return (int) $this->pdo->lastInsertId();
    }

    public function listBySeller(int $sellerUserId, int $limit, int $offset): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.user_id, a.seller_user_id, a.referral_code,
                    a.commission_type, a.commission_percent, a.commission_flat,
                    a.total_clicks, a.total_transactions, a.total_commission,
                    a.status, a.created_at, a.updated_at,
                    a.bank_type, a.bank_account_number, a.bank_account_name,
                    u.name AS user_name, u.email AS user_email, u.role AS user_role, u.phone_number AS user_phone_number,
                    s.name AS seller_name, s.email AS seller_email,
                    sh.id AS showroom_id, sh.name AS showroom_name
             FROM affiliates AS a
             INNER JOIN users AS u ON u.id = a.user_id
             INNER JOIN users AS s ON s.id = a.seller_user_id
             ' . self::MAIN_SHOWROOM_JOIN . '
             WHERE a.seller_user_id = :seller_user_id
             AND a.deleted_at IS NULL
             ORDER BY a.created_at DESC, a.id DESC
             LIMIT :limit OFFSET :offset'
        );
        $stmt->bindValue(':seller_user_id', $sellerUserId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /** Marketing aktif milik akun pemilik ini (yang dihitung untuk batas paket). */
    public function countActiveBySeller(int $sellerUserId): int
    {
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) AS total FROM affiliates
             WHERE seller_user_id = :seller_user_id
             AND status = \'active\'
             AND deleted_at IS NULL'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);

        return (int) ($stmt->fetch()['total'] ?? 0);
    }

    /**
     * Batas marketing aktif dari paket cabang utama -- cabang pertama, sama
     * seperti MAIN_SHOWROOM_JOIN -- karena marketing terikat ke akun, bukan
     * ke cabang. Snapshot saat showroom memilih paket
     * (showrooms.selected_plan_marketing_limit). NULL = tanpa batas.
     */
    public function marketingLimitForSeller(int $sellerUserId): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT selected_plan_marketing_limit
             FROM showrooms
             WHERE user_id = :seller_user_id
             AND deleted_at IS NULL
             ORDER BY created_at ASC, id ASC
             LIMIT 1'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);
        $limit = $stmt->fetchColumn();

        return $limit === false || $limit === null ? null : (int) $limit;
    }

    /**
     * Marketing aktif yang dinonaktifkan otomatis saat batas marketing turun
     * (ShowroomLimitEnforcer): yang terbaru ditambahkan lebih dulu.
     *
     * @return list<array{id: int, user_id: int}>
     */
    public function findActiveToDeactivateForLimit(int $sellerUserId, int $count): array
    {
        if ($count <= 0) {
            return [];
        }

        $stmt = $this->pdo->prepare(
            "SELECT id, user_id FROM affiliates
             WHERE seller_user_id = :seller_user_id
             AND status = 'active'
             AND deleted_at IS NULL
             ORDER BY created_at DESC, id DESC
             LIMIT " . (int) $count
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);

        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'user_id' => (int) $row['user_id'],
        ], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    /**
     * Sama seperti showroom menonaktifkan marketing lewat formulirnya:
     * affiliates.status inactive dan akun marketingnya suspended (tidak bisa
     * masuk), riwayat komisinya tetap.
     *
     * @param list<array{id: int, user_id: int}> $affiliates
     * @return int jumlah marketing yang benar-benar dinonaktifkan
     */
    public function deactivateForLimit(int $sellerUserId, array $affiliates, string $now): int
    {
        $done = 0;
        $affiliate = $this->pdo->prepare(
            "UPDATE affiliates SET status = 'inactive', updated_at = :updated_at
             WHERE id = :id AND seller_user_id = :seller_user_id AND status = 'active' AND deleted_at IS NULL"
        );
        $user = $this->pdo->prepare(
            "UPDATE users SET account_status = 'suspended', updated_at = :updated_at
             WHERE id = :id AND role = 'affiliate_admin' AND deleted_at IS NULL"
        );

        foreach ($affiliates as $row) {
            $affiliate->execute(['updated_at' => $now, 'id' => (int) $row['id'], 'seller_user_id' => $sellerUserId]);
            if ($affiliate->rowCount() === 0) {
                continue;
            }
            $user->execute(['updated_at' => $now, 'id' => (int) $row['user_id']]);
            $done++;
        }

        return $done;
    }

    public function countBySeller(int $sellerUserId): int
    {
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) AS total FROM affiliates WHERE seller_user_id = :seller_user_id AND deleted_at IS NULL'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);

        return (int) ($stmt->fetch()['total'] ?? 0);
    }

    public function updateAffiliateUser(int $userId, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE users
             SET name = :name,
                 phone_number = :phone_number,
                 email = :email,
                 password_hash = COALESCE(:password_hash, password_hash),
                 account_status = :account_status,
                 is_approved = :is_approved,
                 updated_at = :updated_at,
                 deleted_at = NULL
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $data['id'] = $userId;
        $stmt->execute($data);
    }

    /**
     * Rekening komisi Marketing (tugas 085). $bank berisi bank_type,
     * bank_account_number, dan bank_account_name (NULL ketiganya = kosong).
     */
    public function updateBankAccount(int $affiliateId, array $bank, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE affiliates
             SET bank_type = :bank_type,
                 bank_account_number = :bank_account_number,
                 bank_account_name = :bank_account_name,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute([
            'bank_type' => $bank['bank_type'] ?? null,
            'bank_account_number' => $bank['bank_account_number'] ?? null,
            'bank_account_name' => $bank['bank_account_name'] ?? null,
            'updated_at' => $now,
            'id' => $affiliateId,
        ]);
    }

    public function updateSettings(int $affiliateId, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE affiliates
             SET referral_code = :referral_code,
                 commission_type = :commission_type,
                 commission_percent = :commission_percent,
                 commission_flat = :commission_flat,
                 status = :status,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $data['id'] = $affiliateId;
        $stmt->execute($data);
    }
}
