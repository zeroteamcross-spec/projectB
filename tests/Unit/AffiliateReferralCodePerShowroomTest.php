<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Services\AffiliateService;
use PDO;
use Tests\TestCase;

/**
 * URL marketing cukup unik di satu showroom. Tautannya selalu membawa nama
 * showroom (carlynk.id/{showroom}/{kode}), jadi showroom B boleh memakai
 * "diskon" walau showroom A sudah memakainya, dan setiap tautan, klik, dan
 * transaksi jatuh ke marketing showroom yang benar. Tautan lama /af/{kode}
 * tanpa nama showroom tetap ke pemilik kode yang paling lama.
 */
class AffiliateReferralCodePerShowroomTest extends TestCase
{
    public function run(): void
    {
        $this->anotherShowroomCanUseTheSameUrl();
        $this->eachLinkFindsItsOwnShowroomsMarketing();
        $this->oldLinksWithoutShowroomGoToTheFirstOwner();
        $this->clicksAreCountedForTheShowroomInTheLink();
        $this->bookingsAreCreditedToTheCarOwnersMarketing();
    }

    private function anotherShowroomCanUseTheSameUrl(): void
    {
        [$pdo, $service] = $this->services();
        $this->insertMarketing($pdo, 10, 21, 1, 'diskon');

        $this->assertSame(true, $service->checkAvailability($this->seller(2), 'diskon')['is_available'], 'Showroom B belum punya marketing "diskon".');
        $this->assertSame(false, $service->checkAvailability($this->seller(1), 'diskon')['is_available'], 'Showroom A sudah memakai "diskon".');
        $this->assertSame(true, $service->checkAvailability($this->seller(1), 'diskon', 10)['is_available'], 'Mengedit marketing itu sendiri tetap boleh.');

        $repository = new AffiliateRepository($pdo);
        $this->assertSame(true, $repository->referralCodeTakenInShowroom(1, 'diskon'));
        $this->assertSame(false, $repository->referralCodeTakenInShowroom(2, 'diskon'));
        $this->assertSame(true, $repository->referralCodeExists('diskon'), 'Kode acak buatan sistem tetap dicek di seluruh Carlynk.');
    }

    private function eachLinkFindsItsOwnShowroomsMarketing(): void
    {
        [$pdo, $service] = $this->services();
        $this->insertMarketing($pdo, 10, 21, 1, 'diskon');
        $this->insertMarketing($pdo, 11, 22, 2, 'diskon');

        $a = $service->validateCode('diskon', 'showroom-a');
        $b = $service->validateCode('DISKON', 'showroom-b');
        $this->assertSame(10, $a['affiliate_id']);
        $this->assertSame('showroom-a', $a['showroom']['slug'] ?? null);
        $this->assertSame(11, $b['affiliate_id']);
        $this->assertSame(2, $b['seller_user_id']);
        $this->assertSame('showroom-b', $b['showroom']['slug'] ?? null);

        $wrongShowroom = $service->validateCode('kode-andi', 'showroom-b');
        $this->assertSame(false, $wrongShowroom['is_valid'], 'Kode showroom lain tidak dipakai di tautan showroom ini.');
        $this->assertSame(null, $wrongShowroom['affiliate_id']);
    }

    private function oldLinksWithoutShowroomGoToTheFirstOwner(): void
    {
        [$pdo, $service] = $this->services();
        $this->insertMarketing($pdo, 10, 21, 1, 'diskon');
        $this->insertMarketing($pdo, 11, 22, 2, 'diskon');

        $this->assertSame(10, $service->validateCode('diskon')['affiliate_id']);
        $this->assertSame(10, $service->validateCode('diskon', 'showroom-tidak-ada')['affiliate_id']);
        $this->assertSame(10, (int) ((new AffiliateRepository($pdo))->findByReferralCode('diskon')['id'] ?? 0));
    }

    private function clicksAreCountedForTheShowroomInTheLink(): void
    {
        [$pdo, $service] = $this->services();
        $this->insertMarketing($pdo, 10, 21, 1, 'diskon');
        $this->insertMarketing($pdo, 11, 22, 2, 'diskon');

        $click = $service->recordClick(['referral_code' => 'diskon', 'showroom_slug' => 'showroom-b'], '127.0.0.1', 'uji');
        $this->assertSame(11, $click['affiliate_id']);
        $this->assertSame(1, (int) $pdo->query('SELECT total_clicks FROM affiliates WHERE id = 11')->fetchColumn());
        $this->assertSame(0, (int) $pdo->query('SELECT total_clicks FROM affiliates WHERE id = 10')->fetchColumn());
    }

    private function bookingsAreCreditedToTheCarOwnersMarketing(): void
    {
        [$pdo, $service] = $this->services();
        $this->insertMarketing($pdo, 10, 21, 1, 'diskon');
        $this->insertMarketing($pdo, 11, 22, 2, 'diskon');
        $this->insertMarketing($pdo, 12, 21, 1, 'kode-andi');

        $this->assertSame(11, $service->resolveTransactionAttribution('diskon', 2)['affiliate_id']);
        $this->assertSame(10, $service->resolveTransactionAttribution('diskon', 1)['affiliate_id']);

        try {
            $service->resolveTransactionAttribution('kode-andi', 2);
            throw new \RuntimeException('A code from another showroom must not be credited.');
        } catch (ValidationException $exception) {
            $this->assertSame(
                'Affiliate tidak sesuai dengan seller mobil yang dipilih.',
                $exception->errors()['affiliate_referral_code'] ?? null
            );
        }
    }

    private function seller(int $id): array
    {
        return ['id' => $id, 'role' => 'seller', 'account_status' => 'active', 'is_approved' => 1];
    }

    private function insertMarketing(PDO $pdo, int $id, int $userId, int $sellerUserId, string $code): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO affiliates
                (id, user_id, seller_user_id, referral_code, commission_type, commission_percent, commission_flat,
                 total_clicks, total_transactions, total_commission, status, created_at)
             VALUES (:id, :user_id, :seller_user_id, :code, 'flat', 0, 0, 0, 0, 0, 'active', '2026-12-17 08:00:00')"
        );
        $stmt->execute(['id' => $id, 'user_id' => $userId, 'seller_user_id' => $sellerUserId, 'code' => $code]);
    }

    /**
     * Showroom A (#100, pemilik #1) dan showroom B (#300, pemilik #2), masing-
     * masing dengan satu akun marketing (#21 dan #22).
     *
     * @return array{0: PDO, 1: AffiliateService}
     */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, name TEXT, email TEXT, role TEXT, phone_number TEXT,
            account_status TEXT DEFAULT \'active\', is_approved INTEGER DEFAULT 1, deleted_at TEXT
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, address TEXT,
            phone_number TEXT, header_logo_url TEXT, header_color TEXT, icon_url TEXT,
            tab_title TEXT, instagram_url TEXT, facebook_url TEXT, youtube_url TEXT, tiktok_url TEXT, city_name TEXT, is_active INTEGER DEFAULT 1, is_affiliate_chat_to_showroom INTEGER NOT NULL DEFAULT 0,
            created_at TEXT, deleted_at TEXT
        )');
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT,
            commission_type TEXT, commission_percent REAL, commission_flat REAL,
            total_clicks INTEGER, total_transactions INTEGER, total_commission REAL,
            status TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT,
            bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL,
            UNIQUE (seller_user_id, referral_code)
        )');
        $pdo->exec('CREATE TABLE affiliate_click_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, affiliate_id INTEGER, clicked_at TEXT,
            ip_address TEXT, user_agent TEXT, landing_url TEXT, created_at TEXT
        )');
        $pdo->exec("INSERT INTO users (id, name, email, role, phone_number) VALUES
            (1, 'Pemilik A', 'a@example.test', 'seller', '0811'),
            (2, 'Pemilik B', 'b@example.test', 'seller', '0812'),
            (21, 'Andi', 'andi@example.test', 'affiliate_admin', '0813'),
            (22, 'Budi', 'budi@example.test', 'affiliate_admin', '0814')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, created_at) VALUES
            (100, 1, 'showroom-a', 'Showroom A', '2026-03-01 00:00:00'),
            (300, 2, 'showroom-b', 'Showroom B', '2026-04-01 00:00:00')");

        $service = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo)
        );

        return [$pdo, $service];
    }
}
