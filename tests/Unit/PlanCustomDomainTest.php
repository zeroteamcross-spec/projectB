<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Showrooms\Support\PlanCustomDomain;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * "Termasuk Domain Custom" di Master Harga: showroom di paket tanpa fitur itu
 * tidak bisa mendaftarkan, memeriksa, atau memverifikasi domain, dan admin
 * tidak bisa mengaktifkannya. Paket lama tanpa kolom itu termasuk. Nilainya
 * disalin saat showroom memilih paket, seperti batas listing.
 */
class PlanCustomDomainTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller'];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->planValueDefaultsToIncluded();
        $this->choosingAPlanCopiesTheFeature();
        $this->planWithoutTheFeatureLocksTheDomainSteps();
        $this->oldShowroomsKeepTheFeature();
    }

    private function planValueDefaultsToIncluded(): void
    {
        $this->assertTrue(PlanCustomDomain::planAllows(['name' => 'Lama']), 'A plan saved before this feature includes Domain Custom.');
        $this->assertTrue(PlanCustomDomain::planAllows(['allows_custom_domain' => true]));
        $this->assertSame(false, PlanCustomDomain::planAllows(['allows_custom_domain' => false]));
        $this->assertTrue(PlanCustomDomain::showroomAllows(['selected_plan_allows_custom_domain' => null]));
        $this->assertSame(false, PlanCustomDomain::showroomAllows(['selected_plan_allows_custom_domain' => '0']));
        $this->assertTrue(PlanCustomDomain::showroomAllows(['selected_plan_allows_custom_domain' => '1']));
    }

    private function choosingAPlanCopiesTheFeature(): void
    {
        [$pdo, $service] = $this->fixture();
        $column = static fn (): mixed => $pdo->query('SELECT selected_plan_allows_custom_domain FROM showrooms WHERE id = 100')->fetchColumn();

        $basic = $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Basic']);
        $this->assertSame(false, $basic['custom_domain_allowed']);
        $this->assertSame(0, (int) $column());

        $pro = $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Pro']);
        $this->assertTrue($pro['custom_domain_allowed']);
        $this->assertSame(1, (int) $column());

        $lama = $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Lama']);
        $this->assertTrue($lama['custom_domain_allowed'], 'A plan without the field copies "included".');

        // Menyimpan profil tanpa memilih paket tidak mengubah nilainya.
        $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Basic']);
        $profile = $service->upsertMine(self::SELLER, ['name' => 'Jaya Motor Baru']);
        $this->assertSame(false, $profile['custom_domain_allowed']);
    }

    private function planWithoutTheFeatureLocksTheDomainSteps(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_allows_custom_domain = 0, custom_domain = 'jaya.test', custom_domain_status = 'verified' WHERE id = 100");

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->requestCustomDomain(self::SELLER, 100, 'jayamotor.test');
        }, 'custom_domain');
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->checkCustomDomainAvailability(self::SELLER, 100, 'jayamotor.test');
        }, 'custom_domain');
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->checkCustomDomainDns(self::SELLER, 100);
        }, 'custom_domain');
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->activateCustomDomain(self::ADMIN, 100);
        }, 'custom_domain');
        $this->assertSame('verified', $pdo->query('SELECT custom_domain_status FROM showrooms WHERE id = 100')->fetchColumn(), 'Nothing changed.');

        // Mencabut domain tetap boleh.
        $removed = $service->removeCustomDomain(self::SELLER, 100);
        $this->assertSame(null, $removed['custom_domain']);
    }

    private function oldShowroomsKeepTheFeature(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET custom_domain = 'jaya.test', custom_domain_status = 'verified' WHERE id = 100");

        $requested = $service->requestCustomDomain(self::SELLER, 100, 'jayamotor.test');
        $this->assertSame('pending_dns', $requested['custom_domain_status'], 'NULL (chose a plan before this feature) still includes Domain Custom.');
        $this->assertTrue($requested['custom_domain_allowed']);

        $pdo->exec("UPDATE showrooms SET custom_domain_status = 'verified' WHERE id = 100");
        $activated = $service->activateCustomDomain(self::ADMIN, 100);
        $this->assertSame('active', $activated['custom_domain_status']);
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
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, created_at)
            VALUES (100, 1, 'jaya', 'Jaya Motor', 1, 'unpaid', '2026-12-01 09:00:00')");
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
                    ['name' => 'Basic', 'price' => 500000, 'billing_period' => '/bulan', 'allows_custom_domain' => false, 'status' => 'active'],
                    ['name' => 'Pro', 'price' => 1500000, 'billing_period' => '/bulan', 'allows_custom_domain' => true, 'status' => 'active'],
                    ['name' => 'Lama', 'price' => 300000, 'billing_period' => '/bulan', 'status' => 'active'],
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
