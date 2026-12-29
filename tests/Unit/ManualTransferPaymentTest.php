<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Payment\PaymentProviderInterface;
use App\Infrastructure\Storage\LocalStorageService;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\Affiliate\Services\AffiliateService;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Transactions\Repositories\PaymentLogRepository;
use App\Modules\Transactions\Repositories\TransactionRepository;
use App\Modules\Transactions\Requests\RejectManualTransferRequest;
use App\Modules\Transactions\Services\PaymentLogService;
use App\Modules\Transactions\Services\TransactionService;
use Tests\TestCase;

class ManualTransferPaymentTest extends TestCase
{
    public function run(): void
    {
        $this->rejectRequestRequiresMeaningfulReason();
        $this->createSkipsMidtransAndRecordsPendingManualTransfer();
        $this->buyerCannotConfirmOwnManualTransfer();
        $this->confirmingWithoutProofFails();
        $this->submitConfirmSettlesTransactionAsDpPaid();
        $this->rejectClearsProofAndKeepsTransactionPending();
        $this->proofPhotoOpensOnlyForPeopleInTheTransaction();
        $this->proofFileIsNotServedByItsDirectAddress();
        $this->manualTransferGetsTwentyFourHoursToPay();
        $this->submittedProofIsNeverExpiredAutomatically();
        $this->inactiveShowroomCannotBeBooked();
        $this->returnTellsTheBuyer();
        $this->returnStillSucceedsWhenTheNotificationFails();
    }

    private function inactiveShowroomCannotBeBooked(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData();
        $book = static function () use ($service): void {
            $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
                'car_id' => 10,
                'payment_type' => 'dp',
                'payment_method' => 'manual_transfer',
            ]);
        };

        $pdo->exec('UPDATE showrooms SET is_active = 0 WHERE id = 1');
        $this->expectException(ValidationException::class, $book, 'car_id');
        $this->assertSame('published', $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetchColumn());
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM transactions')->fetchColumn());

        $pdo->exec('UPDATE showrooms SET is_active = 1 WHERE id = 1');
        $book();
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM transactions')->fetchColumn());
    }

    private function returnTellsTheBuyer(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(true);
        $transactionId = $this->paidTransaction($service);
        $service->returnTransaction(['id' => 2, 'role' => 'seller'], $transactionId, ['return_reason' => 'Unit batal dijual.']);

        $rows = $pdo->query("SELECT user_id, role, showroom_id, body, link_url FROM notifications WHERE type = 'transaction_returned'")->fetchAll();
        $this->assertSame(1, count($rows), 'Only the buyer is told, once.');
        $this->assertSame(1, (int) $rows[0]['user_id']);
        $this->assertSame('buyer', $rows[0]['role']);
        $this->assertSame(
            'Transaksi Toyota Avanza diretur showroom: Unit batal dijual. Hubungi showroom untuk informasi lebih lanjut.',
            $rows[0]['body']
        );
        $this->assertSame('/buyer/transactions/' . $transactionId, $rows[0]['link_url']);
        $this->assertSame(1, (int) $rows[0]['showroom_id'], "The buyer's notification records the transaction's showroom.");

        // Akun pembeli terikat per showroom: notifikasinya hanya tampil di
        // showroom tempat ia login.
        $notifications = new NotificationService(new NotificationRepository($pdo));
        $here = $notifications->list(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1]);
        $elsewhere = $notifications->list(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 2]);
        $this->assertTrue(count($here['items']) >= 1 && $here['unread_count'] >= 1);
        $this->assertSame([], $elsewhere['items']);
        $this->assertSame(0, $elsewhere['unread_count']);
        $this->assertSame(0, $notifications->markAllRead(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 2])['updated_count']);
        $this->assertTrue($notifications->snapshot(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1])['unread_count'] >= 1);
    }

    private function returnStillSucceedsWhenTheNotificationFails(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData(true);
        $transactionId = $this->paidTransaction($service);
        $pdo->exec('DROP TABLE notifications');

        $log = ini_set('error_log', tempnam(sys_get_temp_dir(), 'pb-test'));
        $returned = $service->returnTransaction(['id' => 2, 'role' => 'seller'], $transactionId, ['return_reason' => 'Unit batal dijual.']);
        ini_set('error_log', (string) $log);
        $this->assertSame('returned', $returned['transaction_status']);
    }

    private function paidTransaction(TransactionService $service): int
    {
        $buyer = ['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1];
        $transactionId = (int) $service->create($buyer, [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ])['id'];
        $service->submitManualTransferProof($buyer, $transactionId, [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.jpg', 'size' => 10, 'error' => 0],
            'note' => '',
        ]);
        $service->confirmManualTransfer(['id' => 2, 'role' => 'seller'], $transactionId);

        return $transactionId;
    }

    private function manualTransferGetsTwentyFourHoursToPay(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData();
        $before = time();
        $transaction = $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ]);

        $expiresAt = strtotime((string) $pdo->query('SELECT expires_at FROM transactions WHERE id = ' . (int) $transaction['id'])->fetchColumn());
        $this->assertSame(true, $expiresAt >= $before + 86400 && $expiresAt <= time() + 86400);
    }

    private function submittedProofIsNeverExpiredAutomatically(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData();
        $transactionId = (int) $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ])['id'];
        $service->submitManualTransferProof(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], $transactionId, [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.jpg', 'size' => 10, 'error' => 0],
            'note' => '',
        ]);
        $pdo->exec("UPDATE transactions SET expires_at = '2020-01-01 00:00:00' WHERE id = " . $transactionId);

        $repository = new TransactionRepository($pdo);
        $now = date('Y-m-d H:i:s');
        $this->assertSame([], $repository->listStalePending($now));
        $repository->expirePendingByIds([$transactionId], $now);
        $status = 'SELECT transaction_status FROM transactions WHERE id = ' . $transactionId;
        $this->assertSame('pending_payment', $pdo->query($status)->fetchColumn());

        // Bukti yang ditolak showroom dikosongkan, jadi batas waktunya berlaku lagi.
        $service->rejectManualTransfer(['id' => 2, 'role' => 'seller'], $transactionId, ['reason' => 'Nominal tidak sesuai.']);
        $this->assertSame(1, count($repository->listStalePending($now)));
    }

    private function rejectRequestRequiresMeaningfulReason(): void
    {
        foreach (['', '   ', 'ab'] as $reason) {
            $request = new Request('POST', '/api/transactions/1/manual-transfer/reject', '/api/transactions/1/manual-transfer/reject', [], [
                'reason' => $reason,
            ]);

            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new RejectManualTransferRequest($request))->validate();
            }, 'reason');
        }

        $valid = new Request('POST', '/api/transactions/1/manual-transfer/reject', '/api/transactions/1/manual-transfer/reject', [], [
            'reason' => 'Nominal tidak sesuai Booking Fee.',
        ]);
        $payload = (new RejectManualTransferRequest($valid))->validate();
        $this->assertSame('Nominal tidak sesuai Booking Fee.', $payload['reason']);
    }

    private function createSkipsMidtransAndRecordsPendingManualTransfer(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData();

        $transaction = $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ]);

        $this->assertSame('manual_transfer', $transaction['payment_method']);
        $this->assertSame('pending_payment', $transaction['transaction_status']);
        $this->assertNull($transaction['midtrans_order_id']);
        $this->assertNull($transaction['manual_transfer']['proof_path']);
        $this->assertSame('BCA', $transaction['manual_transfer']['bank']['bank_type']);

        $row = $pdo->query('SELECT midtrans_order_id, midtrans_token FROM transactions WHERE id = ' . (int) $transaction['id'])->fetch();
        $this->assertNull($row['midtrans_order_id']);
        $this->assertNull($row['midtrans_token']);
    }

    private function buyerCannotConfirmOwnManualTransfer(): void
    {
        [, $service] = $this->serviceWithSeedData();

        $transaction = $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ]);

        $this->expectException(ForbiddenException::class, static function () use ($service, $transaction): void {
            $service->confirmManualTransfer(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], (int) $transaction['id']);
        });
    }

    private function confirmingWithoutProofFails(): void
    {
        [, $service] = $this->serviceWithSeedData();

        $transaction = $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ]);

        $this->expectException(ValidationException::class, static function () use ($service, $transaction): void {
            $service->confirmManualTransfer(['id' => 2, 'role' => 'seller'], (int) $transaction['id']);
        }, 'manual_transfer_proof_path');
    }

    private function submitConfirmSettlesTransactionAsDpPaid(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData();

        $transaction = $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ]);
        $transactionId = (int) $transaction['id'];

        $withProof = $service->submitManualTransferProof(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], $transactionId, [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.jpg', 'size' => 10, 'error' => 0],
            'note' => 'Transfer dari BCA a.n. Buyer Uji',
        ]);
        $this->assertNotNull($withProof['manual_transfer']['proof_path']);
        $this->assertSame('Transfer dari BCA a.n. Buyer Uji', $withProof['manual_transfer']['note']);

        $confirmed = $service->confirmManualTransfer(['id' => 2, 'role' => 'seller'], $transactionId);
        $this->assertSame('dp_paid', $confirmed['transaction_status']);
        $this->assertNotNull($confirmed['manual_transfer']['confirmed_at']);
        $this->assertSame(2, $confirmed['manual_transfer']['confirmed_by']);

        $row = $pdo->query('SELECT paid_at, remaining_amount FROM transactions WHERE id = ' . $transactionId)->fetch();
        $this->assertNotNull($row['paid_at']);
        $this->assertSame(195000000, (int) $row['remaining_amount']);
        // Komisi Marketing baru terbit saat pelunasan, bukan saat Booking Fee.
        $this->assertNull(FakeManualTransferAffiliateService::$lastAccruedTransaction);
        $car = $pdo->query('SELECT listing_status FROM cars WHERE id = 10')->fetch();
        $this->assertSame('reserved', $car['listing_status']);
    }

    private function rejectClearsProofAndKeepsTransactionPending(): void
    {
        [, $service] = $this->serviceWithSeedData();

        $transaction = $service->create(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ]);
        $transactionId = (int) $transaction['id'];

        $service->submitManualTransferProof(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], $transactionId, [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.jpg', 'size' => 10, 'error' => 0],
            'note' => '',
        ]);

        $rejected = $service->rejectManualTransfer(['id' => 2, 'role' => 'seller'], $transactionId, [
            'reason' => 'Nominal tidak sesuai Booking Fee.',
        ]);

        $this->assertSame('pending_payment', $rejected['transaction_status']);
        $this->assertNull($rejected['manual_transfer']['proof_path']);
        $this->assertSame('Nominal tidak sesuai Booking Fee.', $rejected['manual_transfer']['rejected_reason']);

        // Buyer bisa unggah ulang setelah ditolak.
        $resubmitted = $service->submitManualTransferProof(['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1], $transactionId, [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti-2.jpg', 'size' => 10, 'error' => 0],
            'note' => '',
        ]);
        $this->assertNotNull($resubmitted['manual_transfer']['proof_path']);
        $this->assertNull($resubmitted['manual_transfer']['rejected_reason']);
    }

    private function proofPhotoOpensOnlyForPeopleInTheTransaction(): void
    {
        [$pdo, $service] = $this->serviceWithSeedData();
        $buyer = ['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1];
        $transactionId = (int) $service->create($buyer, [
            'car_id' => 10,
            'payment_type' => 'dp',
            'payment_method' => 'manual_transfer',
        ])['id'];
        $this->assertSame(1, $transactionId);
        $open = static fn (array $user): array => $service->manualTransferProof($user, $transactionId);

        $this->expectException(NotFoundException::class, static function () use ($open, $buyer): void {
            $open($buyer);
        });

        $submitted = $service->submitManualTransferProof($buyer, $transactionId, [
            'proof' => ['tmp_name' => 'fake', 'name' => 'bukti.png', 'size' => 10, 'error' => 0],
            'note' => '',
        ]);
        $this->assertSame('/api/transactions/1/manual-transfer/proof', $submitted['manual_transfer']['proof_path']);

        foreach ([
            $buyer,
            ['id' => 2, 'role' => 'seller'],
            ['id' => 7, 'role' => 'seller_staff', 'staff_showroom_id' => 1],
            ['id' => 8, 'role' => 'admin'],
            ['id' => 9, 'role' => 'super_admin'],
        ] as $user) {
            $file = $open($user);
            $this->assertSame('image/png', $file['content_type'], 'Must open for ' . $user['role']);
            $this->assertSame('bukti-transfer-1.png', $file['filename']);
        }

        foreach ([
            ['id' => 3, 'role' => 'buyer'],
            ['id' => 4, 'role' => 'seller'],
            ['id' => 5, 'role' => 'affiliate_admin'],
            ['id' => 6, 'role' => 'seller_staff', 'staff_showroom_id' => 2],
        ] as $user) {
            $this->expectException(ForbiddenException::class, static function () use ($open, $user): void {
                $open($user);
            });
        }

        // Berkas yang isinya bukan gambar/PDF tidak pernah dikirim ke peramban.
        $pdo->exec("UPDATE transactions SET manual_transfer_proof_path = '/storage/uploads/transactions/1/manual-transfer/halaman.png' WHERE id = 1");
        $this->expectException(NotFoundException::class, static function () use ($open, $buyer): void {
            $open($buyer);
        });
    }

    private function proofFileIsNotServedByItsDirectAddress(): void
    {
        $entry = (string) file_get_contents(dirname(__DIR__, 2) . '/public/index.php');
        $guard = strpos($entry, "preg_match('#^(transactions|settlements|showrooms/[^/]+/subscription|partner-payouts|affiliate-applications|dealer-visits)/#'");
        $this->assertTrue($guard !== false && $guard < strpos($entry, 'readfile($file)'), 'Transfer proofs must not be public files.');

        $root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'storage-read-' . bin2hex(random_bytes(6));
        mkdir($root . DIRECTORY_SEPARATOR . 'uploads', 0700, true);
        file_put_contents($root . DIRECTORY_SEPARATOR . 'rahasia.txt', 'rahasia');
        file_put_contents($root . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'a.txt', 'isi');

        try {
            $storage = new LocalStorageService($root . DIRECTORY_SEPARATOR . 'uploads');
            $this->assertSame('isi', $storage->read('/storage/uploads/a.txt'));
            $this->assertNull($storage->read('/storage/uploads/tidak-ada.txt'));
            $this->assertNull($storage->read('/storage/uploads/../rahasia.txt'), 'Must stay inside the upload folder.');
        } finally {
            unlink($root . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'a.txt');
            unlink($root . DIRECTORY_SEPARATOR . 'rahasia.txt');
            rmdir($root . DIRECTORY_SEPARATOR . 'uploads');
            rmdir($root);
        }
    }


    /**
     * @return array{0: \PDO, 1: TransactionService}
     */
    private function serviceWithSeedData(bool $withNotifications = false): array
    {
        $pdo = $this->sqlite();
        $this->createTables($pdo);
        $pdo->exec('CREATE TABLE notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, role TEXT, showroom_id INTEGER NULL, type TEXT, title TEXT, body TEXT,
            data_json TEXT NULL, link_url TEXT NULL, icon_key TEXT NULL, priority TEXT, source_type TEXT NULL,
            source_id TEXT NULL, actor_user_id INTEGER NULL, is_read INTEGER, read_at TEXT NULL, expires_at TEXT NULL,
            created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');

        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved, deleted_at) VALUES
            (1, 'buyer', 'Buyer Uji', 'buyer@contoh.id', 'active', 1, NULL),
            (2, 'seller', 'Seller Uji', 'seller@contoh.id', 'active', 1, NULL)");
        $pdo->exec("INSERT INTO showrooms (id, name, bank_account_number, bank_type, bank_account_name) VALUES
            (1, 'Showroom Uji', '1234567890', 'BCA', 'Showroom Uji')");
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status, brand_name, model_name, price_cash, dp_amount, deleted_at) VALUES
            (10, 2, 1, 'published', 'Toyota', 'Avanza', 200000000, 5000000, NULL)");

        FakeManualTransferAffiliateService::$lastAccruedTransaction = null;

        $service = new TransactionService(
            $pdo,
            new TransactionRepository($pdo),
            new PaymentLogService(new PaymentLogRepository($pdo)),
            new FakeManualTransferPaymentProvider(),
            new FakeManualTransferAffiliateService(),
            new FakeManualTransferStorageService(),
            $withNotifications ? new NotificationService(new NotificationRepository($pdo)) : null
        );

        return [$pdo, $service];
    }

    private function createTables(\PDO $pdo): void
    {
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY,
            role TEXT,
            name TEXT,
            email TEXT,
            account_status TEXT,
            is_approved INTEGER,
            staff_showroom_id INTEGER NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY,
            name TEXT NULL,
            bank_account_number TEXT NULL,
            bank_type TEXT NULL,
            bank_account_name TEXT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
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
            price_cash INTEGER NULL,
            price_discount INTEGER NULL,
            price_credit INTEGER NULL,
            dp_amount INTEGER NULL,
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

class FakeManualTransferAffiliateService extends AffiliateService
{
    public static $lastAccruedTransaction = null;

    public function __construct()
    {
    }

    public function resolveTransactionAttribution(string $referralCode, int $sellerUserId): array
    {
        return [];
    }

    public function voidCommissionForReturnedTransaction(array $transaction, string $reason): ?array
    {
        return null;
    }

    public function accrueCommissionForPaidTransaction(array $transaction): ?array
    {
        self::$lastAccruedTransaction = $transaction;

        return null;
    }
}

class FakeManualTransferPaymentProvider implements PaymentProviderInterface
{
    public function createInitialPayment(array $transaction, array $customer, string $paymentMethod, ?string $providerOrderId = null, ?string $idempotencyKey = null): array
    {
        throw new \RuntimeException('Manual transfer transactions must never call the payment provider.');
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

class FakeManualTransferStorageService implements StorageServiceInterface
{
    public function storeUploadedFile(array $file, string $directory): array
    {
        return [
            'file_path' => '/storage/uploads/' . $directory . '/' . ($file['name'] ?? 'fake.jpg'),
            'storage_path' => $directory . '/' . ($file['name'] ?? 'fake.jpg'),
            'file_name' => $file['name'] ?? 'fake.jpg',
        ];
    }

    public function read(string $relativePath): ?string
    {
        $png = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

        return [
            '/storage/uploads/transactions/1/manual-transfer/bukti.png' => $png,
            '/storage/uploads/settlements/bukti-settlement-5.png' => $png,
            '/storage/uploads/showrooms/1/subscription/lama.png' => $png,
            '/storage/uploads/showrooms/1/subscription/baru.png' => $png,
            '/storage/uploads/transactions/1/manual-transfer/halaman.png' => '<html><script>alert(1)</script></html>',
        ][$relativePath] ?? null;
    }

    public function delete(string $relativePath): bool
    {
        return true;
    }
}
