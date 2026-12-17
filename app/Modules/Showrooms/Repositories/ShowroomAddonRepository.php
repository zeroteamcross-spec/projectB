<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Repositories;

use PDO;

/**
 * Tabel showroom_addons (add-on milik showroom, satu per jenis) dan
 * showroom_addon_payments (pembayaran add-on di tengah masa paket). Lihat
 * scripts/sql/20261218_showroom_addons.sql.
 */
class ShowroomAddonRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /** @return list<array<string, mixed>> semua jenis, aktif maupun berhenti */
    public function findByShowroom(int $showroomId): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM showroom_addons WHERE showroom_id = :showroom_id ORDER BY addon_type');
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    public function findForType(int $showroomId, string $type): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM showroom_addons WHERE showroom_id = :showroom_id AND addon_type = :addon_type LIMIT 1');
        $stmt->execute(['showroom_id' => $showroomId, 'addon_type' => $type]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /** Jumlah tambahan add-on aktif jenis ini untuk satu showroom; 0 bila tidak ada. */
    public function activeQuantity(int $showroomId, string $type): int
    {
        $stmt = $this->pdo->prepare(
            "SELECT quantity FROM showroom_addons
             WHERE showroom_id = :showroom_id AND addon_type = :addon_type AND status = 'active'
             LIMIT 1"
        );
        $stmt->execute(['showroom_id' => $showroomId, 'addon_type' => $type]);
        $quantity = $stmt->fetchColumn();

        return $quantity === false ? 0 : (int) $quantity;
    }

    /**
     * Sama seperti activeQuantity(), untuk showroom utama (cabang pertama)
     * milik akun seller -- marketing terikat ke akun, dan batasnya dibaca dari
     * cabang pertama (AffiliateRepository::marketingLimitForSeller()).
     */
    public function activeQuantityForSeller(int $sellerUserId, string $type): int
    {
        $stmt = $this->pdo->prepare(
            "SELECT a.quantity
             FROM showroom_addons a
             WHERE a.addon_type = :addon_type
             AND a.status = 'active'
             AND a.showroom_id = (
                 SELECT s.id FROM showrooms s
                 WHERE s.user_id = :seller_user_id AND s.deleted_at IS NULL
                 ORDER BY s.created_at ASC, s.id ASC
                 LIMIT 1
             )
             LIMIT 1"
        );
        $stmt->execute(['addon_type' => $type, 'seller_user_id' => $sellerUserId]);
        $quantity = $stmt->fetchColumn();

        return $quantity === false ? 0 : (int) $quantity;
    }

    /**
     * Add-on jenis ini menjadi aktif dengan pilihan ini (beli baru atau naik).
     * Rencana perpanjangan kembali ke "keep" dan baris tagihan dikosongkan.
     */
    public function activate(int $showroomId, string $type, string $optionId, int $quantity, float $monthlyPrice, string $periodEndsAt, string $now): void
    {
        $existing = $this->findForType($showroomId, $type);

        if ($existing === null) {
            $stmt = $this->pdo->prepare(
                "INSERT INTO showroom_addons
                    (showroom_id, addon_type, addon_option_id, quantity, monthly_price, status, period_ends_at,
                     renewal_action, renewal_option_id, started_at, created_at, updated_at)
                 VALUES
                    (:showroom_id, :addon_type, :addon_option_id, :quantity, :monthly_price, 'active', :period_ends_at,
                     'keep', NULL, :started_at, :created_at, :updated_at)"
            );
            $stmt->execute([
                'showroom_id' => $showroomId,
                'addon_type' => $type,
                'addon_option_id' => $optionId,
                'quantity' => $quantity,
                'monthly_price' => $monthlyPrice,
                'period_ends_at' => $periodEndsAt,
                'started_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            return;
        }

        $stmt = $this->pdo->prepare(
            "UPDATE showroom_addons
             SET addon_option_id = :addon_option_id,
                 quantity = :quantity,
                 monthly_price = :monthly_price,
                 status = 'active',
                 period_ends_at = :period_ends_at,
                 renewal_action = 'keep',
                 renewal_option_id = NULL,
                 billed_option_id = NULL, billed_quantity = NULL, billed_monthly_price = NULL,
                 billed_months = NULL, billed_amount = NULL, billed_at = NULL,
                 started_at = CASE WHEN status = 'active' THEN started_at ELSE :started_at END,
                 stopped_at = NULL,
                 updated_at = :updated_at
             WHERE id = :id"
        );
        $stmt->execute([
            'addon_option_id' => $optionId,
            'quantity' => $quantity,
            'monthly_price' => $monthlyPrice,
            'period_ends_at' => $periodEndsAt,
            'started_at' => $now,
            'updated_at' => $now,
            'id' => (int) $existing['id'],
        ]);
    }

    public function setRenewal(int $id, string $action, ?string $optionId, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showroom_addons
             SET renewal_action = :renewal_action, renewal_option_id = :renewal_option_id, updated_at = :updated_at
             WHERE id = :id'
        );
        $stmt->execute([
            'renewal_action' => $action,
            'renewal_option_id' => $optionId,
            'updated_at' => $now,
            'id' => $id,
        ]);
    }

    /** Mencatat baris add-on ini di tagihan paket yang sedang menunggu. */
    public function setBilled(int $id, string $optionId, int $quantity, float $monthlyPrice, int $months, float $amount, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showroom_addons
             SET billed_option_id = :billed_option_id, billed_quantity = :billed_quantity,
                 billed_monthly_price = :billed_monthly_price, billed_months = :billed_months,
                 billed_amount = :billed_amount, billed_at = :billed_at, updated_at = :updated_at
             WHERE id = :id'
        );
        $stmt->execute([
            'billed_option_id' => $optionId,
            'billed_quantity' => $quantity,
            'billed_monthly_price' => $monthlyPrice,
            'billed_months' => $months,
            'billed_amount' => $amount,
            'billed_at' => $now,
            'updated_at' => $now,
            'id' => $id,
        ]);
    }

    public function clearBilled(int $showroomId, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showroom_addons
             SET billed_option_id = NULL, billed_quantity = NULL, billed_monthly_price = NULL,
                 billed_months = NULL, billed_amount = NULL, billed_at = NULL, updated_at = :updated_at
             WHERE showroom_id = :showroom_id AND billed_at IS NOT NULL'
        );
        $stmt->execute(['showroom_id' => $showroomId, 'updated_at' => $now]);
    }

    /**
     * Tagihan paket lunas: add-on yang ikut ditagih menjadi aktif dengan
     * pilihan dan harga yang ditagih, sampai $periodEndsAt; add-on aktif yang
     * tidak ikut ditagih (berhenti, dihapus Admin, tidak dibolehkan paket)
     * berhenti.
     */
    public function applyBilledCycle(int $showroomId, string $periodEndsAt, string $now): void
    {
        $stop = $this->pdo->prepare(
            "UPDATE showroom_addons
             SET status = 'stopped', stopped_at = :stopped_at, renewal_action = 'keep', renewal_option_id = NULL, updated_at = :updated_at
             WHERE showroom_id = :showroom_id AND status = 'active' AND billed_at IS NULL"
        );
        $stop->execute(['stopped_at' => $now, 'updated_at' => $now, 'showroom_id' => $showroomId]);

        $apply = $this->pdo->prepare(
            "UPDATE showroom_addons
             SET addon_option_id = billed_option_id,
                 quantity = billed_quantity,
                 monthly_price = billed_monthly_price,
                 status = 'active',
                 period_ends_at = CASE
                     WHEN period_ends_at IS NOT NULL AND period_ends_at > :longer_than THEN period_ends_at
                     ELSE :period_ends_at
                 END,
                 renewal_action = 'keep',
                 renewal_option_id = NULL,
                 billed_option_id = NULL, billed_quantity = NULL, billed_monthly_price = NULL,
                 billed_months = NULL, billed_amount = NULL, billed_at = NULL,
                 stopped_at = NULL,
                 updated_at = :updated_at
             WHERE showroom_id = :showroom_id AND billed_at IS NOT NULL"
        );
        // Sisa masa yang sudah dibayar lebih panjang dari paket baru (ganti ke
        // paket yang lebih pendek): masa itu tidak dipotong.
        $apply->execute([
            'longer_than' => $periodEndsAt,
            'period_ends_at' => $periodEndsAt,
            'updated_at' => $now,
            'showroom_id' => $showroomId,
        ]);
    }

    /**
     * Add-on yang ikut dibayar bersama tagihan paket, di baris riwayat
     * showroom_subscription_payments.
     */
    public function attachToSubscriptionPayment(int $historyId, float $amount, string $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showroom_subscription_payments SET addons_amount = :addons_amount, addons_data = :addons_data WHERE id = :id'
        );
        $stmt->execute(['addons_amount' => $amount, 'addons_data' => $data, 'id' => $historyId]);
    }

    public function createPayment(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO showroom_addon_payments
                (showroom_id, addon_type, addon_option_id, quantity, monthly_price, previous_quantity, previous_monthly_price,
                 months, amount, period_ends_at, payment_method, status, proof_path, proof_note, proof_submitted_at,
                 midtrans_order_id, midtrans_transaction_id, midtrans_payment_data, midtrans_expires_at,
                 created_at, updated_at)
             VALUES
                (:showroom_id, :addon_type, :addon_option_id, :quantity, :monthly_price, :previous_quantity, :previous_monthly_price,
                 :months, :amount, :period_ends_at, :payment_method, :status, :proof_path, :proof_note, :proof_submitted_at,
                 :midtrans_order_id, :midtrans_transaction_id, :midtrans_payment_data, :midtrans_expires_at,
                 :created_at, :updated_at)'
        );
        $stmt->execute([
            'showroom_id' => $data['showroom_id'],
            'addon_type' => $data['addon_type'],
            'addon_option_id' => $data['addon_option_id'],
            'quantity' => $data['quantity'],
            'monthly_price' => $data['monthly_price'],
            'previous_quantity' => $data['previous_quantity'] ?? null,
            'previous_monthly_price' => $data['previous_monthly_price'] ?? null,
            'months' => $data['months'],
            'amount' => $data['amount'],
            'period_ends_at' => $data['period_ends_at'],
            'payment_method' => $data['payment_method'],
            'status' => $data['status'],
            'proof_path' => $data['proof_path'] ?? null,
            'proof_note' => $data['proof_note'] ?? null,
            'proof_submitted_at' => $data['proof_submitted_at'] ?? null,
            'midtrans_order_id' => $data['midtrans_order_id'] ?? null,
            'midtrans_transaction_id' => $data['midtrans_transaction_id'] ?? null,
            'midtrans_payment_data' => $data['midtrans_payment_data'] ?? null,
            'midtrans_expires_at' => $data['midtrans_expires_at'] ?? null,
            'created_at' => $data['created_at'],
            'updated_at' => $data['created_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function findPayment(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT p.*, s.name AS showroom_name, s.slug AS showroom_slug, s.user_id AS showroom_user_id,
                    s.selected_plan_name AS showroom_plan_name, u.name AS seller_name, u.email AS seller_email
             FROM showroom_addon_payments p
             INNER JOIN showrooms s ON s.id = p.showroom_id
             LEFT JOIN users u ON u.id = s.user_id
             WHERE p.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $id]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    public function findPaymentByOrderId(string $orderId): ?array
    {
        $stmt = $this->pdo->prepare('SELECT id FROM showroom_addon_payments WHERE midtrans_order_id = :order_id LIMIT 1');
        $stmt->execute(['order_id' => $orderId]);
        $id = $stmt->fetchColumn();

        return $id === false ? null : $this->findPayment((int) $id);
    }

    /**
     * Pembayaran add-on yang masih berjalan untuk showroom ini: bukti transfer
     * yang menunggu Admin, atau Virtual Account yang belum dibayar.
     */
    public function findOpenPayment(int $showroomId): ?array
    {
        $stmt = $this->pdo->prepare(
            "SELECT id FROM showroom_addon_payments
             WHERE showroom_id = :showroom_id AND status IN ('pending_payment', 'pending_verification')
             ORDER BY id DESC
             LIMIT 1"
        );
        $stmt->execute(['showroom_id' => $showroomId]);
        $id = $stmt->fetchColumn();

        return $id === false ? null : $this->findPayment((int) $id);
    }

    /** @return list<array<string, mixed>> */
    public function findPaymentsForShowroom(int $showroomId, int $limit = 20): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM showroom_addon_payments WHERE showroom_id = :showroom_id ORDER BY id DESC LIMIT ' . max(1, $limit)
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /** @return list<array<string, mixed>> pembayaran yang menunggu keputusan Admin */
    public function findPendingVerification(): array
    {
        $stmt = $this->pdo->query(
            "SELECT p.*, s.name AS showroom_name, s.slug AS showroom_slug, s.user_id AS showroom_user_id,
                    s.selected_plan_name AS showroom_plan_name, u.name AS seller_name, u.email AS seller_email
             FROM showroom_addon_payments p
             INNER JOIN showrooms s ON s.id = p.showroom_id
             LEFT JOIN users u ON u.id = s.user_id
             WHERE p.status = 'pending_verification' AND s.deleted_at IS NULL
             ORDER BY p.proof_submitted_at ASC, p.id ASC"
        );

        return $stmt ? ($stmt->fetchAll(PDO::FETCH_ASSOC) ?: []) : [];
    }

    public function updatePayment(int $id, array $fields): void
    {
        if ($fields === []) {
            return;
        }

        $sets = [];
        foreach (array_keys($fields) as $column) {
            $sets[] = $column . ' = :' . $column;
        }

        $stmt = $this->pdo->prepare('UPDATE showroom_addon_payments SET ' . implode(', ', $sets) . ' WHERE id = :id');
        $stmt->execute($fields + ['id' => $id]);
    }

    /**
     * Mengubah status hanya bila status saat ini salah satu dari $from --
     * dipakai supaya dua keputusan yang datang bersamaan (mis. Admin dan
     * callback Midtrans, atau dua klik) tidak sama-sama berhasil.
     */
    public function transitionPayment(int $id, array $from, array $fields): bool
    {
        $sets = [];
        foreach (array_keys($fields) as $column) {
            $sets[] = $column . ' = :set_' . $column;
        }

        $placeholders = [];
        $params = ['id' => $id];
        foreach (array_values($from) as $index => $status) {
            $placeholders[] = ':from_' . $index;
            $params['from_' . $index] = $status;
        }
        foreach ($fields as $column => $value) {
            $params['set_' . $column] = $value;
        }

        $stmt = $this->pdo->prepare(
            'UPDATE showroom_addon_payments SET ' . implode(', ', $sets)
            . ' WHERE id = :id AND status IN (' . implode(', ', $placeholders) . ')'
        );
        $stmt->execute($params);

        return $stmt->rowCount() === 1;
    }
}
