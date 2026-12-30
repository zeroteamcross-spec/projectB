<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Partners\Repositories\PartnerCommissionRepository;
use App\Modules\Partners\Services\PartnerCommissionService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * Mitra Carlynk tahap 3: komisi per pilihan harga (Master Harga) dan komisi
 * yang tercatat saat pembayaran pertama showroom bawaan Mitra lunas
 * (docs/RANCANGAN_MITRA_CARLYNK.md, keputusan B1-B4, K2-K4).
 */
class PartnerCommissionTest extends TestCase
{
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->midtransFirstPaymentRecordsAPercentCommission();
        $this->adminApprovalRecordsAFlatCommission();
        $this->onlyTheFirstPaymentEarns();
        $this->paymentsWithoutARuleOrMitraEarnNothing();
        $this->ruleChangesApplyOnlyToLaterPayments();
        $this->inactiveMitraStillEarnsForAShowroomBroughtEarlier();
        $this->freePlanEarnsNothing();
        $this->commissionProblemsNeverBlockThePayment();
        $this->theMitraIsNotified();
        $this->onlyAdminsManageRules();
        $this->planRulesAreValidatedAndSavedPerDuration();
        $this->percentAmountsRoundToWholeRupiah();
    }

    private function midtransFirstPaymentRecordsAPercentCommission(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $orderId = $this->midtransShowroom($pdo);

        $first = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        $service->handleSubscriptionMidtransCallback($this->settlement($orderId));

        $this->assertSame(true, $first['processed']);
        $ledgers = $this->ledgers($pdo);
        $this->assertSame(1, count($ledgers), 'A repeated Midtrans notice records one commission.');
        $ledger = $ledgers[0];
        $this->assertSame(1, (int) $ledger['partner_id']);
        $this->assertSame(1, (int) $ledger['showroom_id']);
        $this->assertSame((int) $pdo->query('SELECT id FROM showroom_subscription_payments')->fetchColumn(), (int) $ledger['subscription_payment_id']);
        $this->assertSame('plan_pro', $ledger['plan_id']);
        $this->assertSame(1, (int) $ledger['billing_months']);
        $this->assertSame(1500000, (int) $ledger['base_amount'], 'The base is the plan price paid.');
        $this->assertSame('percent', $ledger['commission_type']);
        $this->assertSame(10, (int) $ledger['commission_value_snapshot']);
        $this->assertSame(150000, (int) $ledger['commission_amount']);
        $this->assertSame('accrued', $ledger['ledger_status']);
        $this->assertSame(null, $ledger['payout_id']);
    }

    private function adminApprovalRecordsAFlatCommission(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_istimewa', 18, 'flat', 75000);
        $this->manualShowroom($pdo, 'Paket Istimewa', 1300000, '/18 bulan');

        $service->confirmSubscriptionPayment(self::ADMIN, 1);

        $ledgers = $this->ledgers($pdo);
        $this->assertSame(1, count($ledgers));
        $this->assertSame('plan_istimewa', $ledgers[0]['plan_id']);
        $this->assertSame(18, (int) $ledgers[0]['billing_months']);
        $this->assertSame(1300000, (int) $ledgers[0]['base_amount']);
        $this->assertSame(75000, (int) $ledgers[0]['commission_amount'], 'A flat commission is paid as set.');
    }

    private function onlyTheFirstPaymentEarns(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $orderId = $this->midtransShowroom($pdo);
        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, plan_name, plan_price, plan_billing_period, payment_method, status, decided_at, created_at)
            VALUES (1, 'Pro', 1500000, '/bulan', 'manual', 'paid', '2026-11-01 10:00:00', '2026-11-01 10:00:00')");

        $service->handleSubscriptionMidtransCallback($this->settlement($orderId));

        $this->assertSame(2, (int) $pdo->query("SELECT COUNT(*) FROM showroom_subscription_payments WHERE status = 'paid'")->fetchColumn());
        $this->assertSame(0, count($this->ledgers($pdo)), 'A renewal earns no commission.');
    }

    private function paymentsWithoutARuleOrMitraEarnNothing(): void
    {
        // Aturan ada, tetapi untuk durasi lain.
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 6, 'percent', 10);
        $service->handleSubscriptionMidtransCallback($this->settlement($this->midtransShowroom($pdo)));
        $this->assertSame(0, count($this->ledgers($pdo)), 'A duration without its own rule earns nothing.');

        // Showroom yang tidak dibawa Mitra.
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $orderId = $this->midtransShowroom($pdo);
        $pdo->exec('UPDATE showrooms SET partner_id = NULL WHERE id = 1');
        $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        $this->assertSame(0, count($this->ledgers($pdo)), 'A showroom without a Mitra earns nothing.');

        // Paket yang tidak ada lagi di Master Harga.
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $this->manualShowroom($pdo, 'Paket Lama', 900000, '/bulan');
        $service->confirmSubscriptionPayment(self::ADMIN, 1);
        $this->assertSame(0, count($this->ledgers($pdo)), 'A plan missing from Master Harga earns nothing.');
    }

    private function ruleChangesApplyOnlyToLaterPayments(): void
    {
        [$pdo, $service, $commissions] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $service->handleSubscriptionMidtransCallback($this->settlement($this->midtransShowroom($pdo)));

        $commissions->savePlanRules(self::ADMIN, 'plan_pro', [
            ['billing_months' => 1, 'commission_type' => 'flat', 'commission_value' => 20000],
        ]);

        $ledger = $this->ledgers($pdo)[0];
        $this->assertSame('percent', $ledger['commission_type'], 'A recorded commission keeps its own copy of the rule.');
        $this->assertSame(150000, (int) $ledger['commission_amount']);
    }

    /** Mitra dikunci saat showroom mendaftar (K1), jadi showroom bawaannya tetap memberi komisi. */
    private function inactiveMitraStillEarnsForAShowroomBroughtEarlier(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $pdo->exec("UPDATE partners SET status = 'inactive' WHERE id = 1");
        $service->handleSubscriptionMidtransCallback($this->settlement($this->midtransShowroom($pdo)));

        $this->assertSame(1, count($this->ledgers($pdo)));
    }

    private function freePlanEarnsNothing(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'flat', 50000);
        $this->manualShowroom($pdo, 'Pro', 0, '/bulan');
        $service->confirmSubscriptionPayment(self::ADMIN, 1);

        $this->assertSame(0, count($this->ledgers($pdo)), 'A Rp0 payment earns nothing, even with a flat rule.');
    }

    private function commissionProblemsNeverBlockThePayment(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $orderId = $this->midtransShowroom($pdo);
        $pdo->exec('DROP TABLE partner_commission_ledgers');

        $previous = ini_set('error_log', PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null');
        try {
            $result = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        } finally {
            ini_set('error_log', (string) $previous);
        }

        $this->assertSame(true, $result['processed'], 'The payment is still processed.');
        $this->assertSame(1, (int) $pdo->query("SELECT COUNT(*) FROM showroom_subscription_payments WHERE status = 'paid'")->fetchColumn());
    }

    private function theMitraIsNotified(): void
    {
        $notes = new RecordingPartnerNotifications();
        [$pdo, $service] = $this->fixture($notes);
        $this->rule($pdo, 'plan_pro', 1, 'percent', 10);
        $service->handleSubscriptionMidtransCallback($this->settlement($this->midtransShowroom($pdo)));

        $this->assertSame(1, count($notes->sent));
        $note = $notes->sent[0];
        $this->assertSame(500, $note['user_id'], 'The Mitra account is notified.');
        $this->assertSame('partner', $note['role']);
        $this->assertSame('partner_commission_accrued', $note['type']);
        $this->assertSame('partner_commission_ledger', $note['source_type']);
        $this->assertTrue(strpos($note['body'], 'Rp150.000') !== false, 'The body shows the amount: ' . $note['body']);
        $this->assertTrue(strpos($note['body'], 'Jaya Motor') !== false, 'The body names the showroom.');
    }

    private function onlyAdminsManageRules(): void
    {
        [, , $commissions] = $this->fixture();

        foreach ([null, ['id' => 7, 'role' => 'seller'], ['id' => 500, 'role' => 'partner']] as $user) {
            $this->expectException(\Throwable::class, static function () use ($commissions, $user): void {
                $commissions->rules($user);
            });
            $this->expectException(\Throwable::class, static function () use ($commissions, $user): void {
                $commissions->savePlanRules($user, 'plan_pro', []);
            });
        }
        $this->assertSame([], $commissions->rules(['id' => 98, 'role' => 'super_admin']));
    }

    private function planRulesAreValidatedAndSavedPerDuration(): void
    {
        [$pdo, , $commissions] = $this->fixture();

        $this->expectException(NotFoundException::class, static function () use ($commissions): void {
            $commissions->savePlanRules(self::ADMIN, 'plan_tidak_ada', []);
        });

        $invalid = [
            [[['billing_months' => 3, 'commission_type' => 'percent', 'commission_value' => 10]], 'rules.0.billing_months'],
            [[['billing_months' => 18, 'commission_type' => 'percent', 'commission_value' => 120]], 'rules.0.commission_value'],
            [[['billing_months' => 18, 'commission_type' => 'percent', 'commission_value' => '10.555']], 'rules.0.commission_value'],
            [[['billing_months' => 18, 'commission_type' => 'flat', 'commission_value' => '1500.5']], 'rules.0.commission_value'],
            [[['billing_months' => 18, 'commission_type' => 'bonus', 'commission_value' => 10]], 'rules.0.commission_type'],
            [[['billing_months' => 18, 'commission_type' => 'flat', 'commission_value' => 1], ['billing_months' => 18, 'commission_type' => 'flat', 'commission_value' => 2]], 'rules.1.billing_months'],
        ];
        foreach ($invalid as [$rows, $key]) {
            $this->expectException(ValidationException::class, static function () use ($commissions, $rows): void {
                $commissions->savePlanRules(self::ADMIN, 'plan_istimewa', $rows);
            }, $key);
        }
        $this->expectException(ValidationException::class, static function () use ($commissions): void {
            $commissions->savePlanRules(self::ADMIN, 'plan_istimewa', ['bukan' => 'daftar']);
        }, 'rules');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM partner_commission_rules')->fetchColumn(), 'Invalid rows save nothing.');

        // Durasi 9 bulan adalah harga normal yang tidak dijual lagi, tetapi
        // komisinya tetap bisa diatur untuk showroom yang masih memakainya.
        $saved = $commissions->savePlanRules(self::ADMIN, 'plan_istimewa', [
            ['billing_months' => 18, 'commission_type' => 'percent', 'commission_value' => '12.5'],
            ['billing_months' => 9, 'commission_type' => 'flat', 'commission_value' => 50000],
        ]);
        $this->assertSame([9, 18], array_column($saved, 'billing_months'));
        $this->assertSame(50000, $saved[0]['commission_value']);
        $this->assertSame(99, (int) $pdo->query("SELECT updated_by FROM partner_commission_rules WHERE plan_id = 'plan_istimewa' AND billing_months = 9")->fetchColumn(), 'The admin who saved is kept.');
        $this->assertSame(12.5, $saved[1]['commission_value']);

        $this->rule($pdo, 'plan_pro', 1, 'flat', 10000);
        $saved = $commissions->savePlanRules(self::ADMIN, 'plan_istimewa', [
            ['billing_months' => 18, 'commission_type' => 'flat', 'commission_value' => 100000],
        ]);
        $this->assertSame([[9, 'flat', 50000], [18, 'flat', 100000]], array_map(
            static fn (array $rule): array => [$rule['billing_months'], $rule['commission_type'], $rule['commission_value']],
            $saved
        ), 'A duration that is not sent is left as it was.');

        $saved = $commissions->savePlanRules(self::ADMIN, 'plan_istimewa', [
            ['billing_months' => 18, 'commission_type' => 'flat', 'commission_value' => ''],
            ['billing_months' => 9, 'commission_type' => '', 'commission_value' => 50000],
        ]);
        $this->assertSame([], $saved, 'An empty type or value removes the commission.');
        $this->assertSame(1, count($commissions->rules(self::ADMIN)), 'Other plans keep their rules.');
    }

    private function percentAmountsRoundToWholeRupiah(): void
    {
        $this->assertSame(124875.0, PartnerCommissionService::amount('percent', 12.5, 999000));
        $this->assertSame(1.0, PartnerCommissionService::amount('percent', 0.01, 5000), 'Rp0,50 rounds up to Rp1.');
        $this->assertSame(75000.0, PartnerCommissionService::amount('flat', 75000, 100));
    }

    private function rule(PDO $pdo, string $planId, int $months, string $type, float $value): void
    {
        $stmt = $pdo->prepare("INSERT INTO partner_commission_rules (plan_id, billing_months, commission_type, commission_value, created_at)
            VALUES (:plan_id, :months, :type, :value, '2026-12-22 08:00:00')");
        $stmt->execute(['plan_id' => $planId, 'months' => $months, 'type' => $type, 'value' => $value]);
    }

    private function midtransShowroom(PDO $pdo): string
    {
        $orderId = 'SUBSCR-1-' . (time() - 60) . '-' . strtoupper(bin2hex(random_bytes(2)));
        $stmt = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_price,
                selected_plan_billing_period, subscription_payment_status, subscription_payment_method,
                subscription_midtrans_order_id, subscription_midtrans_payment_data, is_active, partner_id)
            VALUES (1, 7, 'jaya', 'Jaya Motor', 'Pro', 1500000, '/bulan', 'unpaid', 'midtrans', :order_id,
                '{\"bank\":\"bca\",\"va_number\":\"123\"}', 1, 1)");
        $stmt->execute(['order_id' => $orderId]);

        return $orderId;
    }

    private function manualShowroom(PDO $pdo, string $planName, int $price, string $period): void
    {
        $stmt = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_price,
                selected_plan_billing_period, subscription_payment_status, subscription_payment_method,
                subscription_proof_path, subscription_proof_submitted_at, is_active, partner_id)
            VALUES (1, 7, 'jaya', 'Jaya Motor', :plan, :price, :period, 'pending_verification', 'manual',
                '/storage/uploads/showrooms/1/subscription/bukti.webp', '2026-12-22 09:00:00', 1, 1)");
        $stmt->execute(['plan' => $planName, 'price' => $price, 'period' => $period]);
    }

    private function settlement(string $orderId): array
    {
        return ['order_id' => $orderId, 'transaction_status' => 'settlement', 'fraud_status' => 'accept', 'transaction_id' => 'trx-' . $orderId];
    }

    private function ledgers(PDO $pdo): array
    {
        return $pdo->query('SELECT * FROM partner_commission_ledgers ORDER BY id')->fetchAll();
    }

    /**
     * @return array{0: PDO, 1: ShowroomService, 2: PartnerCommissionService}
     */
    private function fixture(?NotificationService $notes = null): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (7, 'seller', 'Pemilik', 'p@example.test', 'active', 0),
            (500, 'partner', 'Andi', 'andi@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, custom_domain TEXT NULL, custom_domain_status TEXT NULL,
            custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL, custom_domain_activated_at TEXT NULL,
            name TEXT, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL,
            bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL, header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price INTEGER NULL, selected_plan_renewal_price INTEGER NULL, selected_plan_renewal_base_price INTEGER NULL, selected_plan_billing_period TEXT NULL,
            selected_plan_listing_limit INTEGER NULL, selected_plan_allows_multi_branch INTEGER NULL,
            selected_plan_staff_limit INTEGER NULL, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL, selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NULL, subscription_proof_path TEXT NULL, subscription_proof_note TEXT NULL,
            subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL, subscription_confirmed_by INTEGER NULL,
            subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL, subscription_next_due_at TEXT NULL,
            subscription_payment_method TEXT NULL, subscription_midtrans_order_id TEXT NULL,
            subscription_midtrans_transaction_id TEXT NULL, subscription_midtrans_payment_data TEXT NULL,
            subscription_midtrans_expires_at TEXT NULL, subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            partner_id INTEGER NULL, partner_referral_code_snapshot TEXT NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price INTEGER NULL,
            plan_billing_period TEXT NULL, payment_method TEXT NULL, proof_path TEXT NULL, proof_note TEXT NULL,
            proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL, midtrans_transaction_id TEXT NULL,
            midtrans_payment_data TEXT NULL, midtrans_paid_at TEXT NULL, status TEXT, decided_at TEXT NULL,
            decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NULL
        )');
        $pdo->exec("CREATE TABLE partners (id INTEGER PRIMARY KEY, user_id INTEGER, referral_code TEXT, status TEXT, deleted_at TEXT NULL)");
        $pdo->exec("INSERT INTO partners (id, user_id, referral_code, status) VALUES (1, 500, 'andi-jualmobil', 'active')");
        $pdo->exec('CREATE TABLE partner_commission_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT, plan_id TEXT NOT NULL, billing_months INTEGER NOT NULL,
            commission_type TEXT NOT NULL, commission_value REAL NOT NULL, updated_by INTEGER NULL,
            created_at TEXT NOT NULL, updated_at TEXT NULL, UNIQUE (plan_id, billing_months)
        )');
        $pdo->exec('CREATE TABLE partner_commission_ledgers (
            id INTEGER PRIMARY KEY AUTOINCREMENT, partner_id INTEGER NOT NULL, showroom_id INTEGER NOT NULL,
            subscription_payment_id INTEGER NOT NULL UNIQUE, plan_id TEXT NULL, plan_name TEXT NULL, plan_billing_period TEXT NULL,
            billing_months INTEGER NOT NULL, base_amount REAL NOT NULL, commission_type TEXT NOT NULL,
            commission_value_snapshot REAL NOT NULL, commission_amount REAL NOT NULL, ledger_status TEXT NOT NULL DEFAULT \'accrued\',
            payout_id INTEGER NULL, accrued_at TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number INTEGER)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY, master_key TEXT, data_json TEXT, api_version_id INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $plans = json_encode(['plans' => [
            ['id' => 'plan_pro_lama', 'name' => 'Pro', 'status' => 'inactive', 'price' => 900000, 'billing_period' => '/bulan'],
            ['id' => 'plan_pro', 'name' => 'Pro', 'status' => 'active', 'price' => 1500000, 'billing_period' => '/bulan', 'additional_billing_options' => []],
            ['id' => 'plan_istimewa', 'name' => 'Paket Istimewa', 'status' => 'active', 'price' => 800000, 'billing_period' => '/9 bulan', 'additional_billing_options' => [
                ['billing_period' => '/18 bulan', 'status' => 'active', 'price_mode' => 'nominal', 'price' => 1300000],
            ]],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('pricing.plans', :data, '2026-12-22 08:00:00')");
        $stmt->execute(['data' => $plans]);

        $commissions = new PartnerCommissionService(new PartnerCommissionRepository($pdo), new MasterDataRepository($pdo), $notes);
        $service = new ShowroomService(
            new ShowroomRepository($pdo),
            (new ReflectionClass(MasterDataService::class))->newInstanceWithoutConstructor(),
            new FakeManualTransferStorageService(),
            (new ReflectionClass(MidtransHttpClient::class))->newInstanceWithoutConstructor(),
            new AuthUserRepository($pdo),
            null,
            null,
            null,
            null,
            null,
            $commissions
        );

        return [$pdo, $service, $commissions];
    }
}

/** Menyimpan notifikasi yang dikirim, tanpa database. */
class RecordingPartnerNotifications extends NotificationService
{
    public array $sent = [];

    public function __construct()
    {
        parent::__construct((new ReflectionClass(NotificationRepository::class))->newInstanceWithoutConstructor());
    }

    public function createOnce(array $data): array
    {
        $this->sent[] = $data;

        return $data;
    }
}
