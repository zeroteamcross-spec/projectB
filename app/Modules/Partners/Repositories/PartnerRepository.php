<?php

declare(strict_types=1);

namespace App\Modules\Partners\Repositories;

use PDO;

/**
 * Tabel partners: data diri dan rekening Mitra Carlynk, satu baris per akun
 * Mitra (users.role = 'partner').
 */
class PartnerRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function findByUserId(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM partners WHERE user_id = :user_id AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);
        $partner = $stmt->fetch(PDO::FETCH_ASSOC);

        return $partner ?: null;
    }

    /** Termasuk Mitra yang sudah dihapus: link lamanya tidak boleh berpindah pemilik. */
    public function referralCodeExists(string $referralCode): bool
    {
        $stmt = $this->pdo->prepare('SELECT 1 FROM partners WHERE referral_code = :referral_code LIMIT 1');
        $stmt->execute(['referral_code' => $referralCode]);

        return $stmt->fetchColumn() !== false;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO partners
                (user_id, referral_code, full_name, phone_number, city_name, bank_type,
                 bank_account_number, bank_account_name, status, total_clicks, created_at, updated_at, deleted_at)
             VALUES
                (:user_id, :referral_code, :full_name, :phone_number, :city_name, :bank_type,
                 :bank_account_number, :bank_account_name, :status, 0, :created_at, :updated_at, NULL)'
        );
        $stmt->execute([
            'user_id' => $data['user_id'],
            'referral_code' => $data['referral_code'],
            'full_name' => $data['full_name'],
            'phone_number' => $data['phone_number'],
            'city_name' => $data['city_name'],
            'bank_type' => $data['bank_type'],
            'bank_account_number' => $data['bank_account_number'],
            'bank_account_name' => $data['bank_account_name'],
            'status' => $data['status'] ?? 'active',
            'created_at' => $data['created_at'],
            'updated_at' => $data['updated_at'] ?? null,
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /**
     * Mitra pemilik kode yang masih aktif. Mitra nonaktif atau terhapus
     * dianggap tidak ada: linknya tidak menghitung klik dan tidak mencatat
     * showroom baru (keputusan K6).
     */
    public function findActiveByReferralCode(string $referralCode): ?array
    {
        $stmt = $this->pdo->prepare(
            "SELECT id, user_id, referral_code
             FROM partners
             WHERE referral_code = :referral_code
             AND status = 'active'
             AND deleted_at IS NULL
             LIMIT 1"
        );
        $stmt->execute(['referral_code' => $referralCode]);
        $partner = $stmt->fetch(PDO::FETCH_ASSOC);

        return $partner ?: null;
    }

    /** Satu klik: baris partner_click_logs dan total_clicks, bersama-sama. */
    public function recordClick(int $partnerId, array $data): int
    {
        $ownsTransaction = ! $this->pdo->inTransaction();

        try {
            if ($ownsTransaction) {
                $this->pdo->beginTransaction();
            }
            $clickId = $this->createClickLog($partnerId, $data);
            $this->incrementClicks($partnerId, (string) $data['created_at']);
            if ($ownsTransaction) {
                $this->pdo->commit();
            }
        } catch (\Throwable $exception) {
            if ($ownsTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return $clickId;
    }

    public function createClickLog(int $partnerId, array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO partner_click_logs
                (partner_id, clicked_at, ip_address, user_agent, landing_url, created_at)
             VALUES
                (:partner_id, :clicked_at, :ip_address, :user_agent, :landing_url, :created_at)'
        );
        $stmt->execute([
            'partner_id' => $partnerId,
            'clicked_at' => $data['clicked_at'],
            'ip_address' => $data['ip_address'] ?? null,
            'user_agent' => $data['user_agent'] ?? null,
            'landing_url' => $data['landing_url'] ?? null,
            'created_at' => $data['created_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function incrementClicks(int $partnerId, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE partners
             SET total_clicks = total_clicks + 1,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute(['id' => $partnerId, 'updated_at' => $now]);
    }

    /** Data diri dan rekening dari halaman Profil Mitra. Kode Mitra tidak ikut berubah. */
    public function updateProfile(int $partnerId, array $data, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE partners
             SET full_name = :full_name,
                 phone_number = :phone_number,
                 city_name = :city_name,
                 bank_type = :bank_type,
                 bank_account_number = :bank_account_number,
                 bank_account_name = :bank_account_name,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute([
            'id' => $partnerId,
            'full_name' => $data['full_name'],
            'phone_number' => $data['phone_number'],
            'city_name' => $data['city_name'],
            'bank_type' => $data['bank_type'],
            'bank_account_number' => $data['bank_account_number'],
            'bank_account_name' => $data['bank_account_name'],
            'updated_at' => $now,
        ]);
    }

    /** Tools Mitra: sapaan promosi dan pilihan menampilkan nomor WhatsApp. */
    public function updatePromo(int $partnerId, ?string $greeting, bool $isPhonePublic, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE partners
             SET promo_greeting = :promo_greeting,
                 is_phone_public = :is_phone_public,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute([
            'id' => $partnerId,
            'promo_greeting' => $greeting,
            'is_phone_public' => $isPhonePublic ? 1 : 0,
            'updated_at' => $now,
        ]);
    }

    /**
     * Data promosi Mitra aktif untuk kotak "Direkomendasikan oleh" di
     * carlynk.id. Mitra nonaktif atau terhapus dianggap tidak ada (K6).
     */
    public function findActivePromoByReferralCode(string $referralCode): ?array
    {
        $stmt = $this->pdo->prepare(
            "SELECT referral_code, full_name, city_name, phone_number, promo_greeting, is_phone_public
             FROM partners
             WHERE referral_code = :referral_code
             AND status = 'active'
             AND deleted_at IS NULL
             LIMIT 1"
        );
        $stmt->execute(['referral_code' => $referralCode]);
        $partner = $stmt->fetch(PDO::FETCH_ASSOC);

        return $partner ?: null;
    }

    /**
     * Showroom bawaan Mitra untuk halaman akunnya, terbaru dulu. Hanya yang
     * boleh dilihat Mitra (keputusan K7): nama, kota, tanggal daftar, kapan
     * pembayaran pertamanya lunas, dan komisinya. Tanpa kontak pemilik.
     *
     * @return list<array<string, mixed>>
     */
    public function accountShowrooms(int $partnerId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT s.id, s.name, s.city_name, s.created_at,
                    (SELECT MIN(p.decided_at)
                     FROM showroom_subscription_payments AS p
                     WHERE p.showroom_id = s.id AND p.status = 'paid') AS first_paid_at,
                    (SELECT SUM(l.commission_amount)
                     FROM partner_commission_ledgers AS l
                     WHERE l.showroom_id = s.id AND l.partner_id = s.partner_id) AS commission_amount
             FROM showrooms AS s
             WHERE s.partner_id = :partner_id
             AND s.deleted_at IS NULL
             ORDER BY s.created_at DESC, s.id DESC
             LIMIT " . max(1, $limit)
        );
        $stmt->execute(['partner_id' => $partnerId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Klik link Mitra per tanggal (WIB, seperti waktu yang disimpan) sejak
     * $from, untuk grafik Beranda.
     *
     * @return array<string, int> tanggal Y-m-d => jumlah klik
     */
    public function dailyClicks(int $partnerId, string $from): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT SUBSTR(clicked_at, 1, 10) AS click_day, COUNT(*) AS click_count
             FROM partner_click_logs
             WHERE partner_id = :partner_id
             AND clicked_at >= :from_at
             GROUP BY SUBSTR(clicked_at, 1, 10)'
        );
        $stmt->execute(['partner_id' => $partnerId, 'from_at' => $from]);

        $days = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $days[(string) $row['click_day']] = (int) $row['click_count'];
        }

        return $days;
    }

    /**
     * Komisi per bulan tercatat sejak $from, dipisah menurut statusnya
     * sekarang (belum atau sudah ditransfer), untuk grafik Beranda.
     *
     * @return list<array{month: string, ledger_status: string, total: float, ledger_count: int}>
     */
    public function monthlyCommissions(int $partnerId, string $from): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT SUBSTR(accrued_at, 1, 7) AS accrued_month, ledger_status,
                    COALESCE(SUM(commission_amount), 0) AS total_amount, COUNT(*) AS ledger_count
             FROM partner_commission_ledgers
             WHERE partner_id = :partner_id
             AND accrued_at >= :from_at
             GROUP BY SUBSTR(accrued_at, 1, 7), ledger_status'
        );
        $stmt->execute(['partner_id' => $partnerId, 'from_at' => $from]);

        return array_map(static fn (array $row): array => [
            'month' => (string) $row['accrued_month'],
            'ledger_status' => (string) $row['ledger_status'],
            'total' => (float) $row['total_amount'],
            'ledger_count' => (int) $row['ledger_count'],
        ], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    /** @return array{registered: int, paid: int} */
    public function showroomCounts(int $partnerId): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT COUNT(*) AS registered,
                    SUM(CASE WHEN EXISTS (
                        SELECT 1 FROM showroom_subscription_payments AS p
                        WHERE p.showroom_id = s.id AND p.status = 'paid'
                    ) THEN 1 ELSE 0 END) AS paid
             FROM showrooms AS s
             WHERE s.partner_id = :partner_id
             AND s.deleted_at IS NULL"
        );
        $stmt->execute(['partner_id' => $partnerId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];

        return ['registered' => (int) ($row['registered'] ?? 0), 'paid' => (int) ($row['paid'] ?? 0)];
    }

    /**
     * Komisi Mitra, terbaru dulu. Nama showroom tetap terbaca walau
     * showroomnya sudah dihapus, karena komisinya tetap milik Mitra.
     *
     * @return list<array<string, mixed>>
     */
    public function accountLedgers(int $partnerId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT l.id, l.showroom_id, s.name AS showroom_name, l.plan_name, l.plan_billing_period,
                    l.billing_months, l.base_amount, l.commission_type, l.commission_value_snapshot,
                    l.commission_amount, l.ledger_status, l.payout_id, l.accrued_at
             FROM partner_commission_ledgers AS l
             LEFT JOIN showrooms AS s ON s.id = l.showroom_id
             WHERE l.partner_id = :partner_id
             ORDER BY l.accrued_at DESC, l.id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute(['partner_id' => $partnerId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Transfer komisi dari admin ke Mitra ini, terbaru dulu.
     *
     * @return list<array<string, mixed>>
     */
    public function accountPayouts(int $partnerId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, amount, ledger_count, cutoff_at, bank_name, bank_account_number, bank_account_name, note, transferred_at
             FROM partner_payouts
             WHERE partner_id = :partner_id
             ORDER BY transferred_at DESC, id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute(['partner_id' => $partnerId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Jumlah komisi Mitra: semuanya, yang belum ditransfer, yang sudah
     * ditransfer, dan yang belum ditransfer dari sebelum $accruedBefore.
     *
     * @return array{total: float, accrued: float, paid_out: float, accrued_before: float, count: int}
     */
    public function ledgerTotals(int $partnerId, string $accruedBefore): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT COUNT(*) AS ledger_count,
                    COALESCE(SUM(commission_amount), 0) AS total_amount,
                    COALESCE(SUM(CASE WHEN ledger_status = 'accrued' THEN commission_amount ELSE 0 END), 0) AS accrued_amount,
                    COALESCE(SUM(CASE WHEN ledger_status = 'paid_out' THEN commission_amount ELSE 0 END), 0) AS paid_out_amount,
                    COALESCE(SUM(CASE WHEN ledger_status = 'accrued' AND accrued_at < :accrued_before THEN commission_amount ELSE 0 END), 0) AS accrued_before_amount
             FROM partner_commission_ledgers
             WHERE partner_id = :partner_id"
        );
        $stmt->execute(['partner_id' => $partnerId, 'accrued_before' => $accruedBefore]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];

        return [
            'total' => (float) ($row['total_amount'] ?? 0),
            'accrued' => (float) ($row['accrued_amount'] ?? 0),
            'paid_out' => (float) ($row['paid_out_amount'] ?? 0),
            'accrued_before' => (float) ($row['accrued_before_amount'] ?? 0),
            'count' => (int) ($row['ledger_count'] ?? 0),
        ];
    }
}
