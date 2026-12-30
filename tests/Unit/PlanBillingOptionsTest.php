<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Requests\RegisterRequest;
use App\Modules\Auth\Services\AuthService;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Requests\UpsertShowroomRequest;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Showrooms\Support\PlanBillingOptions;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * Pilihan durasi per paket di Master Harga (mis. Bulanan dan Tahunan), alur
 * Daftar Showroom yang memilih paket dulu: pemeriksaan email saat diketik dan
 * kolom jebakan bot.
 */
class PlanBillingOptionsTest extends TestCase
{
    private const OWNER = ['id' => 7, 'role' => 'seller'];
    private const ADMIN = ['id' => 99, 'role' => 'admin'];

    public function run(): void
    {
        $this->optionsSkipDuplicatesAndKeepTheNormalPriceForExistingShowrooms();
        $this->chosenDurationIsSnapshotted();
        $this->planNameAloneUsesTheFeaturedOption();
        $this->planNameAloneKeepsTheCurrentDuration();
        $this->changingOnlyTheDurationNeedsANewPayment();
        $this->firstPaymentPromoOfADurationRenewsAtTheNormalPrice();
        $this->renewalPriceIsPercentOrNominal();
        $this->nominalRenewalIsBilledAfterTheFirstPayment();
        $this->unknownDurationIsRejected();
        $this->durationNeedsAPlanName();
        $this->emailAvailabilityMatchesRegistration();
        $this->filledHoneypotRejectsTheRegistration();
    }

    private function optionsSkipDuplicatesAndKeepTheNormalPriceForExistingShowrooms(): void
    {
        $plan = [
            'price' => 200000,
            'billing_period' => '/bulan',
            'additional_billing_options' => [
                ['price' => 2000000, 'original_price' => 2400000, 'billing_period' => '/tahun'],
                ['price' => 2100000, 'billing_period' => '/12 bulan'],
                ['price' => 500000, 'billing_period' => ''],
                'bukan durasi',
            ],
        ];
        $options = PlanBillingOptions::all($plan);

        $this->assertSame(1, count($options), 'Same months twice and an option without a period are skipped.');
        $this->assertSame(2000000.0, $options[0]['price'], 'The first option with 12 months wins.');
        $this->assertSame(2400000.0, $options[0]['original_price']);
        $this->assertSame(12, $options[0]['months']);
        $this->assertSame(2400000.0, $options[0]['renewal_base_price'], 'Every option renews at the normal price x its months.');
        $this->assertSame(2400000.0, $options[0]['renewal_price'], 'Without the Promo tick there is no renewal discount.');
        $this->assertSame(false, $options[0]['discount_first_payment_only']);

        $every = PlanBillingOptions::all($plan, true);
        $this->assertSame(2, count($every));
        $this->assertSame(true, $every[1]['is_main'], 'The normal price stays, inactive, for showrooms already on it.');
        $this->assertSame('inactive', $every[1]['status']);
        $this->assertSame(null, PlanBillingOptions::find(['price' => 1, 'billing_period' => '/bulan'], '/tahun'));
    }

    private function chosenDurationIsSnapshotted(): void
    {
        [$pdo, $service] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, [
            'selected_plan_name' => 'Pro',
            'selected_plan_billing_period' => '/tahun',
        ]);

        $this->assertSame('Pro', $chosen['selected_plan_name']);
        $this->assertSame(2000000.0, $chosen['selected_plan_price']);
        $this->assertSame('/tahun', $chosen['selected_plan_billing_period']);
        $this->assertSame(25, (int) $this->column($pdo, 'selected_plan_listing_limit'), 'Plan limits are the same for every duration.');

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(2400000.0, (float) $this->column($pdo, 'selected_plan_price'), 'The yearly option price is for the first payment only.');
        $nextDue = (string) $this->column($pdo, 'subscription_next_due_at');
        $this->assertTrue(
            abs(strtotime($nextDue) - strtotime('+12 months')) < 86400 * 2,
            'A yearly duration is active for 12 months after payment.'
        );
    }

    private function planNameAloneUsesTheFeaturedOption(): void
    {
        [, $service] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro']);
        $this->assertSame(200000.0, $chosen['selected_plan_price']);
        $this->assertSame('/bulan', $chosen['selected_plan_billing_period']);
    }

    /** Klien lama yang hanya mengirim nama paket tidak memindahkan durasi. */
    private function planNameAloneKeepsTheCurrentDuration(): void
    {
        [$pdo, $service] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/tahun']);
        $this->payAndConfirm($pdo, $service);

        $again = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro']);
        $this->assertSame('/tahun', $again['selected_plan_billing_period']);
        $this->assertSame('paid', $again['subscription_payment_status'], 'Choosing the same plan and duration is not a plan change.');
    }

    private function changingOnlyTheDurationNeedsANewPayment(): void
    {
        [$pdo, $service] = $this->fixture();
        $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro']);
        $this->payAndConfirm($pdo, $service);

        $changed = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/tahun']);
        $this->assertSame('unpaid', $changed['subscription_payment_status'], 'Monthly to yearly changes the price, so it must be paid again.');
        $this->assertSame(2400000.0, $changed['selected_plan_price'], 'A showroom that paid before pays the renewal price of the new duration.');
        $this->assertSame(null, $this->column($pdo, 'subscription_next_due_at'));
    }

    private function firstPaymentPromoOfADurationRenewsAtTheNormalPrice(): void
    {
        [$pdo, $service] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Hemat', 'selected_plan_billing_period' => '/tahun']);
        $this->assertSame(3000000.0, $chosen['selected_plan_price'], 'The first yearly bill is the promo price.');
        $this->assertSame(6000000.0, $chosen['selected_plan_renewal_price']);

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(6000000.0, (float) $this->column($pdo, 'selected_plan_price'), 'Yearly renewals are 12 x the normal monthly price.');
        $this->assertSame('/tahun', $this->column($pdo, 'selected_plan_billing_period'));
    }

    private function renewalPriceIsPercentOrNominal(): void
    {
        $options = PlanBillingOptions::all([
            'price' => 500000,
            'billing_period' => '/bulan',
            'additional_billing_options' => [
                // Harga perpanjangan khusus nominal: total untuk durasinya.
                ['billing_period' => '/tahun', 'price_mode' => 'percent', 'discount_percent' => 20, 'discount_first_payment_only' => true, 'renewal_price_mode' => 'nominal', 'renewal_nominal_price' => 4500000],
                // Diskon % dari harga normal x durasi.
                ['billing_period' => '/6 bulan', 'price_mode' => 'percent', 'discount_percent' => 0, 'discount_first_payment_only' => true, 'renewal_price_mode' => 'percent', 'renewal_discount_percent' => 10],
                // Tidak dicentang: harga normal x durasi, nominal diabaikan.
                ['billing_period' => '/3 bulan', 'price_mode' => 'percent', 'discount_percent' => 0, 'discount_first_payment_only' => false, 'renewal_price_mode' => 'nominal', 'renewal_nominal_price' => 1],
                // Nominal tanpa harga: kembali ke diskon %.
                ['billing_period' => '/2 bulan', 'price_mode' => 'percent', 'discount_percent' => 0, 'discount_first_payment_only' => true, 'renewal_price_mode' => 'nominal', 'renewal_nominal_price' => 0, 'renewal_discount_percent' => 50],
            ],
        ]);
        [$yearly, $half, $quarter, $two] = $options;

        $this->assertSame(4800000.0, $yearly['price'], 'The first payment is the option price.');
        $this->assertSame(4500000.0, $yearly['renewal_price']);
        $this->assertSame('nominal', $yearly['renewal_price_mode']);
        $this->assertSame(4500000.0, $yearly['renewal_nominal_price']);
        $this->assertSame(0.0, $yearly['renewal_discount_percent']);
        $this->assertSame(6000000.0, $yearly['renewal_base_price']);
        $this->assertSame(2700000.0, $half['renewal_price'], '6 x 500.000 less 10%.');
        $this->assertSame('percent', $half['renewal_price_mode']);
        $this->assertSame(1500000.0, $quarter['renewal_price'], 'Unticked renews at the normal price.');
        $this->assertSame(null, $quarter['renewal_nominal_price']);
        $this->assertSame(500000.0, $two['renewal_price'], 'A nominal without a price falls back to the percent.');
    }

    private function nominalRenewalIsBilledAfterTheFirstPayment(): void
    {
        [$pdo, $service] = $this->fixture();

        $chosen = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Khusus', 'selected_plan_billing_period' => '/tahun']);
        $this->assertSame(4800000.0, $chosen['selected_plan_price'], 'The first yearly bill is the option price.');

        $this->payAndConfirm($pdo, $service);
        $this->assertSame(4500000.0, (float) $this->column($pdo, 'selected_plan_price'), 'Renewals bill the nominal renewal price.');

        // Sudah pernah membayar: memilih durasi lain langsung harga perpanjangannya.
        $switched = $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Khusus', 'selected_plan_billing_period' => '/6 bulan']);
        $this->assertSame(2700000.0, $switched['selected_plan_price']);
    }

    private function unknownDurationIsRejected(): void
    {
        [, $service] = $this->fixture();

        $this->expectException(ValidationException::class, static function () use ($service): void {
            $service->upsertMine(self::OWNER, ['selected_plan_name' => 'Pro', 'selected_plan_billing_period' => '/6 bulan']);
        }, 'selected_plan_billing_period');
    }

    private function durationNeedsAPlanName(): void
    {
        $this->expectException(ValidationException::class, function (): void {
            (new UpsertShowroomRequest(new Request('PATCH', '/api/showrooms/me', '/api/showrooms/me', [], [
                'selected_plan_billing_period' => '/tahun',
            ])))->validate();
        }, 'selected_plan_billing_period');
    }

    private function emailAvailabilityMatchesRegistration(): void
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
            email_verified_at TEXT NULL, account_status TEXT NULL, is_approved INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $recent = date('Y-m-d H:i:s', time() - 3600);
        $old = date('Y-m-d H:i:s', time() - 3 * 86400);
        $pdo->exec("INSERT INTO users (role, name, email, email_verified_at, account_status, is_approved, created_at) VALUES
            ('seller', 'Aktif', 'aktif@contoh.test', '2026-12-01 10:00:00', 'active', 1, '2026-12-01 09:00:00'),
            ('seller', 'Baru', 'baru@contoh.test', NULL, 'pending', 0, '{$recent}'),
            ('seller', 'Lama', 'lama@contoh.test', NULL, 'pending', 0, '{$old}')");
        $service = new AuthService($pdo, new AuthUserRepository($pdo), new AuthTokenRepository($pdo), new ShowroomRepository($pdo));

        $this->assertSame(true, $service->registrationEmailAvailability('kosong@contoh.test')['available']);
        $taken = $service->registrationEmailAvailability('aktif@contoh.test');
        $this->assertSame(false, $taken['available']);
        $this->assertSame('taken', $taken['reason']);
        $this->assertSame('pending_verification', $service->registrationEmailAvailability('baru@contoh.test')['reason']);
        $this->assertSame(true, $service->registrationEmailAvailability('lama@contoh.test')['available'], 'An unconfirmed registration older than 24 hours is released at sign-up.');
        $this->assertSame(1, (int) $pdo->query("SELECT COUNT(*) FROM users WHERE email = 'lama@contoh.test'")->fetchColumn(), 'Checking an email changes nothing.');
    }

    private function filledHoneypotRejectsTheRegistration(): void
    {
        $body = [
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => 'bot@contoh.test',
            'password' => 'rahasia123',
            'showroom' => ['name' => 'Jaya Motor', 'slug' => 'jaya-motor', 'city_name' => 'Kota Surabaya', 'phone_number' => '081234567890'],
        ];

        (new RegisterRequest(new Request('POST', '/api/auth/register', '/api/auth/register', [], $body + ['website' => ''])))->validate();

        $this->expectException(ValidationException::class, static function () use ($body): void {
            (new RegisterRequest(new Request('POST', '/api/auth/register', '/api/auth/register', [], $body + ['website' => 'https://spam.test'])))->validate();
        }, 'payload');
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
                    [
                        'name' => 'Pro', 'price' => 200000, 'billing_period' => '/bulan', 'listing_limit' => 25, 'status' => 'active',
                        'additional_billing_options' => [
                            ['price' => 200000, 'billing_period' => '/bulan'],
                            ['price' => 2000000, 'billing_period' => '/tahun'],
                        ],
                    ],
                    [
                        'name' => 'Hemat', 'price' => 500000, 'billing_period' => '/bulan', 'status' => 'active',
                        'additional_billing_options' => [
                            ['price' => 3000000, 'original_price' => 5000000, 'discount_first_payment_only' => true, 'billing_period' => '/tahun'],
                        ],
                    ],
                    [
                        'name' => 'Khusus', 'price' => 500000, 'billing_period' => '/bulan', 'status' => 'active',
                        'additional_billing_options' => [
                            ['billing_period' => '/tahun', 'price_mode' => 'percent', 'discount_percent' => 20, 'discount_first_payment_only' => true, 'renewal_price_mode' => 'nominal', 'renewal_nominal_price' => 4500000],
                            ['billing_period' => '/6 bulan', 'price_mode' => 'percent', 'discount_percent' => 0, 'discount_first_payment_only' => true, 'renewal_discount_percent' => 10],
                        ],
                    ],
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
}
