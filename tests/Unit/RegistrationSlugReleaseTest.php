<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\RegistrationSlugReleaseService;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Showrooms\Support\RegistrationSlugHold;
use PDO;
use Tests\TestCase;

/**
 * Alamat halaman yang dipilih saat Daftar Showroom hanya dikunci selama
 * pendaftar masih bisa membayar. Pembayaran otomatisnya kedaluwarsa tanpa
 * dibayar (dan pemiliknya belum pernah membayar) = alamat itu boleh dipakai
 * pendaftar lain; pemilik lama memilih alamat baru sebelum membayar lagi.
 */
class RegistrationSlugReleaseTest extends TestCase
{
    private const OWNER = ['id' => 1, 'role' => 'seller', 'name' => 'Pemilik', 'email' => 'p@example.test'];
    private const PAST = '2026-01-01 09:00:00';
    private const FUTURE = '2999-01-01 09:00:00';

    public function run(): void
    {
        $this->expiredRegistrationAddressIsReportedAvailable();
        $this->addressStaysHeldWhileItCanStillBePaid();
        $this->newRegistrationTakesTheExpiredAddress();
        $this->releasedOwnerMustChooseANewAddressBeforePaying();
        $this->ownerChoosesANewAddress();
        $this->ownerCanTakeBackAnotherExpiredAddress();
        $this->addressCannotChangeWhilePayingOrAfterPaying();
        $this->releaseIsRefusedWhenAFreshPaymentWasJustMade();
        $this->placeholderFitsTheSlugColumn();
    }

    private function expiredRegistrationAddressIsReportedAvailable(): void
    {
        [, $service] = $this->fixture();

        $result = $service->validateSlug('jaya');

        $this->assertSame(true, $result['is_available'], 'An expired, never-paid registration does not hold its address.');
        $this->assertSame(true, $result['is_valid'], 'Its public page still resolves (maintenance) until someone takes it.');
    }

    private function addressStaysHeldWhileItCanStillBePaid(): void
    {
        $cases = [
            'payment still open' => "UPDATE showrooms SET subscription_midtrans_expires_at = '" . self::FUTURE . "'",
            'proof under review' => "UPDATE showrooms SET subscription_payment_status = 'pending_verification'",
            'already paid' => "UPDATE showrooms SET subscription_payment_status = 'paid', subscription_midtrans_paid_at = '" . self::PAST . "'",
            'owner approved' => 'UPDATE users SET is_approved = 1',
            'paid before' => "INSERT INTO showroom_subscription_payments (showroom_id, status) VALUES (100, 'paid')",
            'manual transfer, no expiry' => "UPDATE showrooms SET subscription_payment_method = 'manual'",
        ];

        foreach ($cases as $label => $sql) {
            [$pdo, $service] = $this->fixture();
            $pdo->exec($sql);

            $this->assertSame(false, $service->validateSlug('jaya')['is_available'], "The address stays taken: {$label}.");
            $this->assertSame(null, (new RegistrationSlugReleaseService(new ShowroomRepository($pdo)))->lapsedHolderId('jaya'), "Nothing to release: {$label}.");
        }
    }

    private function newRegistrationTakesTheExpiredAddress(): void
    {
        [$pdo] = $this->fixture();
        $auth = new AuthService($pdo, new AuthUserRepository($pdo), new AuthTokenRepository($pdo), new ShowroomRepository($pdo));

        $auth->register([
            'role' => 'seller',
            'name' => 'Pemilik Baru',
            'email' => 'baru@example.test',
            'password' => 'RahasiaKu123',
            'showroom' => ['name' => 'Jaya Baru', 'slug' => 'Jaya', 'city_name' => 'Surabaya'],
        ]);

        $this->assertSame('jaya--100', $pdo->query('SELECT slug FROM showrooms WHERE id = 100')->fetchColumn(), 'The expired registration moves to a placeholder address.');
        $this->assertSame('jaya', $pdo->query("SELECT slug FROM showrooms WHERE name = 'Jaya Baru'")->fetchColumn(), 'The new registration gets the address.');
        $this->assertSame(2, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(), 'The old registration is kept, not deleted.');
    }

    private function releasedOwnerMustChooseANewAddressBeforePaying(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET slug = 'jaya--100'");

        $mine = $service->mine(self::OWNER);
        $this->assertSame(true, $mine['slug_released']);
        $this->assertSame('jaya', $mine['released_slug'], 'The page can say which address was taken.');

        foreach (['QRIS' => fn () => $service->createSubscriptionMidtransPayment(self::OWNER, 'qris'),
            'bukti transfer' => fn () => $service->submitSubscriptionProof(self::OWNER, [])] as $label => $pay) {
            try {
                $pay();
                $this->assertTrue(false, "Paying ({$label}) with a released address must be refused.");
            } catch (ValidationException $exception) {
                $this->assertSame(RegistrationSlugHold::RELEASED_MESSAGE, $exception->getMessage());
                $this->assertSame(['slug_released' => true], $exception->meta());
            }
        }
    }

    private function ownerChoosesANewAddress(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET slug = 'jaya--100'");
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (2, 'seller', 'Lain', 'l@example.test', 'active', 1)");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, subscription_payment_status) VALUES (200, 2, 'jaya', 'Jaya Lain', 'paid')");

        $this->expectException(ValidationException::class, fn () => $service->upsertMine(self::OWNER, ['slug' => 'jaya']), 'slug');

        $showroom = $service->upsertMine(self::OWNER, ['slug' => 'Jaya Motor Baru']);

        $this->assertSame('jaya-motor-baru', $showroom['slug']);
        $this->assertSame(false, $showroom['slug_released']);
        $this->assertSame('Basic', $showroom['selected_plan_name'], 'Choosing an address keeps the plan.');
    }

    private function ownerCanTakeBackAnotherExpiredAddress(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE showrooms SET slug = 'jaya--100'");
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (2, 'seller', 'Lain', 'l@example.test', 'active', 0)");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, subscription_payment_status, subscription_payment_method,
            subscription_midtrans_order_id, subscription_midtrans_expires_at)
            VALUES (200, 2, 'jaya', 'Jaya Lain', 'unpaid', 'midtrans', 'SUBSCR-200-1', '" . self::PAST . "')");

        $showroom = $service->upsertMine(self::OWNER, ['slug' => 'jaya']);

        $this->assertSame('jaya', $showroom['slug'], 'The other registration expired too, so the address comes back.');
        $this->assertSame('jaya--200', $pdo->query('SELECT slug FROM showrooms WHERE id = 200')->fetchColumn());
    }

    private function addressCannotChangeWhilePayingOrAfterPaying(): void
    {
        $cases = [
            'payment still open' => "UPDATE showrooms SET subscription_midtrans_expires_at = '" . self::FUTURE . "'",
            'proof under review' => "UPDATE showrooms SET subscription_payment_status = 'pending_verification'",
            'registration finished' => "UPDATE showrooms SET subscription_payment_status = 'paid', subscription_confirmed_at = '" . self::PAST . "'",
        ];

        foreach ($cases as $label => $sql) {
            [$pdo, $service] = $this->fixture();
            $pdo->exec($sql);

            $this->expectException(ValidationException::class, fn () => $service->upsertMine(self::OWNER, ['slug' => 'alamat-lain']), 'slug');
            $this->assertSame('jaya', $pdo->query('SELECT slug FROM showrooms WHERE id = 100')->fetchColumn(), "The address is unchanged: {$label}.");
        }

        [, $service] = $this->fixture();
        $this->assertSame('jaya', $service->upsertMine(self::OWNER, ['slug' => 'Jaya'])['slug'], 'Sending the current address changes nothing.');
    }

    private function releaseIsRefusedWhenAFreshPaymentWasJustMade(): void
    {
        [$pdo] = $this->fixture();
        $release = new RegistrationSlugReleaseService(new ShowroomRepository($pdo));
        $holderId = $release->lapsedHolderId('jaya');
        $this->assertSame(100, $holderId);

        // The owner creates a new QRIS code between the check and the release.
        $pdo->exec("UPDATE showrooms SET subscription_midtrans_expires_at = '" . self::FUTURE . "'");

        $this->assertSame(false, $release->release(100, 'jaya'));
        $this->assertSame('jaya', $pdo->query('SELECT slug FROM showrooms WHERE id = 100')->fetchColumn());
    }

    private function placeholderFitsTheSlugColumn(): void
    {
        $long = str_repeat('a', 80);
        $placeholder = RegistrationSlugHold::placeholder($long, 12345);

        $this->assertTrue(strlen($placeholder) <= 80, 'The placeholder fits showrooms.slug.');
        $this->assertSame(true, RegistrationSlugHold::isReleased(['id' => 12345, 'slug' => $placeholder]));
        $this->assertSame(false, RegistrationSlugHold::isReleased(['id' => 7, 'slug' => 'toko-12345']));
        $this->assertSame(false, RegistrationSlugHold::isReleased(['id' => 7, 'slug' => 'toko--8']), 'Only its own id marks a released address.');
    }

    /**
     * Showroom #100 milik pendaftar #1 (belum disetujui, belum pernah bayar)
     * dengan alamat "jaya" dan kode QRIS yang sudah kedaluwarsa.
     *
     * @return array{0: PDO, 1: ShowroomService}
     */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, name TEXT NOT NULL, phone_number TEXT NULL,
            email TEXT NULL UNIQUE, email_verified_at TEXT NULL DEFAULT CURRENT_TIMESTAMP, password_hash TEXT NULL,
            address TEXT NULL, account_status TEXT NOT NULL, is_approved INTEGER NOT NULL DEFAULT 0, approved_at TEXT NULL,
            otp_code TEXT NULL, otp_expires_at TEXT NULL, security_key TEXT NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (1, 'seller', 'Pemilik', 'p@example.test', 'pending', 0)");
        $pdo->exec("CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, slug TEXT NOT NULL UNIQUE, custom_domain TEXT NULL,
            custom_domain_status TEXT NULL, custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL,
            custom_domain_activated_at TEXT NULL, name TEXT NOT NULL, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL,
            bank_account_number TEXT NULL, bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL,
            header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price REAL NULL, selected_plan_renewal_price REAL NULL, selected_plan_renewal_base_price REAL NULL,
            selected_plan_billing_period TEXT NULL, selected_plan_listing_limit INTEGER NULL,
            selected_plan_allows_multi_branch INTEGER NULL, selected_plan_staff_limit INTEGER NULL,
            selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL,
            selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NOT NULL DEFAULT 'unpaid', subscription_proof_path TEXT NULL,
            subscription_proof_note TEXT NULL, subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL,
            subscription_confirmed_by INTEGER NULL, subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL,
            subscription_next_due_at TEXT NULL, subscription_payment_method TEXT NOT NULL DEFAULT 'manual',
            subscription_midtrans_order_id TEXT NULL, subscription_midtrans_transaction_id TEXT NULL,
            subscription_midtrans_payment_data TEXT NULL, subscription_midtrans_expires_at TEXT NULL,
            subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL DEFAULT 1, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_price, selected_plan_billing_period,
            subscription_payment_status, subscription_payment_method, subscription_midtrans_order_id, subscription_midtrans_payment_data,
            subscription_midtrans_expires_at, created_at)
            VALUES (100, 1, 'jaya', 'Jaya Motor', 'Basic', 500000, '/bulan', 'unpaid', 'midtrans', 'SUBSCR-100-1',
            '{\"method\":\"qris\"}', '" . self::PAST . "', '2026-01-01 08:00:00')");
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL, status TEXT
        )');
        $pdo->exec('CREATE TABLE user_auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, showroom_id INTEGER NULL, selector TEXT NULL, hashed_validator TEXT NULL,
            expires_at TEXT NULL, last_used_at TEXT NULL, revoked_at TEXT NULL, created_at TEXT NULL, updated_at TEXT NULL,
            deleted_at TEXT NULL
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

        $midtrans = new class extends MidtransHttpClient {
            public function __construct()
            {
            }

            public function post(string $path, array $payload, ?string $idempotencyKey = null): array
            {
                throw new \LogicException('No payment may be created in this test.');
            }
        };

        $service = new ShowroomService(
            new ShowroomRepository($pdo),
            $master,
            new FakeManualTransferStorageService(),
            $midtrans,
            new AuthUserRepository($pdo)
        );

        return [$pdo, $service];
    }
}
