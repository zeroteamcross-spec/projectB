<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\ShowroomSliderLimit;
use App\Modules\Sliders\Repositories\SliderRepository;
use App\Modules\Sliders\Services\ShowroomSliderService;
use App\Modules\Sliders\Services\SliderService;
use PDO;
use Tests\TestCase;

/**
 * Slider Showroom (2026-12-23): pemilik showroom mengatur slider Beranda
 * pembeli showroomnya. Setiap showroom boleh punya 1 slider tanpa melihat
 * paketnya, tambahannya lewat Add-on Slider; hanya pemilik, slider showroom
 * dan slider admin tidak saling terbaca, dan Beranda hanya memakai slider
 * showroom yang tayang dari showroom yang tayang.
 */
class ShowroomSliderTest extends TestCase
{
    private const OWNER = ['id' => 1, 'role' => 'seller'];
    private const OTHER_OWNER = ['id' => 2, 'role' => 'seller'];
    private const STAFF = ['id' => 3, 'role' => 'seller_staff', 'staff_showroom_id' => 100];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->sliderAddonTypeIsForEveryPlan();
        $this->oneFreeSliderPlusTheAddon();
        $this->ownerManagesSliders();
        $this->onlyTheOwner();
        $this->showroomAndAdminSlidersStaySeparate();
        $this->buyerHomeListsOnlyLiveSliders();
    }

    private function sliderAddonTypeIsForEveryPlan(): void
    {
        $this->assertTrue(in_array('slider', AddonCatalog::TYPES, true));
        $this->assertTrue(AddonCatalog::planAllows(['name' => 'Basic'], 'slider'), 'Every plan may buy the slider add-on, without a tick.');
        $this->assertTrue(AddonCatalog::planAllows(null, 'slider'));
        $this->assertSame(false, AddonCatalog::planAllows(['name' => 'Basic'], 'listing'), 'The other add-ons still need the plan tick.');
        $this->assertSame('+2 slider', AddonCatalog::label('slider', 2));
        $this->assertSame('Add-on Slider', AddonCatalog::typeLabel('slider'));
        $this->assertSame(1, ShowroomSliderLimit::FREE);
        $this->assertSame(3, ShowroomSliderLimit::total(2));
        $options = AddonCatalog::options(['addons' => [['id' => 's2', 'type' => 'slider', 'quantity' => 2, 'monthly_price' => 15000]]]);
        $this->assertSame('slider', $options[0]['type'] ?? null, 'Slider options from Master Harga are kept.');
    }

    private function oneFreeSliderPlusTheAddon(): void
    {
        [$pdo, $service] = $this->fixture();

        $this->assertSame(['max' => 1, 'used' => 0, 'free' => 1, 'addon_quantity' => 0, 'remaining' => 1], $service->list(self::OWNER, 100)['limit']);
        $first = $service->create(self::OWNER, 100, $this->payload(['title' => 'Satu']));
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->create(self::OWNER, 100, $this->payload(['title' => 'Dua']));
        }, 'slider');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM sliders WHERE showroom_id = 100')->fetchColumn(), 'The second slider was not saved.');

        // Slider nonaktif tetap dihitung; slider arsip tidak.
        $service->toggle(self::OWNER, 100, $first['id']);
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->create(self::OWNER, 100, $this->payload(['title' => 'Dua']));
        }, 'slider');
        $service->archive(self::OWNER, 100, $first['id']);
        $second = $service->create(self::OWNER, 100, $this->payload(['title' => 'Dua']));
        $this->expectException(ValidationException::class, function () use ($service, $first): void {
            $service->restore(self::OWNER, 100, $first['id']);
        }, 'slider');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM sliders WHERE id = ' . (int) $first['id'] . ' AND archived_at IS NOT NULL')->fetchColumn(), 'A full limit keeps it archived.');

        // Add-on Slider +2: batasnya 3.
        $pdo->exec("INSERT INTO showroom_addons (showroom_id, addon_type, addon_option_id, quantity, status) VALUES (100, 'slider', 's2', 2, 'active')");
        $this->assertSame(['max' => 3, 'used' => 1, 'free' => 1, 'addon_quantity' => 2, 'remaining' => 2], $service->list(self::OWNER, 100)['limit']);
        $this->assertSame(false, $service->restore(self::OWNER, 100, $first['id'])['is_archived']);
        $service->create(self::OWNER, 100, $this->payload(['title' => 'Tiga']));
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->create(self::OWNER, 100, $this->payload(['title' => 'Empat']));
        }, 'slider');
        $this->assertSame(0, $service->list(self::OWNER, 100)['limit']['remaining']);

        // Add-on yang berhenti tidak dihitung; showroom lain tidak ikut.
        $pdo->exec("UPDATE showroom_addons SET status = 'stopped'");
        $this->assertSame(1, $service->list(self::OWNER, 100)['limit']['max']);
        $this->assertSame(false, $service->update(self::OWNER, 100, $second['id'], ['title' => 'Dua Baru'])['is_archived'], 'Editing still works above the limit.');
        $this->assertSame(1, $service->list(self::OTHER_OWNER, 200)['limit']['used'], 'The other showroom counts its own sliders.');
    }

    private function ownerManagesSliders(): void
    {
        [$pdo, $service] = $this->fixture(2);

        $created = $service->create(self::OWNER, 100, $this->payload(['title' => 'Promo Akhir Tahun', 'position_key' => 'public_home', 'code' => 'kode-sendiri']));
        $this->assertSame(100, $created['showroom_id']);
        $this->assertSame('buyer_home', $created['position_key'], 'Showroom sliders are always for the buyer home.');
        $this->assertTrue(str_starts_with($created['code'], 'showroom-100-promo-akhir-tahun-'), 'The code is generated, not taken from the form.');
        $this->assertSame('/storage/uploads/sliders/showrooms/100/a.webp', $created['image_url']);

        $updated = $service->update(self::OWNER, 100, $created['id'], ['title' => 'Promo Tahun Baru', 'code' => 'ganti', 'position_key' => 'landing_hero', 'start_at' => '2027-01-01T08:00', 'end_at' => '2027-01-31T23:59']);
        $this->assertSame('Promo Tahun Baru', $updated['title']);
        $this->assertSame($created['code'], $updated['code']);
        $this->assertSame('buyer_home', $updated['position_key']);
        $this->assertSame('2027-01-01 08:00:00', $updated['start_at']);
        $this->assertSame('/storage/uploads/sliders/showrooms/100/a.webp', $updated['image_url'], 'Fields not sent keep their value.');

        $this->expectException(ValidationException::class, function () use ($service, $created): void {
            $service->update(self::OWNER, 100, $created['id'], ['image_url' => 'javascript:alert(1)']);
        }, 'image_url');
        $this->expectException(ValidationException::class, function () use ($service, $created): void {
            $service->update(self::OWNER, 100, $created['id'], ['cta_url' => 'javascript:alert(1)']);
        }, 'cta_url');
        $this->expectException(ValidationException::class, function () use ($service, $created): void {
            $service->update(self::OWNER, 100, $created['id'], ['template_key' => 'html_bebas']);
        }, 'template_key');

        $off = $service->toggle(self::OWNER, 100, $created['id']);
        $this->assertSame(false, $off['is_active']);
        $on = $service->toggle(self::OWNER, 100, $created['id']);
        $this->assertTrue($on['is_active']);

        $archived = $service->archive(self::OWNER, 100, $created['id']);
        $this->assertTrue($archived['is_archived']);
        $this->expectException(ValidationException::class, function () use ($service, $created): void {
            $service->toggle(self::OWNER, 100, $created['id']);
        }, 'slider');
        $restored = $service->restore(self::OWNER, 100, $created['id']);
        $this->assertSame(false, $restored['is_archived']);

        $second = $service->create(self::OWNER, 100, $this->payload(['title' => 'Mobil Keluarga']));
        $ordered = $service->reorder(self::OWNER, 100, [['id' => $second['id'], 'sort_order' => 10], ['id' => $created['id'], 'sort_order' => 20]]);
        $this->assertSame([$second['id'], $created['id']], array_column($ordered['sliders'], 'id'));

        // Slider admin (id 1) dan slider showroom lain (id 2) tidak bisa ikut diurutkan.
        foreach ([1, 2] as $foreignId) {
            $this->expectException(NotFoundException::class, function () use ($service, $created, $foreignId): void {
                $service->reorder(self::OWNER, 100, [['id' => $created['id'], 'sort_order' => 5], ['id' => $foreignId, 'sort_order' => 1]]);
            });
        }
        $this->assertSame('20', (string) $pdo->query('SELECT sort_order FROM sliders WHERE id = ' . (int) $created['id'])->fetchColumn(), 'Nothing changed when one id was not this showroom\'s.');

        $list = $service->list(self::OWNER, 100);
        $this->assertSame([$second['id'], $created['id']], array_column($list['sliders'], 'id'), 'Only this showroom\'s sliders are listed.');
        $this->assertSame(['max' => 3, 'used' => 2, 'free' => 1, 'addon_quantity' => 2, 'remaining' => 1], $list['limit']);
    }

    private function onlyTheOwner(): void
    {
        [, $service] = $this->fixture();

        foreach ([self::STAFF, self::OTHER_OWNER, ['id' => 5, 'role' => 'buyer']] as $user) {
            $this->expectException(ForbiddenException::class, function () use ($service, $user): void {
                $service->list($user, 100);
            });
            $this->expectException(ForbiddenException::class, function () use ($service, $user): void {
                $service->create($user, 100, $this->payload());
            });
        }
        $this->expectException(NotFoundException::class, function () use ($service): void {
            $service->list(self::OWNER, 999);
        });
        // Slider milik showroom lain tidak bisa diubah lewat showroom sendiri.
        $this->expectException(NotFoundException::class, function () use ($service): void {
            $service->update(self::OWNER, 100, 2, ['title' => 'Bukan milik saya']);
        });
    }

    private function showroomAndAdminSlidersStaySeparate(): void
    {
        [$pdo] = $this->fixture();
        $admin = $this->sliderService($pdo);
        $this->insertShowroomSlider($pdo);

        $adminList = $admin->adminList(self::ADMIN, []);
        $this->assertSame([1], array_column($adminList['sliders'], 'id'), 'The admin Slider page lists only Carlynk sliders.');
        $this->assertSame(1, $adminList['meta']['total']);

        foreach ([2, 3] as $showroomSliderId) {
            $this->expectException(NotFoundException::class, function () use ($admin, $showroomSliderId): void {
                $admin->detail(self::ADMIN, $showroomSliderId);
            });
            $this->expectException(NotFoundException::class, function () use ($admin, $showroomSliderId): void {
                $admin->toggle(self::ADMIN, $showroomSliderId);
            });
        }

        $public = $admin->publicList(['position' => 'buyer_home']);
        $this->assertSame([1], array_column($public['sliders'], 'id'), 'Showroom sliders never appear in the Carlynk slider lists.');
        $this->assertSame([null], array_column($admin->publicList([])['sliders'], 'showroom_id'), 'No position: still only Carlynk sliders.');
    }

    private function buyerHomeListsOnlyLiveSliders(): void
    {
        [$pdo] = $this->fixture();
        $admin = $this->sliderService($pdo);
        $this->insertShowroomSlider($pdo);
        $pdo->exec("INSERT INTO sliders (id, showroom_id, code, title, position_key, template_key, animation_key, sort_order, is_active, start_at, end_at, archived_at, created_at) VALUES
            (20, 100, 'sr-mati', 'Nonaktif', 'buyer_home', 'full_image', 'fade', 1, 0, NULL, NULL, NULL, '2026-12-01 09:00:00'),
            (21, 100, 'sr-arsip', 'Arsip', 'buyer_home', 'full_image', 'fade', 2, 1, NULL, NULL, '2026-12-02 09:00:00', '2026-12-01 09:00:00'),
            (22, 100, 'sr-nanti', 'Belum mulai', 'buyer_home', 'full_image', 'fade', 3, 1, '2099-01-01 00:00:00', NULL, NULL, '2026-12-01 09:00:00'),
            (23, 100, 'sr-lewat', 'Sudah lewat', 'buyer_home', 'full_image', 'fade', 4, 1, NULL, '2020-01-01 00:00:00', NULL, '2026-12-01 09:00:00'),
            (24, 100, 'sr-tayang-2', 'Tayang kedua', 'buyer_home', 'full_image', 'fade', 20, 1, NULL, NULL, NULL, '2026-12-01 09:00:00')");

        $live = $admin->publicList(['showroom' => 'Jaya', 'position' => 'buyer_home', 'limit' => 5]);
        $this->assertSame([3, 24], array_column($live['sliders'], 'id'), 'Only active, unarchived, scheduled-now sliders of this showroom, in order.');
        $this->assertSame('jaya', $live['meta']['showroom']);
        $this->assertSame([], $admin->publicList(['showroom' => 'tidak-ada'])['sliders']);
        $this->assertSame([], $admin->publicList(['showroom' => "jaya' OR 1=1 --"])['sliders']);
        $this->expectException(ValidationException::class, function () use ($admin): void {
            $admin->publicList(['showroom' => 'jaya', 'position' => 'public_home']);
        }, 'position');

        $pdo->exec('UPDATE showrooms SET is_active = 0 WHERE id = 100');
        $this->assertSame([], $admin->publicList(['showroom' => 'jaya'])['sliders'], 'Deactivated showroom.');
        $pdo->exec('UPDATE showrooms SET is_active = 1 WHERE id = 100');
        $pdo->exec('UPDATE users SET is_approved = 0 WHERE id = 1');
        $this->assertSame([], $admin->publicList(['showroom' => 'jaya'])['sliders'], 'Owner not approved.');
        $pdo->exec('UPDATE users SET is_approved = 1 WHERE id = 1');
        $this->assertSame([3, 24], array_column($admin->publicList(['showroom' => 'jaya'])['sliders'], 'id'));
    }

    /** Slider #3: slider aktif showroom 100 (urutan 10). */
    private function insertShowroomSlider(PDO $pdo): void
    {
        $pdo->exec("INSERT INTO sliders (id, showroom_id, code, title, position_key, template_key, animation_key, sort_order, is_active, created_at)
            VALUES (3, 100, 'sr-jaya', 'Slider Jaya', 'buyer_home', 'full_image', 'fade', 10, 1, '2026-12-01 09:00:00')");
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Slider Jaya',
            'description' => 'Keterangan',
            'image_url' => '/storage/uploads/sliders/showrooms/100/a.webp',
            'template_key' => 'full_image',
            'animation_key' => 'fade',
            'cta_text' => 'Lihat Koleksi',
            'cta_url' => '/jaya',
            'sort_order' => 10,
            'is_active' => true,
        ], $overrides);
    }

    /**
     * Showroom 100 (pemilik user 1, alamat "jaya") dengan Add-on Slider
     * +$sliderAddon (0 = tanpa add-on); slider admin #1 dan slider showroom
     * lain #2 (showroom 200).
     *
     * @return array{0: PDO, 1: ShowroomSliderService}
     */
    private function fixture(int $sliderAddon = 0): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (1, 'seller', 'Pemilik', 'p@example.test', 'active', 1),
            (2, 'seller', 'Pemilik Lain', 'q@example.test', 'active', 1)");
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
        $insert = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, created_at)
            VALUES (:id, :user_id, :slug, :name, 1, 'unpaid', '2026-12-01 09:00:00')");
        $insert->execute(['id' => 100, 'user_id' => 1, 'slug' => 'jaya', 'name' => 'Jaya Motor']);
        $insert->execute(['id' => 200, 'user_id' => 2, 'slug' => 'lain', 'name' => 'Lain Motor']);
        $pdo->exec('CREATE TABLE showroom_addons (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, status TEXT NOT NULL, UNIQUE (showroom_id, addon_type)
        )');
        if ($sliderAddon > 0) {
            $pdo->exec("INSERT INTO showroom_addons (showroom_id, addon_type, addon_option_id, quantity, status) VALUES (100, 'slider', 's" . $sliderAddon . "', " . $sliderAddon . ", 'active')");
        }
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL, status TEXT
        )');
        $pdo->exec('CREATE TABLE sliders (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NULL, code TEXT, title TEXT, subtitle TEXT NULL,
            body_text TEXT NULL, html_content TEXT NULL, image_url TEXT NULL, image_alt TEXT NULL, cta_text TEXT NULL,
            cta_url TEXT NULL, position_key TEXT, template_key TEXT, animation_key TEXT, sort_order INTEGER, is_active INTEGER,
            start_at TEXT NULL, end_at TEXT NULL, created_by INTEGER NULL, updated_by INTEGER NULL, created_at TEXT,
            updated_at TEXT NULL, deleted_at TEXT NULL, archived_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO sliders (id, showroom_id, code, title, position_key, template_key, animation_key, sort_order, is_active, created_at) VALUES
            (1, NULL, 'carlynk', 'Slider Carlynk', 'buyer_home', 'full_image', 'fade', 10, 1, '2026-12-01 09:00:00'),
            (2, 200, 'sr-lain', 'Slider Showroom Lain', 'buyer_home', 'full_image', 'fade', 10, 1, '2026-12-01 09:00:00')");

        $sliders = new SliderRepository($pdo);
        $service = new ShowroomSliderService($sliders, new ShowroomRepository($pdo), $this->sliderService($pdo), new ShowroomAddonRepository($pdo));

        return [$pdo, $service];
    }

    private function sliderService(PDO $pdo): SliderService
    {
        return new SliderService(new SliderRepository($pdo), new FakeManualTransferStorageService());
    }
}
