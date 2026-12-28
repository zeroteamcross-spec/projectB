<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Repositories;

use PDO;

/**
 * Data Report Klik Marketing showroom: halaman yang dibuka lewat link
 * Marketing (affiliate_click_logs) dan mobil yang dibuka.
 */
class AffiliateClickReportRepository
{
    public const MAX_ROWS = 50000;

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Klik link Marketing showroom ini di [from, to), terbaru dulu.
     * from/to null = semua waktu. IP dan perangkat hanya dipakai di server
     * untuk menghitung pengunjung unik, tidak dikirim ke halaman.
     */
    public function clicks(int $sellerUserId, ?string $from, ?string $to, ?int $affiliateId, int $limit = self::MAX_ROWS): array
    {
        $params = ['seller_user_id' => $sellerUserId];
        $conditions = ['a.seller_user_id = :seller_user_id', 'a.deleted_at IS NULL'];
        if ($affiliateId !== null) {
            $conditions[] = 'c.affiliate_id = :affiliate_id';
            $params['affiliate_id'] = $affiliateId;
        }
        if ($from !== null && $to !== null) {
            $conditions[] = 'c.clicked_at >= :click_from AND c.clicked_at < :click_to';
            $params += ['click_from' => $from, 'click_to' => $to];
        }

        $stmt = $this->pdo->prepare(
            'SELECT c.id, c.affiliate_id, c.clicked_at, c.ip_address, c.user_agent, c.landing_url
             FROM affiliate_click_logs AS c
             INNER JOIN affiliates AS a ON a.id = c.affiliate_id
             WHERE ' . implode(' AND ', $conditions) . '
             ORDER BY c.clicked_at DESC, c.id DESC
             LIMIT ' . max(1, min($limit, self::MAX_ROWS))
        );
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Mobil milik showroom ini berdasarkan id (termasuk yang sudah dihapus).
     *
     * @param list<int> $ids
     */
    public function cars(int $sellerUserId, array $ids): array
    {
        $ids = array_values(array_unique(array_filter(array_map('intval', $ids), static fn (int $id): bool => $id > 0)));
        if ($ids === []) {
            return [];
        }

        $placeholders = implode(', ', array_fill(0, count($ids), '?'));
        $stmt = $this->pdo->prepare(
            "SELECT id, brand_name, model_name, listing_status, deleted_at
             FROM cars
             WHERE seller_user_id = ? AND id IN ({$placeholders})"
        );
        $stmt->execute([$sellerUserId, ...$ids]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
