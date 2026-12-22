<?php

declare(strict_types=1);

namespace App\Modules\Partners\Repositories;

use PDO;

/**
 * Aturan komisi Mitra per pilihan harga (partner_commission_rules) dan
 * catatan komisi Mitra (partner_commission_ledgers).
 */
class PartnerCommissionRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /** @return list<array<string, mixed>> */
    public function allRules(): array
    {
        $stmt = $this->pdo->query(
            'SELECT plan_id, billing_months, commission_type, commission_value, updated_at
             FROM partner_commission_rules
             ORDER BY plan_id, billing_months'
        );

        return $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function findRule(string $planId, int $billingMonths): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT plan_id, billing_months, commission_type, commission_value
             FROM partner_commission_rules
             WHERE plan_id = :plan_id AND billing_months = :billing_months
             LIMIT 1'
        );
        $stmt->execute(['plan_id' => $planId, 'billing_months' => $billingMonths]);
        $rule = $stmt->fetch(PDO::FETCH_ASSOC);

        return $rule ?: null;
    }

    public function saveRule(string $planId, int $billingMonths, string $type, float $value, ?int $updatedBy, string $now): void
    {
        $update = $this->pdo->prepare(
            'UPDATE partner_commission_rules
             SET commission_type = :commission_type,
                 commission_value = :commission_value,
                 updated_by = :updated_by,
                 updated_at = :updated_at
             WHERE plan_id = :plan_id AND billing_months = :billing_months'
        );
        $update->execute([
            'commission_type' => $type,
            'commission_value' => $value,
            'updated_by' => $updatedBy,
            'updated_at' => $now,
            'plan_id' => $planId,
            'billing_months' => $billingMonths,
        ]);

        if ($update->rowCount() > 0 || $this->findRule($planId, $billingMonths) !== null) {
            return;
        }

        $insert = $this->pdo->prepare(
            'INSERT INTO partner_commission_rules
                (plan_id, billing_months, commission_type, commission_value, updated_by, created_at, updated_at)
             VALUES
                (:plan_id, :billing_months, :commission_type, :commission_value, :updated_by, :created_at, :updated_at)'
        );
        $insert->execute([
            'plan_id' => $planId,
            'billing_months' => $billingMonths,
            'commission_type' => $type,
            'commission_value' => $value,
            'updated_by' => $updatedBy,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    public function deleteRule(string $planId, int $billingMonths): void
    {
        $stmt = $this->pdo->prepare(
            'DELETE FROM partner_commission_rules WHERE plan_id = :plan_id AND billing_months = :billing_months'
        );
        $stmt->execute(['plan_id' => $planId, 'billing_months' => $billingMonths]);
    }

    /**
     * Menyimpan aturan satu paket sekaligus: $saves = [months => [type, value]],
     * $deletes = daftar months yang dikosongkan.
     *
     * @param array<int, array{0: string, 1: float}> $saves
     * @param list<int> $deletes
     */
    public function applyPlanRules(string $planId, array $saves, array $deletes, ?int $updatedBy, string $now): void
    {
        $ownsTransaction = ! $this->pdo->inTransaction();

        try {
            if ($ownsTransaction) {
                $this->pdo->beginTransaction();
            }
            foreach ($saves as $months => [$type, $value]) {
                $this->saveRule($planId, (int) $months, $type, $value, $updatedBy, $now);
            }
            foreach ($deletes as $months) {
                $this->deleteRule($planId, (int) $months);
            }
            if ($ownsTransaction) {
                $this->pdo->commit();
            }
        } catch (\Throwable $exception) {
            if ($ownsTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }
    }

    /** Mitra yang membawa showroom ini (showrooms.partner_id), atau null. */
    public function findShowroomPartnerId(int $showroomId): ?int
    {
        $stmt = $this->pdo->prepare('SELECT partner_id FROM showrooms WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $showroomId]);
        $partnerId = $stmt->fetchColumn();

        return $partnerId !== false && $partnerId !== null && (int) $partnerId > 0 ? (int) $partnerId : null;
    }

    /** Pembayaran paket lunas lain milik showroom ini, selain $exceptPaymentId. */
    public function countOtherPaidPayments(int $showroomId, int $exceptPaymentId): int
    {
        $stmt = $this->pdo->prepare(
            "SELECT COUNT(*) FROM showroom_subscription_payments
             WHERE showroom_id = :showroom_id AND status = 'paid' AND id <> :payment_id"
        );
        $stmt->execute(['showroom_id' => $showroomId, 'payment_id' => $exceptPaymentId]);

        return (int) $stmt->fetchColumn();
    }

    public function findPartnerUser(int $partnerId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT p.id, p.user_id, p.referral_code, p.status
             FROM partners p
             WHERE p.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $partnerId]);
        $partner = $stmt->fetch(PDO::FETCH_ASSOC);

        return $partner ?: null;
    }

    public function ledgerExistsForPayment(int $paymentId): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT 1 FROM partner_commission_ledgers WHERE subscription_payment_id = :payment_id LIMIT 1'
        );
        $stmt->execute(['payment_id' => $paymentId]);

        return $stmt->fetchColumn() !== false;
    }

    public function createLedger(array $data): int
    {
        $stmt = $this->pdo->prepare(
            "INSERT INTO partner_commission_ledgers
                (partner_id, showroom_id, subscription_payment_id, plan_id, plan_name, plan_billing_period,
                 billing_months, base_amount, commission_type, commission_value_snapshot, commission_amount,
                 ledger_status, payout_id, accrued_at, created_at, updated_at)
             VALUES
                (:partner_id, :showroom_id, :subscription_payment_id, :plan_id, :plan_name, :plan_billing_period,
                 :billing_months, :base_amount, :commission_type, :commission_value_snapshot, :commission_amount,
                 'accrued', NULL, :accrued_at, :created_at, NULL)"
        );
        $stmt->execute([
            'partner_id' => $data['partner_id'],
            'showroom_id' => $data['showroom_id'],
            'subscription_payment_id' => $data['subscription_payment_id'],
            'plan_id' => $data['plan_id'],
            'plan_name' => $data['plan_name'],
            'plan_billing_period' => $data['plan_billing_period'],
            'billing_months' => $data['billing_months'],
            'base_amount' => $data['base_amount'],
            'commission_type' => $data['commission_type'],
            'commission_value_snapshot' => $data['commission_value_snapshot'],
            'commission_amount' => $data['commission_amount'],
            'accrued_at' => $data['accrued_at'],
            'created_at' => $data['accrued_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }
}
