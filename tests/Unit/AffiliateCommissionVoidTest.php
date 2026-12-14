<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Mappers\AffiliateMapper;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Services\AffiliateService;
use PDO;
use Tests\TestCase;

/**
 * Komisi yang dibatalkan karena retur tidak boleh ikut dihitung, dan komisi
 * yang sedang di batch settlement tidak boleh dibatalkan diam-diam.
 */
class AffiliateCommissionVoidTest extends TestCase
{
    public function run(): void
    {
        $this->voidedCommissionIsExcludedFromTotals();
        $this->returnIsRefusedWhileCommissionIsInPendingBatch();
        $this->returnIsRefusedAfterCommissionWasPaidOut();
        $this->accruedCommissionIsVoidedOnReturn();
        $this->batchStatusChangeOnlyMovesPendingLedgers();
        $this->settlementProofOpensOnlyForItsMarketingAndAdmins();
    }

    private function settlementProofOpensOnlyForItsMarketingAndAdmins(): void
    {
        $pdo = $this->sqlite();
        $affiliates = new class ($pdo) extends AffiliateRepository {
            public function findByUserId(int $userId): ?array
            {
                return [20 => ['id' => 1], 21 => ['id' => 2]][$userId] ?? null;
            }
        };
        $settlements = new class ($pdo) extends AffiliateSettlementRepository {
            public function findBatchById(int $batchId): ?array
            {
                $proofs = [5 => '/storage/uploads/settlements/bukti-settlement-5.png', 6 => 'https://example.test/bukti.jpg', 7 => null];

                return array_key_exists($batchId, $proofs)
                    ? ['id' => $batchId, 'affiliate_id' => 1, 'proof_file_url' => $proofs[$batchId]]
                    : null;
            }
        };
        $service = new AffiliateService(
            $pdo,
            $affiliates,
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            $settlements,
            null,
            new FakeManualTransferStorageService()
        );

        foreach ([['id' => 20, 'role' => 'affiliate_admin'], ['id' => 1, 'role' => 'admin'], ['id' => 2, 'role' => 'super_admin']] as $user) {
            $this->assertSame('bukti-komisi-5.png', $service->settlementProof($user, 5)['filename']);
        }

        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->settlementProof(['id' => 21, 'role' => 'affiliate_admin'], 5);
        });
        foreach (['seller', 'seller_staff', 'buyer'] as $role) {
            $this->expectException(ForbiddenException::class, static function () use ($service, $role): void {
                $service->settlementProof(['id' => 30, 'role' => $role], 5);
            });
        }
        foreach ([6, 7, 8] as $batchId) {
            $this->expectException(NotFoundException::class, static function () use ($service, $batchId): void {
                $service->settlementProof(['id' => 1, 'role' => 'admin'], $batchId);
            });
        }

        $url = static fn (?string $proof): ?string => AffiliateMapper::settlement([
            'id' => 5, 'affiliate_id' => 1, 'requested_amount' => 1, 'ledger_count' => 1, 'status' => 'settled', 'proof_file_url' => $proof,
        ])['proof_file_url'];
        $this->assertSame('/api/affiliate/settlements/5/proof', $url('/storage/uploads/settlements/bukti-settlement-5.png'));
        $this->assertSame('https://example.test/bukti.jpg', $url('https://example.test/bukti.jpg'));
        $this->assertSame(null, $url(null));
    }

    private function voidedCommissionIsExcludedFromTotals(): void
    {
        [$pdo, $ledgers] = $this->fixture();
        $this->ledger($pdo, 1, 'accrual', 1000000, 'accrued', 11);
        $this->ledger($pdo, 2, 'accrual', 2550000, 'voided', 12);
        $this->ledger($pdo, 3, 'accrual', 3000000, 'paid_out', 13);
        $this->ledger($pdo, 4, 'adjustment', 500000, 'accrued', null);

        $aggregate = $ledgers->aggregateByAffiliate(1);
        $this->assertSame(4500000.0, (float) $aggregate['total_commission'], 'Voided commission must not count in the total.');
        $this->assertSame(2, (int) $aggregate['total_transactions'], 'A returned transaction must not count as commissioned.');

        $settlement = $ledgers->settlementAggregateByAffiliate(1);
        $this->assertSame(4000000.0, (float) $settlement['total_accrued_commission'], 'Voided accruals must not count as accrued.');

        $ledgers->syncAffiliateAggregate(1);
        $row = $pdo->query('SELECT total_commission, total_transactions FROM affiliates WHERE id = 1')->fetch();
        $this->assertSame(4500000.0, (float) $row['total_commission']);
        $this->assertSame(2, (int) $row['total_transactions']);
    }

    private function returnIsRefusedWhileCommissionIsInPendingBatch(): void
    {
        [$pdo, , $service] = $this->fixture();
        $this->ledger($pdo, 1, 'accrual', 2890000, 'pending', 21, 7);

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->voidCommissionForReturnedTransaction(['id' => 21], 'Transaksi diretur: batal');
        }, 'commission_ledger');
        $this->assertSame('pending', $this->status($pdo, 1), 'A batched commission must stay pending.');
    }

    private function returnIsRefusedAfterCommissionWasPaidOut(): void
    {
        [$pdo, , $service] = $this->fixture();
        $this->ledger($pdo, 1, 'accrual', 3825000, 'paid_out', 31, 5);

        try {
            $service->voidCommissionForReturnedTransaction(['id' => 31], 'Transaksi diretur: batal');
            $this->assertTrue(false, 'Returning a paid-out commission must be refused.');
        } catch (ValidationException $exception) {
            $this->assertTrue(
                strpos($exception->getMessage(), 'sudah dibayarkan') !== false,
                'The refusal must carry a readable message for the toast.'
            );
        }
        $this->assertSame('paid_out', $this->status($pdo, 1));
    }

    private function accruedCommissionIsVoidedOnReturn(): void
    {
        [$pdo, , $service] = $this->fixture();
        $this->ledger($pdo, 1, 'accrual', 2550000, 'accrued', 41);

        $service->voidCommissionForReturnedTransaction(['id' => 41], 'Transaksi diretur: batal');

        $this->assertSame('voided', $this->status($pdo, 1));
        $this->assertSame(0.0, (float) $pdo->query('SELECT total_commission FROM affiliates WHERE id = 1')->fetchColumn());
    }

    private function batchStatusChangeOnlyMovesPendingLedgers(): void
    {
        [$pdo, $ledgers] = $this->fixture();
        // Ledger 2 dibatalkan sebelum perbaikan ini, padahal masih tercatat di batch 7.
        $this->ledger($pdo, 1, 'accrual', 1000000, 'pending', 51, 7);
        $this->ledger($pdo, 2, 'accrual', 2000000, 'voided', 52, 7);

        $ledgers->updateStatusesByIds([1, 2], 'paid_out', 7, 'settlement_settled', 'pending');
        $this->assertSame('paid_out', $this->status($pdo, 1));
        $this->assertSame('voided', $this->status($pdo, 2), 'Settling a batch must not pay a voided commission.');

        $this->ledger($pdo, 3, 'accrual', 1500000, 'pending', 53, 8);
        $this->ledger($pdo, 4, 'accrual', 2500000, 'voided', 54, 8);
        $ledgers->updateStatusesByIds([3, 4], 'accrued', null, 'settlement_cancelled', 'pending');
        $this->assertSame('accrued', $this->status($pdo, 3));
        $this->assertSame('voided', $this->status($pdo, 4), 'Cancelling a batch must not revive a voided commission.');

        $service = file_get_contents(dirname(__DIR__, 2) . '/app/Modules/Affiliate/Services/AffiliateService.php');
        $this->assertTrue(
            (bool) preg_match("/'settlement_settled' : 'settlement_cancelled',\\s*'pending'\\s*\\)/", $service),
            'updateSettlementBatchStatus must only move ledgers that are still pending.'
        );
    }

    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY, total_transactions INTEGER DEFAULT 0, total_commission REAL DEFAULT 0,
            updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('INSERT INTO affiliates (id) VALUES (1)');
        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER NOT NULL, transaction_id INTEGER NULL,
            seller_user_id INTEGER NULL, showroom_id INTEGER NULL, entry_type TEXT NOT NULL,
            rule_source TEXT NULL, commission_type TEXT NULL, commission_value_snapshot REAL NULL,
            base_amount REAL NULL, commission_amount REAL NOT NULL DEFAULT 0, amount REAL NOT NULL,
            ledger_status TEXT NULL, status_reason TEXT NULL, settlement_id INTEGER NULL,
            finality_event TEXT NULL, accrued_at TEXT NULL, pending_at TEXT NULL, paid_out_at TEXT NULL,
            voided_at TEXT NULL, notes TEXT NULL, created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');

        $ledgers = new AffiliateCommissionLedgerRepository($pdo);
        $service = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            $ledgers,
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo)
        );

        return [$pdo, $ledgers, $service];
    }

    private function ledger(PDO $pdo, int $id, string $type, int $amount, string $status, ?int $transactionId, ?int $settlementId = null): void
    {
        $stmt = $pdo->prepare('INSERT INTO affiliate_commission_ledgers
            (id, affiliate_id, transaction_id, entry_type, commission_amount, amount, ledger_status, settlement_id, created_at)
            VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([$id, $transactionId, $type, $amount, $amount, $status, $settlementId, date('Y-m-d H:i:s')]);
    }

    private function status(PDO $pdo, int $id): string
    {
        return (string) $pdo->query('SELECT ledger_status FROM affiliate_commission_ledgers WHERE id = ' . $id)->fetchColumn();
    }
}
