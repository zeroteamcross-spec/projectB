<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\ApiVersion\Repositories\ApiVersionRepository;
use App\Modules\ApiVersion\Services\ApiVersionService;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\PricingPlanService;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Showrooms\Support\PlanBillingOptions;
use App\Modules\Showrooms\Support\PromoRenewalPricing;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * Opsi harga perpanjangan di Master Harga (`renewal_billing_options`):
 * bawaannya satu per opsi harga, bisa ditambah durasi yang hanya untuk
 * perpanjangan, dan dikurangi dengan menonaktifkannya.
 */
class PlanRenewalOptionsTest extends TestCase
{
    private const OWNER = ['id' => 7, 'role' => 'seller'];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->renewalOptionsDefaultToOnePerPriceOption();
        $this->explicitListAddsRenewalOnlyDurations();
        $this->firstPaymentCannotPickARenewalOnlyDuration();
        $this->showroomThatPaidBeforePicksFromTheRenewalOptions();
        $this->inactiveRenewalKeepsRunningButCannotBeChosen();
        $this->usedRenewalOnlyDurationCannotBeRemoved();
        $this->renewalFieldsAreValidated();
    }

    private function renewalOptionsDefaultToOnePerPriceOption(): void
    {
        $plan = [
            'name' => 'Pro', 'price' => 400000, 'billing_period' => '/bulan',
            'additional_billing_options' => [
                ['billing_period' => '/bulan', 'price_mode' => 'percent', 'discount_percent' => 0],
                ['billing_period' => '/6 bulan', 'price' => 1200000, 'discount_first_payment_only' => true, 'renewal_discount_percent' => 20],
                ['billing_period' => '/tahun', 'price' => 3000000, 'status' => 'inactive'],
            ],
        ];
        $every = PlanBillingOptions::renewalOptions($plan, true);

        $this->assertSame([1, 6, 12], array_column($every, 'months'), 'One renewal option per price option.');
        $this->assertSame([400000.0, 1920000.0, 4800000.0], array_column($every, 'renewal_price'));
        $this->assertSame(['normal', 'percent', 'normal'], array_column($every, 'price_mode'));
        $this->assertSame(['active', 'active', 'inactive'], array_column($every, 'status'), 'They follow the status of their price option.');
        $this->assertSame(2, count(PlanBillingOptions::renewalOptions($plan)));
        $this->assertSame(1920000.0, PromoRenewalPricing::currentPrice([$plan], 'Pro', '/6 bulan'), 'Renewals bill the same price as before.');
    }

    private function explicitListAddsRenewalOnlyDurations(): void
    {
        $plan = $this->plans()[0];
        $every = PlanBillingOptions::renewalOptions($plan, true);

        $this->assertSame([12, 1], array_column($every, 'months'));
        $this->assertSame([1000000.0, 500000.0], array_column($every, 'renewal_price'), 'Nominal, then normal price x months.');
        $this->assertSame('Fleksibel', $every[1]['badge']);
        $this->assertSame(null, PlanBillingOptions::find($plan, '/bulan'), 'A renewal-only duration is not sold for the first payment.');
        $this->assertSame(1000000.0, PlanBillingOptions::find($plan, '/tahun')['renewal_price']);

        // Harga perpanjangan opsi harga mengikuti opsi perpanjangan durasinya.
        $plan['renewal_billing_options'][0] = ['billing_period' => '/tahun', 'price_mode' => 'percent', 'discount_percent' => 10];
        $this->assertSame(5400000.0, PlanBillingOptions::find($plan, '/tahun')['renewal_price']);
        $this->assertSame(true, PlanBillingOptions::find($plan, '/tahun')['discount_first_payment_only']);

        // Durasi opsi harga yang tidak ada di daftar memakai kolom perpanjangannya sendiri.
        $plan['additional_billing_options'][] = ['billing_period' => '/6 bulan', 'price' => 2500000];
        $sixMonths = PlanBillingOptions::findRenewal($plan, '/6 bulan');
        $this->assertSame(3000000.0, $sixMonths['renewal_price']);
        $this->assertSame(true, $sixMonths['is_derived']);
    }

    private function firstPaymentCannotPickARenewalOnlyDuration(): void
    {
        [, $service] = $this->fixture();

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/bulan']);
        }, 'selected_plan_billing_period');

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/tahun']);
        $this->assertSame(1000000.0, $chosen['selected_plan_price']);
    }

    private function showroomThatPaidBeforePicksFromTheRenewalOptions(): void
    {
        [$pdo, $service] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/tahun']);
        $this->payAndConfirm($pdo, $service);
        $this->assertSame(1000000.0, (float) $this->column($pdo, 'selected_plan_price'), 'The yearly renewal is the nominal renewal price.');

        $monthly = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/bulan']);
        $this->assertSame('/bulan', $monthly['selected_plan_billing_period'], 'A renewal-only duration can be picked after paying.');
        $this->assertSame(500000.0, $monthly['selected_plan_price']);
        $this->assertSame('unpaid', $monthly['subscription_payment_status']);

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(500000.0, (float) $this->column($pdo, 'selected_plan_price'), 'It keeps renewing at its renewal price.');

        $again = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand']);
        $this->assertSame('/bulan', $again['selected_plan_billing_period'], 'The plan name alone keeps the renewal-only duration.');
        $this->assertSame('paid', $again['subscription_payment_status']);
    }

    private function inactiveRenewalKeepsRunningButCannotBeChosen(): void
    {
        [$pdo, $service, $master] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/tahun']);
        $this->payAndConfirm($pdo, $service);
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/bulan']);
        $this->payAndConfirm($pdo, $service);

        $plans = $this->plans();
        $plans[0]['renewal_billing_options'][1]['status'] = 'inactive';
        $master->upsert('pricing.plans', ['data' => ['plans' => $plans]]);

        $this->assertSame(500000.0, PromoRenewalPricing::currentPrice($plans, 'Grand', '/bulan'), 'Showrooms on it keep renewing at its price.');
        $kept = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand']);
        $this->assertSame('/bulan', $kept['selected_plan_billing_period']);

        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/tahun']);
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Grand', 'selected_plan_billing_period' => '/bulan']);
        }, 'selected_plan_billing_period');
    }

    private function usedRenewalOnlyDurationCannotBeRemoved(): void
    {
        [$pdo, , $master] = $this->fixture();
        $plans = $this->plans();
        $plans[0]['renewal_billing_options'][] = ['billing_period' => '/6 bulan', 'price_mode' => 'percent', 'discount_percent' => 10];
        $master->upsert('pricing.plans', ['data' => ['plans' => $plans]]);
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Grand', selected_plan_billing_period = '/6 bulan' WHERE id = 1");

        $removed = $plans;
        array_pop($removed[0]['renewal_billing_options']);
        $this->expectException(ValidationException::class, function () use ($master, $removed): void {
            $master->upsert('pricing.plans', ['data' => ['plans' => $removed]]);
        }, 'plans');

        $inactive = $plans;
        $inactive[0]['renewal_billing_options'][2]['status'] = 'inactive';
        $master->upsert('pricing.plans', ['data' => ['plans' => $inactive]]);
        $saved = $master->get('pricing.plans')['data']['plans'][0]['renewal_billing_options'];
        $this->assertSame('inactive', $saved[2]['status'], 'Deactivating a used renewal option is fine.');
        $this->assertSame(2700000.0, PromoRenewalPricing::currentPrice($inactive, 'Grand', '/6 bulan'));
    }

    private function renewalFieldsAreValidated(): void
    {
        [, , $master] = $this->fixture();
        $cases = [
            'plans.0.renewal_billing_options.0.price_mode' => function (array $plans): array {
                $plans[0]['renewal_billing_options'][0]['price_mode'] = 'gratis';
                return $plans;
            },
            'plans.0.renewal_billing_options.0.discount_percent' => function (array $plans): array {
                $plans[0]['renewal_billing_options'][0] = ['billing_period' => '/tahun', 'price_mode' => 'percent', 'discount_percent' => 120];
                return $plans;
            },
            'plans.0.renewal_billing_options.0.price' => function (array $plans): array {
                $plans[0]['renewal_billing_options'][0]['price'] = 0;
                return $plans;
            },
            'plans.0.renewal_billing_options.1.status' => function (array $plans): array {
                $plans[0]['renewal_billing_options'][1]['status'] = 'hidden';
                return $plans;
            },
            'plans.0.renewal_billing_options.1.billing_period' => function (array $plans): array {
                $plans[0]['renewal_billing_options'][1]['billing_period'] = '';
                return $plans;
            },
            'plans.0.renewal_billing_options.1.badge' => function (array $plans): array {
                $plans[0]['renewal_billing_options'][1]['badge'] = str_repeat('x', 31);
                return $plans;
            },
            'plans.0.renewal_billing_options' => function (array $plans): array {
                for ($months = 2; $months <= 12; $months++) {
                    $plans[0]['renewal_billing_options'][] = ['billing_period' => '/' . $months . ' bulan'];
                }
                return $plans;
            },
        ];

        foreach ($cases as $key => $change) {
            $this->expectException(ValidationException::class, function () use ($master, $change): void {
                $master->upsert('pricing.plans', ['data' => ['plans' => $change($this->plans())]]);
            }, $key);
        }
    }

    /** Promo Grand Opening: dibayar per tahun dulu, perpanjangannya juga bisa per bulan. */
    private function plans(): array
    {
        return [
            [
                'name' => 'Grand',
                'price' => 500000,
                'billing_period' => '/bulan',
                'status' => 'active',
                'additional_billing_options' => [
                    ['billing_period' => '/tahun', 'price' => 1000000, 'original_price' => 6000000],
                ],
                'renewal_billing_options' => [
                    ['billing_period' => '/tahun', 'label' => 'Tahunan', 'price_mode' => 'nominal', 'price' => 1000000],
                    ['billing_period' => '/bulan', 'label' => 'Bulanan', 'badge' => 'Fleksibel', 'price_mode' => 'normal'],
                ],
            ],
            ['name' => 'Basic', 'price' => 200000, 'billing_period' => '/bulan', 'status' => 'active'],
        ];
    }

    private function payAndConfirm(PDO $pdo, ShowroomService $service): void
    {
        $pdo->exec("UPDATE showrooms SET subscription_payment_status = 'pending_verification',
            subscription_proof_path = '/storage/uploads/showrooms/1/subscription/bukti.png' WHERE id = 1");
        $service->confirmSubscriptionPayment(self::ADMIN, 1);
    }

    /**
     * @return array{0: PDO, 1: ShowroomService, 2: MasterDataService}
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
        $pdo->exec('CREATE TABLE api_versions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, resource_name TEXT, display_name TEXT NULL,
            version_number INTEGER, created_at TEXT NULL, updated_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE master_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT, master_key TEXT, data_json TEXT, api_version_id INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('pricing.plans', :data, '2026-12-01')")
            ->execute(['data' => json_encode(['plans' => $this->plans()])]);

        $showrooms = new ShowroomRepository($pdo);
        $master = new MasterDataService(
            $pdo,
            new MasterDataRepository($pdo),
            new ApiVersionService(new ApiVersionRepository($pdo)),
            new PricingPlanService($showrooms)
        );

        $service = new ShowroomService(
            $showrooms,
            $master,
            new FakeManualTransferStorageService(),
            (new ReflectionClass(MidtransHttpClient::class))->newInstanceWithoutConstructor(),
            new AuthUserRepository($pdo)
        );

        return [$pdo, $service, $master];
    }

    private function column(PDO $pdo, string $column)
    {
        return $pdo->query('SELECT ' . $column . ' FROM showrooms WHERE id = 1')->fetchColumn();
    }
}
