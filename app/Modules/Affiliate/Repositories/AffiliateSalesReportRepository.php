<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Repositories;

use PDO;

/**
 * Data Report Penjualan Marketing showroom: transaksi dari link Marketing
 * yang terjual (pelunasan) atau dibooking (Booking Fee dibayar) dalam periode.
 */
class AffiliateSalesReportRepository
{
    /** Tanggal deal = tanggal pelunasan (sama dengan TransactionRepository::DEAL_DATE). */
    private const DEAL_DATE = 'COALESCE(t.completion_paid_at, t.paid_at, t.updated_at, t.created_at)';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /** Semua Marketing showroom ini (aktif dan nonaktif). */
    public function affiliates(int $sellerUserId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.status, a.referral_code, u.name AS name
             FROM affiliates AS a
             LEFT JOIN users AS u ON u.id = a.user_id
             WHERE a.seller_user_id = :seller_user_id AND a.deleted_at IS NULL
             ORDER BY u.name ASC, a.id ASC'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Transaksi lewat link Marketing yang lunas dengan tanggal pelunasan di
     * [from, to), atau yang Booking Fee-nya dibayar di [from, to). from/to
     * null = semua waktu. Komisi = jumlah accrual yang tidak dibatalkan.
     */
    public function transactions(int $sellerUserId, ?string $from, ?string $to, ?int $affiliateId, int $limit = 1000): array
    {
        $deal = self::DEAL_DATE;
        $params = ['seller_user_id' => $sellerUserId];
        $conditions = [
            't.deleted_at IS NULL',
            't.seller_user_id = :seller_user_id',
            't.affiliate_id IS NOT NULL',
        ];
        if ($affiliateId !== null) {
            $conditions[] = 't.affiliate_id = :affiliate_id';
            $params['affiliate_id'] = $affiliateId;
        }
        if ($from !== null && $to !== null) {
            $conditions[] = "((t.transaction_status IN ('paid', 'completed') AND {$deal} >= :deal_from AND {$deal} < :deal_to)
                OR (t.payment_type = 'dp' AND t.paid_at IS NOT NULL AND t.paid_at >= :booked_from AND t.paid_at < :booked_to))";
            $params += ['deal_from' => $from, 'deal_to' => $to, 'booked_from' => $from, 'booked_to' => $to];
        } else {
            $conditions[] = "(t.transaction_status IN ('paid', 'completed') OR (t.payment_type = 'dp' AND t.paid_at IS NOT NULL))";
        }

        $stmt = $this->pdo->prepare(
            "SELECT t.id, t.transaction_code, t.affiliate_id, t.car_price, t.payment_type, t.transaction_status,
                    t.paid_at, t.completion_paid_at, {$deal} AS deal_at,
                    c.brand_name, c.model_name, u.name AS affiliate_name,
                    (SELECT COALESCE(SUM(l.commission_amount), 0)
                     FROM affiliate_commission_ledgers AS l
                     WHERE l.transaction_id = t.id AND l.entry_type = 'accrual' AND l.deleted_at IS NULL
                       AND (l.ledger_status IS NULL OR l.ledger_status <> 'voided')) AS commission_amount
             FROM transactions AS t
             INNER JOIN cars AS c ON c.id = t.car_id
             LEFT JOIN affiliates AS a ON a.id = t.affiliate_id
             LEFT JOIN users AS u ON u.id = a.user_id
             WHERE " . implode(' AND ', $conditions) . "
             ORDER BY {$deal} DESC, t.id DESC
             LIMIT " . max(1, min($limit, 5000))
        );
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
