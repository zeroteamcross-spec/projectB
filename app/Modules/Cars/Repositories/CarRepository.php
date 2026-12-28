<?php

declare(strict_types=1);

namespace App\Modules\Cars\Repositories;

use PDO;

class CarRepository
{
    private const SELECT_COLUMNS = 'id, seller_user_id, showroom_id, listing_status, stock,
        license_plate_number, brand_name, model_name, sub_model_name, primary_color,
        secondary_color, color_variation, document_type, registration_date, transmission, fuel_type,
        engine_number, chassis_number, location_name, engine_capacity_cc,
        battery_capacity_kwh, electric_range_km, mileage_km,
        seat_count, previous_owner_count, has_service_book, key_count, description,
        youtube_url, price_cash, price_discount, price_credit, dp_amount,
        inspection_summary_status, published_at,
        external_sale_note, external_sale_marked_at, external_sale_marked_by,
        created_at, updated_at,
        (
            SELECT cover_image.file_path
            FROM car_images AS cover_image
            WHERE cover_image.car_id = cars.id
            AND cover_image.deleted_at IS NULL
            ORDER BY cover_image.is_cover DESC, cover_image.sort_order ASC, cover_image.id ASC
            LIMIT 1
        ) AS car_cover_image,
        (
            SELECT showroom.name
            FROM showrooms AS showroom
            WHERE showroom.id = cars.showroom_id
            AND showroom.deleted_at IS NULL
            LIMIT 1
        ) AS showroom_name,
        (
            SELECT showroom.slug
            FROM showrooms AS showroom
            WHERE showroom.id = cars.showroom_id
            AND showroom.deleted_at IS NULL
            LIMIT 1
        ) AS showroom_slug';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function list(array $filters, int $limit, int $offset): array
    {
        [$where, $params] = $this->buildWhere($filters);
        $sql = 'SELECT ' . self::SELECT_COLUMNS . ' FROM cars ' . $where . ' ORDER BY id DESC LIMIT :limit OFFSET :offset';
        $stmt = $this->pdo->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }

        $stmt->bindValue('limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue('offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function count(array $filters): int
    {
        [$where, $params] = $this->buildWhere($filters);
        $stmt = $this->pdo->prepare('SELECT COUNT(*) AS total FROM cars ' . $where);

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }

        $stmt->execute();
        $row = $stmt->fetch();

        return (int) ($row['total'] ?? 0);
    }

    /**
     * @return array{status_counts: array<string, int>, top_brands: list<array{brand: string, total: int}>}
     */
    public function sellerStats(array $filters, int $brandLimit): array
    {
        [$where, $params] = $this->buildWhere($filters);

        $statusStmt = $this->pdo->prepare(
            'SELECT listing_status, COUNT(*) AS total FROM cars ' . $where . ' GROUP BY listing_status'
        );
        foreach ($params as $key => $value) {
            $statusStmt->bindValue($key, $value);
        }
        $statusStmt->execute();

        $statusCounts = [];
        foreach ($statusStmt->fetchAll() as $row) {
            $statusCounts[(string) $row['listing_status']] = (int) $row['total'];
        }

        $brandStmt = $this->pdo->prepare(
            'SELECT TRIM(brand_name) AS brand, COUNT(*) AS total FROM cars ' . $where
            . " AND listing_status IN ('published', 'reserved', 'draft')"
            . " AND brand_name IS NOT NULL AND TRIM(brand_name) <> ''"
            . ' GROUP BY TRIM(brand_name) ORDER BY total DESC, brand ASC LIMIT :brand_limit'
        );
        foreach ($params as $key => $value) {
            $brandStmt->bindValue($key, $value);
        }
        $brandStmt->bindValue('brand_limit', $brandLimit, PDO::PARAM_INT);
        $brandStmt->execute();

        return [
            'status_counts' => $statusCounts,
            'top_brands' => array_map(
                static fn (array $row): array => ['brand' => (string) $row['brand'], 'total' => (int) $row['total']],
                $brandStmt->fetchAll()
            ),
        ];
    }

    public function findById(int $id, bool $includeArchived = false): ?array
    {
        $sql = 'SELECT ' . self::SELECT_COLUMNS . ' FROM cars WHERE id = :id';

        if (! $includeArchived) {
            $sql .= ' AND deleted_at IS NULL AND listing_status <> :archived';
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->bindValue('id', $id, PDO::PARAM_INT);

        if (! $includeArchived) {
            $stmt->bindValue('archived', 'archived');
        }

        $stmt->execute();
        $car = $stmt->fetch();

        return $car ?: null;
    }

    /**
     * @param array<int, int> $ids
     */
    public function listByIds(array $ids, array $filters = []): array
    {
        $ids = array_values(array_unique(array_map('intval', $ids)));

        if ($ids === []) {
            return [];
        }

        [$where, $params] = $this->buildWhere($filters);
        $placeholders = [];

        foreach ($ids as $index => $id) {
            $placeholder = 'id_' . $index;
            $placeholders[] = ':' . $placeholder;
            $params[$placeholder] = $id;
        }

        $sql = 'SELECT ' . self::SELECT_COLUMNS . ' FROM cars '
            . $where . ' AND id IN (' . implode(', ', $placeholders) . ') ORDER BY id DESC';
        $stmt = $this->pdo->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }

        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * Dipakai untuk menegakkan batas listing per paket (Master Harga
     * menjanjikan mis. "Sampai 10 listing mobil" untuk Basic). 'archived'
     * dikecualikan -- itu mobil yang sengaja dikeluarkan dari listing oleh
     * seller sendiri, jadi tidak lagi menghabiskan jatah paketnya. Status lain
     * (draft, published, sold, dp_paid, dst.) tetap dihitung karena semuanya
     * masih berupa entri mobil yang tersimpan.
     */
    public function countActiveByShowroom(int $showroomId): int
    {
        $stmt = $this->pdo->prepare(
            "SELECT COUNT(*) AS total FROM cars
             WHERE showroom_id = :showroom_id
             AND deleted_at IS NULL
             AND listing_status <> 'archived'"
        );
        $stmt->execute(['showroom_id' => $showroomId]);
        $row = $stmt->fetch();

        return (int) ($row['total'] ?? 0);
    }

    /**
     * Mobil yang diarsipkan otomatis saat batas listing showroom turun
     * (ShowroomLimitEnforcer): draf dulu, lalu yang terjual, lalu yang
     * tayang; di tiap kelompok yang terbaru ditambahkan lebih dulu. Mobil
     * yang sedang dipesan pembeli tidak pernah ikut: status reserved, atau
     * transaksinya masih menunggu pembayaran atau sedang proses refund.
     *
     * @return list<int>
     */
    public function findIdsToArchiveForLimit(int $showroomId, int $count): array
    {
        if ($count <= 0) {
            return [];
        }

        $stmt = $this->pdo->prepare(
            "SELECT c.id FROM cars c
             WHERE c.showroom_id = :showroom_id
             AND c.deleted_at IS NULL
             AND c.listing_status NOT IN ('archived', 'reserved')
             AND NOT EXISTS (
                 SELECT 1 FROM transactions t
                 WHERE t.car_id = c.id
                 AND t.deleted_at IS NULL
                 AND t.transaction_status IN ('pending_payment', 'refund_requested', 'refund_review_required')
             )
             ORDER BY CASE
                     WHEN c.listing_status = 'draft' THEN 0
                     WHEN c.listing_status IN ('sold', 'view_sold') THEN 1
                     ELSE 2
                 END,
                 c.created_at DESC, c.id DESC
             LIMIT " . (int) $count
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    /**
     * @param list<int> $ids
     * @return int jumlah mobil yang benar-benar diarsipkan
     */
    public function archiveForLimit(int $showroomId, array $ids, string $now): int
    {
        $ids = array_values(array_unique(array_map('intval', $ids)));
        if ($ids === []) {
            return 0;
        }

        $params = ['showroom_id' => $showroomId, 'updated_at' => $now];
        $placeholders = [];
        foreach ($ids as $index => $id) {
            $placeholders[] = ':id_' . $index;
            $params['id_' . $index] = $id;
        }

        $stmt = $this->pdo->prepare(
            "UPDATE cars
             SET listing_status = 'archived', updated_at = :updated_at
             WHERE showroom_id = :showroom_id
             AND deleted_at IS NULL
             AND listing_status NOT IN ('archived', 'reserved')
             AND id IN (" . implode(', ', $placeholders) . ')'
        );
        $stmt->execute($params);

        return $stmt->rowCount();
    }

    public function showroomIdForSeller(int $sellerUserId): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT id FROM showrooms WHERE user_id = :user_id AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['user_id' => $sellerUserId]);
        $row = $stmt->fetch();

        return $row ? (int) $row['id'] : null;
    }

    public function create(array $data): int
    {
        $columns = array_keys($data);
        $placeholders = array_map(static fn (string $column): string => ':' . $column, $columns);
        $stmt = $this->pdo->prepare(
            'INSERT INTO cars (' . implode(', ', $columns) . ') VALUES (' . implode(', ', $placeholders) . ')'
        );
        $stmt->execute($data);

        return (int) $this->pdo->lastInsertId();
    }

    public function update(int $id, array $data): void
    {
        $sets = [];

        foreach (array_keys($data) as $column) {
            $sets[] = $column . ' = :' . $column;
        }

        $data['id'] = $id;
        $stmt = $this->pdo->prepare('UPDATE cars SET ' . implode(', ', $sets) . ' WHERE id = :id');
        $stmt->execute($data);
    }

    public function archive(int $id): void
    {
        // Sengaja TIDAK menyentuh deleted_at -- listing_status = 'archived'
        // sudah cukup untuk disembunyikan dari katalog publik lewat filter
        // status di findById()/buildWhere(). deleted_at IS NULL dipakai
        // sebagai syarat WHERE di semua query list (admin, seller, publik),
        // jadi kalau ikut diisi di sini mobilnya malah hilang total bahkan
        // dari daftar admin/seller sendiri -- padahal UI menjanjikan mobil
        // yang diarsipkan masih bisa dimunculkan lagi lewat form edit.
        $stmt = $this->pdo->prepare(
            "UPDATE cars
             SET listing_status = 'archived', updated_at = :updated_at
             WHERE id = :id"
        );
        $stmt->execute([
            'id' => $id,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function markSoldExternal(int $id, string $note, int $adminUserId): void
    {
        $stmt = $this->pdo->prepare(
            "UPDATE cars
             SET listing_status = 'sold',
                 external_sale_note = :note,
                 external_sale_marked_at = :marked_at,
                 external_sale_marked_by = :marked_by,
                 updated_at = :updated_at
             WHERE id = :id"
        );
        $now = date('Y-m-d H:i:s');
        $stmt->execute([
            'id' => $id,
            'note' => $note,
            'marked_at' => $now,
            'marked_by' => $adminUserId,
            'updated_at' => $now,
        ]);
    }

    /**
     * Jumlah mobil per merek+model untuk filter yang sama (tanpa paging) --
     * dipakai menghitung jumlah mobil per jenis bodi.
     *
     * @return list<array{brand_name:?string, model_name:?string, total:int|string}>
     */
    public function countByBrandModel(array $filters): array
    {
        [$where, $params] = $this->buildWhere($filters);
        $stmt = $this->pdo->prepare(
            'SELECT brand_name, model_name, COUNT(*) AS total FROM cars ' . $where . ' GROUP BY brand_name, model_name'
        );

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }

        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * @param list<array{0:string,1:string}> $pairs
     */
    private function brandModelPairCondition(array $pairs, string $prefix, array &$params): ?string
    {
        $parts = [];

        foreach (array_values($pairs) as $index => $pair) {
            $brandKey = $prefix . '_b' . $index;
            $modelKey = $prefix . '_m' . $index;
            $parts[] = '(LOWER(TRIM(brand_name)) = :' . $brandKey . ' AND LOWER(TRIM(model_name)) = :' . $modelKey . ')';
            $params[$brandKey] = strtolower(trim((string) ($pair[0] ?? '')));
            $params[$modelKey] = strtolower(trim((string) ($pair[1] ?? '')));
        }

        return $parts === [] ? null : '(' . implode(' OR ', $parts) . ')';
    }

    private function buildWhere(array $filters): array
    {
        $conditions = ['deleted_at IS NULL'];
        $params = [];

        if (isset($filters['listing_status']) && is_array($filters['listing_status']) && $filters['listing_status'] !== []) {
            $placeholders = [];
            foreach (array_values($filters['listing_status']) as $index => $status) {
                $key = 'listing_status_' . $index;
                $placeholders[] = ':' . $key;
                $params[$key] = $status;
            }
            $conditions[] = 'listing_status IN (' . implode(', ', $placeholders) . ')';
        }

        foreach ([
            'listing_status',
            'seller_user_id',
            'showroom_id',
            'brand_name',
            'model_name',
            'location_name',
            'transmission',
            'fuel_type',
            'document_type',
            'inspection_summary_status',
        ] as $field) {
            if (isset($filters[$field]) && ! is_array($filters[$field]) && $filters[$field] !== '') {
                $conditions[] = $field . ' = :' . $field;
                $params[$field] = $filters[$field];
            }
        }

        if (isset($filters['min_price_cash']) && $filters['min_price_cash'] !== '') {
            $conditions[] = 'price_cash >= :min_price_cash';
            $params['min_price_cash'] = (int) $filters['min_price_cash'];
        }

        if (isset($filters['max_price_cash']) && $filters['max_price_cash'] !== '') {
            $conditions[] = 'price_cash <= :max_price_cash';
            $params['max_price_cash'] = (int) $filters['max_price_cash'];
        }

        // Tombol pintas harga katalog ("< 200jt"): harga yang dilihat pembeli
        // (harga promo bila lebih murah dari harga cash, selain itu harga
        // cash) harus di bawah angka ini. Mobil tanpa harga tidak ikut.
        // Angkanya ditulis langsung sebagai bilangan bulat (sudah di-cast),
        // karena parameter teks dibanding dengan CASE tidak dianggap angka
        // di SQLite.
        if (isset($filters['price_below']) && $filters['price_below'] !== '') {
            $conditions[] = 'price_cash > 0';
            $conditions[] = '(CASE WHEN price_discount > 0 AND price_discount < price_cash THEN price_discount ELSE price_cash END) < '
                . (int) $filters['price_below'];
        }

        if (isset($filters['keyword']) && $filters['keyword'] !== '') {
            $conditions[] = '(brand_name LIKE :keyword OR model_name LIKE :keyword OR sub_model_name LIKE :keyword OR location_name LIKE :keyword)';
            $params['keyword'] = '%' . $filters['keyword'] . '%';
        }

        // Filter beberapa merek sekaligus (nilai sudah huruf kecil dari
        // CarService), tanpa membedakan huruf besar-kecil di data mobil.
        if (! empty($filters['brand_names_in']) && is_array($filters['brand_names_in'])) {
            $placeholders = [];
            foreach (array_values($filters['brand_names_in']) as $index => $name) {
                $key = 'brand_in_' . $index;
                $placeholders[] = ':' . $key;
                $params[$key] = strtolower(trim((string) $name));
            }
            $conditions[] = 'LOWER(TRIM(brand_name)) IN (' . implode(', ', $placeholders) . ')';
        }

        // Mobil tidak punya kolom tahun; tahun di kartu katalog diambil dari
        // tanggal registrasi, jadi filter Tahun memakai rentang tanggal itu.
        if (isset($filters['year']) && $filters['year'] !== '') {
            $year = (int) $filters['year'];
            $conditions[] = 'registration_date >= :year_from AND registration_date < :year_to';
            $params['year_from'] = sprintf('%04d-01-01', $year);
            $params['year_to'] = sprintf('%04d-01-01', $year + 1);
        }

        // Filter jenis bodi: pasangan merek+model (huruf kecil) hasil
        // CarBodyTypeService. Daftar kosong untuk "harus cocok" berarti
        // tidak ada model berjenis itu, jadi hasilnya memang kosong.
        if (array_key_exists('brand_model_pairs', $filters) && is_array($filters['brand_model_pairs'])) {
            $match = $this->brandModelPairCondition($filters['brand_model_pairs'], 'bmp', $params);
            $conditions[] = $match ?? '1 = 0';
        }

        if (array_key_exists('exclude_brand_model_pairs', $filters) && is_array($filters['exclude_brand_model_pairs'])) {
            $exclude = $this->brandModelPairCondition($filters['exclude_brand_model_pairs'], 'xbmp', $params);
            if ($exclude !== null) {
                $conditions[] = 'NOT ' . $exclude;
            }
        }

        if (! empty($filters['active_showroom_only'])) {
            // showroom_id IS NULL dibiarkan lolos -- mobil tanpa showroom
            // (kalau ada) bukan tanggung jawab flag ini, cuma yang benar-benar
            // terhubung ke showroom yang dinonaktifkan admin yang disaring.
            $conditions[] = '(showroom_id IS NULL OR showroom_id IN (
                SELECT id FROM showrooms WHERE is_active = 1 AND deleted_at IS NULL
            ))';
        }

        return ['WHERE ' . implode(' AND ', $conditions), $params];
    }
}
