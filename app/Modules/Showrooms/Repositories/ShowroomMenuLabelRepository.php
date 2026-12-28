<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Repositories;

use PDO;
use Throwable;

/**
 * Baris showroom_menu_labels: nama menu pilihan satu showroom, per kunci
 * item Master Sidebar (lihat ShowroomMenuLabelService).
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
     * Mengganti semua nama menu showroom ini dengan $labels dalam satu
     * transaksi. $labels kosong = semua menu kembali ke nama awal.
     *
     * @param array<string, string> $labels
     */
    public function replace(int $showroomId, array $labels, string $now): void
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
