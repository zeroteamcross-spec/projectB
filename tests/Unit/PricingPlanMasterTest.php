<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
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
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * Master Harga ala Master Paket appdigital: harga normal sebagai acuan, opsi
 * harga berlabel dan berbadge (diskon % dari harga normal atau nominal),
 * opsi nonaktif, promo perpanjangan paket yang diskonnya dibaca saat tagihan
 * dibuat, dan paket/opsi yang masih dipakai showroom tidak bisa dihapus.
 */
class PricingPlanMasterTest extends TestCase
{
    private const OWNER = ['id' => 7, 'role' => 'seller'];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->percentModeUsesTheMainMonthlyPriceAndShowsTheNormalPrice();
        $this->normalPriceIsOnlySoldWithoutActiveOptions();
        $this->inactiveDurationsAreHiddenUnlessAsked();
        $this->featuredDurationMustBeActive();
        $this->renewalDiscountIsReadWhenTheRenewalIsBilled();
        $this->savedMasterChangesOnlyBillsNotStartedYet();
        $this->startingAPaymentBillsTheLatestRenewalDiscount();
        $this->untickedPromoRenewsAtTheNormalPrice();
        $this->optionWithoutPromoRenewsAtTheLatestNormalPrice();
        $this->oldShowroomsFollowTheMasterAtRenewal();
        $this->oldPlanChangeAfterPayingBillsTheRenewalPrice();
        $this->inactiveDurationKeepsRunningForItsShowroom();
        $this->usedPlanCannotBeDeletedOrRenamed();
        $this->usedDurationCannotBeRemoved();
        $this->newFieldsAreValidated();
        $this->usageCountsEveryShowroomForAdminsOnly();
    }

    private function percentModeUsesTheMainMonthlyPriceAndShowsTheNormalPrice(): void
    {
        $options = PlanBillingOptions::all([
            'price' => 300000,
            'billing_period' => '/bulan',
            'additional_billing_options' => [
                ['billing_period' => '/bulan', 'price_mode' => 'percent', 'discount_percent' => 0, 'label' => '<b>Bulanan</b>'],
                ['billing_period' => '/6 bulan', 'price_mode' => 'percent', 'discount_percent' => 10, 'badge' => 'Hemat 10%'],
                ['billing_period' => '/tahun', 'price' => 3000000, 'label' => 'Setahun penuh'],
                ['billing_period' => '/3 bulan', 'price' => 950000],
            ],
        ]);

        $this->assertSame(4, count($options), 'Only the price options are sold.');
        $this->assertSame('Bulanan', $options[0]['label'], 'Labels are plain text.');
        $this->assertSame(300000.0, $options[0]['price'], '0% off is the normal price.');
        $this->assertSame(false, $options[0]['is_main']);
        $this->assertSame(1620000.0, $options[1]['price'], '10% off 6 x the normal monthly price.');
        $this->assertSame(1800000.0, $options[1]['original_price'], 'The normal price for those months is shown struck through.');
        $this->assertSame('Hemat 10%', $options[1]['badge']);
        $this->assertSame(3600000.0, $options[2]['original_price'], 'A nominal price below the normal price also gets it.');
        $this->assertSame(null, $options[3]['original_price'], 'No strike price when the option costs more than normal.');
    }

    private function normalPriceIsOnlySoldWithoutActiveOptions(): void
    {
        $plain = PlanBillingOptions::all(['price' => 500000, 'billing_period' => '/bulan']);
        $this->assertSame(1, count($plain), 'A plan without price options sells its normal price.');
        $this->assertSame(true, $plain[0]['is_main']);
        $this->assertSame(500000.0, $plain[0]['price']);

        $plan = [
            'price' => 500000,
            'billing_period' => '/bulan',
            'additional_billing_options' => [['billing_period' => '/tahun', 'price_mode' => 'percent', 'discount_percent' => 20]],
        ];
        $this->assertSame(['/tahun'], array_column(PlanBillingOptions::all($plan), 'billing_period'), 'The normal price is not sold next to the options.');
        $this->assertSame('/tahun', PlanBillingOptions::featured($plan)['billing_period']);
        $this->assertSame(null, PlanBillingOptions::find($plan, '/bulan'));
        $kept = PlanBillingOptions::find($plan, '/bulan', true);
        $this->assertSame('inactive', $kept['status'], 'Showrooms already on the normal price keep it as an inactive option.');
        $this->assertSame(500000.0, $kept['price']);

        $plan['additional_billing_options'][0]['status'] = 'inactive';
        $this->assertSame(['/bulan'], array_column(PlanBillingOptions::all($plan), 'billing_period'), 'No active option: the normal price is sold again.');

        $promo = PlanBillingOptions::all([
            'price' => 500000,
            'billing_period' => '/bulan',
            'additional_billing_options' => [[
                'billing_period' => '/6 bulan',
                'price' => 1500000,
                'original_price' => 2800000,
                'discount_first_payment_only' => true,
                'renewal_discount_percent' => 10,
            ]],
        ])[0];
        $this->assertSame(3000000.0, $promo['renewal_base_price'], 'A promo renews at the normal price x its months, not the strike price.');
        $this->assertSame(2700000.0, $promo['renewal_price']);
        $this->assertSame(2800000.0, $promo['original_price'], 'The strike price is only shown.');
    }

    private function inactiveDurationsAreHiddenUnlessAsked(): void
    {
        $plan = $this->plans()[0];

        $active = array_map(static function (array $option): string {
            return $option['billing_period'];
        }, PlanBillingOptions::all($plan));
        $this->assertSame(['/bulan', '/6 bulan'], $active, 'An inactive duration is not sold.');
        $this->assertSame(3, count(PlanBillingOptions::all($plan, true)));
        $this->assertSame(null, PlanBillingOptions::find($plan, '/tahun'));
        $this->assertSame('inactive', PlanBillingOptions::find($plan, '/tahun', true)['status']);
    }

    private function featuredDurationMustBeActive(): void
    {
        $plan = $this->plans()[0];
        $this->assertSame('/6 bulan', PlanBillingOptions::featured($plan)['billing_period']);

        $plan['featured_billing_period'] = '/tahun';
        $this->assertSame('/bulan', PlanBillingOptions::featured($plan)['billing_period'], 'An inactive featured option falls back to the first active one.');
    }

    private function renewalDiscountIsReadWhenTheRenewalIsBilled(): void
    {
        [$pdo, $service, $master] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        $this->assertSame(1200000.0, $chosen['selected_plan_price'], 'The first period is the promo price.');
        $this->assertSame(1920000.0, $chosen['selected_plan_renewal_price'], 'Renewals are 6 x the normal price less the 20% renewal discount.');
        $this->assertSame(2400000.0, (float) $this->column($pdo, 'selected_plan_renewal_base_price'));

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(1200000.0, $this->lastPaidPrice($pdo));
        $this->assertSame(1920000.0, (float) $this->column($pdo, 'selected_plan_price'), 'The next bill takes the renewal discount.');

        // Admin menurunkan diskon perpanjangan menjadi 10%: tagihan
        // perpanjangan berikutnya ikut berubah.
        $master->upsert('pricing.plans', ['data' => ['plans' => $this->plans(10)]]);
        $this->assertSame(2160000.0, (float) $this->column($pdo, 'selected_plan_price'));

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(2160000.0, $this->lastPaidPrice($pdo));
        $this->assertSame(2160000.0, (float) $this->column($pdo, 'selected_plan_price'));

        // Saving the same plan again keeps the discounted renewal.
        $again = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        $this->assertSame(2160000.0, $again['selected_plan_price']);
        $this->assertSame(null, $again['selected_plan_renewal_price']);

        // A showroom that has paid before gets the renewal price, not the promo.
        $again = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/bulan']);
        $this->assertSame(400000.0, $again['selected_plan_price']);
        $back = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        $this->assertSame(2160000.0, $back['selected_plan_price']);
        $this->assertSame(2400000.0, (float) $this->column($pdo, 'selected_plan_renewal_base_price'));
    }

    private function savedMasterChangesOnlyBillsNotStartedYet(): void
    {
        [$pdo, $service, $master] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        $this->payAndConfirm($pdo, $service);

        // Bukti transfer perpanjangan sedang diperiksa Admin.
        $pdo->exec("UPDATE showrooms SET subscription_payment_status = 'pending_verification' WHERE id = 1");
        $master->upsert('pricing.plans', ['data' => ['plans' => $this->plans(50)]]);
        $this->assertSame(1920000.0, (float) $this->column($pdo, 'selected_plan_price'), 'A bill under review keeps its amount.');

        // Virtual Account yang masih bisa dibayar.
        $pdo->exec("UPDATE showrooms SET subscription_payment_status = 'unpaid', subscription_midtrans_order_id = 'SUB-1',
            subscription_midtrans_expires_at = '2999-01-01 00:00:00' WHERE id = 1");
        $master->upsert('pricing.plans', ['data' => ['plans' => $this->plans(50)]]);
        $this->assertSame(1920000.0, (float) $this->column($pdo, 'selected_plan_price'), 'A waiting Virtual Account keeps its amount.');

        $pdo->exec("UPDATE showrooms SET subscription_midtrans_expires_at = '2000-01-01 00:00:00' WHERE id = 1");
        $master->upsert('pricing.plans', ['data' => ['plans' => $this->plans(50)]]);
        $this->assertSame(1200000.0, (float) $this->column($pdo, 'selected_plan_price'), 'Once it expired the next bill follows the master.');
    }

    private function startingAPaymentBillsTheLatestRenewalDiscount(): void
    {
        [$pdo, $service] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        $this->payAndConfirm($pdo, $service);
        $pdo->exec("UPDATE showrooms SET subscription_next_due_at = '2000-01-01 00:00:00' WHERE id = 1");

        // Master Harga berubah tanpa lewat penyimpanan Admin (mis. data lama).
        $pdo->prepare("UPDATE master_data SET data_json = :data WHERE master_key = 'pricing.plans'")
            ->execute(['data' => json_encode(['plans' => $this->plans(50)])]);

        $service->submitSubscriptionProof(self::OWNER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $this->assertSame(1200000.0, (float) $this->column($pdo, 'selected_plan_price'), 'The renewal bill is made with the latest discount.');

        $service->confirmSubscriptionPayment(self::ADMIN, 1);
        $this->assertSame(1200000.0, $this->lastPaidPrice($pdo));
    }

    /** Centang Promo dicabut: perpanjangan berikutnya harga normal x durasi. */
    private function untickedPromoRenewsAtTheNormalPrice(): void
    {
        [$pdo, $service, $master] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        $this->payAndConfirm($pdo, $service);
        $this->assertSame(1920000.0, (float) $this->column($pdo, 'selected_plan_price'));

        $plans = $this->plans();
        $plans[0]['additional_billing_options'][1]['discount_first_payment_only'] = false;
        $plans[0]['additional_billing_options'][1]['renewal_discount_percent'] = 0;
        $master->upsert('pricing.plans', ['data' => ['plans' => $plans]]);
        $this->assertSame(2400000.0, (float) $this->column($pdo, 'selected_plan_price'), 'Without the Promo tick the renewal is the normal price x 6.');

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(2400000.0, $this->lastPaidPrice($pdo));

        // Dicentang lagi: perpanjangan berikutnya kembali didiskon.
        $master->upsert('pricing.plans', ['data' => ['plans' => $this->plans(10)]]);
        $this->assertSame(2160000.0, (float) $this->column($pdo, 'selected_plan_price'));
    }

    /** Opsi tanpa Promo: harga opsi sekali, lalu harga normal terbaru x durasi. */
    private function optionWithoutPromoRenewsAtTheLatestNormalPrice(): void
    {
        [$pdo, $service, $master] = $this->fixture();
        $plans = $this->plans();
        $plans[0]['additional_billing_options'][] = ['billing_period' => '/3 bulan', 'price' => 1000000];
        $master->upsert('pricing.plans', ['data' => ['plans' => $plans]]);

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/3 bulan']);
        $this->assertSame(1000000.0, $chosen['selected_plan_price'], 'The first payment is the option price.');
        $this->assertSame(1200000.0, $chosen['selected_plan_renewal_price'], 'The renewal shown is the normal price x 3.');

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(1000000.0, $this->lastPaidPrice($pdo));
        $this->assertSame(1200000.0, (float) $this->column($pdo, 'selected_plan_price'));

        // Harga normal naik: tagihan perpanjangan yang belum dibayar ikut.
        $plans[0]['price'] = 500000;
        $master->upsert('pricing.plans', ['data' => ['plans' => $plans]]);
        $this->assertSame(1500000.0, (float) $this->column($pdo, 'selected_plan_price'));
    }

    /** Showroom dari sebelum aturan ini (tanpa harga normal tersimpan). */
    private function oldShowroomsFollowTheMasterAtRenewal(): void
    {
        [$pdo, , $master] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Basic', selected_plan_price = 200000, selected_plan_billing_period = '/bulan',
            subscription_payment_status = 'paid', subscription_confirmed_at = '2026-11-01 10:00:00' WHERE id = 1");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_price, selected_plan_billing_period,
            subscription_payment_status, subscription_confirmed_at, created_at)
            VALUES (2, 8, 'lama', 'Lama', 'Paket Lama', 150000, '/bulan', 'paid', '2026-11-01 10:00:00', '2026-01-01')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_price, selected_plan_billing_period,
            subscription_payment_status, created_at)
            VALUES (3, 9, 'belum', 'Belum Bayar', 'Basic', 200000, '/bulan', 'unpaid', '2026-12-01')");

        $plans = $this->plans();
        $plans[1]['price'] = 250000;
        $master->upsert('pricing.plans', ['data' => ['plans' => $plans]]);

        $price = static function (int $id) use ($pdo): float {
            return (float) $pdo->query('SELECT selected_plan_price FROM showrooms WHERE id = ' . $id)->fetchColumn();
        };
        $this->assertSame(250000.0, $price(1), 'A paid showroom renews at the latest price.');
        $this->assertSame(150000.0, $price(2), 'A plan gone from the master keeps the saved price.');
        $this->assertSame(200000.0, $price(3), 'A first payment that is not paid yet keeps its price.');
    }

    /** Data lama: ganti paket setelah pernah membayar, harga opsi tersimpan. */
    private function oldPlanChangeAfterPayingBillsTheRenewalPrice(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Pro', selected_plan_price = 1200000, selected_plan_billing_period = '/6 bulan',
            subscription_payment_status = 'unpaid' WHERE id = 1");
        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, plan_name, plan_price, payment_method, status, decided_at)
            VALUES (1, 'Basic', 200000, 'manual', 'paid', '2026-11-01 10:00:00')");

        $service->submitSubscriptionProof(self::OWNER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $this->assertSame(1920000.0, (float) $this->column($pdo, 'selected_plan_price'), 'A showroom that paid before pays the renewal price.');
    }

    private function inactiveDurationKeepsRunningForItsShowroom(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Pro', selected_plan_price = 3000000,
            selected_plan_billing_period = '/tahun' WHERE id = 1");

        $kept = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro']);
        $this->assertSame('/tahun', $kept['selected_plan_billing_period'], 'The plan name alone keeps the inactive duration in use.');

        $same = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/tahun']);
        $this->assertSame('/tahun', $same['selected_plan_billing_period']);

        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, created_at)
            VALUES (2, 8, 'baru', 'Baru Motor', 1, 'unpaid', '2026-12-01 09:00:00')");
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (8, 'seller', 'Baru', 'b@example.test', 'active', 1)");
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->upsertMine(['id' => 8, 'role' => 'seller'], ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/tahun']);
        }, 'selected_plan_billing_period');
    }

    private function usedPlanCannotBeDeletedOrRenamed(): void
    {
        [$pdo, $service, $master] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro']);

        $this->expectException(ValidationException::class, function () use ($master): void {
            $master->upsert('pricing.plans', ['data' => ['plans' => [$this->plans()[1]]]]);
        }, 'plans');

        $renamed = $this->plans();
        $renamed[0]['name'] = 'Pro Baru';
        $this->expectException(ValidationException::class, function () use ($master, $renamed): void {
            $master->upsert('pricing.plans', ['data' => ['plans' => $renamed]]);
        }, 'plans');
        $this->assertSame('Pro', $master->get('pricing.plans')['data']['plans'][0]['name'], 'Nothing was saved.');

        $inactive = $this->plans();
        $inactive[0]['status'] = 'inactive';
        $master->upsert('pricing.plans', ['data' => ['plans' => $inactive]]);
        $this->assertSame('inactive', $master->get('pricing.plans')['data']['plans'][0]['status'], 'Deactivating a used plan is fine.');

        // Paket yang tidak dipakai boleh dihapus.
        $master->upsert('pricing.plans', ['data' => ['plans' => [$inactive[0]]]]);
        $this->assertSame(1, count($master->get('pricing.plans')['data']['plans']));

        // Paket yang sudah lama terhapus dari Master Harga tidak menahan
        // penyimpanan berikutnya.
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_billing_period, created_at)
            VALUES (2, 8, 'lama', 'Lama', 'Paket Lama', '/bulan', '2026-01-01')");
        $master->upsert('pricing.plans', ['data' => ['plans' => [$inactive[0]]]]);
        $this->assertSame('Pro', $master->get('pricing.plans')['data']['plans'][0]['name']);
    }

    private function usedDurationCannotBeRemoved(): void
    {
        [$pdo, , $master] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Pro', selected_plan_billing_period = '/tahun' WHERE id = 1");

        $removed = $this->plans();
        array_pop($removed[0]['additional_billing_options']);
        $this->expectException(ValidationException::class, function () use ($master, $removed): void {
            $master->upsert('pricing.plans', ['data' => ['plans' => $removed]]);
        }, 'plans');

        $moved = $this->plans();
        $moved[0]['additional_billing_options'][2]['billing_period'] = '/2 tahun';
        $this->expectException(ValidationException::class, function () use ($master, $moved): void {
            $master->upsert('pricing.plans', ['data' => ['plans' => $moved]]);
        }, 'plans');

        // The option still in use stays even when inactive; another can go.
        $other = $this->plans();
        array_shift($other[0]['additional_billing_options']);
        $master->upsert('pricing.plans', ['data' => ['plans' => $other]]);
        $this->assertSame(2, count($master->get('pricing.plans')['data']['plans'][0]['additional_billing_options']));

        // Showroom lama tanpa periode memakai durasi harga normal: tidak
        // menahan perubahan durasi harga normal.
        $pdo->exec("UPDATE showrooms SET selected_plan_billing_period = NULL WHERE id = 1");
        $mainMoved = $this->plans();
        $mainMoved[0]['billing_period'] = '/3 bulan';
        $master->upsert('pricing.plans', ['data' => ['plans' => $mainMoved]]);
        $this->assertSame('/3 bulan', $master->get('pricing.plans')['data']['plans'][0]['billing_period']);
    }

    private function newFieldsAreValidated(): void
    {
        [, , $master] = $this->fixture();
        $cases = [
            'plans.0.badge' => function (array $plans): array {
                $plans[0]['badge'] = str_repeat('x', 31);
                return $plans;
            },
            'plans.0.display_order' => function (array $plans): array {
                $plans[0]['display_order'] = -1;
                return $plans;
            },
            'plans.0.renewal_discount_percent' => function (array $plans): array {
                $plans[0]['renewal_discount_percent'] = 120;
                return $plans;
            },
            'plans.0.additional_billing_options.0.discount_percent' => function (array $plans): array {
                $plans[0]['additional_billing_options'][0]['price_mode'] = 'percent';
                $plans[0]['additional_billing_options'][0]['discount_percent'] = 101;
                return $plans;
            },
            'plans.0.additional_billing_options.0.renewal_price_mode' => function (array $plans): array {
                $plans[0]['additional_billing_options'][0]['renewal_price_mode'] = 'gratis';
                return $plans;
            },
            'plans.0.additional_billing_options.0.renewal_nominal_price' => function (array $plans): array {
                $plans[0]['additional_billing_options'][0]['discount_first_payment_only'] = true;
                $plans[0]['additional_billing_options'][0]['renewal_price_mode'] = 'nominal';
                $plans[0]['additional_billing_options'][0]['renewal_nominal_price'] = 0;
                return $plans;
            },
            'plans.0.additional_billing_options.1.status' => function (array $plans): array {
                $plans[0]['additional_billing_options'][1]['status'] = 'hidden';
                return $plans;
            },
            'plans.0.additional_billing_options' => function (array $plans): array {
                for ($months = 2; $months <= 13; $months++) {
                    $plans[0]['additional_billing_options'][] = ['billing_period' => '/' . $months . ' bulan', 'price' => 1];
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

    private function usageCountsEveryShowroomForAdminsOnly(): void
    {
        [$pdo, , , $pricing] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Pro', selected_plan_billing_period = '/6 bulan' WHERE id = 1");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_billing_period, subscription_payment_status, created_at)
            VALUES (2, 8, 'dua', 'Dua', 'Pro', '/6 Bulan', 'unpaid', '2026-12-01'),
                   (3, 9, 'tiga', 'Tiga', 'Pro', '/tahun', 'paid', '2026-12-01'),
                   (4, 10, 'empat', 'Empat', 'Basic', '/bulan', 'unpaid', '2026-12-01')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_billing_period, created_at, deleted_at)
            VALUES (5, 11, 'lima', 'Lima', 'Pro', '/bulan', '2026-12-01', '2026-12-02')");

        $usage = $pricing->usage(self::ADMIN)['plans'];
        $byName = [];
        foreach ($usage as $plan) {
            $byName[$plan['plan_name']] = $plan;
        }

        $this->assertSame(3, $byName['Pro']['showroom_count'], 'Every showroom that picked the plan counts; deleted ones do not.');
        $this->assertSame([6, 12], array_column($byName['Pro']['billing_periods'], 'months'));
        $this->assertSame([2, 1], array_column($byName['Pro']['billing_periods'], 'showroom_count'));
        $this->assertSame(1, $byName['Basic']['showroom_count']);

        $this->expectException(ForbiddenException::class, function () use ($pricing): void {
            $pricing->usage(self::OWNER);
        });
    }

    private function plans(float $renewalDiscount = 20): array
    {
        return [
            [
                'name' => 'Pro',
                'price' => 400000,
                'billing_period' => '/bulan',
                'status' => 'active',
                'badge' => 'Terlaris',
                'description' => 'Untuk showroom yang sedang tumbuh.',
                'display_order' => 1,
                'featured_billing_period' => '/6 bulan',
                'additional_billing_options' => [
                    ['billing_period' => '/bulan', 'price_mode' => 'percent', 'discount_percent' => 0, 'label' => 'Bulanan'],
                    [
                        'billing_period' => '/6 bulan',
                        'price' => 1200000,
                        'discount_first_payment_only' => true,
                        'renewal_discount_percent' => $renewalDiscount,
                        'label' => '6 Bulan',
                        'badge' => 'Promo',
                    ],
                    ['billing_period' => '/tahun', 'price' => 3000000, 'status' => 'inactive'],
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
     * @return array{0: PDO, 1: ShowroomService, 2: MasterDataService, 3: PricingPlanService}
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
        $pricing = new PricingPlanService($showrooms);
        $master = new MasterDataService(
            $pdo,
            new MasterDataRepository($pdo),
            new ApiVersionService(new ApiVersionRepository($pdo)),
            $pricing
        );

        $service = new ShowroomService(
            $showrooms,
            $master,
            new FakeManualTransferStorageService(),
            (new ReflectionClass(MidtransHttpClient::class))->newInstanceWithoutConstructor(),
            new AuthUserRepository($pdo)
        );

        return [$pdo, $service, $master, $pricing];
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
