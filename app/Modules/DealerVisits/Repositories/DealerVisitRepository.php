<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Repositories;

use PDO;

/** Visit Dealer: kunjungan pelanggan ke dealer (tabel dealer_visits). */
class DealerVisitRepository
{
    private const SELECT = 'SELECT v.id, v.showroom_id, v.car_id, v.affiliate_id, v.buyer_user_id, v.source, v.visit_status,
            v.customer_name, v.customer_phone, v.scheduled_at, v.visited_at, v.proof_photo_path, v.note,
            v.check_in_code, v.recorded_by_user_id, v.created_at, v.updated_at,
            c.brand_name, c.model_name, c.sub_model_name, c.listing_status AS car_listing_status,
            au.name AS affiliate_name, s.name AS showroom_name, s.user_id AS showroom_owner_user_id
        FROM dealer_visits AS v
        INNER JOIN showrooms AS s ON s.id = v.showroom_id
        LEFT JOIN cars AS c ON c.id = v.car_id
        LEFT JOIN affiliates AS a ON a.id = v.affiliate_id
        LEFT JOIN users AS au ON au.id = a.user_id';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function find(int $id): ?array
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE v.id = :id AND v.deleted_at IS NULL LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Jadwal pembeli yang masih menunggu untuk satu mobil. */
    public function findScheduledForBuyer(int $buyerUserId, int $carId): ?array
    {
        $stmt = $this->pdo->prepare(self::SELECT . " WHERE v.buyer_user_id = :buyer AND v.car_id = :car
            AND v.visit_status = 'scheduled' AND v.deleted_at IS NULL ORDER BY v.id DESC LIMIT 1");
        $stmt->execute(['buyer' => $buyerUserId, 'car' => $carId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Jadwal pembeli yang masih menunggu di satu showroom, terdekat dulu (Beranda buyer). */
    public function listScheduledForBuyer(int $buyerUserId, int $showroomId, int $limit): array
    {
        $stmt = $this->pdo->prepare(self::SELECT . " WHERE v.buyer_user_id = :buyer AND v.showroom_id = :showroom
            AND v.visit_status = 'scheduled' AND v.deleted_at IS NULL ORDER BY v.scheduled_at ASC, v.id ASC LIMIT " . max(1, $limit));
        $stmt->execute(['buyer' => $buyerUserId, 'showroom' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /** Kode check-in (QR / kode cadangan) -> kunjungannya. */
    public function findByCheckInCode(string $code): ?array
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE v.check_in_code = :code AND v.deleted_at IS NULL LIMIT 1');
        $stmt->execute(['code' => $code]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function checkInCodeExists(string $code): bool
    {
        $stmt = $this->pdo->prepare('SELECT 1 FROM dealer_visits WHERE check_in_code = :code LIMIT 1');
        $stmt->execute(['code' => $code]);

        return (bool) $stmt->fetchColumn();
    }

    /**
     * Ubah hanya bila statusnya masih salah satu $statuses (dua scan yang
     * bersamaan tidak mencatat dua kali). true bila baris berubah.
     *
     * @param list<string> $statuses
     */
    public function updateIfStatus(int $id, array $statuses, array $fields): bool
    {
        $sets = array_map(static fn (string $column): string => $column . ' = :' . $column, array_keys($fields));
        $marks = [];
        $params = $fields + ['id' => $id];
        foreach (array_values($statuses) as $index => $status) {
            $marks[] = ':status' . $index;
            $params['status' . $index] = $status;
        }
        $stmt = $this->pdo->prepare('UPDATE dealer_visits SET ' . implode(', ', $sets)
            . ' WHERE id = :id AND deleted_at IS NULL AND visit_status IN (' . implode(', ', $marks) . ')');
        $stmt->execute($params);

        return $stmt->rowCount() > 0;
    }

    /**
     * Foto sampul per mobil (sama dengan urutan sampul daftar transaksi).
     *
     * @param list<int> $carIds
     * @return array<int, string> car_id => file_path
     */
    public function coverImagesForCars(array $carIds): array
    {
        $ids = array_values(array_unique(array_filter(array_map('intval', $carIds), static fn (int $id): bool => $id > 0)));
        if ($ids === []) {
            return [];
        }
        $stmt = $this->pdo->prepare('SELECT car_id, file_path FROM car_images WHERE deleted_at IS NULL AND car_id IN ('
            . implode(', ', array_fill(0, count($ids), '?')) . ') ORDER BY car_id ASC, is_cover DESC, sort_order ASC, id ASC');
        $stmt->execute($ids);
        $covers = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) ?: [] as $row) {
            $carId = (int) $row['car_id'];
            if (! isset($covers[$carId]) && (string) ($row['file_path'] ?? '') !== '') {
                $covers[$carId] = (string) $row['file_path'];
            }
        }

        return $covers;
    }

    public function create(array $row): int
    {
        $columns = array_keys($row);
        $stmt = $this->pdo->prepare(sprintf(
            'INSERT INTO dealer_visits (%s) VALUES (%s)',
            implode(', ', $columns),
            implode(', ', array_map(static fn (string $column): string => ':' . $column, $columns))
        ));
        $stmt->execute($row);

        return (int) $this->pdo->lastInsertId();
    }

    public function update(int $id, array $fields): void
    {
        if ($fields === []) {
            return;
        }
        $sets = array_map(static fn (string $column): string => $column . ' = :' . $column, array_keys($fields));
        $stmt = $this->pdo->prepare('UPDATE dealer_visits SET ' . implode(', ', $sets) . ' WHERE id = :id AND deleted_at IS NULL');
        $stmt->execute($fields + ['id' => $id]);
    }

    /** Kunjungan satu cabang: jadwal terdekat dulu, lalu yang terbaru. */
    public function listForShowroom(int $showroomId, int $limit): array
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE v.showroom_id = :showroom AND v.deleted_at IS NULL
            ORDER BY COALESCE(v.visited_at, v.scheduled_at, v.created_at) DESC, v.id DESC LIMIT ' . max(1, $limit));
        $stmt->execute(['showroom' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    public function countForShowroom(int $showroomId): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM dealer_visits WHERE showroom_id = :showroom AND deleted_at IS NULL');
        $stmt->execute(['showroom' => $showroomId]);

        return (int) $stmt->fetchColumn();
    }

    /** Kunjungan pelanggan yang dibawa satu Marketing (semua cabang pemiliknya). */
    public function listForAffiliate(int $affiliateId, int $limit): array
    {
        $stmt = $this->pdo->prepare(self::SELECT . " WHERE v.affiliate_id = :affiliate AND v.deleted_at IS NULL
            AND v.visit_status <> 'cancelled'
            ORDER BY COALESCE(v.visited_at, v.scheduled_at, v.created_at) DESC, v.id DESC LIMIT " . max(1, $limit));
        $stmt->execute(['affiliate' => $affiliateId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /**
     * Kunjungan yang sudah datang, dibawa Marketing milik pemilik ini, dalam
     * periode (visited_at). Dipakai Report Alur dan kartu Total Visit.
     */
    public function visitedForSeller(int $sellerUserId, ?string $from, ?string $to, ?int $affiliateId = null, int $limit = 20000): array
    {
        $sql = "SELECT v.id, v.affiliate_id, v.car_id, v.buyer_user_id, v.customer_phone, v.visited_at
            FROM dealer_visits AS v
            INNER JOIN affiliates AS a ON a.id = v.affiliate_id
            WHERE a.seller_user_id = :seller AND v.visit_status = 'visited' AND v.deleted_at IS NULL
            AND v.visited_at IS NOT NULL";
        $params = ['seller' => $sellerUserId];
        if ($from !== null) {
            $sql .= ' AND v.visited_at >= :from';
            $params['from'] = $from;
        }
        if ($to !== null) {
            $sql .= ' AND v.visited_at < :to';
            $params['to'] = $to;
        }
        if ($affiliateId !== null) {
            $sql .= ' AND v.affiliate_id = :affiliate';
            $params['affiliate'] = $affiliateId;
        }
        $stmt = $this->pdo->prepare($sql . ' ORDER BY v.visited_at DESC, v.id DESC LIMIT ' . max(1, $limit));
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /**
     * Kunjungan (sudah datang) di showroom pemilik ini oleh para pembeli
     * transaksi: akun pembeli yang sama (dijadwalkan pembeli) atau nomor WA
     * yang sama (dicatat showroom). Untuk tahap Visit di Alur per Transaksi.
     *
     * @param list<int> $buyerUserIds
     * @param list<string> $phones nomor format 62...
     */
    public function visitedForPeople(int $sellerUserId, array $buyerUserIds, array $phones): array
    {
        $ids = array_values(array_unique(array_filter(array_map('intval', $buyerUserIds), static fn (int $id): bool => $id > 0)));
        $phones = array_values(array_unique(array_filter(array_map('strval', $phones), static fn (string $phone): bool => $phone !== '')));
        $or = [];
        $params = [$sellerUserId];
        if ($ids !== []) {
            $or[] = 'v.buyer_user_id IN (' . implode(', ', array_fill(0, count($ids), '?')) . ')';
            $params = array_merge($params, $ids);
        }
        if ($phones !== []) {
            $or[] = 'v.customer_phone IN (' . implode(', ', array_fill(0, count($phones), '?')) . ')';
            $params = array_merge($params, $phones);
        }
        if ($or === []) {
            return [];
        }
        $stmt = $this->pdo->prepare("SELECT v.id, v.buyer_user_id, v.customer_phone, v.car_id, v.visited_at
            FROM dealer_visits AS v
            INNER JOIN showrooms AS s ON s.id = v.showroom_id
            WHERE s.user_id = ? AND v.visit_status = 'visited' AND v.deleted_at IS NULL AND v.visited_at IS NOT NULL
            AND (" . implode(' OR ', $or) . ')
            ORDER BY v.visited_at ASC, v.id ASC LIMIT 20000');
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /** Nomor WA di akun pengguna (belum dinormalkan); null bila kosong. */
    public function userPhone(int $userId): ?string
    {
        $stmt = $this->pdo->prepare('SELECT phone_number FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $userId]);
        $phone = trim((string) ($stmt->fetchColumn() ?: ''));

        return $phone !== '' ? $phone : null;
    }

    public function findCar(int $carId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT id, seller_user_id, showroom_id, listing_status, brand_name, model_name, sub_model_name
            FROM cars WHERE id = :id AND deleted_at IS NULL LIMIT 1');
        $stmt->execute(['id' => $carId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function findShowroom(int $showroomId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT id, user_id, name, is_active FROM showrooms WHERE id = :id AND deleted_at IS NULL LIMIT 1');
        $stmt->execute(['id' => $showroomId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Marketing milik pemilik ini (aktif atau tidak), dengan nama akunnya. */
    public function findAffiliateForSeller(int $affiliateId, int $sellerUserId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT a.id, a.user_id, a.seller_user_id, a.status, u.name
            FROM affiliates AS a LEFT JOIN users AS u ON u.id = a.user_id
            WHERE a.id = :id AND a.seller_user_id = :seller AND a.deleted_at IS NULL LIMIT 1');
        $stmt->execute(['id' => $affiliateId, 'seller' => $sellerUserId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Marketing dari link pembeli: kode milik pemilik ini (sama dengan booking). */
    public function findAffiliateByReferralCode(string $referralCode, int $sellerUserId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT a.id, a.user_id, a.seller_user_id, a.status, u.name
            FROM affiliates AS a LEFT JOIN users AS u ON u.id = a.user_id
            WHERE a.referral_code = :code AND a.seller_user_id = :seller AND a.deleted_at IS NULL
            ORDER BY a.id ASC LIMIT 1');
        $stmt->execute(['code' => $referralCode, 'seller' => $sellerUserId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function findAffiliateByUserId(int $userId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT id, user_id, seller_user_id, status FROM affiliates WHERE user_id = :user AND deleted_at IS NULL ORDER BY id ASC LIMIT 1');
        $stmt->execute(['user' => $userId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Pilihan Marketing di form Catat kunjungan: yang aktif saja. */
    public function activeAffiliatesForSeller(int $sellerUserId): array
    {
        $stmt = $this->pdo->prepare("SELECT a.id, u.name
            FROM affiliates AS a LEFT JOIN users AS u ON u.id = a.user_id
            WHERE a.seller_user_id = :seller AND a.status = 'active' AND a.deleted_at IS NULL
            ORDER BY u.name ASC, a.id ASC");
        $stmt->execute(['seller' => $sellerUserId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /** Pilihan mobil di form Catat kunjungan: semua mobil cabang ini kecuali draft. */
    public function carsForShowroom(int $showroomId, int $limit = 500): array
    {
        $stmt = $this->pdo->prepare("SELECT id, brand_name, model_name, sub_model_name, listing_status
            FROM cars WHERE showroom_id = :showroom AND deleted_at IS NULL AND listing_status <> 'draft'
            ORDER BY CASE listing_status WHEN 'published' THEN 0 WHEN 'reserved' THEN 1 WHEN 'sold' THEN 2 ELSE 3 END, id DESC
            LIMIT " . max(1, $limit));
        $stmt->execute(['showroom' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }
}
