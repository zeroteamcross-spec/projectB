<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Services\SubscriptionPaymentEmailService;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use Tests\TestCase;

/**
 * Tagihan paket showroom bisa dibayar lewat QRIS Midtrans selain Virtual
 * Account: kode QR berlaku 15 menit, dikirim ke email (bukan email nomor VA), dan
 * selama kode itu masih bisa dibayar transfer manual ditolak. Virtual
 * Account tetap seperti sebelumnya.
 */
class SubscriptionQrisPaymentTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller', 'name' => 'Pemilik', 'email' => 'p@example.test'];
    private const QR_URL = 'https://api.sandbox.midtrans.com/v2/qris/abc-123/qr-code';

    public function run(): void
    {
        $this->qrisChargeStoresTheQrCodeForFifteenMinutes();
        $this->virtualAccountChargeIsUnchanged();
        $this->unknownMethodIsRefused();
        $this->qrisWithoutQrCodeIsNotRecorded();
        $this->proofIsRefusedWhileTheQrisCanBePaid();
    }

    private function qrisChargeStoresTheQrCodeForFifteenMinutes(): void
    {
        [$pdo, $service, $midtrans, $emails] = $this->fixture();
        $midtrans->response = [
            'transaction_id' => 'abc-123',
            'transaction_status' => 'pending',
            'qr_string' => '00020101021226620014COM.GO-JEK.WWW',
            'actions' => [
                ['name' => 'generate-qr-code', 'method' => 'GET', 'url' => self::QR_URL],
            ],
        ];

        $before = time();
        $showroom = $service->createSubscriptionMidtransPayment(self::SELLER, ' QRIS ');

        [$path, $payload] = $midtrans->calls[0];
        $this->assertSame('/v2/charge', $path);
        $this->assertSame('qris', $payload['payment_type']);
        $this->assertSame(['expiry_duration' => 15, 'unit' => 'minute'], $payload['custom_expiry']);
        $this->assertTrue(! isset($payload['bank_transfer']), 'A QRIS charge carries no bank.');
        $this->assertSame(500000, $payload['transaction_details']['gross_amount']);

        $data = $showroom['subscription_midtrans_payment_data'];
        $this->assertSame('qris', $data['method']);
        $this->assertSame(self::QR_URL, $data['qr_code_url']);
        $this->assertSame('00020101021226620014COM.GO-JEK.WWW', $data['qr_string']);
        $this->assertSame(null, $data['va_number']);
        $this->assertSame(500000, $data['amount']);
        $this->assertSame('midtrans', $showroom['subscription_payment_method']);

        $expiresIn = strtotime((string) $showroom['subscription_midtrans_expires_at']) - $before;
        $this->assertTrue($expiresIn >= 14 * 60 && $expiresIn <= 16 * 60, 'The QR code lasts 15 minutes, not 24 hours.');
        $this->assertSame([], $emails->vaCreated, 'No Virtual Account email for a QRIS code.');
        $this->assertSame([100], $emails->qrisCreated, 'The QRIS code is emailed to the owner.');
        $this->assertSame('unpaid', $pdo->query('SELECT subscription_payment_status FROM showrooms WHERE id = 100')->fetchColumn(), 'Creating the code is not a payment.');
    }

    private function virtualAccountChargeIsUnchanged(): void
    {
        [, $service, $midtrans, $emails] = $this->fixture();
        $midtrans->response = ['transaction_id' => 'va-1', 'va_numbers' => [['bank' => 'bni', 'va_number' => '9881234567']]];

        $before = time();
        $showroom = $service->createSubscriptionMidtransPayment(self::SELLER, 'bni');

        $payload = $midtrans->calls[0][1];
        $this->assertSame('bank_transfer', $payload['payment_type']);
        $this->assertSame(['bank' => 'bni'], $payload['bank_transfer']);
        $this->assertSame(['expiry_duration' => 24, 'unit' => 'hour'], $payload['custom_expiry']);

        $data = $showroom['subscription_midtrans_payment_data'];
        $this->assertSame('va', $data['method']);
        $this->assertSame('bni', $data['bank']);
        $this->assertSame('9881234567', $data['va_number']);
        $expiresIn = strtotime((string) $showroom['subscription_midtrans_expires_at']) - $before;
        $this->assertTrue($expiresIn >= 23 * 3600 && $expiresIn <= 25 * 3600, 'A Virtual Account still lasts 24 hours.');
        $this->assertSame([100], $emails->vaCreated, 'The Virtual Account email is still sent.');
    }

    private function unknownMethodIsRefused(): void
    {
        [$pdo, $service, $midtrans] = $this->fixture();

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->createSubscriptionMidtransPayment(self::SELLER, 'ovo');
        }, 'bank');
        $this->assertSame([], $midtrans->calls, 'Midtrans is not called.');
        $this->assertSame(null, $pdo->query('SELECT subscription_midtrans_order_id FROM showrooms WHERE id = 100')->fetchColumn() ?: null);
    }

    private function qrisWithoutQrCodeIsNotRecorded(): void
    {
        [$pdo, $service, $midtrans] = $this->fixture();
        // Isi QR mentah saja tidak cukup: halaman menampilkan gambar dari generate-qr-code.
        $midtrans->response = ['transaction_id' => 'abc-124', 'qr_string' => '000201', 'actions' => []];

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->createSubscriptionMidtransPayment(self::SELLER, 'qris');
        }, 'bank');
        $this->assertSame(null, $pdo->query('SELECT subscription_midtrans_order_id FROM showrooms WHERE id = 100')->fetchColumn() ?: null, 'Nothing to pay, so no order is recorded.');
    }

    private function proofIsRefusedWhileTheQrisCanBePaid(): void
    {
        [$pdo, $service, $midtrans] = $this->fixture();
        $midtrans->response = ['transaction_id' => 'abc-125', 'actions' => [['name' => 'generate-qr-code', 'url' => self::QR_URL]]];
        $service->createSubscriptionMidtransPayment(self::SELLER, 'qris');

        try {
            $service->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
            $this->assertTrue(false, 'A proof must be refused while the QRIS code can be paid.');
        } catch (ValidationException $exception) {
            $this->assertTrue(str_contains((string) ($exception->errors()['payment_method'] ?? ''), 'QRIS'), 'The message names the QRIS code.');
        }
        $this->assertSame('unpaid', $pdo->query('SELECT subscription_payment_status FROM showrooms WHERE id = 100')->fetchColumn());
    }

    /**
     * @return array{0: PDO, 1: ShowroomService, 2: object, 3: object}
     */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (1, 'seller', 'Pemilik', 'p@example.test', 'active', 0)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, custom_domain TEXT NULL, custom_domain_status TEXT NULL,
            custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL, custom_domain_activated_at TEXT NULL,
            name TEXT, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL,
            bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL, header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price REAL NULL, selected_plan_renewal_price REAL NULL, selected_plan_renewal_base_price REAL NULL, selected_plan_billing_period TEXT NULL,
            selected_plan_listing_limit INTEGER NULL, selected_plan_allows_multi_branch INTEGER NULL,
            selected_plan_staff_limit INTEGER NULL, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL,
            selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NULL, subscription_proof_path TEXT NULL, subscription_proof_note TEXT NULL,
            subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL, subscription_confirmed_by INTEGER NULL,
            subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL, subscription_next_due_at TEXT NULL,
            subscription_payment_method TEXT NULL, subscription_midtrans_order_id TEXT NULL,
            subscription_midtrans_transaction_id TEXT NULL, subscription_midtrans_payment_data TEXT NULL,
            subscription_midtrans_expires_at TEXT NULL, subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, selected_plan_name, selected_plan_price, selected_plan_billing_period, created_at)
            VALUES (100, 1, 'jaya', 'Jaya Motor', 1, 'unpaid', 'Basic', 500000, '/bulan', '2026-12-01 09:00:00')");
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL, status TEXT
        )');

        $master = new class extends MasterDataService {
            public function __construct()
            {
            }

            public function get(string $masterKey): array
            {
                return ['data' => ['plans' => [
                    ['name' => 'Basic', 'price' => 500000, 'billing_period' => '/bulan', 'status' => 'active'],
                ]]];
            }
        };

        $midtrans = new class extends MidtransHttpClient {
            /** @var array<int, array{0: string, 1: array}> */
            public array $calls = [];
            public array $response = [];

            public function __construct()
            {
            }

            public function post(string $path, array $payload, ?string $idempotencyKey = null): array
            {
                $this->calls[] = [$path, $payload];

                return $this->response;
            }
        };

        $emails = new class extends SubscriptionPaymentEmailService {
            /** @var array<int, int> */
            public array $vaCreated = [];

            public function __construct()
            {
            }

            /** @var array<int, int> */
            public array $qrisCreated = [];

            public function queueVirtualAccountCreated(int $showroomId): void
            {
                $this->vaCreated[] = $showroomId;
            }

            public function queueQrisCreated(int $showroomId): void
            {
                $this->qrisCreated[] = $showroomId;
            }
        };

        $service = new ShowroomService(
            new ShowroomRepository($pdo),
            $master,
            new FakeManualTransferStorageService(),
            $midtrans,
            new AuthUserRepository($pdo),
            null,
            null,
            $emails
        );

        return [$pdo, $service, $midtrans, $emails];
    }
}
