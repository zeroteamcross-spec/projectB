<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Services\AffiliateService;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use ReflectionClass;
use Tests\TestCase;

/**
 * "Batasi jumlah marketing" di Master Harga: showroom hanya bisa punya
 * marketing aktif sebanyak batas paket cabang utamanya. Marketing nonaktif
 * tidak dihitung, dan mengaktifkan kembali juga dicek.
 */
class MarketingLimitTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller'];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->activeMarketingStopsAtThePlanLimit();
        $this->reactivatingCountsTowardTheLimit();
        $this->noLimitAndZeroLimit();
        $this->mainBranchPlanDecidesAndAdminIsExempt();
        $this->choosingAPlanCopiesItsMarketingLimit();
        $this->activeMarketingAddonRaisesTheLimit();
    }

    private function activeMarketingAddonRaisesTheLimit(): void
    {
        [$pdo, $service] = $this->affiliateFixture([100 => 2], true);
        $pdo->exec("INSERT INTO showroom_addons (showroom_id, addon_type, addon_option_id, quantity, monthly_price, status, renewal_action, started_at, created_at)
            VALUES (100, 'marketing', 'm1', 1, 30000, 'active', 'keep', '2026-12-17 09:00:00', '2026-12-17 09:00:00')");

        $service->createManaged(self::SELLER, $this->payload('andi'));
        $service->createManaged(self::SELLER, $this->payload('budi'));
        $service->createManaged(self::SELLER, $this->payload('cici'));
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->createManaged(self::SELLER, $this->payload('dedi'));
        }, 'marketing_limit');
        $this->assertSame(3, $service->listBySeller(self::SELLER, 1, [])['meta']['marketing_limit'], 'Plan limit 2 + add-on 1.');

        $pdo->exec("UPDATE showroom_addons SET status = 'stopped'");
        $this->assertSame(2, $service->listBySeller(self::SELLER, 1, [])['meta']['marketing_limit'], 'A stopped add-on adds nothing.');
    }

    private function activeMarketingStopsAtThePlanLimit(): void
    {
        [$pdo, $service] = $this->affiliateFixture([100 => 2]);

        $service->createManaged(self::SELLER, $this->payload('andi'));
        $service->createManaged(self::SELLER, $this->payload('budi'));
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->createManaged(self::SELLER, $this->payload('cici'));
        }, 'marketing_limit');

        $inactive = $service->createManaged(self::SELLER, $this->payload('cici', 'inactive'));
        $this->assertSame('inactive', $inactive['status'], 'An inactive marketing does not use a slot.');
        $this->assertSame(2, (int) $pdo->query("SELECT COUNT(*) FROM affiliates WHERE status = 'active'")->fetchColumn());

        $list = $service->listBySeller(self::SELLER, 1, []);
        $this->assertSame(2, $list['meta']['marketing_limit'], 'The list tells the page the plan limit.');
    }

    private function reactivatingCountsTowardTheLimit(): void
    {
        [, $service] = $this->affiliateFixture([100 => 1]);
        $andi = $service->createManaged(self::SELLER, $this->payload('andi'));
        $budi = $service->createManaged(self::SELLER, $this->payload('budi', 'inactive'));

        $this->expectException(ValidationException::class, function () use ($service, $budi): void {
            $service->updateManaged(self::SELLER, (int) $budi['id'], $this->payload('budi', 'active'));
        }, 'marketing_limit');

        $service->updateManaged(self::SELLER, (int) $andi['id'], $this->payload('andi', 'inactive'));
        $activated = $service->updateManaged(self::SELLER, (int) $budi['id'], $this->payload('budi', 'active'));
        $this->assertSame('active', $activated['status'], 'Deactivating one marketing frees its slot.');

        // Jalur lama PATCH /api/affiliates/{id}/settings juga dicek.
        $this->expectException(ValidationException::class, function () use ($service, $andi): void {
            $service->updateSettings(self::SELLER, (int) $andi['id'], ['status' => 'active']);
        }, 'marketing_limit');

        // Mengedit marketing yang sudah aktif tidak terhalang batas.
        $edited = $service->updateManaged(self::SELLER, (int) $budi['id'], $this->payload('budi', 'active', '0800 0000 0999'));
        $this->assertSame('active', $edited['status']);
    }

    private function noLimitAndZeroLimit(): void
    {
        [, $service] = $this->affiliateFixture([100 => null]);
        foreach (['andi', 'budi', 'cici'] as $code) {
            $service->createManaged(self::SELLER, $this->payload($code));
        }
        $this->assertSame(null, $service->listBySeller(self::SELLER, 1, [])['meta']['marketing_limit'], 'No limit on the plan means no limit.');

        [, $service] = $this->affiliateFixture([100 => 0]);
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->createManaged(self::SELLER, $this->payload('andi'));
        }, 'marketing_limit');
        $service->createManaged(self::SELLER, $this->payload('andi', 'inactive'));
    }

    private function mainBranchPlanDecidesAndAdminIsExempt(): void
    {
        // Cabang utama (dibuat paling dulu) membolehkan 1; cabang kedua 5.
        [$pdo, $service] = $this->affiliateFixture([100 => 1, 200 => 5]);
        $service->createManaged(self::SELLER, $this->payload('andi'));
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->createManaged(self::SELLER, $this->payload('budi'));
        }, 'marketing_limit');

        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (31, 'affiliate_admin', 'Dodi', 'dodi@example.test', 'active', 1),
            (32, 'affiliate_admin', 'Eka', 'eka@example.test', 'active', 1)");
        $byAdmin = $service->create(self::ADMIN, ['user_id' => 31, 'seller_user_id' => 1, 'commission_type' => 'flat', 'commission_flat' => 0]);
        $this->assertSame('active', $byAdmin['status'], 'Admin is not held back by the plan, like the listing limit.');

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->create(self::SELLER, ['user_id' => 32, 'commission_type' => 'flat', 'commission_flat' => 0]);
        }, 'marketing_limit');
    }

    private function choosingAPlanCopiesItsMarketingLimit(): void
    {
        [$pdo, $service] = $this->showroomFixture();

        $basic = $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Basic']);
        $this->assertSame(3, $basic['selected_plan_marketing_limit']);
        $this->assertSame(3, (int) $pdo->query('SELECT selected_plan_marketing_limit FROM showrooms WHERE id = 100')->fetchColumn());

        $none = $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Tanpa Marketing']);
        $this->assertSame(0, $none['selected_plan_marketing_limit']);

        $pro = $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Pro']);
        $this->assertSame(null, $pro['selected_plan_marketing_limit'], 'A plan without a limit copies no limit.');

        // Menyimpan profil tanpa memilih paket tidak mengubah batasnya.
        $service->upsertMine(self::SELLER, ['selected_plan_name' => 'Basic']);
        $profile = $service->upsertMine(self::SELLER, ['name' => 'Jaya Motor Baru']);
        $this->assertSame(3, $profile['selected_plan_marketing_limit']);
    }

    private function payload(string $code, string $status = 'active', string $phone = '0800 0000 0301'): array
    {
        return [
            'name' => ucfirst($code),
            'email' => $code . '@example.test',
            'phone_number' => $phone,
            'referral_code' => $code,
            'password' => 'rahasia123',
            'status' => $status,
        ];
    }

    /**
     * @param array<int, int|null> $branchLimits showroom id => batas marketing; id kecil = cabang lebih dulu.
     * @return array{0: PDO, 1: AffiliateService}
     */
    private function affiliateFixture(array $branchLimits, bool $withAddons = false): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, name TEXT, phone_number TEXT, email TEXT, password_hash TEXT,
            address TEXT, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (1, 'seller', 'Pemilik', 'pemilik@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL,
            phone_number TEXT NULL, is_affiliate_chat_to_showroom INTEGER NOT NULL DEFAULT 0,
            created_at TEXT, deleted_at TEXT
        )');
        $insert = $pdo->prepare('INSERT INTO showrooms (id, user_id, name, selected_plan_marketing_limit, created_at) VALUES (?, 1, ?, ?, ?)');
        foreach ($branchLimits as $id => $limit) {
            $insert->execute([$id, 'Cabang ' . $id, $limit, sprintf('2026-%02d-01 00:00:00', min(12, (int) ($id / 100)))]);
        }
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT,
            commission_type TEXT, commission_percent REAL, commission_flat REAL,
            total_clicks INTEGER, total_transactions INTEGER, total_commission REAL,
            status TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT,
            bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL
        )');

        if ($withAddons) {
            $pdo->exec('CREATE TABLE showroom_addons (
                id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, addon_type TEXT, addon_option_id TEXT, quantity INTEGER,
                monthly_price REAL, status TEXT, period_ends_at TEXT NULL, renewal_action TEXT, renewal_option_id TEXT NULL,
                billed_at TEXT NULL, started_at TEXT, stopped_at TEXT NULL, created_at TEXT, updated_at TEXT NULL
            )');
        }

        $service = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo),
            null,
            null,
            null,
            $withAddons ? new ShowroomAddonRepository($pdo) : null
        );

        return [$pdo, $service];
    }

    /**
     * @return array{0: PDO, 1: ShowroomService}
     */
    private function showroomFixture(): array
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
                    ['name' => 'Basic', 'price' => 500000, 'billing_period' => '/bulan', 'marketing_limit' => 3, 'status' => 'active'],
                    ['name' => 'Tanpa Marketing', 'price' => 300000, 'billing_period' => '/bulan', 'marketing_limit' => 0, 'status' => 'active'],
                    ['name' => 'Pro', 'price' => 1500000, 'billing_period' => '/bulan', 'status' => 'active'],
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
