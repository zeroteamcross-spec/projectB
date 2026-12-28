<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Exceptions\ForbiddenException;
use App\Modules\Affiliate\Services\AffiliateService;
use App\Infrastructure\Payment\PaymentProviderException;
use App\Infrastructure\Payment\PaymentProviderInterface;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\Transactions\Repositories\PaymentLogRepository;
use App\Modules\Transactions\Repositories\TransactionRepository;
use App\Modules\Transactions\Services\PaymentLogService;
use App\Modules\Transactions\Services\TransactionService;
use Tests\TestCase;

class TransactionStatusTransitionTest extends TestCase
{
    public function run(): void
    {
        $this->genericStatusCannotSetPaymentPaid();
        $this->providerSettlementSyncsFullPayment();
        $this->providerSettlementSyncsDpPayment();
        $this->providerCaptureRequiresAcceptedFraudStatusWhenPresent();
        $this->providerPendingSyncKeepsTransactionPending();
        $this->providerSyncFailureKeepsTransactionPending();
        $this->fullPaymentTransactionCannotBecomeDpPaid();
        $this->sellerCanViewDetailButCannotCreateCompletionPayment();
        $this->dpPaidCompletionPaymentFailureKeepsBookingFee();
        $this->sellerCannotMarkTransactionCompleted();
        $this->buyerCannotCompleteTransactionAnymore();
        $this->dpPaidCannotBeMarkedCompleted();
        $this->showroomRecordsCompletionAndCommissionAccrues();
        $this->completionRejectsBuyerFutureDateAndWrongStatus();
        $this->showroomMarksUnitDelivered();
        $this->deliveryNeedsCompletionFirst();
        $this->paidTransactionCanBeReturnedBeforeDelivery();
        $this->dpPaidCannotBePromotedToPaid();
        $this->dpPaidCannotUpdateFulfillmentChecklist();
        $this->buyerCanCancelDpPaidTransactionWithRefundAccount();
        $this->buyerCannotCancelDpPaidTransactionWithoutRefundAccount();
        $this->sellerCanCancelDpPaidTransactionAndPublishListing();
        $this->paidTransactionCannotBeCancelled();
        $this->genericStatusUpdateCannotCancelTransaction();
        $this->listLoadsChecklistsInOneQuery();
    }

    /**
     * Daftar transaksi mengambil kelengkapan semua barisnya sekaligus, dan
     * hasilnya sama persis dengan yang dihitung per transaksi (halaman detail).
     */
    private function listLoadsChecklistsInOneQuery(): void
    {
        [$pdo] = $this->serviceWithSeedData('dp', 'paid', 50000000, 0);
        $insert = $pdo->prepare("INSERT INTO transactions
            (id, transaction_code, buyer_user_id, seller_user_id, car_id, car_price, payment_type,
             dp_amount, remaining_amount, transaction_status, midtrans_order_id, midtrans_token,
             midtrans_redirect_url, expires_at, paid_at, created_at, updated_at, deleted_at)
            VALUES
            (:id, :code, 1, 2, 10, 150000000, 'dp', 50000000, 0, 'paid', NULL, NULL, NULL, NULL, NULL, :created_at, NULL, NULL)");
        $insert->execute(['id' => 2, 'code' => 'TRX-002', 'created_at' => '2026-01-02 00:00:00']);
        $insert->execute(['id' => 3, 'code' => 'TRX-003', 'created_at' => '2026-01-03 00:00:00']);
        $this->markChecklistComplete($pdo);
        $pdo->exec("INSERT INTO transaction_fulfillment_checklist_items
            (transaction_id, checklist_key, label, is_required, is_completed, completed_at,
             completed_by_user_id, notes, sort_order, created_at, updated_at)
            VALUES
            (2, 'unit_final_check', 'unit_final_check', 1, 1, '2026-01-02 02:00:00', 2, 'Ban diganti', 30, '2026-01-02 00:00:00', '2026-01-02 02:00:00')");

        $repository = new class($pdo) extends TransactionRepository {
            public int $singleCalls = 0;
            public int $batchCalls = 0;

            public function listFulfillmentChecklistItems(int $transactionId): array
            {
                $this->singleCalls++;

                return parent::listFulfillmentChecklistItems($transactionId);
            }

            public function listFulfillmentChecklistItemsForTransactions(array $transactionIds): array
            {
                $this->batchCalls++;

                return parent::listFulfillmentChecklistItemsForTransactions($transactionIds);
            }
        };
        $service = new TransactionService(
            $pdo,
            $repository,
            new PaymentLogService(new PaymentLogRepository($pdo)),
            new FakeTransactionPaymentProvider(),
            new FakeTransactionAffiliateService(),
            new FakeTransactionStorageService()
        );
        $seller = ['id' => 2, 'role' => 'seller'];

        $list = $service->list($seller, ['limit' => 10, 'page' => 1]);
        $this->assertSame(3, count($list['transactions']));
        $this->assertSame(1, $repository->batchCalls);
        $this->assertSame(0, $repository->singleCalls);

        $completedByTransaction = [];
        foreach ($list['transactions'] as $transaction) {
            $detail = $service->detail($seller, (int) $transaction['id']);
            $this->assertSame($detail['fulfillment_checklist'], $transaction['fulfillment_checklist']);
            $completedByTransaction[(int) $transaction['id']] = count(array_filter(
                $transaction['fulfillment_checklist'],
                static fn (array $item): bool => ! empty($item['is_completed'])
            ));
        }
        $this->assertSame([1 => 5, 2 => 1, 3 => 0], [1 => $completedByTransaction[1], 2 => $completedByTransaction[2], 3 => $completedByTransaction[3]]);
        $this->assertSame([], $repository->listFulfillmentChecklistItemsForTransactions([]));
    }

    private function genericStatusCannotSetPaymentPaid(): void
    {
        foreach (['dp_paid', 'paid'] as $targetStatus) {
            foreach ([['id' => 9, 'role' => 'admin'], ['id' => 2, 'role' => 'seller']] as $user) {
                [$pdo, $service] = $this->serviceWithSeedData('dp', 'pending_payment', 50000000, 100000000);

                try {
                    $service->updateStatus($user, 1, ['transaction_status' => $targetStatus]);
                    throw new \RuntimeException('A generic status update must not confirm payment.');
                } catch (ValidationException $exception) {
                    $message = (string) ($exception->errors()['transaction_status'] ?? '');
                    $this->assertTrue(strpos($message, 'endpoint konfirmasi pembayaran') !== false);
                }

                $row = $pdo->query('SELECT transaction_status, remaining_amount, paid_at FROM transactions WHERE id = 1')->fetch();
                $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();
                $this->assertSame('pending_payment', $row['transaction_status']);
                $this->assertSame(100000000, (int) $row['remaining_amount']);
                $this->assertSame(null, $row['paid_at']);
                $this->assertSame('published', $car['listing_status']);
                $this->assertSame(null, FakeTransactionAffiliateService::$lastAccruedTransaction);
            }
        }
    }

    private function providerSettlementSyncsFullPayment(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(
            'full',
            'pending_payment',
            null,
            0,
            new StatusTransactionPaymentProvider([
                'transaction_status' => 'settlement',
                'gross_amount' => '150000000.00',
                'payment_type' => 'bank_transfer',
                'transaction_id' => 'MID-001',
            ]),
            'ORDER-TRX-001'
        );

        $result = $service->syncPaymentStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1);
        $transaction = $pdo->query('SELECT transaction_status, paid_at FROM transactions WHERE id = 1')->fetch();
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();
        $log = $pdo->query('SELECT provider_order_id, transaction_status, payload_response_json FROM transaction_payment_logs WHERE transaction_id = 1')->fetch();

        $this->assertSame('paid', $transaction['transaction_status']);
        $this->assertNotNull($transaction['paid_at']);
        $this->assertSame('sold', $car['listing_status']);
        $this->assertSame('paid', $result['transaction_status']);
        $this->assertSame('ORDER-TRX-001', $log['provider_order_id']);
        $this->assertSame('settlement', $log['transaction_status']);
        $this->assertSame('settlement', json_decode((string) $log['payload_response_json'], true)['transaction_status']);
    }

    private function providerSettlementSyncsDpPayment(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(
            'dp',
            'pending_payment',
            50000000,
            100000000,
            new StatusTransactionPaymentProvider([
                'transaction_status' => 'settlement',
                'gross_amount' => '50000000.00',
                'payment_type' => 'bank_transfer',
                'transaction_id' => 'MID-002',
            ]),
            'ORDER-TRX-002'
        );

        $result = $service->syncPaymentStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1);
        $transaction = $pdo->query('SELECT transaction_status, remaining_amount, paid_at FROM transactions WHERE id = 1')->fetch();
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();

        $this->assertSame('dp_paid', $transaction['transaction_status']);
        $this->assertSame(100000000, (int) $transaction['remaining_amount']);
        $this->assertNotNull($transaction['paid_at']);
        // Booking Fee dibayar: mobil Dipesan, komisi baru terbit saat pelunasan.
        $this->assertSame('reserved', $car['listing_status']);
        $this->assertSame('dp_paid', $result['transaction_status']);
        $this->assertNull(FakeTransactionAffiliateService::$lastAccruedTransaction);
    }

    private function providerCaptureRequiresAcceptedFraudStatusWhenPresent(): void
    {
        foreach ([['accept', 'paid'], [null, 'pending_payment'], ['challenge', 'pending_payment'], ['deny', 'pending_payment']] as [$fraudStatus, $expectedStatus]) {
            $providerPayload = [
                'transaction_status' => 'capture',
                'gross_amount' => '150000000.00',
                'payment_type' => 'bank_transfer',
                'transaction_id' => 'MID-CAPTURE-' . ($fraudStatus ?? 'absent'),
            ];
            if ($fraudStatus !== null) {
                $providerPayload['fraud_status'] = $fraudStatus;
            }

            [$pdo, $service] = $this->serviceWithSeedData(
                'full',
                'pending_payment',
                null,
                0,
                new StatusTransactionPaymentProvider($providerPayload),
                'ORDER-CAPTURE-FRAUD'
            );

            $service->syncPaymentStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1);
            $transaction = $pdo->query('SELECT transaction_status, paid_at FROM transactions WHERE id = 1')->fetch();
            $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();

            $this->assertSame($expectedStatus, $transaction['transaction_status']);
            $this->assertSame($expectedStatus === 'paid', $transaction['paid_at'] !== null);
            $this->assertSame($expectedStatus === 'paid' ? 'sold' : 'published', $car['listing_status']);
            $this->assertSame(
                $expectedStatus === 'paid' ? 'paid' : null,
                FakeTransactionAffiliateService::$lastAccruedTransaction['transaction_status'] ?? null
            );
        }
    }

    private function providerPendingSyncKeepsTransactionPending(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(
            'full',
            'pending_payment',
            null,
            0,
            new StatusTransactionPaymentProvider([
                'transaction_status' => 'pending',
                'gross_amount' => '150000000.00',
                'payment_type' => 'bank_transfer',
            ]),
            'ORDER-TRX-003'
        );

        $service->syncPaymentStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1);
        $transaction = $pdo->query('SELECT transaction_status, paid_at FROM transactions WHERE id = 1')->fetch();
        $log = $pdo->query('SELECT transaction_status FROM transaction_payment_logs WHERE transaction_id = 1')->fetch();

        $this->assertSame('pending_payment', $transaction['transaction_status']);
        $this->assertSame(null, $transaction['paid_at']);
        $this->assertSame('pending', $log['transaction_status']);
    }

    private function providerSyncFailureKeepsTransactionPending(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(
            'full',
            'pending_payment',
            null,
            0,
            new FailingTransactionPaymentProvider(),
            'ORDER-FAIL'
        );

        $this->expectException(PaymentProviderException::class, static function () use ($service): void {
            $service->syncPaymentStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1);
        });

        $transaction = $pdo->query('SELECT transaction_status, paid_at FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('pending_payment', $transaction['transaction_status']);
        $this->assertSame(null, $transaction['paid_at']);
    }

    private function fullPaymentTransactionCannotBecomeDpPaid(): void
    {
        [, $service] = $this->serviceWithSeedData('full', 'pending_payment', null, 0);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->updateStatus(['id' => 9, 'role' => 'admin'], 1, [
                'transaction_status' => 'dp_paid',
            ]);
        }, 'transaction_status');
    }

    private function sellerCanViewDetailButCannotCreateCompletionPayment(): void
    {
        [, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $detail = $service->detail(['id' => 2, 'role' => 'seller'], 1);

        $this->assertSame(2, $detail['seller_user_id']);

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->completePayment(['id' => 2, 'role' => 'seller'], 1, [
                'payment_method' => 'bca_va',
            ]);
        });
    }

    /**
     * Pelunasan di aplikasi terbuka setelah Booking Fee dibayar. Midtrans
     * gagal membuat tagihan: transaksi tetap menunggu pelunasan.
     */
    private function dpPaidCompletionPaymentFailureKeepsBookingFee(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(
            'dp',
            'dp_paid',
            50000000,
            100000000,
            new FailingTransactionPaymentProvider()
        );

        $this->expectException(PaymentProviderException::class, static function () use ($service): void {
            $service->completePayment(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, [
                'payment_method' => 'bca_va',
            ]);
        });

        $row = $pdo->query('SELECT transaction_status, remaining_amount, completion_paid_at FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('dp_paid', $row['transaction_status']);
        $this->assertSame(100000000, (int) $row['remaining_amount']);
        $this->assertNull($row['completion_paid_at']);
        $operation = $pdo->query("SELECT operation_status FROM transaction_payment_operations WHERE operation_type = 'completion_session'")->fetch();
        $this->assertSame('unknown', $operation['operation_status']);
    }

    private function sellerCannotMarkTransactionCompleted(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('full', 'paid', null, 0);
        $this->markChecklistComplete($pdo);

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->updateStatus(['id' => 2, 'role' => 'seller'], 1, [
                'transaction_status' => 'completed',
            ]);
        });
    }

    /** Transaksi selesai hanya lewat "Unit sudah diserahkan" oleh showroom. */
    private function buyerCannotCompleteTransactionAnymore(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('full', 'paid', null, 0);
        $this->markChecklistComplete($pdo);

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->updateStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, [
                'transaction_status' => 'completed',
            ]);
        });
        $row = $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('paid', $row['transaction_status']);
    }

    private function dpPaidCannotBeMarkedCompleted(): void
    {
        [, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->updateStatus(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, [
                'transaction_status' => 'completed',
            ]);
        });
        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->markDelivered(['id' => 2, 'role' => 'seller'], 1, ['delivered_at' => date('Y-m-d'), 'delivery_note' => '']);
        }, 'transaction_status');
    }

    private function completionPayload(array $overrides = []): array
    {
        return array_merge([
            'completion_method' => 'credit',
            'completion_amount' => 100000000,
            'completion_paid_at' => date('Y-m-d'),
            'completion_note' => 'Leasing ACC',
        ], $overrides);
    }

    private function showroomRecordsCompletionAndCommissionAccrues(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);
        $pdo->exec("UPDATE cars SET listing_status = 'reserved' WHERE id = 10");

        $result = $service->recordCompletion(['id' => 2, 'role' => 'seller'], 1, $this->completionPayload());
        $row = $pdo->query('SELECT * FROM transactions WHERE id = 1')->fetch();
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();
        $log = $pdo->query("SELECT provider_name, payment_method, transaction_status, gross_amount FROM transaction_payment_logs WHERE transaction_id = 1")->fetch();

        $this->assertSame('paid', $row['transaction_status']);
        $this->assertSame(0, (int) $row['remaining_amount']);
        $this->assertSame('credit', $row['completion_method']);
        $this->assertSame(100000000, (int) $row['completion_amount']);
        $this->assertSame(date('Y-m-d') . ' 00:00:00', $row['completion_paid_at']);
        $this->assertSame('Leasing ACC', $row['completion_note']);
        $this->assertSame(2, (int) $row['completion_recorded_by']);
        $this->assertSame('sold', $car['listing_status']);
        $this->assertSame('paid', FakeTransactionAffiliateService::$lastAccruedTransaction['transaction_status'] ?? null);
        $this->assertSame(['showroom', 'completion_credit', 'completion_recorded', 100000000], [
            $log['provider_name'], $log['payment_method'], $log['transaction_status'], (int) $log['gross_amount'],
        ]);
        $this->assertSame('credit', $result['completion']['method'] ?? null);
        $this->assertNull($result['delivery']);

        // Dicatat dua kali: ditolak, data pertama tetap.
        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->recordCompletion(['id' => 2, 'role' => 'seller'], 1, [
                'completion_method' => 'cash',
                'completion_amount' => 5,
                'completion_paid_at' => date('Y-m-d'),
                'completion_note' => '',
            ]);
        }, 'transaction_status');
    }

    private function completionRejectsBuyerFutureDateAndWrongStatus(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);
        $pdo->exec("UPDATE transactions SET paid_at = '2026-01-10 09:00:00' WHERE id = 1");

        $this->expectException(ForbiddenException::class, function () use ($service): void {
            $service->recordCompletion(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, $this->completionPayload());
        });
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->recordCompletion(['id' => 2, 'role' => 'seller'], 1, $this->completionPayload([
                'completion_paid_at' => date('Y-m-d', strtotime('+2 days')),
            ]));
        }, 'completion_paid_at');
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->recordCompletion(['id' => 2, 'role' => 'seller'], 1, $this->completionPayload([
                'completion_paid_at' => '2026-01-09',
            ]));
        }, 'completion_paid_at');
        $row = $pdo->query('SELECT transaction_status, completion_paid_at FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('dp_paid', $row['transaction_status']);
        $this->assertNull($row['completion_paid_at']);

        [, $pendingService] = $this->serviceWithSeedData('dp', 'pending_payment', 50000000, 100000000);
        $this->expectException(ValidationException::class, function () use ($pendingService): void {
            $pendingService->recordCompletion(['id' => 2, 'role' => 'seller'], 1, $this->completionPayload());
        }, 'transaction_status');
    }

    private function showroomMarksUnitDelivered(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);
        $service->recordCompletion(['id' => 2, 'role' => 'seller'], 1, $this->completionPayload());

        $result = $service->markDelivered(['id' => 2, 'role' => 'seller'], 1, [
            'delivered_at' => date('Y-m-d'),
            'delivery_note' => 'Diserahkan di showroom',
            'photo' => null,
        ]);
        $row = $pdo->query('SELECT transaction_status, delivered_at, delivery_note, delivery_photo_path, delivered_by FROM transactions WHERE id = 1')->fetch();

        $this->assertSame('completed', $row['transaction_status']);
        $this->assertSame(date('Y-m-d') . ' 00:00:00', $row['delivered_at']);
        $this->assertSame('Diserahkan di showroom', $row['delivery_note']);
        $this->assertNull($row['delivery_photo_path']);
        $this->assertSame(2, (int) $row['delivered_by']);
        $this->assertSame('completed', $result['transaction_status']);
        $this->assertNull($result['delivery']['photo_path'] ?? null);

        // Retur ditolak setelah unit diserahkan.
        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->returnTransaction(['id' => 2, 'role' => 'seller'], 1, ['return_reason' => 'Buyer berubah pikiran.']);
        }, 'transaction_status');
    }

    private function paidTransactionCanBeReturnedBeforeDelivery(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);
        $service->recordCompletion(['id' => 2, 'role' => 'seller'], 1, $this->completionPayload());

        $result = $service->returnTransaction(['id' => 2, 'role' => 'seller'], 1, ['return_reason' => 'Leasing batal cair.']);
        $row = $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetch();
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();

        $this->assertSame('returned', $row['transaction_status']);
        $this->assertSame('returned', $result['transaction_status']);
        $this->assertSame('published', $car['listing_status']);
    }

    private function deliveryNeedsCompletionFirst(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->markDelivered(['id' => 2, 'role' => 'seller'], 1, ['delivered_at' => date('Y-m-d'), 'delivery_note' => '']);
        }, 'transaction_status');
        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->markDelivered(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, ['delivered_at' => date('Y-m-d'), 'delivery_note' => '']);
        });
        $row = $pdo->query('SELECT transaction_status, delivered_at FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('dp_paid', $row['transaction_status']);
        $this->assertNull($row['delivered_at']);
    }

    private function dpPaidCannotUpdateFulfillmentChecklist(): void
    {
        [, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->updateFulfillmentChecklist(['id' => 2, 'role' => 'seller'], 1, [
                'items' => [],
            ]);
        }, 'transaction_status');
    }

    private function dpPaidCannotBePromotedToPaid(): void
    {
        [, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->updateStatus(['id' => 9, 'role' => 'admin'], 1, [
                'transaction_status' => 'paid',
            ]);
        }, 'transaction_status');
    }

    private function buyerCanCancelDpPaidTransactionWithRefundAccount(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);
        $pdo->exec("UPDATE cars SET listing_status = 'reserved' WHERE id = 10");

        $result = $service->cancel(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, [
            'refund_bank_name' => 'BCA',
            'refund_account_number' => '1234567890',
            'refund_account_name' => 'Buyer',
            'cancel_reason' => 'Berubah pikiran',
        ]);

        $transaction = $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetch();
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();
        $log = $pdo->query('SELECT provider_name, transaction_status, gross_amount, payload_request_json FROM transaction_payment_logs WHERE transaction_id = 1')->fetch();
        $payload = json_decode((string) $log['payload_request_json'], true);

        $this->assertSame('cancelled', $transaction['transaction_status']);
        $this->assertSame('published', $car['listing_status']);
        $this->assertSame('cancelled', $result['transaction_status']);
        $this->assertSame('internal', $log['provider_name']);
        $this->assertSame('refund_requested', $log['transaction_status']);
        $this->assertSame(45000000, (int) $log['gross_amount']);
        $this->assertSame(10, (int) $payload['refund_deduction_percent']);
    }

    private function buyerCannotCancelDpPaidTransactionWithoutRefundAccount(): void
    {
        [, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->cancel(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, [
                'refund_bank_name' => 'BCA',
            ]);
        }, 'refund_account_number');
    }

    private function sellerCanCancelDpPaidTransactionAndPublishListing(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);
        $pdo->exec("UPDATE cars SET listing_status = 'reserved' WHERE id = 10");

        $result = $service->cancel(['id' => 2, 'role' => 'seller'], 1, [
            'cancel_reason' => 'Unit tidak tersedia',
        ]);

        $transaction = $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetch();
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();

        $this->assertSame('cancelled', $transaction['transaction_status']);
        $this->assertSame('published', $car['listing_status']);
        $this->assertSame('cancelled', $result['transaction_status']);
    }

    private function paidTransactionCannotBeCancelled(): void
    {
        [, $service] = $this->serviceWithSeedData('full', 'paid', null, 0);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->cancel(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], 1, [
                'cancel_reason' => 'Berubah pikiran',
            ]);
        }, 'transaction_status');
    }

    private function genericStatusUpdateCannotCancelTransaction(): void
    {
        [, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->updateStatus(['id' => 2, 'role' => 'seller'], 1, [
                'transaction_status' => 'cancelled',
            ]);
        }, 'transaction_status');
    }

    private function markChecklistComplete(\PDO $pdo): void
    {
        foreach (['vehicle_documents', 'invoice_receipt', 'unit_final_check', 'handover_schedule', 'handover_done'] as $index => $key) {
            $stmt = $pdo->prepare("INSERT INTO transaction_fulfillment_checklist_items
                (transaction_id, checklist_key, label, is_required, is_completed, completed_at,
                 completed_by_user_id, notes, sort_order, created_at, updated_at)
                VALUES
                (1, :checklist_key, :label, 1, 1, '2026-01-01 01:00:00',
                 2, NULL, :sort_order, '2026-01-01 00:00:00', '2026-01-01 01:00:00')");
            $stmt->execute([
                'checklist_key' => $key,
                'label' => $key,
                'sort_order' => ($index + 1) * 10,
            ]);
        }
    }

    protected function serviceWithSeedData(
        string $paymentType,
        string $status,
        ?int $dpAmount,
        int $remainingAmount,
        ?PaymentProviderInterface $paymentProvider = null,
        ?string $providerOrderId = null
    ): array
    {
        $pdo = $this->sqlite();
        $this->createTables($pdo);
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved, deleted_at) VALUES
            (1, 'buyer', 'Buyer', 'buyer@example.test', 'active', 1, NULL),
            (2, 'seller', 'Seller', 'seller@example.test', 'active', 1, NULL)");
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status, brand_name, model_name, deleted_at)
            VALUES (10, 2, 1, 'published', 'Toyota', 'Avanza', NULL)");

        $stmt = $pdo->prepare("INSERT INTO transactions
            (id, transaction_code, buyer_user_id, seller_user_id, car_id, car_price, payment_type,
             dp_amount, remaining_amount, transaction_status, midtrans_order_id, midtrans_token,
             midtrans_redirect_url, expires_at, paid_at, created_at, updated_at, deleted_at)
            VALUES
            (1, 'TRX-001', 1, 2, 10, 150000000, :payment_type, :dp_amount, :remaining_amount,
             :transaction_status, :midtrans_order_id, NULL, NULL, NULL, NULL, '2026-01-01 00:00:00', NULL, NULL)");
        $stmt->execute([
            'payment_type' => $paymentType,
            'dp_amount' => $dpAmount,
            'remaining_amount' => $remainingAmount,
            'transaction_status' => $status,
            'midtrans_order_id' => $providerOrderId,
        ]);

        $service = new TransactionService(
            $pdo,
            new TransactionRepository($pdo),
            new PaymentLogService(new PaymentLogRepository($pdo)),
            $paymentProvider ?? new FakeTransactionPaymentProvider(),
            new FakeTransactionAffiliateService(),
            new FakeTransactionStorageService()
        );

        return [$pdo, $service];
    }

    protected function createTables(\PDO $pdo): void
    {
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY,
            role TEXT,
            name TEXT,
            email TEXT,
            account_status TEXT,
            is_approved INTEGER,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE cars (
            id INTEGER PRIMARY KEY,
            seller_user_id INTEGER,
            showroom_id INTEGER NULL,
            sub_model_name TEXT NULL, registration_date TEXT NULL, mileage_km INTEGER NULL,
            listing_status TEXT,
            brand_name TEXT,
            model_name TEXT,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE car_images (
            id INTEGER PRIMARY KEY,
            car_id INTEGER,
            file_path TEXT,
            is_cover INTEGER,
            sort_order INTEGER,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY,
            transaction_code TEXT,
            buyer_user_id INTEGER,
            seller_user_id INTEGER,
            car_id INTEGER,
            car_price INTEGER,
            payment_type TEXT,
            payment_method TEXT NULL,
            dp_amount INTEGER NULL,
            remaining_amount INTEGER NULL,
            transaction_status TEXT,
            affiliate_id INTEGER NULL,
            affiliate_referral_code_snapshot TEXT NULL,
            midtrans_order_id TEXT NULL,
            midtrans_token TEXT NULL,
            midtrans_redirect_url TEXT NULL,
            expires_at TEXT NULL,
            paid_at TEXT NULL,
            returned_at TEXT NULL,
            return_reason TEXT NULL,

            completion_method TEXT NULL,

            completion_amount INTEGER NULL,

            completion_paid_at TEXT NULL,

            completion_note TEXT NULL,

            completion_recorded_by INTEGER NULL,
            completion_channel TEXT NULL,
            completion_payment_method TEXT NULL,
            completion_reference TEXT NULL,
            completion_transfer_proof_path TEXT NULL,
            completion_transfer_note TEXT NULL,
            completion_transfer_submitted_at TEXT NULL,
            completion_transfer_rejected_at TEXT NULL,
            completion_transfer_rejected_reason TEXT NULL,

            delivered_at TEXT NULL,

            delivery_note TEXT NULL,

            delivery_photo_path TEXT NULL,

            delivered_by INTEGER NULL,
            manual_transfer_proof_path TEXT NULL,
            manual_transfer_note TEXT NULL,
            manual_transfer_submitted_at TEXT NULL,
            manual_transfer_confirmed_at TEXT NULL,
            manual_transfer_confirmed_by INTEGER NULL,
            manual_transfer_rejected_at TEXT NULL,
            manual_transfer_rejected_reason TEXT NULL,
            created_at TEXT,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE transaction_payment_logs (
            id INTEGER PRIMARY KEY,
            transaction_id INTEGER,
            provider_name TEXT,
            provider_order_id TEXT NULL,
            provider_transaction_id TEXT NULL,
            payment_method TEXT NULL,
            transaction_status TEXT NULL,
            gross_amount INTEGER NULL,
            payload_request_json TEXT NULL,
            payload_response_json TEXT NULL,
            payload_callback_json TEXT NULL,
            logged_at TEXT,
            created_at TEXT
        )');
        $pdo->exec('CREATE TABLE transaction_payment_operations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_id INTEGER NOT NULL,
            parent_operation_id INTEGER NULL,
            operation_key TEXT NOT NULL,
            operation_type TEXT NOT NULL,
            provider_order_id TEXT NULL,
            payment_method TEXT NULL,
            gross_amount INTEGER NULL,
            idempotency_key TEXT NULL,
            operation_status TEXT NOT NULL,
            provider_status TEXT NULL,
            fence INTEGER NOT NULL DEFAULT 0,
            lease_token TEXT NULL,
            lease_expires_at TEXT NULL,
            first_attempt_at TEXT NULL,
            request_payload_json TEXT NULL,
            response_payload_json TEXT NULL,
            error_payload_json TEXT NULL,
            late_success_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NULL,
            completed_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY,
            name TEXT NULL,
            bank_account_number TEXT NULL,
            bank_type TEXT NULL,
            bank_account_name TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY,
            user_id INTEGER,
            seller_user_id INTEGER,
            referral_code TEXT,
            status TEXT
        )');
        $pdo->exec('CREATE TABLE transaction_fulfillment_checklist_items (
            id INTEGER PRIMARY KEY,
            transaction_id INTEGER,
            checklist_key TEXT,
            label TEXT,
            is_required INTEGER,
            is_completed INTEGER,
            completed_at TEXT NULL,
            completed_by_user_id INTEGER NULL,
            notes TEXT NULL,
            sort_order INTEGER,
            created_at TEXT,
            updated_at TEXT NULL
        )');
    }
}

class FakeTransactionAffiliateService extends AffiliateService
{
    public static $lastAccruedTransaction = null;

    public function __construct()
    {
        self::$lastAccruedTransaction = null;
    }

    public function resolveTransactionAttribution(string $referralCode, int $sellerUserId): array
    {
        return [];
    }

    public function accrueCommissionForPaidTransaction(array $transaction): ?array
    {
        self::$lastAccruedTransaction = $transaction;

        return null;
    }

    public function voidCommissionForReturnedTransaction(array $transaction, string $reason): ?array
    {
        return null;
    }
}

class FakeTransactionStorageService implements StorageServiceInterface
{
    public function storeUploadedFile(array $file, string $directory): array
    {
        return [
            'file_path' => '/storage/uploads/' . $directory . '/fake.jpg',
            'storage_path' => $directory . '/fake.jpg',
            'file_name' => 'fake.jpg',
        ];
    }

    public function read(string $relativePath): ?string
    {
        return null;
    }

    public function delete(string $relativePath): bool
    {
        return true;
    }
}

class FakeTransactionPaymentProvider implements PaymentProviderInterface
{
    public function createInitialPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        return [];
    }

    public function createCompletionPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        return [];
    }

    public function checkStatus(string $providerOrderId): array
    {
        return [];
    }

    public function cancelPending(string $providerOrderId, ?string $idempotencyKey = null): array
    {
        return [];
    }
}

class StatusTransactionPaymentProvider implements PaymentProviderInterface
{
    private array $status;

    public function __construct(array $status)
    {
        $this->status = $status;
    }

    public function createInitialPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        return [];
    }

    public function createCompletionPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        return [];
    }

    public function checkStatus(string $providerOrderId): array
    {
        return array_merge(['order_id' => $providerOrderId], $this->status);
    }

    public function cancelPending(string $providerOrderId, ?string $idempotencyKey = null): array
    {
        return array_merge(['order_id' => $providerOrderId], $this->status);
    }
}

class FailingTransactionPaymentProvider implements PaymentProviderInterface
{
    public function createInitialPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        throw $this->failure($paymentMethod);
    }

    public function createCompletionPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        throw $this->failure($paymentMethod);
    }

    public function checkStatus(string $providerOrderId): array
    {
        throw $this->failure('');
    }

    public function cancelPending(string $providerOrderId, ?string $idempotencyKey = null): array
    {
        throw $this->failure('');
    }

    private function failure(string $paymentMethod): PaymentProviderException
    {
        return new PaymentProviderException('Provider failed.', [
            'provider_name' => 'midtrans',
            'provider_order_id' => 'ORDER-FAIL',
            'provider_transaction_id' => null,
            'payment_method' => $paymentMethod,
            'transaction_status' => 'create_session_failed',
            'gross_amount' => 100000000,
            'payload_request' => ['order_id' => 'ORDER-FAIL'],
            'payload_response' => ['error' => 'Provider failed.'],
        ]);
    }
}
