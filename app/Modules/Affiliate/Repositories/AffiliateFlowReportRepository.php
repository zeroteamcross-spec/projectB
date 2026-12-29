<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Repositories;

use PDO;

/**
 * Data tab Booking Fee, Pelunasan, dan Alur di Komisi Marketing: transaksi
 * lewat link Marketing beserta tanggal setiap tahapnya (Booking Fee dibayar,
 * lunas, unit diserahkan, komisi dicairkan).
 */
class AffiliateFlowReportRepository
{
    /** Tanggal lunas = tanggal deal (sama dengan AffiliateSalesReportRepository). */
    private const DEAL_DATE = 'COALESCE(t.completion_paid_at, t.paid_at, t.updated_at, t.created_at)';
    public const MAX_ROWS = 5000;

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Transaksi showroom ini lewat link Marketing yang punya minimal satu
     * tahap di [from, to): Booking Fee dibayar, lunas, unit diserahkan, atau
     * komisi dicairkan. from/to null = semua waktu (transaksi yang Booking
     * Fee-nya sudah dibayar atau sudah lunas). Terbaru dulu.
     */
    public function transactions(int $sellerUserId, ?string $from, ?string $to, ?int $affiliateId, int $limit = self::MAX_ROWS): array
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
            $conditions[] = "((t.payment_type = 'dp' AND t.paid_at IS NOT NULL AND t.paid_at >= :booked_from AND t.paid_at < :booked_to)
                OR (t.transaction_status IN ('paid', 'completed') AND {$deal} >= :deal_from AND {$deal} < :deal_to)
                OR (t.transaction_status = 'completed' AND t.delivered_at IS NOT NULL AND t.delivered_at >= :delivered_from AND t.delivered_at < :delivered_to)
                OR EXISTS (
                    SELECT 1 FROM affiliate_commission_ledgers AS p
                    WHERE p.transaction_id = t.id AND p.entry_type = 'accrual' AND p.deleted_at IS NULL
                      AND p.ledger_status = 'paid_out' AND p.paid_out_at >= :paid_out_from AND p.paid_out_at < :paid_out_to
                ))";
            $params += [
                'booked_from' => $from, 'booked_to' => $to,
                'deal_from' => $from, 'deal_to' => $to,
                'delivered_from' => $from, 'delivered_to' => $to,
                'paid_out_from' => $from, 'paid_out_to' => $to,
            ];
        } else {
            $conditions[] = "((t.payment_type = 'dp' AND t.paid_at IS NOT NULL) OR t.transaction_status IN ('paid', 'completed'))";
        }

        $stmt = $this->pdo->prepare(
            "SELECT t.id, t.transaction_code, t.affiliate_id, t.car_id, t.car_price, t.payment_type, t.dp_amount,
                    t.transaction_status, t.paid_at, t.completion_paid_at, {$deal} AS deal_at, t.delivered_at, t.returned_at,
                    c.brand_name, c.model_name, u.name AS affiliate_name, b.name AS buyer_name,
                    t.buyer_user_id, b.phone_number AS buyer_phone,
                    (SELECT COALESCE(SUM(l.commission_amount), 0)
                     FROM affiliate_commission_ledgers AS l
                     WHERE l.transaction_id = t.id AND l.entry_type = 'accrual' AND l.deleted_at IS NULL
                       AND (l.ledger_status IS NULL OR l.ledger_status <> 'voided')) AS commission_amount,
                    (SELECT COALESCE(SUM(l.commission_amount), 0)
                     FROM affiliate_commission_ledgers AS l
                     WHERE l.transaction_id = t.id AND l.entry_type = 'accrual' AND l.deleted_at IS NULL
                       AND l.ledger_status = 'paid_out') AS commission_paid_amount,
                    (SELECT MAX(l.paid_out_at)
                     FROM affiliate_commission_ledgers AS l
                     WHERE l.transaction_id = t.id AND l.entry_type = 'accrual' AND l.deleted_at IS NULL
                       AND l.ledger_status = 'paid_out') AS commission_paid_at
             FROM transactions AS t
             INNER JOIN cars AS c ON c.id = t.car_id
             LEFT JOIN affiliates AS a ON a.id = t.affiliate_id
             LEFT JOIN users AS u ON u.id = a.user_id
             LEFT JOIN users AS b ON b.id = t.buyer_user_id
             WHERE " . implode(' AND ', $conditions) . "
             ORDER BY t.id DESC
             LIMIT " . max(1, min($limit, self::MAX_ROWS))
        );
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
