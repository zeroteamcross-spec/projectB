<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Cars\Services\CarService;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomAddonBilling;
use App\Modules\Showrooms\Services\ShowroomAddonService;
use App\Modules\Showrooms\Services\ShowroomLimitEnforcer;
use App\Modules\Sliders\Repositories\SliderRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use Tests\TestCase;

/**
 * Batas paket turun = yang aktif ikut turun (docs/TUGAS_ADDON_MASTER_HARGA.md
 * aturan 14): saat tagihan paket lunas, kelebihan mobil diarsipkan (draf,
 * lalu terjual, lalu tayang terbaru; yang sedang dipesan tidak ikut) dan
 * kelebihan marketing dinonaktifkan (terbaru dulu).
 */
class ShowroomLimitEnforcementTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller', 'name' => 'Pemilik', 'email' => 'p@example.test'];
    private const ADMIN = ['id' => 9, 'role' => 'admin', 'name' => 'Admin'];

    public function run(): void
    {
        $this->excessCarsAreArchivedDraftsThenSoldThenNewest();
        $this->excessMarketingIsDeactivatedNewestFirst();
        $this->limitsWithinReachChangeNothing();
        $this->confirmedRenewalWithStoppedAddonsAppliesTheLowerLimits();
        $this->paidSwitchToASmallerPlanAppliesItsLimits();
        $this->archivedCarComesBackOnlyWithinTheLimit();
        $this->excessSlidersAreArchivedInactiveFirstThenFromTheBottom();
        $this->stoppedSliderAddonArchivesTheExtraSlidersOnRenewal();
    }

    private function excessSlidersAreArchivedInactiveFirstThenFromTheBottom(): void
    {
        [$pdo, , , $limits, $notes] = $this->fixture();
        // Showroom #100: 1 slider gratis + add-on +2 = 3. Ada 5 yang belum
        // diarsipkan: #1 (urutan 10), #2 (20), #3 nonaktif (5), #4 (30),
        // #5 (30, lebih baru). #6 sudah arsip, #7 milik showroom lain.
        $this->activeAddon($pdo, 'slider', 's2', 2, 15000);
        $this->slider($pdo, 1, 10);
        $this->slider($pdo, 2, 20);
        $this->slider($pdo, 3, 5, false);
        $this->slider($pdo, 4, 30);
        $this->slider($pdo, 5, 30);
        $this->slider($pdo, 6, 40, true, true);
        $this->slider($pdo, 7, 50, true, false, 200);

        $result = $limits->enforce(100);
        $this->assertSame(3, $result['slider_limit']);
        $this->assertSame([3, 4], $result['archived_slider_ids'], 'The inactive slider first, then the bottom of the order (same order: the older one).');
        $this->assertSame('1,2,5', (string) $pdo->query('SELECT GROUP_CONCAT(id) FROM (SELECT id FROM sliders WHERE showroom_id = 100 AND archived_at IS NULL ORDER BY id)')->fetchColumn());
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM sliders WHERE id = 7 AND archived_at IS NULL')->fetchColumn(), 'Another showroom is not touched.');
        $this->assertSame('/seller/sliders', $notes->sent[0]['link_url']);
        $this->assertTrue(strpos($notes->sent[0]['body'], '3 slider, jadi 2 slider diarsipkan') !== false, $notes->sent[0]['body']);

        // Tanpa add-on: 1 slider gratis. Slider arsip tidak dihitung.
        $pdo->exec('DELETE FROM showroom_addons');
        $this->assertSame([5, 2], $limits->enforce(100)['archived_slider_ids'], 'Only the top slider (#1, order 10) stays.');
        $this->assertSame(['listing' => 0, 'marketing' => 0, 'slider' => 1], $limits->usage(['id' => 100, 'user_id' => 1]));
        $this->assertSame([], $limits->enforce(100)['archived_slider_ids'], 'Within the limit nothing changes.');
    }

    private function stoppedSliderAddonArchivesTheExtraSlidersOnRenewal(): void
    {
        [$pdo, $showrooms, $addons, , $notes] = $this->fixture(['due' => '+2 months']);
        $this->activeAddon($pdo, 'slider', 's2', 2, 15000);
        foreach ([1 => 10, 2 => 20, 3 => 30] as $id => $order) {
            $this->slider($pdo, $id, $order);
        }

        $overview = $addons->setRenewal(self::SELLER, 'slider', ['action' => 'stop']);
        $slider = $overview['types'][2];
        $this->assertSame('slider', $slider['type']);
        $this->assertSame('Add-on Slider', $slider['label']);
        $this->assertSame(1, $slider['plan_limit'], 'Every showroom has 1 free slider.');
        $this->assertSame(3, $slider['in_use']);
        $this->assertSame(1, $slider['limit_after_payment']);

        $due = date('Y-m-d H:i:s', strtotime('-1 hour'));
        $pdo->exec("UPDATE showrooms SET subscription_next_due_at = '{$due}' WHERE id = 100");
        $pdo->exec("UPDATE showroom_addons SET period_ends_at = '{$due}'");
        $showrooms->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $showrooms->confirmSubscriptionPayment(self::ADMIN, 100);

        $this->assertSame('1', (string) $pdo->query('SELECT GROUP_CONCAT(id) FROM sliders WHERE archived_at IS NULL')->fetchColumn(), 'Only the top slider stays.');
        $limited = array_values(array_filter($notes->sent, static fn (array $note): bool => $note['type'] === 'subscription_limit_reduced'));
        $this->assertSame(1, count($limited));
        $this->assertTrue(strpos($limited[0]['body'], '1 slider, jadi 2 slider diarsipkan') !== false, $limited[0]['body']);
    }

    private function slider(PDO $pdo, int $id, int $order, bool $active = true, bool $archived = false, int $showroomId = 100): void
    {
        $stmt = $pdo->prepare("INSERT INTO sliders (id, showroom_id, code, title, position_key, template_key, animation_key, sort_order, is_active, archived_at, created_at)
            VALUES (:id, :showroom, :code, 'Slider', 'buyer_home', 'full_image', 'fade', :sort, :active, :archived, '2026-12-01 09:00:00')");
        $stmt->execute(['id' => $id, 'showroom' => $showroomId, 'code' => 'sr-' . $id, 'sort' => $order, 'active' => (int) $active, 'archived' => $archived ? '2026-12-02 09:00:00' : null]);
    }

    private function excessCarsAreArchivedDraftsThenSoldThenNewest(): void
    {
        [$pdo, , , $limits, $notes] = $this->fixture();
        // 15 mobil terhitung di showroom #100 (batas 10): 1-8 tayang, 9-10
        // draf, 11-12 terjual, 13 dipesan, 14 refund berjalan, 15 menunggu
        // bayar. 16 sudah arsip, 17 milik showroom lain.
        foreach (range(1, 8) as $id) {
            $this->car($pdo, $id, 'published');
        }
        $this->car($pdo, 9, 'draft');
        $this->car($pdo, 10, 'draft');
        $this->car($pdo, 11, 'sold');
        $this->car($pdo, 12, 'view_sold');
        $this->car($pdo, 13, 'reserved');
        $this->car($pdo, 14, 'sold');
        $this->car($pdo, 15, 'published');
        $this->car($pdo, 16, 'archived');
        $this->car($pdo, 17, 'published', 200);
        $pdo->exec("INSERT INTO transactions (car_id, transaction_status) VALUES (14, 'refund_requested'), (15, 'pending_payment'), (8, 'completed')");

        $result = $limits->enforce(100);

        $this->assertSame([10, 9, 12, 11, 8], $result['archived_car_ids'], 'Drafts, then sold, then the newest published car.');
        $this->assertSame(10, (int) $pdo->query("SELECT COUNT(*) FROM cars WHERE showroom_id = 100 AND listing_status <> 'archived'")->fetchColumn());
        $this->assertSame('reserved', $this->carStatus($pdo, 13), 'A car being ordered stays.');
        $this->assertSame('sold', $this->carStatus($pdo, 14), 'A car with a refund in progress stays.');
        $this->assertSame('published', $this->carStatus($pdo, 15), 'A car waiting for the buyer\'s payment stays.');
        $this->assertSame('published', $this->carStatus($pdo, 17), 'Another showroom is not touched.');
        $this->assertSame(1, count($notes->sent));
        $this->assertSame('subscription_limit_reduced', $notes->sent[0]['type']);
        $this->assertSame('/seller/cars', $notes->sent[0]['link_url']);
        $this->assertTrue(strpos($notes->sent[0]['body'], '10 listing mobil, jadi 5 mobil diarsipkan') !== false, $notes->sent[0]['body']);
    }

    private function excessMarketingIsDeactivatedNewestFirst(): void
    {
        [$pdo, , , $limits, $notes] = $this->fixture();
        foreach (range(1, 5) as $id) {
            $this->marketing($pdo, $id, 'active');
        }
        $this->marketing($pdo, 6, 'inactive');
        $this->marketing($pdo, 7, 'active', 2);

        $result = $limits->enforce(100);

        $this->assertSame([5, 4], $result['deactivated_affiliate_ids'], 'Limit 3: the two newest go.');
        $this->assertSame('active,active,active,inactive,inactive,inactive,active', implode(',', $pdo->query('SELECT status FROM affiliates ORDER BY id')->fetchAll(PDO::FETCH_COLUMN)));
        $this->assertSame('suspended', $pdo->query('SELECT account_status FROM users WHERE id = 105')->fetchColumn(), 'The marketing account can no longer log in.');
        $this->assertSame('active', $pdo->query('SELECT account_status FROM users WHERE id = 103')->fetchColumn());
        $this->assertSame('active', $pdo->query('SELECT account_status FROM users WHERE id = 107')->fetchColumn(), 'Another owner\'s marketing stays.');
        $this->assertSame('/seller/affiliates', $notes->sent[0]['link_url']);
        $this->assertTrue(strpos($notes->sent[0]['body'], '3 marketing aktif, jadi 2 marketing dinonaktifkan') !== false, $notes->sent[0]['body']);
    }

    private function limitsWithinReachChangeNothing(): void
    {
        [$pdo, , , $limits, $notes] = $this->fixture();
        foreach (range(1, 15) as $id) {
            $this->car($pdo, $id, 'published');
        }
        foreach (range(1, 5) as $id) {
            $this->marketing($pdo, $id, 'active');
        }
        $this->activeAddon($pdo, 'listing', 'l5', 5, 50000);
        $this->activeAddon($pdo, 'marketing', 'm2', 2, 30000);

        $result = $limits->enforce(100);
        $this->assertSame([], $result['archived_car_ids'], '10 + add-on 5 = 15 cars fit.');
        $this->assertSame([], $result['deactivated_affiliate_ids'], '3 + add-on 2 = 5 marketing fit.');

        $pdo->exec('UPDATE showrooms SET selected_plan_listing_limit = NULL, selected_plan_marketing_limit = NULL WHERE id = 100');
        $pdo->exec('DELETE FROM showroom_addons');
        $result = $limits->enforce(100);
        $this->assertSame([], $result['archived_car_ids'], 'An unlimited plan archives nothing.');
        $this->assertSame([], $result['deactivated_affiliate_ids']);
        $this->assertSame(0, count($notes->sent), 'Nothing changed, so no notification.');
    }

    private function confirmedRenewalWithStoppedAddonsAppliesTheLowerLimits(): void
    {
        [$pdo, $showrooms, $addons, , $notes] = $this->fixture(['due' => '+2 months']);
        foreach (range(1, 15) as $id) {
            $this->car($pdo, $id, 'published');
        }
        foreach (range(1, 5) as $id) {
            $this->marketing($pdo, $id, 'active');
        }
        $this->activeAddon($pdo, 'listing', 'l5', 5, 50000);
        $this->activeAddon($pdo, 'marketing', 'm2', 2, 30000);

        $overview = $addons->setRenewal(self::SELLER, 'listing', ['action' => 'stop']);
        $this->assertSame(15, $overview['types'][0]['in_use']);
        $this->assertSame(10, $overview['types'][0]['limit_after_payment'], 'The stopped add-on is not in the next bill.');
        $overview = $addons->setRenewal(self::SELLER, 'marketing', ['action' => 'stop']);
        $this->assertSame(5, $overview['types'][1]['in_use']);
        $this->assertSame(3, $overview['types'][1]['limit_after_payment']);
        $this->assertSame(15, (int) $pdo->query("SELECT COUNT(*) FROM cars WHERE listing_status = 'published'")->fetchColumn(), 'Nothing changes before the renewal is paid.');

        $due = date('Y-m-d H:i:s', strtotime('-1 hour'));
        $pdo->exec("UPDATE showrooms SET subscription_next_due_at = '{$due}' WHERE id = 100");
        $pdo->exec("UPDATE showroom_addons SET period_ends_at = '{$due}'");
        $showrooms->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $showrooms->confirmSubscriptionPayment(self::ADMIN, 100);

        $this->assertSame(10, (int) $pdo->query("SELECT COUNT(*) FROM cars WHERE listing_status = 'published'")->fetchColumn());
        $this->assertSame('archived', $this->carStatus($pdo, 15), 'The newest car goes first.');
        $this->assertSame('published', $this->carStatus($pdo, 10));
        $this->assertSame(3, (int) $pdo->query("SELECT COUNT(*) FROM affiliates WHERE status = 'active'")->fetchColumn());
        $limited = array_values(array_filter($notes->sent, static fn (array $note): bool => $note['type'] === 'subscription_limit_reduced'));
        $this->assertSame(1, count($limited));
        $this->assertTrue(strpos($limited[0]['body'], '10 listing mobil dan 3 marketing aktif, jadi 5 mobil diarsipkan dan 2 marketing dinonaktifkan') !== false, $limited[0]['body']);
    }

    private function paidSwitchToASmallerPlanAppliesItsLimits(): void
    {
        [$pdo, $showrooms, , , , $midtrans] = $this->fixture(['due' => '+2 months']);
        foreach (range(1, 8) as $id) {
            $this->car($pdo, $id, 'published');
        }
        foreach (range(1, 3) as $id) {
            $this->marketing($pdo, $id, 'active');
        }

        $showrooms->upsertMine(self::SELLER, ['selected_plan_name' => 'Hemat']);
        $this->assertSame(8, (int) $pdo->query("SELECT COUNT(*) FROM cars WHERE listing_status = 'published'")->fetchColumn(), 'The switch alone changes nothing.');

        $midtrans->response = ['transaction_id' => 'trx-1', 'va_numbers' => [['bank' => 'bca', 'va_number' => '123']]];
        $showroom = $showrooms->createSubscriptionMidtransPayment(self::SELLER, 'bca');
        $callback = [
            'order_id' => $showroom['subscription_midtrans_order_id'],
            'transaction_status' => 'settlement',
            'fraud_status' => 'accept',
        ];
        $this->assertSame(true, $showrooms->handleSubscriptionMidtransCallback($callback)['processed']);

        $this->assertSame(5, (int) $pdo->query("SELECT COUNT(*) FROM cars WHERE listing_status = 'published'")->fetchColumn(), 'Hemat allows 5 cars.');
        $this->assertSame('1', (string) $pdo->query("SELECT GROUP_CONCAT(id) FROM affiliates WHERE status = 'active'")->fetchColumn(), 'Hemat allows 1 marketing: the oldest stays.');

        // Callback yang sama datang lagi: tidak ada yang berubah lagi.
        $pdo->exec("UPDATE cars SET listing_status = 'published' WHERE id = 8");
        $showrooms->handleSubscriptionMidtransCallback($callback);
        $this->assertSame('published', $this->carStatus($pdo, 8), 'A repeated callback does not run the limits again.');
    }

    private function archivedCarComesBackOnlyWithinTheLimit(): void
    {
        [$pdo] = $this->fixture();
        foreach (range(1, 10) as $id) {
            $this->car($pdo, $id, 'published');
        }
        $this->car($pdo, 11, 'archived');
        $cars = new CarService(new CarRepository($pdo), new ShowroomRepository($pdo), null, null, new ShowroomAddonRepository($pdo));

        $this->expectException(ValidationException::class, function () use ($cars): void {
            $cars->update(self::SELLER, 11, ['listing_status' => 'published']);
        }, 'listing_limit');
        $this->assertSame('archived', $this->carStatus($pdo, 11));

        $cars->archive(self::SELLER, 10);
        $cars->update(self::SELLER, 11, ['listing_status' => 'published']);
        $this->assertSame('published', $this->carStatus($pdo, 11), 'After another car is archived there is room again.');
    }

    private function car(PDO $pdo, int $id, string $status, int $showroomId = 100): void
    {
        $stmt = $pdo->prepare("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status, stock, brand_name, model_name,
            has_service_book, key_count, inspection_summary_status, created_at)
            VALUES (:id, :seller, :showroom, :status, 1, 'Toyota', 'Avanza', 0, 1, 'not_checked', :created)");
        $stmt->execute([
            'id' => $id,
            'seller' => $showroomId === 100 ? 1 : 2,
            'showroom' => $showroomId,
            'status' => $status,
            'created' => date('Y-m-d H:i:s', strtotime('2026-01-01 08:00:00') + $id * 3600),
        ]);
    }

    private function carStatus(PDO $pdo, int $id): string
    {
        return (string) $pdo->query('SELECT listing_status FROM cars WHERE id = ' . $id)->fetchColumn();
    }

    /** Marketing #$id memakai akun #(100 + $id). */
    private function marketing(PDO $pdo, int $id, string $status, int $sellerUserId = 1): void
    {
        $userId = 100 + $id;
        $pdo->prepare("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (:id, 'affiliate_admin', :name, :email, :account, 1)")
            ->execute(['id' => $userId, 'name' => 'Marketing ' . $id, 'email' => "m{$id}@example.test", 'account' => $status === 'active' ? 'active' : 'suspended']);
        $pdo->prepare('INSERT INTO affiliates (id, user_id, seller_user_id, referral_code, status, created_at) VALUES (:id, :user, :seller, :code, :status, :created)')
            ->execute([
                'id' => $id,
                'user' => $userId,
                'seller' => $sellerUserId,
                'code' => 'mkt' . $id,
                'status' => $status,
                'created' => date('Y-m-d H:i:s', strtotime('2026-02-01 08:00:00') + $id * 3600),
            ]);
    }

    private function activeAddon(PDO $pdo, string $type, string $optionId, int $quantity, int $price): void
    {
        $due = (string) $pdo->query('SELECT subscription_next_due_at FROM showrooms WHERE id = 100')->fetchColumn();
        $stmt = $pdo->prepare("INSERT INTO showroom_addons (showroom_id, addon_type, addon_option_id, quantity, monthly_price, status, period_ends_at,
            renewal_action, started_at, created_at) VALUES (100, :type, :option, :quantity, :price, 'active', :ends, 'keep', :now, :now)");
        $stmt->execute(['type' => $type, 'option' => $optionId, 'quantity' => $quantity, 'price' => $price, 'ends' => $due, 'now' => date('Y-m-d H:i:s')]);
    }

    /**
     * Showroom #100 milik seller #1 dengan paket "Tahunan" (batas 10 listing
     * dan 3 marketing, boleh kedua add-on), lunas sampai $options['due'].
     * Paket "Hemat": 5 listing, 1 marketing, tanpa add-on. Showroom #200
     * milik seller #2.
     *
     * @return array{0: PDO, 1: ShowroomService, 2: ShowroomAddonService, 3: ShowroomLimitEnforcer, 4: object, 5: object}
     */
    private function fixture(array $options = []): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, phone_number TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (1, 'seller', 'Pemilik', 'p@example.test', 'active', 1),
            (2, 'seller', 'Pemilik Lain', 'q@example.test', 'active', 1),
            (9, 'admin', 'Admin', 'a@example.test', 'active', 1)");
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
        $stmt = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, subscription_payment_method,
            selected_plan_name, selected_plan_price, selected_plan_billing_period, selected_plan_listing_limit, selected_plan_marketing_limit,
            subscription_confirmed_at, subscription_next_due_at, created_at)
            VALUES (:id, :user, :slug, :name, 1, 'paid', 'manual', 'Tahunan', 1000000, '/tahun', 10, 3, '2026-01-01 09:00:00', :due, '2026-01-01 09:00:00')");
        $due = date('Y-m-d H:i:s', strtotime($options['due'] ?? '+6 months'));
        $stmt->execute(['id' => 100, 'user' => 1, 'slug' => 'jaya', 'name' => 'Jaya Motor', 'due' => $due]);
        $stmt->execute(['id' => 200, 'user' => 2, 'slug' => 'lain', 'name' => 'Lain Motor', 'due' => $due]);
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL, plan_billing_period TEXT NULL,
            addons_amount REAL NULL, addons_data TEXT NULL, payment_method TEXT NULL, proof_path TEXT NULL, proof_note TEXT NULL,
            proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL, midtrans_transaction_id TEXT NULL, midtrans_payment_data TEXT NULL,
            midtrans_paid_at TEXT NULL, status TEXT, decided_at TEXT NULL, decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_addons (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, monthly_price REAL NOT NULL, status TEXT NOT NULL DEFAULT \'active\', period_ends_at TEXT NULL,
            renewal_action TEXT NOT NULL DEFAULT \'keep\', renewal_option_id TEXT NULL, billed_option_id TEXT NULL, billed_quantity INTEGER NULL,
            billed_monthly_price REAL NULL, billed_months INTEGER NULL, billed_amount REAL NULL, billed_at TEXT NULL,
            started_at TEXT NOT NULL, stopped_at TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL,
            UNIQUE (showroom_id, addon_type)
        )');
        $pdo->exec('CREATE TABLE showroom_addon_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, monthly_price REAL NOT NULL, previous_quantity INTEGER NULL, previous_monthly_price REAL NULL,
            months INTEGER NOT NULL, amount REAL NOT NULL, period_ends_at TEXT NOT NULL, payment_method TEXT NOT NULL, status TEXT NOT NULL,
            proof_path TEXT NULL, proof_note TEXT NULL, proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL UNIQUE,
            midtrans_transaction_id TEXT NULL, midtrans_payment_data TEXT NULL, midtrans_expires_at TEXT NULL, midtrans_paid_at TEXT NULL,
            decided_at TEXT NULL, decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE cars (
            id INTEGER PRIMARY KEY,
            seller_user_id INTEGER, showroom_id INTEGER NULL, listing_status TEXT, stock INTEGER,
            license_plate_number TEXT NULL, brand_name TEXT, model_name TEXT, sub_model_name TEXT NULL,
            primary_color TEXT NULL, secondary_color TEXT NULL, color_variation TEXT NULL,
            document_type TEXT NULL, registration_date TEXT NULL, transmission TEXT NULL, fuel_type TEXT NULL,
            engine_number TEXT NULL, chassis_number TEXT NULL, location_name TEXT NULL,
            engine_capacity_cc INTEGER NULL, battery_capacity_kwh REAL NULL, electric_range_km INTEGER NULL,
            mileage_km INTEGER NULL, seat_count INTEGER NULL,
            previous_owner_count INTEGER NULL, has_service_book INTEGER, key_count INTEGER,
            description TEXT NULL, youtube_url TEXT NULL, price_cash INTEGER NULL, price_discount INTEGER NULL,
            price_credit INTEGER NULL,
            dp_amount INTEGER NULL, inspection_summary_status TEXT, published_at TEXT NULL,
            external_sale_note TEXT NULL, external_sale_marked_at TEXT NULL, external_sale_marked_by INTEGER NULL,
            created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE car_images (
            id INTEGER PRIMARY KEY, car_id INTEGER, file_path TEXT, is_cover INTEGER, sort_order INTEGER, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER, transaction_status TEXT, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE sliders (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NULL, code TEXT, title TEXT, subtitle TEXT NULL,
            body_text TEXT NULL, html_content TEXT NULL, image_url TEXT NULL, image_alt TEXT NULL, cta_text TEXT NULL,
            cta_url TEXT NULL, position_key TEXT, template_key TEXT, animation_key TEXT, sort_order INTEGER, is_active INTEGER,
            start_at TEXT NULL, end_at TEXT NULL, created_by INTEGER NULL, updated_by INTEGER NULL, created_at TEXT,
            updated_at TEXT NULL, deleted_at TEXT NULL, archived_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT, commission_type TEXT NULL,
            commission_percent REAL NULL, commission_flat REAL NULL, status TEXT, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');

        $master = new class extends MasterDataService {
            public function __construct()
            {
            }

            public function get(string $masterKey): array
            {
                if ($masterKey === 'pricing.plans') {
                    return ['data' => ['plans' => [
                        ['name' => 'Tahunan', 'price' => 1000000, 'billing_period' => '/tahun', 'status' => 'active', 'listing_limit' => 10,
                            'marketing_limit' => 3, 'allows_listing_addon' => true, 'allows_marketing_addon' => true],
                        ['name' => 'Hemat', 'price' => 300000, 'billing_period' => '/bulan', 'status' => 'active', 'listing_limit' => 5,
                            'marketing_limit' => 1, 'allows_listing_addon' => false, 'allows_marketing_addon' => false],
                    ]]];
                }
                if ($masterKey === 'pricing.addons') {
                    return ['data' => ['addons' => [
                        ['id' => 'l5', 'type' => 'listing', 'quantity' => 5, 'monthly_price' => 50000, 'status' => 'active'],
                        ['id' => 'm2', 'type' => 'marketing', 'quantity' => 2, 'monthly_price' => 30000, 'status' => 'active'],
                        ['id' => 's2', 'type' => 'slider', 'quantity' => 2, 'monthly_price' => 15000, 'status' => 'active'],
                    ]]];
                }

                throw new NotFoundException('Master data tidak ditemukan.');
            }
        };

        $midtrans = new class extends MidtransHttpClient {
            public array $response = [];

            public function __construct()
            {
            }

            public function post(string $path, array $payload, ?string $idempotencyKey = null): array
            {
                return $this->response;
            }
        };

        $notes = new class extends NotificationService {
            /** @var list<array<string, mixed>> */
            public array $sent = [];

            public function __construct()
            {
            }

            public function create(array $data): array
            {
                $this->sent[] = $data;

                return $data;
            }

            /** Pemberitahuan ke Admin mencari akun Admin di database; di luar tes ini. */
            public function createSubscriptionProofSubmittedNotification(array $showroom): array
            {
                return [];
            }
        };

        $showroomRepository = new ShowroomRepository($pdo);
        $addonRepository = new ShowroomAddonRepository($pdo);
        $limits = new ShowroomLimitEnforcer($showroomRepository, $addonRepository, new CarRepository($pdo), new AffiliateRepository($pdo), $notes, new SliderRepository($pdo));
        $billing = new ShowroomAddonBilling($addonRepository, $master);
        $storage = new FakeManualTransferStorageService();
        $addons = new ShowroomAddonService($showroomRepository, $addonRepository, $billing, $master, $storage, $midtrans, null, null, $limits);
        $showrooms = new ShowroomService($showroomRepository, $master, $storage, $midtrans, new AuthUserRepository($pdo), $notes, null, null, $addons, $limits);

        return [$pdo, $showrooms, $addons, $limits, $notes, $midtrans];
    }
}
