<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Requests\SettleAffiliateSettlementRequest;
use App\Modules\Affiliate\Services\AffiliateService;
use PDO;
use RuntimeException;
use Tests\TestCase;

/**
 * "Tandai dibayar" settlement komisi Marketing wajib membawa bukti transfer
 * (temuan simulasi status pembelian 29 Desember 2026: sebelumnya satu klik
 * langsung mencatat komisi dibayar tanpa konfirmasi dan tanpa bukti).
 */
class AffiliateSettlementProofRequiredTest extends TestCase
{
    private const ADMIN = ['id' => 1, 'role' => 'admin'];

    public function run(): void
    {
        $this->settleStoresProofAndPaysLedgers();
        $this->settledWithoutProofIsRefusedOnEveryEndpoint();
        $this->onlyPendingBatchCanBeSettled();
        $this->proofIsRemovedWhenSavingFails();
        $this->cancelStillNeedsNoProof();
        $this->requestRequiresAProofFile();
    }

    private function settleStoresProofAndPaysLedgers(): void
    {
        [$pdo, $service, $storage, $batches] = $this->fixture();

        $result = $service->settleSettlementBatch(self::ADMIN, 9, [
            'proof' => $this->pdfUpload(),
            'mime_type' => 'application/pdf',
            'payment_reference' => 'REF-9',
            'payment_method' => null,
            'payment_note' => 'Transfer BCA',
        ]);

        $this->assertSame('settled', $result['status']);
        $this->assertSame(['settlements/9'], $storage->storedDirectories, 'The proof must go to the private settlements folder.');
        $this->assertSame('/storage/uploads/settlements/9/bukti.pdf', $batches->batch['proof_file_url']);
        $this->assertSame('/api/affiliate/settlements/9/proof', $result['proof_file_url'], 'Marketing sees the proof through the guarded endpoint.');
        $this->assertSame('REF-9', $batches->batch['payment_reference']);
        $this->assertSame('paid_out', $this->ledgerStatus($pdo, 29));
        $this->assertSame([], $storage->deleted);
    }

    private function settledWithoutProofIsRefusedOnEveryEndpoint(): void
    {
        [$pdo, $service, , $batches] = $this->fixture();

        foreach ([[], ['proof_file_url' => ''], ['proof_file_url' => '   ']] as $extra) {
            $this->expectException(ValidationException::class, static function () use ($service, $extra): void {
                $service->updateSettlementBatchStatus(self::ADMIN, 9, ['status' => 'settled'] + $extra);
            }, 'proof');
        }

        $this->assertSame('pending', $batches->batch['status'], 'A batch without proof must stay pending.');
        $this->assertSame('pending', $this->ledgerStatus($pdo, 29));
    }

    private function onlyPendingBatchCanBeSettled(): void
    {
        [, $service, $storage, $batches] = $this->fixture();
        $batches->batch['status'] = 'settled';

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->settleSettlementBatch(self::ADMIN, 9, ['proof' => $this->pdfUpload(), 'mime_type' => 'application/pdf']);
        }, 'status');
        $this->assertSame([], $storage->storedDirectories, 'Nothing is stored for a batch that is no longer pending.');
    }

    private function proofIsRemovedWhenSavingFails(): void
    {
        [$pdo, $service, $storage, $batches] = $this->fixture();
        $batches->failUpdate = true;

        try {
            $service->settleSettlementBatch(self::ADMIN, 9, ['proof' => $this->pdfUpload(), 'mime_type' => 'application/pdf']);
            $this->assertTrue(false, 'A failed save must surface its error.');
        } catch (RuntimeException $exception) {
            $this->assertSame('gagal simpan', $exception->getMessage());
        }

        $this->assertSame(['/storage/uploads/settlements/9/bukti.pdf'], $storage->deleted, 'An unused proof file must not stay on the server.');
        $this->assertSame('pending', $batches->batch['status']);
        $this->assertSame('pending', $this->ledgerStatus($pdo, 29));
    }

    private function cancelStillNeedsNoProof(): void
    {
        [$pdo, $service, , $batches] = $this->fixture();

        $result = $service->updateSettlementBatchStatus(self::ADMIN, 9, ['status' => 'cancelled']);

        $this->assertSame('cancelled', $result['status']);
        $this->assertSame('cancelled', $batches->batch['status']);
        $this->assertSame('accrued', $this->ledgerStatus($pdo, 29), 'Cancelling returns the commission to the payable list.');
    }

    private function requestRequiresAProofFile(): void
    {
        $this->expectException(ValidationException::class, function (): void {
            (new SettleAffiliateSettlementRequest($this->request([], [])))->validate();
        }, 'proof');

        $this->expectException(ValidationException::class, function (): void {
            (new SettleAffiliateSettlementRequest($this->request(['payment_reference' => str_repeat('x', 161)], ['proof' => $this->pdfUpload()])))->validate();
        }, 'payment_reference');

        $payload = (new SettleAffiliateSettlementRequest($this->request(['payment_reference' => '  REF-1 ', 'payment_note' => ''], ['proof' => $this->pdfUpload()])))->validate();
        $this->assertSame('application/pdf', $payload['mime_type']);
        $this->assertSame('REF-1', $payload['payment_reference']);
        $this->assertSame(null, $payload['payment_note']);
    }

    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY, user_id INTEGER NULL, total_transactions INTEGER DEFAULT 0, total_commission REAL DEFAULT 0,
            updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('INSERT INTO affiliates (id, user_id) VALUES (19, 70)');
        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER NOT NULL, transaction_id INTEGER NULL,
            seller_user_id INTEGER NULL, showroom_id INTEGER NULL, entry_type TEXT NOT NULL,
            rule_source TEXT NULL, commission_type TEXT NULL, commission_value_snapshot REAL NULL,
            base_amount REAL NULL, commission_amount REAL NOT NULL DEFAULT 0, amount REAL NOT NULL,
            ledger_status TEXT NULL, status_reason TEXT NULL, settlement_id INTEGER NULL,
            finality_event TEXT NULL, accrued_at TEXT NULL, pending_at TEXT NULL, paid_out_at TEXT NULL,
            voided_at TEXT NULL, notes TEXT NULL, created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO affiliate_commission_ledgers (id, affiliate_id, transaction_id, entry_type, commission_amount, amount, ledger_status, settlement_id, created_at)
            VALUES (29, 19, 103, 'accrual', 50000, 50000, 'pending', 9, '2026-12-29 10:48:00')");

        $batches = new class ($pdo) extends AffiliateSettlementRepository {
            public array $batch = [
                'id' => 9, 'affiliate_id' => 19, 'requested_amount' => 50000, 'ledger_count' => 1, 'status' => 'pending',
                'payment_method' => null, 'payment_reference' => null, 'payment_note' => null, 'notes' => null,
                'proof_file_url' => null, 'paid_by' => null, 'cancelled_by' => null,
            ];

            public bool $failUpdate = false;

            public function findBatchById(int $batchId): ?array
            {
                return $batchId === 9 ? $this->batch : null;
            }

            public function updateBatchStatus(int $batchId, array $data): void
            {
                if ($this->failUpdate) {
                    throw new RuntimeException('gagal simpan');
                }
                $this->batch = array_merge($this->batch, $data);
            }

            public function ledgerIdsByBatch(int $batchId): array
            {
                return [29];
            }

            public function itemsByBatch(int $batchId): array
            {
                return [['ledger_id' => 29]];
            }

            public function historiesByBatch(int $batchId): array
            {
                return [];
            }

            public function createHistory(int $batchId, ?string $fromStatus, string $toStatus, ?string $note, ?int $actorUserId): void
            {
            }
        };
        $storage = new class implements StorageServiceInterface {
            public array $storedDirectories = [];

            public array $deleted = [];

            public function storeUploadedFile(array $file, string $directory): array
            {
                $this->storedDirectories[] = $directory;

                return [
                    'file_path' => '/storage/uploads/' . $directory . '/' . $file['name'],
                    'storage_path' => $directory . '/' . $file['name'],
                    'file_name' => $file['name'],
                ];
            }

            public function read(string $relativePath): ?string
            {
                return null;
            }

            public function delete(string $relativePath): bool
            {
                $this->deleted[] = $relativePath;

                return true;
            }
        };

        $service = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            $batches,
            null,
            $storage
        );

        return [$pdo, $service, $storage, $batches];
    }

    private function pdfUpload(): array
    {
        $path = tempnam(sys_get_temp_dir(), 'bukti');
        file_put_contents($path, "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n");

        return ['name' => 'bukti.pdf', 'type' => 'application/pdf', 'tmp_name' => $path, 'error' => UPLOAD_ERR_OK, 'size' => filesize($path)];
    }

    private function request(array $body, array $files): Request
    {
        $path = '/api/admin/affiliate-settlements/9/settle';

        return new Request('POST', $path, $path, [], $body, [], $files);
    }

    private function ledgerStatus(PDO $pdo, int $id): string
    {
        return (string) $pdo->query('SELECT ledger_status FROM affiliate_commission_ledgers WHERE id = ' . $id)->fetchColumn();
    }
}
