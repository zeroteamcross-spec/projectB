<?php

declare(strict_types=1);

namespace App\Modules\Sliders\Repositories;

use PDO;

class SliderRepository
{
    private const SELECT_COLUMNS = 'id, showroom_id, code, title, subtitle, body_text, html_content, image_url, image_alt,
        cta_text, cta_url, position_key, template_key, animation_key, sort_order, is_active,
        start_at, end_at, created_by, updated_by, created_at, updated_at, deleted_at, archived_at';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function list(array $filters, int $limit, int $offset): array
    {
        [$where, $params] = $this->buildWhere($filters);
        $sql = 'SELECT ' . self::SELECT_COLUMNS . ' FROM sliders ' . $where . ' ORDER BY sort_order ASC, id DESC LIMIT :limit OFFSET :offset';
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
        $stmt = $this->pdo->prepare('SELECT COUNT(*) AS total FROM sliders ' . $where);

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }

        $stmt->execute();
        $row = $stmt->fetch();

        return (int) ($row['total'] ?? 0);
    }

    public function publicList(?string $positionKey, int $limit, string $now): array
    {
        $conditions = [
            // Slider showroom (showroom_id terisi) hanya tampil lewat
            // publicListForShowroom(), di Beranda pembeli showroom itu.
            'showroom_id IS NULL',
            'deleted_at IS NULL',
            'archived_at IS NULL',
            'is_active = 1',
            '(start_at IS NULL OR start_at <= :now_start)',
            '(end_at IS NULL OR end_at >= :now_end)',
        ];
        $params = [
            'now_start' => $now,
            'now_end' => $now,
        ];

        if ($positionKey !== null && $positionKey !== '') {
            $conditions[] = 'position_key = :position_key';
            $params['position_key'] = $positionKey;
        }

        $stmt = $this->pdo->prepare(
            'SELECT ' . self::SELECT_COLUMNS . ' FROM sliders WHERE ' . implode(' AND ', $conditions) . ' ORDER BY sort_order ASC, id DESC LIMIT :limit'
        );

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }

        $stmt->bindValue('limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * $showroomId null = slider admin Carlynk (showroom_id NULL); terisi =
     * slider milik showroom itu. Slider showroom tidak pernah terbaca lewat
     * endpoint admin, dan sebaliknya.
     */
    public function findById(int $id, ?int $showroomId = null): ?array
    {
        $scope = $showroomId === null ? 'showroom_id IS NULL' : 'showroom_id = :showroom_id';
        $params = ['id' => $id];
        if ($showroomId !== null) {
            $params['showroom_id'] = $showroomId;
        }
        $stmt = $this->pdo->prepare('SELECT ' . self::SELECT_COLUMNS . ' FROM sliders WHERE id = :id AND ' . $scope . ' AND deleted_at IS NULL LIMIT 1');
        $stmt->execute($params);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public function findByCode(string $code, ?int $exceptId = null): ?array
    {
        $sql = 'SELECT ' . self::SELECT_COLUMNS . ' FROM sliders WHERE code = :code AND deleted_at IS NULL';
        $params = ['code' => $code];

        if ($exceptId !== null) {
            $sql .= ' AND id <> :except_id';
            $params['except_id'] = $exceptId;
        }

        $sql .= ' LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    /** Semua slider showroom ini (aktif, nonaktif, dan arsip), urut tampil. */
    public function listForShowroom(int $showroomId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT ' . self::SELECT_COLUMNS . ' FROM sliders
             WHERE showroom_id = :showroom_id
             AND deleted_at IS NULL
             ORDER BY sort_order ASC, id DESC'
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll();
    }

    /**
     * Slider showroom yang dihitung ke batas slider (ShowroomSliderLimit):
     * semua yang belum diarsipkan, tayang maupun nonaktif.
     */
    public function countForLimit(int $showroomId): int
    {
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) FROM sliders
             WHERE showroom_id = :showroom_id
             AND deleted_at IS NULL
             AND archived_at IS NULL'
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return (int) $stmt->fetchColumn();
    }

    /**
     * Slider yang diarsipkan saat batas slider turun (ShowroomLimitEnforcer):
     * yang nonaktif dulu, lalu dari urutan paling bawah (kebalikan urutan
     * tampil: sort_order terbesar, lalu id terlama).
     *
     * @return list<int>
     */
    public function findIdsToArchiveForLimit(int $showroomId, int $count): array
    {
        if ($count <= 0) {
            return [];
        }

        $stmt = $this->pdo->prepare(
            'SELECT id FROM sliders
             WHERE showroom_id = :showroom_id
             AND deleted_at IS NULL
             AND archived_at IS NULL
             ORDER BY is_active ASC, sort_order DESC, id ASC
             LIMIT ' . (int) $count
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    /**
     * Mengarsipkan slider showroom ini karena batas turun; slider showroom
     * lain dan slider admin tidak pernah ikut. Mengembalikan jumlah baris.
     *
     * @param list<int> $ids
     */
    public function archiveForLimit(int $showroomId, array $ids, string $now): int
    {
        $ids = array_values(array_filter(array_map('intval', $ids), static fn (int $id): bool => $id > 0));
        if ($ids === []) {
            return 0;
        }

        $placeholders = [];
        $params = ['showroom_id' => $showroomId, 'archived_at' => $now, 'updated_at' => $now];
        foreach ($ids as $index => $id) {
            $placeholders[] = ':id_' . $index;
            $params['id_' . $index] = $id;
        }

        $stmt = $this->pdo->prepare(
            'UPDATE sliders
             SET archived_at = :archived_at,
                 updated_at = :updated_at
             WHERE showroom_id = :showroom_id
             AND deleted_at IS NULL
             AND archived_at IS NULL
             AND id IN (' . implode(', ', $placeholders) . ')'
        );
        $stmt->execute($params);

        return $stmt->rowCount();
    }

    /**
     * Slider yang tampil di Beranda pembeli showroom dengan alamat ini:
     * slider aktif, belum diarsipkan, lolos jadwal, dari showroom yang tayang
     * untuk publik (aktif dan pemiliknya disetujui, lihat
     * PublicShowroomVisibility). Setiap showroom boleh punya slider sendiri
     * (ShowroomSliderLimit). Kosong = Beranda memakai slider admin.
     */
    public function publicListForShowroomSlug(string $slug, int $limit, string $now): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT s.id, s.showroom_id, s.code, s.title, s.subtitle, s.body_text, s.html_content, s.image_url, s.image_alt,
                    s.cta_text, s.cta_url, s.position_key, s.template_key, s.animation_key, s.sort_order, s.is_active,
                    s.start_at, s.end_at, s.created_by, s.updated_by, s.created_at, s.updated_at, s.deleted_at, s.archived_at
             FROM sliders AS s
             INNER JOIN showrooms AS sh ON sh.id = s.showroom_id
             INNER JOIN users AS u ON u.id = sh.user_id
             WHERE sh.slug = :slug
             AND sh.deleted_at IS NULL
             AND sh.is_active = 1
             AND u.deleted_at IS NULL
             AND u.is_approved = 1
             AND s.deleted_at IS NULL
             AND s.archived_at IS NULL
             AND s.is_active = 1
             AND (s.start_at IS NULL OR s.start_at <= :now_start)
             AND (s.end_at IS NULL OR s.end_at >= :now_end)
             ORDER BY s.sort_order ASC, s.id DESC
             LIMIT :limit'
        );
        $stmt->bindValue('slug', $slug);
        $stmt->bindValue('now_start', $now);
        $stmt->bindValue('now_end', $now);
        $stmt->bindValue('limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function create(array $data): int
    {
        $columns = array_keys($data);
        $placeholders = array_map(static fn (string $column): string => ':' . $column, $columns);
        $stmt = $this->pdo->prepare(
            'INSERT INTO sliders (' . implode(', ', $columns) . ') VALUES (' . implode(', ', $placeholders) . ')'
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
        $stmt = $this->pdo->prepare('UPDATE sliders SET ' . implode(', ', $sets) . ' WHERE id = :id');
        $stmt->execute($data);
    }

    public function archive(int $id, int $userId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE sliders
             SET archived_at = :archived_at,
                 updated_at = :updated_at,
                 updated_by = :updated_by
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $now = date('Y-m-d H:i:s');
        $stmt->execute([
            'id' => $id,
            'archived_at' => $now,
            'updated_at' => $now,
            'updated_by' => $userId,
        ]);
    }

    public function restore(int $id, int $userId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE sliders
             SET archived_at = NULL,
                 updated_at = :updated_at,
                 updated_by = :updated_by
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute([
            'id' => $id,
            'updated_at' => date('Y-m-d H:i:s'),
            'updated_by' => $userId,
        ]);
    }

    private function buildWhere(array $filters): array
    {
        // Halaman admin Slider hanya slider Carlynk, bukan slider showroom.
        $conditions = ['showroom_id IS NULL', 'deleted_at IS NULL'];
        $params = [];

        foreach (['position_key', 'template_key', 'animation_key'] as $field) {
            if (isset($filters[$field]) && $filters[$field] !== '') {
                $conditions[] = $field . ' = :' . $field;
                $params[$field] = $filters[$field];
            }
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== '') {
            $conditions[] = 'is_active = :is_active';
            $params['is_active'] = (int) (bool) $filters['is_active'];
        }

        if (($filters['archive_status'] ?? '') === 'archived') {
            $conditions[] = 'archived_at IS NOT NULL';
        } elseif (($filters['archive_status'] ?? '') === 'active') {
            $conditions[] = 'archived_at IS NULL';
        }

        if (isset($filters['keyword']) && $filters['keyword'] !== '') {
            $conditions[] = '(code LIKE :keyword OR title LIKE :keyword OR subtitle LIKE :keyword OR body_text LIKE :keyword)';
            $params['keyword'] = '%' . $filters['keyword'] . '%';
        }

        return ['WHERE ' . implode(' AND ', $conditions), $params];
    }
}
