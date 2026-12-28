<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\PaymentProviderInterface;

// Kelas induk (fixture SQLite) dimuat lebih dulu: berkas tes dimuat urut abjad.
require_once __DIR__ . '/TransactionStatusTransitionTest.php';

/**
 * Tahap 2 alur pelunasan: pembeli melunasi sisa harga di aplikasi (VA
 * Midtrans atau transfer manual ke rekening showroom) setelah Booking Fee.
 */
class CompletionPaymentTest extends TransactionStatusTransitionTest
{
    private const BUYER = ['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1, 'name' => 'Buyer'];

    private const SELLER = ['id' => 2, 'role' => 'seller'];

    public function run(): void
    {
        $this->buyerPaysCompletionByVirtualAccount();
        $this->completionPaymentRejectsNonVaAndWrongStates();
        $this->activeBillKeepsItsBankUntilCancelled();
        $this->expiredBillAllowsANewOne();
        $this->providerExpiryKeepsBookingFee();
        $this->showroomRecordingCancelsTheActiveBill();
        $this->showroomRecordingFindsTheBillAlreadyPaid();
        $this->unconfirmedCancelBlocksShowroomRecording();
        $this->manualTransferProofIsConfirmedByShowroom();
        $this->manualTransferProofCanBeRejectedAndResent();
        $this->proofAndVirtualAccountExcludeEachOther();
        $this->offlineBookingFeeCanBeSettledInApp();
        $this->providerOrderIdsFitMidtransLimit();
    }

    /**
     * Midtrans menolak order_id lebih dari 50 karakter (2026-12-28: VA
     * pelunasan selalu gagal karena order pelunasan 53 karakter). Kode
     * transaksi asli selalu 26 karakter, jadi diuji dengan panjang itu.
     */
    private function providerOrderIdsFitMidtransLimit(): void
    {
        [, $service] = $this->dpPaidService(new CompletionFakePaymentProvider());
        $build = new \ReflectionMethod($service, 'newProviderOrderId');
        $build->setAccessible(true);
        $transaction = ['id' => 99, 'transaction_code' => 'TRX-20261228-230217-B852E8'];

        $completion = $build->invoke($service, 'completion_session', $transaction);
        $this->assertTrue(strlen($completion) <= 50, 'Order pelunasan muat batas Midtrans: ' . $completion);
        $this->assertTrue(strncmp($completion, 'PELUNASAN-TRX-20261228-230217-B852E8-', 37) === 0, $completion);
        $this->assertTrue(strlen($completion) - 37 >= 8, 'Akhiran acak order pelunasan cukup panjang.');
        $this->assertTrue($completion !== $build->invoke($service, 'completion_session', $transaction), 'Order pelunasan tidak berulang.');

        $initial = $build->invoke($service, 'initial_session', $transaction);
        $this->assertSame(49, strlen($initial), 'Order Booking Fee tetap 49 karakter seperti sebelumnya.');
        $this->assertTrue(strncmp($initial, 'ORDER-TRX-20261228-230217-B852E8-', 33) === 0, $initial);
    }

    private function buyerPaysCompletionByVirtualAccount(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [$pdo, $service] = $this->dpPaidService($provider);

        $created = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);
        $orderId = $created['payment_session']['provider_order_id'];
        $this->assertTrue(strncmp($orderId, 'PELUNASAN-TRX-001-', 18) === 0, 'Order pelunasan memakai awalan PELUNASAN.');
        $this->assertSame(100000000, (int) $created['payment_session']['gross_amount']);
        $this->assertSame('dp_paid', $created['transaction_status']);
        $session = $created['completion_payment']['session'];
        $this->assertSame('pending', $session['status']);
        $this->assertSame('bca_va', $session['payment_method']);
        $this->assertSame('8800100', $session['payment_data']['va_number']);
        $this->assertNotNull($session['expires_at']);
        $this->assertNull($created['payment_instruction'], 'Instruksi Booking Fee tidak memakai tagihan pelunasan.');

        $provider->settle($orderId);
        $synced = $service->syncPaymentStatus(self::BUYER, 1);
        $this->assertSame('paid', $synced['transaction_status']);
        $this->assertSame('cash', $synced['completion']['method']);
        $this->assertSame(100000000, $synced['completion']['amount']);
        $this->assertSame('midtrans', $synced['completion']['channel']);
        $this->assertSame('bca_va', $synced['completion']['payment_method']);
        $row = $pdo->query('SELECT completion_reference, remaining_amount FROM transactions WHERE id = 1')->fetch();
        $this->assertSame($orderId, $row['completion_reference']);
        $this->assertSame('sold', $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetchColumn());
        $this->assertNotNull(FakeTransactionAffiliateService::$lastAccruedTransaction, 'Komisi Marketing tercatat saat pelunasan.');

        // Callback yang sama datang lagi: tidak ada perubahan, tidak ada tinjau refund.
        $service->handleProviderCallback($provider->checkStatus($orderId));
        $this->assertSame(0, $this->refundReviews($pdo));
    }

    private function completionPaymentRejectsNonVaAndWrongStates(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [, $service] = $this->dpPaidService($provider);
        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->completePayment(self::BUYER, 1, ['payment_method' => 'qris']);
        }, 'payment_method');

        foreach ([['dp', 'pending_payment', 'transaction_status'], ['dp', 'paid', 'transaction_status'], ['full', 'dp_paid', 'payment_type']] as [$type, $status, $key]) {
            $provider = new CompletionFakePaymentProvider();
            [, $service] = $this->serviceWithSeedData($type, $status, 50000000, 100000000, $provider);
            $this->expectException(ValidationException::class, static function () use ($service): void {
                $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);
            }, $key);
            $this->assertSame([], $provider->created);
        }

        [, $service] = $this->dpPaidService(new CompletionFakePaymentProvider());
        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->completePayment(self::SELLER, 1, ['payment_method' => 'bca_va']);
        });
    }

    private function activeBillKeepsItsBankUntilCancelled(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [$pdo, $service] = $this->dpPaidService($provider);

        $first = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);
        $orderId = $first['payment_session']['provider_order_id'];
        $again = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);
        $this->assertSame($orderId, $again['payment_session']['provider_order_id'], 'Bank sama: tagihan lama dipakai lagi.');
        $this->assertSame(1, count($provider->created));

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->completePayment(self::BUYER, 1, ['payment_method' => 'bni_va']);
        }, 'payment_method');

        $cancelled = $service->cancelCompletionPayment(self::BUYER, 1);
        $this->assertSame([$orderId], $provider->cancelled);
        $this->assertSame('dp_paid', $cancelled['transaction_status']);
        $this->assertSame('ended', $cancelled['completion_payment']['session']['status']);

        $next = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bni_va']);
        $this->assertTrue($next['payment_session']['provider_order_id'] !== $orderId);
        $this->assertSame(2, count($provider->created));

        $this->expectException(ValidationException::class, static function () use ($service): void {
            // Tagihan BNI dibatalkan, lalu tidak ada lagi yang bisa dibatalkan.
            $service->cancelCompletionPayment(self::BUYER, 1);
            $service->cancelCompletionPayment(self::BUYER, 1);
        }, 'payment_method');
        $this->assertSame('dp_paid', $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetchColumn());
    }

    private function expiredBillAllowsANewOne(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [$pdo, $service] = $this->dpPaidService($provider);
        $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);

        $stmt = $pdo->query("SELECT id, response_payload_json FROM transaction_payment_operations WHERE operation_type = 'completion_session'");
        $operation = $stmt->fetch();
        $response = json_decode($operation['response_payload_json'], true);
        $response['expires_at'] = date('Y-m-d H:i:s', time() - 60);
        $update = $pdo->prepare('UPDATE transaction_payment_operations SET response_payload_json = :json WHERE id = :id');
        $update->execute(['json' => json_encode($response), 'id' => $operation['id']]);

        $detail = $service->detail(self::BUYER, 1);
        $this->assertSame('ended', $detail['completion_payment']['session']['status']);
        $service->completePayment(self::BUYER, 1, ['payment_method' => 'bri_va']);
        $this->assertSame(2, count($provider->created));
        $this->assertSame([], $provider->cancelled, 'Tagihan yang sudah lewat waktunya tidak perlu dibatalkan.');
    }

    /** Midtrans melaporkan VA pelunasan kedaluwarsa/gagal: Booking Fee tetap, mobil tetap Dipesan. */
    private function providerExpiryKeepsBookingFee(): void
    {
        foreach (['expire', 'deny', 'failure'] as $status) {
            $provider = new CompletionFakePaymentProvider();
            [$pdo, $service] = $this->dpPaidService($provider);
            $orderId = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va'])['payment_session']['provider_order_id'];
            $provider->setStatus($orderId, $status);

            $service->handleProviderCallback($provider->checkStatus($orderId));
            $synced = $service->syncPaymentStatus(self::BUYER, 1);

            $this->assertSame('dp_paid', $synced['transaction_status'], $status . ': transaksi tetap menunggu pelunasan.');
            $this->assertSame('reserved', $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetchColumn());
            $this->assertNull($pdo->query('SELECT completion_paid_at FROM transactions WHERE id = 1')->fetchColumn());
            $this->assertSame(0, $this->refundReviews($pdo));
            $this->assertSame('ended', $synced['completion_payment']['session']['status'] ?? 'ended');

            $service->completePayment(self::BUYER, 1, ['payment_method' => 'bni_va']);
            $this->assertSame(2, count($provider->created), $status . ': tagihan baru boleh dibuat.');
        }
    }

    private function showroomRecordingCancelsTheActiveBill(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [$pdo, $service] = $this->dpPaidService($provider);
        $orderId = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va'])['payment_session']['provider_order_id'];

        $recorded = $service->recordCompletion(self::SELLER, 1, $this->completion());
        $this->assertSame([$orderId], $provider->cancelled);
        $this->assertSame('paid', $recorded['transaction_status']);
        $this->assertSame('showroom', $recorded['completion']['channel']);

        // Pembeli sempat membayar VA yang sudah dibatalkan: pembayaran ganda ditinjau untuk refund.
        $provider->settle($orderId);
        $service->handleProviderCallback($provider->checkStatus($orderId));
        $row = $pdo->query('SELECT transaction_status, completion_channel FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('paid', $row['transaction_status']);
        $this->assertSame('showroom', $row['completion_channel']);
        $this->assertSame(1, $this->refundReviews($pdo));
    }

    private function showroomRecordingFindsTheBillAlreadyPaid(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [$pdo, $service] = $this->dpPaidService($provider);
        $orderId = $service->completePayment(self::BUYER, 1, ['payment_method' => 'mandiri_va'])['payment_session']['provider_order_id'];
        $provider->settle($orderId);

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->recordCompletion(self::SELLER, 1, $this->completion());
        }, 'transaction_status');

        $row = $pdo->query('SELECT transaction_status, completion_channel, completion_payment_method FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('paid', $row['transaction_status']);
        $this->assertSame('midtrans', $row['completion_channel']);
        $this->assertSame('mandiri_va', $row['completion_payment_method']);
        $this->assertSame([], $provider->cancelled);
    }

    private function unconfirmedCancelBlocksShowroomRecording(): void
    {
        $provider = new CompletionFakePaymentProvider();
        $provider->cancelWorks = false;
        [$pdo, $service] = $this->dpPaidService($provider);
        $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->recordCompletion(self::SELLER, 1, $this->completion());
        }, 'payment_method');
        $this->assertSame('dp_paid', $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetchColumn());
        $this->assertNull($pdo->query('SELECT completion_paid_at FROM transactions WHERE id = 1')->fetchColumn());
    }

    private function manualTransferProofIsConfirmedByShowroom(): void
    {
        [$pdo, $service] = $this->dpPaidService(new CompletionFakePaymentProvider());

        $sent = $service->submitCompletionTransferProof(self::BUYER, 1, $this->proof('Transfer BCA a.n. Buyer'));
        $transfer = $sent['completion_payment']['transfer'];
        $this->assertSame('/api/transactions/1/completion-transfer/proof', $transfer['proof_path']);
        $this->assertSame('Transfer BCA a.n. Buyer', $transfer['note']);
        $this->assertSame('dp_paid', $sent['transaction_status']);
        $this->assertNull($sent['manual_transfer']['proof_path'], 'Bukti pelunasan terpisah dari bukti Booking Fee.');

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->submitCompletionTransferProof(self::BUYER, 1, $this->proof(''));
        }, 'proof');
        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->confirmCompletionTransfer(self::BUYER, 1);
        });

        $confirmed = $service->confirmCompletionTransfer(self::SELLER, 1);
        $this->assertSame('paid', $confirmed['transaction_status']);
        $this->assertSame('manual_transfer', $confirmed['completion']['channel']);
        $this->assertSame(100000000, $confirmed['completion']['amount']);
        $this->assertSame(2, $confirmed['completion']['recorded_by']);
        $this->assertSame('sold', $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetchColumn());
        $this->assertSame('completion_manual_transfer', $pdo->query("SELECT payment_method FROM transaction_payment_logs WHERE transaction_status = 'completion_recorded'")->fetchColumn());
    }

    private function manualTransferProofCanBeRejectedAndResent(): void
    {
        [$pdo, $service] = $this->dpPaidService(new CompletionFakePaymentProvider());
        $service->submitCompletionTransferProof(self::BUYER, 1, $this->proof(''));

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->rejectCompletionTransfer(self::SELLER, 1, ['reason' => '  ']);
        }, 'reason');

        $rejected = $service->rejectCompletionTransfer(self::SELLER, 1, ['reason' => 'Nominal kurang']);
        $this->assertNull($rejected['completion_payment']['transfer']['proof_path']);
        $this->assertSame('Nominal kurang', $rejected['completion_payment']['transfer']['rejected_reason']);
        $this->assertSame('dp_paid', $rejected['transaction_status']);

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->confirmCompletionTransfer(self::SELLER, 1);
        }, 'completion_transfer_proof_path');

        $resent = $service->submitCompletionTransferProof(self::BUYER, 1, $this->proof('Sudah ditambah'));
        $this->assertNull($resent['completion_payment']['transfer']['rejected_reason']);
        $this->assertSame('dp_paid', $pdo->query('SELECT transaction_status FROM transactions WHERE id = 1')->fetchColumn());
    }

    private function proofAndVirtualAccountExcludeEachOther(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [, $service] = $this->dpPaidService($provider);
        $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->submitCompletionTransferProof(self::BUYER, 1, $this->proof(''));
        }, 'payment_method');

        $provider = new CompletionFakePaymentProvider();
        [, $service] = $this->dpPaidService($provider);
        $service->submitCompletionTransferProof(self::BUYER, 1, $this->proof(''));
        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->completePayment(self::BUYER, 1, ['payment_method' => 'bca_va']);
        }, 'payment_method');
        $this->assertSame([], $provider->created);
    }

    private function offlineBookingFeeCanBeSettledInApp(): void
    {
        $provider = new CompletionFakePaymentProvider();
        [$pdo, $service] = $this->dpPaidService($provider);
        $pdo->exec("UPDATE transactions SET payment_method = 'offline_payment' WHERE id = 1");

        $orderId = $service->completePayment(self::BUYER, 1, ['payment_method' => 'bri_va'])['payment_session']['provider_order_id'];
        $provider->settle($orderId);
        $service->handleProviderCallback($provider->checkStatus($orderId));

        $row = $pdo->query('SELECT transaction_status, completion_channel FROM transactions WHERE id = 1')->fetch();
        $this->assertSame('paid', $row['transaction_status']);
        $this->assertSame('midtrans', $row['completion_channel']);
        $this->assertSame(0, $this->refundReviews($pdo));
    }

    private function dpPaidService(PaymentProviderInterface $provider): array
    {
        [$pdo, $service] = $this->serviceWithSeedData('dp', 'dp_paid', 50000000, 100000000, $provider, 'ORDER-TRX-001');
        $pdo->exec("UPDATE transactions SET payment_method = 'bca_va', paid_at = '2026-12-20 10:00:00' WHERE id = 1");
        $pdo->exec("UPDATE cars SET listing_status = 'reserved' WHERE id = 10");

        return [$pdo, $service];
    }

    private function completion(): array
    {
        return [
            'completion_method' => 'cash',
            'completion_amount' => 100000000,
            'completion_paid_at' => date('Y-m-d'),
            'completion_note' => '',
        ];
    }

    private function proof(string $note): array
    {
        return [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.jpg', 'size' => 10, 'error' => 0],
            'note' => $note,
        ];
    }

    private function refundReviews(\PDO $pdo): int
    {
        return (int) $pdo->query("SELECT COUNT(*) FROM transaction_payment_operations WHERE operation_type = 'late_payment_refund_review'")->fetchColumn();
    }
}

/** Midtrans tiruan: tagihan VA pelunasan, cek status, dan pembatalan. */
class CompletionFakePaymentProvider implements PaymentProviderInterface
{
    public array $created = [];

    public array $cancelled = [];

    public bool $cancelWorks = true;

    private array $statuses = [];

    public function createInitialPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        throw new \RuntimeException('Booking Fee tidak dibuat di tes pelunasan.');
    }

    public function createCompletionPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        $this->created[] = [$paymentMethod, $providerOrderId];
        $amount = (int) $transaction['remaining_amount'] . '.00';
        $vaNumber = '88001' . str_pad((string) (count($this->created) - 1), 2, '0', STR_PAD_LEFT);
        $this->statuses[$providerOrderId] = [
            'order_id' => $providerOrderId,
            'transaction_status' => 'pending',
            'gross_amount' => $amount,
            'payment_type' => $paymentMethod === 'mandiri_va' ? 'echannel' : 'bank_transfer',
            'transaction_id' => 'MID-' . count($this->created),
        ];

        return [
            'provider_name' => 'midtrans',
            'provider_order_id' => $providerOrderId,
            'provider_transaction_id' => 'MID-' . count($this->created),
            'payment_method' => $paymentMethod,
            'transaction_status' => 'pending',
            'gross_amount' => $amount,
            'midtrans_token' => null,
            'midtrans_redirect_url' => null,
            'expires_at' => date('Y-m-d H:i:s', time() + 86400),
            'payment_data' => [
                'va_number' => $vaNumber,
                'bank' => explode('_', $paymentMethod)[0],
                'bill_key' => null,
                'biller_code' => null,
                'qr_string' => null,
                'deeplink_url' => null,
                'actions' => [],
            ],
            'payload_request' => ['order_id' => $providerOrderId],
            'payload_response' => [
                'order_id' => $providerOrderId,
                'transaction_status' => 'pending',
                'gross_amount' => $amount,
                'va_numbers' => [['bank' => explode('_', $paymentMethod)[0], 'va_number' => $vaNumber]],
            ],
        ];
    }

    public function settle(string $orderId): void
    {
        $this->setStatus($orderId, 'settlement');
    }

    public function setStatus(string $orderId, string $status): void
    {
        $this->statuses[$orderId]['transaction_status'] = $status;
    }

    public function checkStatus(string $providerOrderId): array
    {
        return $this->statuses[$providerOrderId] ?? ['order_id' => $providerOrderId, 'transaction_status' => 'expire'];
    }

    public function cancelPending(string $providerOrderId, ?string $idempotencyKey = null): array
    {
        $this->cancelled[] = $providerOrderId;
        if ($this->cancelWorks && ($this->statuses[$providerOrderId]['transaction_status'] ?? null) === 'pending') {
            $this->statuses[$providerOrderId]['transaction_status'] = 'cancel';
        }

        return $this->checkStatus($providerOrderId);
    }
}
