<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Repositories;

use PDO;
use Throwable;

/**
 * Pilihan Master Menu satu showroom, per kunci item Master Sidebar (lihat
 * ShowroomMenuLabelService): nama menu (showroom_menu_labels) dan menu yang
 * disembunyikan (showroom_hidden_menus). Keduanya disimpan bersama.
 */
class ShowroomMenuLabelRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * @return array<string, string> menu_key => label, urut kunci
     */
    public function forShowroom(int $showroomId): array
    {
        $stmt = $this->pdo->prepare('SELECT menu_key, label FROM showroom_menu_labels WHERE showroom_id = :showroom_id ORDER BY menu_key');
        $stmt->execute(['showroom_id' => $showroomId]);
        $labels = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $labels[(string) $row['menu_key']] = (string) $row['label'];
        }

        return $labels;
    }

    /** Nama pilihan showroom untuk satu menu; null = nama awal. */
    public function labelFor(int $showroomId, string $menuKey): ?string
    {
        $stmt = $this->pdo->prepare('SELECT label FROM showroom_menu_labels WHERE showroom_id = :showroom_id AND menu_key = :menu_key LIMIT 1');
        $stmt->execute(['showroom_id' => $showroomId, 'menu_key' => $menuKey]);
        $label = $stmt->fetchColumn();

        return is_string($label) && trim($label) !== '' ? $label : null;
    }

    /**
     * @return list<string> kunci menu yang disembunyikan showroom ini, urut kunci
     */
    public function hiddenForShowroom(int $showroomId): array
    {
        $stmt = $this->pdo->prepare('SELECT menu_key FROM showroom_hidden_menus WHERE showroom_id = :showroom_id ORDER BY menu_key');
        $stmt->execute(['showroom_id' => $showroomId]);

        return array_map('strval', $stmt->fetchAll(PDO::FETCH_COLUMN) ?: []);
    }

    /**
     * Mengganti semua nama menu showroom ini dengan $labels dalam satu
     * transaksi. $labels kosong = semua menu kembali ke nama awal.
     * $hidden (bila bukan null) mengganti semua menu yang disembunyikan di
     * transaksi yang sama; null = tidak diubah.
     *
     * @param array<string, string> $labels
     * @param list<string>|null $hidden
     */
    public function replace(int $showroomId, array $labels, string $now, ?array $hidden = null): void
    {
        $ownTransaction = ! $this->pdo->inTransaction();
        if ($ownTransaction) {
            $this->pdo->beginTransaction();
        }

        try {
            $delete = $this->pdo->prepare('DELETE FROM showroom_menu_labels WHERE showroom_id = :showroom_id');
            $delete->execute(['showroom_id' => $showroomId]);

            $insert = $this->pdo->prepare(
                'INSERT INTO showroom_menu_labels (showroom_id, menu_key, label, created_at, updated_at)
                 VALUES (:showroom_id, :menu_key, :label, :created_at, :updated_at)'
            );
            foreach ($labels as $key => $label) {
                $insert->execute([
                    'showroom_id' => $showroomId,
                    'menu_key' => (string) $key,
                    'label' => (string) $label,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if ($hidden !== null) {
                $this->pdo->prepare('DELETE FROM showroom_hidden_menus WHERE showroom_id = :showroom_id')
                    ->execute(['showroom_id' => $showroomId]);
                $insertHidden = $this->pdo->prepare(
                    'INSERT INTO showroom_hidden_menus (showroom_id, menu_key, created_at) VALUES (:showroom_id, :menu_key, :created_at)'
                );
                foreach ($hidden as $key) {
                    $insertHidden->execute(['showroom_id' => $showroomId, 'menu_key' => (string) $key, 'created_at' => $now]);
                }
            }

            if ($ownTransaction) {
                $this->pdo->commit();
            }
        } catch (Throwable $exception) {
            if ($ownTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }
    }
}
