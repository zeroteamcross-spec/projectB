<?php

declare(strict_types=1);

namespace App\Modules\Inspection\Repositories;

use PDO;

/**
 * File inspeksi versi upload (car_inspection_files) dan pilihan versi
 * inspeksi showroom (showrooms.inspection_mode). Lihat SCHEMA_CANON 4.42.
 */
class InspectionFileRepository
{
    private const COLUMNS = 'id, car_id, user_id, file_path, original_name, file_size, mime_type, sort_order, created_at';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function listByCar(int $carId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT ' . self::COLUMNS . ' FROM car_inspection_files WHERE car_id = :car_id ORDER BY sort_order ASC, id ASC'
        );
        $stmt->execute(['car_id' => $carId]);

        return $stmt->fetchAll();
    }

    /** @return array<int, array> file per mobil, urut seperti listByCar() */
    public function listByCars(array $carIds): array
    {
        $carIds = array_values(array_unique(array_filter(array_map('intval', $carIds), static fn (int $id): bool => $id > 0)));
        if ($carIds === []) {
            return [];
        }

        $placeholders = implode(', ', array_fill(0, count($carIds), '?'));
        $stmt = $this->pdo->prepare(
            'SELECT ' . self::COLUMNS . ' FROM car_inspection_files WHERE car_id IN (' . $placeholders . ') ORDER BY car_id ASC, sort_order ASC, id ASC'
        );
        $stmt->execute($carIds);

        $byCar = [];
        foreach ($stmt->fetchAll() as $row) {
            $byCar[(int) $row['car_id']][] = $row;
        }

        return $byCar;
    }

    /** @return array<int, int> car_id => jumlah file; mobil tanpa file tidak ada di daftar */
    public function countsByCars(array $carIds): array
    {
        $carIds = array_values(array_unique(array_filter(array_map('intval', $carIds), static fn (int $id): bool => $id > 0)));
        if ($carIds === []) {
            return [];
        }

        $placeholders = implode(', ', array_fill(0, count($carIds), '?'));
        $stmt = $this->pdo->prepare(
            'SELECT car_id, COUNT(*) AS total FROM car_inspection_files WHERE car_id IN (' . $placeholders . ') GROUP BY car_id'
        );
        $stmt->execute($carIds);

        $counts = [];
        foreach ($stmt->fetchAll() as $row) {
            $counts[(int) $row['car_id']] = (int) $row['total'];
        }

        return $counts;
    }

    /** @return array<int, string> showroom_id => mode; showroom yang tidak ada dianggap versi input */
    public function modesForShowrooms(array $showroomIds): array
    {
        $showroomIds = array_values(array_unique(array_filter(array_map('intval', $showroomIds), static fn (int $id): bool => $id > 0)));
        if ($showroomIds === []) {
            return [];
        }

        $placeholders = implode(', ', array_fill(0, count($showroomIds), '?'));
        $stmt = $this->pdo->prepare('SELECT id, inspection_mode FROM showrooms WHERE id IN (' . $placeholders . ')');
        $stmt->execute($showroomIds);

        $modes = [];
        foreach ($stmt->fetchAll() as $row) {
            $modes[(int) $row['id']] = self::normalizeMode($row['inspection_mode'] ?? null);
        }

        return $modes;
    }

    public function find(int $fileId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT ' . self::COLUMNS . ' FROM car_inspection_files WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $fileId]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public function countByCar(int $carId): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM car_inspection_files WHERE car_id = :car_id');
        $stmt->execute(['car_id' => $carId]);

        return (int) $stmt->fetchColumn();
    }

    public function nextSortOrder(int $carId): int
    {
        $stmt = $this->pdo->prepare('SELECT COALESCE(MAX(sort_order), 0) FROM car_inspection_files WHERE car_id = :car_id');
        $stmt->execute(['car_id' => $carId]);

        return (int) $stmt->fetchColumn() + 1;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO car_inspection_files (car_id, user_id, file_path, original_name, file_size, mime_type, sort_order, created_at)
             VALUES (:car_id, :user_id, :file_path, :original_name, :file_size, :mime_type, :sort_order, :created_at)'
        );
        $stmt->execute([
            'car_id' => $data['car_id'],
            'user_id' => $data['user_id'],
            'file_path' => $data['file_path'],
            'original_name' => $data['original_name'],
            'file_size' => $data['file_size'],
            'mime_type' => $data['mime_type'],
            'sort_order' => $data['sort_order'],
            'created_at' => $data['created_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function delete(int $fileId): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM car_inspection_files WHERE id = :id');
        $stmt->execute(['id' => $fileId]);
    }

    /** Showroom tanpa pilihan (atau tidak ada) dianggap versi input. */
    public function modeForShowroom(int $showroomId): string
    {
        if ($showroomId <= 0) {
            return 'input';
        }

        $stmt = $this->pdo->prepare('SELECT inspection_mode FROM showrooms WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $showroomId]);

        return self::normalizeMode($stmt->fetchColumn());
    }

    /** @return array<string, string> showroom_id => mode, untuk showroom milik akun ini */
    public function modesForOwner(int $userId): array
    {
        $stmt = $this->pdo->prepare('SELECT id, inspection_mode FROM showrooms WHERE user_id = :user_id AND deleted_at IS NULL ORDER BY id ASC');
        $stmt->execute(['user_id' => $userId]);

        $modes = [];
        foreach ($stmt->fetchAll() as $row) {
            $modes[(string) (int) $row['id']] = self::normalizeMode($row['inspection_mode'] ?? null);
        }

        return $modes;
    }

    public function updateMode(int $showroomId, string $mode): void
    {
        $stmt = $this->pdo->prepare('UPDATE showrooms SET inspection_mode = :mode, updated_at = :updated_at WHERE id = :id');
        $stmt->execute([
            'mode' => self::normalizeMode($mode),
            'updated_at' => date('Y-m-d H:i:s'),
            'id' => $showroomId,
        ]);
    }

    public static function normalizeMode($mode): string
    {
        return $mode === 'upload' ? 'upload' : 'input';
    }
}
