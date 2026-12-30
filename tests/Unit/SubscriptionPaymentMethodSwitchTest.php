<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * "Ganti metode pembayaran" hanya sebelum mulai bayar: selama Virtual
 * Account tagihan masih bisa dibayar, bukti transfer ditolak; selama bukti
 * transfer ditinjau, Virtual Account baru ditolak. Bukti transfer yang
 * diterima dicatat sebagai pembayaran manual.
 */
class SubscriptionPaymentMethodSwitchTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller'];

    public function run(): void
    {
        $this->proofIsRefusedWhileAVirtualAccountCanBePaid();
        $this->proofIsAcceptedOnceTheVirtualAccountExpired();
        $this->proofIsAcceptedWithoutAVirtualAccount();
        $this->newVirtualAccountIsRefusedWhileAProofIsReviewed();
    }

    private function proofIsRefusedWhileAVirtualAccountCanBePaid(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->withVa($pdo, '+1 hour');

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        }, 'payment_method');
        $this->assertSame('unpaid', $pdo->query('SELECT subscription_payment_status FROM showrooms WHERE id = 100')->fetchColumn(), 'Nothing changed.');
    }

    private function proofIsAcceptedOnceTheVirtualAccountExpired(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->withVa($pdo, '-1 hour');

        $showroom = $service->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $this->assertSame('pending_verification', $showroom['subscription_payment_status']);
        $this->assertSame('manual', $showroom['subscription_payment_method'], 'A proof is recorded as a manual payment, not as the old Virtual Account.');
    }

    private function proofIsAcceptedWithoutAVirtualAccount(): void
    {
        [, $service] = $this->fixture();

        $showroom = $service->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $this->assertSame('pending_verification', $showroom['subscription_payment_status']);
        $this->assertSame('manual', $showroom['subscription_payment_method']);
    }

    private function newVirtualAccountIsRefusedWhileAProofIsReviewed(): void
    {
        [$pdo, $service] = $this->fixture();
        $service->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->createSubscriptionMidtransPayment(self::SELLER, 'bca');
        }, 'payment_method');
        $this->assertSame(null, $pdo->query('SELECT subscription_midtrans_order_id FROM showrooms WHERE id = 100')->fetchColumn() ?: null);
    }

    private function withVa(PDO $pdo, string $expiresIn): void
    {
        $pdo->prepare("UPDATE showrooms SET subscription_payment_method = 'midtrans', subscription_midtrans_order_id = 'SUBSCR-100-1-ABCD',
            subscription_midtrans_expires_at = :expires WHERE id = 100")->execute(['expires' => date('Y-m-d H:i:s', strtotime($expiresIn))]);
    }

    /**
     * @return array{0: PDO, 1: ShowroomService}
     */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (1, 'seller', 'Pemilik', 'p@example.test', 'active', 1)");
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

        $service = new ShowroomService(
            new ShowroomRepository($pdo),
            $master,
            new FakeManualTransferStorageService(),
            (new ReflectionClass(MidtransHttpClient::class))->newInstanceWithoutConstructor(),
            new AuthUserRepository($pdo)
        );

        return [$pdo, $service];
    }
}
