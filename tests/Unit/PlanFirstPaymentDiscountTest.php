<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * Opsi "Pembayaran pertama" di Master Harga: harga diskon hanya untuk
 * pembayaran pertama showroom yang belum pernah membayar paket apa pun, lalu
 * semua perpanjangan otomatis memakai harga asli.
 */
class PlanFirstPaymentDiscountTest extends TestCase
{
    private const OWNER = ['id' => 7, 'role' => 'seller'];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->newShowroomPaysThePromoOnceThenTheOriginalPrice();
        $this->showroomThatPaidBeforePaysTheOriginalPrice();
        $this->confirmedShowroomWithoutHistoryPaysTheOriginalPrice();
        $this->discountForEveryPaymentStaysOnRenewals();
    }

    private function newShowroomPaysThePromoOnceThenTheOriginalPrice(): void
    {
        [$pdo, $service] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Promo Pertama']);
        $this->assertSame(600000.0, $chosen['selected_plan_price'], 'The first bill is the promo price.');
        $this->assertSame(1000000.0, $chosen['selected_plan_renewal_price'], 'The original price waits for the renewals.');

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(600000.0, $this->lastPaidPrice($pdo), 'History keeps the promo price that was paid.');
        $this->assertSame(1000000.0, (float) $this->column($pdo, 'selected_plan_price'), 'After the first payment the plan price is the original price.');
        $this->assertSame(null, $this->column($pdo, 'selected_plan_renewal_price'));

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(1000000.0, $this->lastPaidPrice($pdo), 'A renewal is billed at the original price.');
        $this->assertSame(1000000.0, (float) $this->column($pdo, 'selected_plan_price'));

        // Memilih ulang paket yang sama tidak memberi promo lagi.
        $again = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Promo Pertama']);
        $this->assertSame(1000000.0, $again['selected_plan_price']);
        $this->assertSame(null, $again['selected_plan_renewal_price']);
    }

    private function showroomThatPaidBeforePaysTheOriginalPrice(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, plan_name, plan_price, payment_method, status, decided_at)
            VALUES (1, 'Basic', 500000, 'manual', 'paid', '2026-11-01 10:00:00')");

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Promo Pertama']);
        $this->assertSame(1000000.0, $chosen['selected_plan_price'], 'A showroom that paid before does not get the first-payment promo.');
        $this->assertSame(null, $chosen['selected_plan_renewal_price']);
    }

    /** Data lama: lunas sebelum riwayat pembayaran dicatat. */
    private function confirmedShowroomWithoutHistoryPaysTheOriginalPrice(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Promo Pertama', subscription_payment_status = 'paid',
            subscription_confirmed_at = '2026-06-01 10:00:00' WHERE id = 1");

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Promo Pertama']);
        $this->assertSame(1000000.0, $chosen['selected_plan_price']);
        $this->assertSame(null, $chosen['selected_plan_renewal_price']);
    }

    private function discountForEveryPaymentStaysOnRenewals(): void
    {
        [$pdo, $service] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Promo Semua']);
        $this->assertSame(600000.0, $chosen['selected_plan_price']);
        $this->assertSame(600000.0, $chosen['selected_plan_renewal_price'], 'The renewal is the same price.');

        $this->payAndConfirm($pdo, $service);
        $this->payAndConfirm($pdo, $service);
        $this->assertSame(600000.0, $this->lastPaidPrice($pdo), 'A discount for every payment stays on renewals.');
        $this->assertSame(600000.0, (float) $this->column($pdo, 'selected_plan_price'));
    }

    private function payAndConfirm(PDO $pdo, ShowroomService $service): void
    {
        $pdo->exec("UPDATE showrooms SET subscription_payment_status = 'pending_verification',
            subscription_proof_path = '/storage/uploads/showrooms/1/subscription/bukti.png' WHERE id = 1");
        $service->confirmSubscriptionPayment(self::ADMIN, 1);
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
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (7, 'seller', 'Pemilik', 'p@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, custom_domain TEXT NULL, custom_domain_status TEXT NULL,
            custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL, custom_domain_activated_at TEXT NULL,
            name TEXT, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL,
            bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL, header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price REAL NULL, selected_plan_renewal_price REAL NULL, selected_plan_renewal_base_price REAL NULL, selected_plan_billing_period TEXT NULL,
            selected_plan_listing_limit INTEGER NULL, selected_plan_allows_multi_branch INTEGER NULL,
            selected_plan_staff_limit INTEGER NULL, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL, selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NULL, subscription_proof_path TEXT NULL, subscription_proof_note TEXT NULL,
            subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL, subscription_confirmed_by INTEGER NULL,
            subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL, subscription_next_due_at TEXT NULL,
            subscription_payment_method TEXT NULL, subscription_midtrans_order_id TEXT NULL,
            subscription_midtrans_transaction_id TEXT NULL, subscription_midtrans_payment_data TEXT NULL,
            subscription_midtrans_expires_at TEXT NULL, subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, created_at)
            VALUES (1, 7, 'jaya', 'Jaya Motor', 1, 'unpaid', '2026-12-01 09:00:00')");
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL,
            plan_billing_period TEXT NULL, payment_method TEXT NULL, proof_path TEXT NULL, proof_note TEXT NULL,
            proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL, midtrans_transaction_id TEXT NULL,
            midtrans_payment_data TEXT NULL, midtrans_paid_at TEXT NULL, status TEXT, decided_at TEXT NULL,
            decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NULL
        )');

        $master = new class extends MasterDataService {
            public function __construct()
            {
            }

            public function get(string $masterKey): array
            {
                return ['data' => ['plans' => [
                    ['name' => 'Promo Pertama', 'price' => 600000, 'original_price' => 1000000, 'discount_first_payment_only' => true, 'billing_period' => '/6 bulan', 'status' => 'active'],
                    ['name' => 'Promo Semua', 'price' => 600000, 'original_price' => 1000000, 'discount_first_payment_only' => false, 'billing_period' => '/6 bulan', 'status' => 'active'],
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

    private function column(PDO $pdo, string $column)
    {
        return $pdo->query('SELECT ' . $column . ' FROM showrooms WHERE id = 1')->fetchColumn();
    }

    private function lastPaidPrice(PDO $pdo): float
    {
        return (float) $pdo->query("SELECT plan_price FROM showroom_subscription_payments WHERE status = 'paid' ORDER BY id DESC LIMIT 1")->fetchColumn();
    }
}
