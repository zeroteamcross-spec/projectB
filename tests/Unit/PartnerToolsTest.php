<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Partners\Repositories\PartnerCommissionRepository;
use App\Modules\Partners\Repositories\PartnerRepository;
use App\Modules\Partners\Services\PartnerCommissionService;
use App\Modules\Partners\Services\PartnerService;
use PDO;
use Tests\TestCase;

/**
 * Tools Mitra (2026-12-24): pengaturan materi promosi, kotak "Direkomendasikan
 * oleh" di carlynk.id, dan "Hitung komisi". docs/RANCANGAN_MITRA_CARLYNK.md
 * bagian 11.
 */
class PartnerToolsTest extends TestCase
{
    private const MITRA = ['id' => 500, 'role' => 'partner', 'email' => 'andi@example.test'];

    public function run(): void
    {
        $this->promoDefaultsBeforeTheColumnsExist();
        $this->promoSettingsAreSavedAndKeptWhenLeftOut();
        $this->promoGreetingIsValidated();
        $this->publicPromoShowsOnlyWhatTheMitraAllows();
        $this->publicPromoIgnoresUnknownAndInactiveMitra();
        $this->commissionRatesFollowTheRecordingRule();
        $this->onlyMitraAccountsChangeOrSeeTheseData();
    }

    /** Server yang kodenya sudah baru tetapi kolomnya belum ada: nilai bawaan kolomnya. */
    private function promoDefaultsBeforeTheColumnsExist(): void
    {
        [, $service] = $this->fixture(false);

        $me = $service->me(self::MITRA);

        $this->assertSame([null, true], [$me['promo_greeting'], $me['is_phone_public']]);
    }

    private function promoSettingsAreSavedAndKeptWhenLeftOut(): void
    {
        [$pdo, $service] = $this->fixture();

        $saved = $service->updatePromo(self::MITRA, ['promo_greeting' => "  Siap bantu   showroom\nAnda go digital  ", 'is_phone_public' => false]);
        $this->assertSame(['Siap bantu showroom Anda go digital', false], [$saved['promo_greeting'], $saved['is_phone_public']], 'Spaces and line breaks collapse to one line.');
        $this->assertSame('0', (string) $pdo->query('SELECT is_phone_public FROM partners WHERE id = 1')->fetchColumn());

        $kept = $service->updatePromo(self::MITRA, ['is_phone_public' => '1']);
        $this->assertSame(['Siap bantu showroom Anda go digital', true], [$kept['promo_greeting'], $kept['is_phone_public']], 'A field left out keeps its value.');

        $cleared = $service->updatePromo(self::MITRA, ['promo_greeting' => '   ']);
        $this->assertSame(null, $cleared['promo_greeting'], 'An empty greeting is saved as none.');
        $this->assertSame(null, $pdo->query('SELECT promo_greeting FROM partners WHERE id = 1')->fetchColumn());
        $this->assertSame('Andi', $cleared['full_name'], 'Profile data are untouched.');
    }

    private function promoGreetingIsValidated(): void
    {
        [$pdo, $service] = $this->fixture();
        $service->updatePromo(self::MITRA, ['promo_greeting' => 'Halo dari Andi']);

        $cases = [
            ['promo_greeting', str_repeat('a', PartnerService::GREETING_MAX_LENGTH + 1)],
            ['promo_greeting', 'Cek promo di https://contoh.test'],
            ['promo_greeting', 'Kunjungi www.contoh'],
            ['promo_greeting', 'Lihat tokoandi.com'],
            ['promo_greeting', ['bukan teks']],
            ['is_phone_public', 'mungkin'],
        ];
        foreach ($cases as [$field, $value]) {
            $this->expectException(ValidationException::class, static function () use ($service, $field, $value): void {
                $service->updatePromo(self::MITRA, [$field => $value]);
            }, $field);
        }

        $this->assertSame('Halo dari Andi', $pdo->query('SELECT promo_greeting FROM partners WHERE id = 1')->fetchColumn(), 'Refused changes save nothing.');
        $exact = $service->updatePromo(self::MITRA, ['promo_greeting' => str_repeat('é', PartnerService::GREETING_MAX_LENGTH)]);
        $this->assertSame(PartnerService::GREETING_MAX_LENGTH, mb_strlen((string) $exact['promo_greeting']), '80 letters fit, counted as letters, not bytes.');
    }

    private function publicPromoShowsOnlyWhatTheMitraAllows(): void
    {
        [, $service] = $this->fixture();
        $service->updatePromo(self::MITRA, ['promo_greeting' => 'Siap bantu showroom Anda']);

        $promo = $service->publicPromo('Andi-JualMobil');
        $this->assertSame([
            'referral_code' => 'andi-jualmobil',
            'full_name' => 'Andi',
            'city_name' => 'Bandung',
            'promo_greeting' => 'Siap bantu showroom Anda',
            'whatsapp_number' => '6281234567890',
        ], $promo, 'Only name, city, greeting, and WhatsApp; no email, bank, or numbers.');

        $service->updatePromo(self::MITRA, ['is_phone_public' => false]);
        $this->assertSame(null, $service->publicPromo('andi-jualmobil')['whatsapp_number'], 'A hidden number is not sent.');
    }

    private function publicPromoIgnoresUnknownAndInactiveMitra(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec("UPDATE partners SET status = 'inactive' WHERE id = 2");
        $pdo->exec("INSERT INTO partners (id, user_id, referral_code, full_name, phone_number, city_name, status, created_at, deleted_at) VALUES
            (3, 502, 'citra', 'Citra', '6281200000003', 'Depok', 'active', '2026-12-01 08:00:00', '2026-12-20 08:00:00')");

        foreach (['budi', 'citra', 'tidak-ada', 'x', '../andi', null, ['andi-jualmobil']] as $code) {
            $this->expectException(NotFoundException::class, static function () use ($service, $code): void {
                $service->publicPromo($code);
            });
        }
    }

    private function commissionRatesFollowTheRecordingRule(): void
    {
        [$pdo, , $commissions] = $this->fixture();
        $pdo->exec("INSERT INTO partner_commission_rules (plan_id, billing_months, commission_type, commission_value, created_at) VALUES
            ('plan_pro', 1, 'percent', 10, '2026-12-22 08:00:00'),
            ('plan_pro', 12, 'flat', 250000, '2026-12-22 08:00:00'),
            ('plan_promo', 1, 'percent', 12.5, '2026-12-22 08:00:00'),
            ('plan_lama', 1, 'flat', 99000, '2026-12-22 08:00:00')");

        $plans = $commissions->ratesForPartner(self::MITRA);

        $this->assertSame(['plan_promo', 'plan_pro'], array_column($plans, 'plan_id'), 'Active plans only, ordered like the price cards (display order, then cheapest).');
        [$promo, $pro] = $plans;
        $this->assertSame(true, $promo['is_recommended']);

        // Paket dengan pilihan harga aktif hanya menjual pilihan itu; yang
        // nonaktif tidak ikut.
        $this->assertSame([1, 6, 12], array_column($pro['options'], 'months'));
        $this->assertSame([1500000.0, 8000000.0, 15000000.0], array_column($pro['options'], 'price'));
        $this->assertSame([150000.0, null, 250000.0], array_column($pro['options'], 'commission_amount'), 'Percent of the first payment price, flat rupiah, or none without a rule (K4).');
        $this->assertSame(['percent', null, 'flat'], array_column($pro['options'], 'commission_type'));
        $this->assertSame([10.0, null, 250000.0], array_column($pro['options'], 'commission_value'));

        // Promo pembayaran pertama: dasar persennya harga promo yang dibayar.
        $this->assertSame([[1, 400000.0, 50000.0]], array_map(
            static fn (array $option): array => [$option['months'], $option['price'], $option['commission_amount']],
            $promo['options']
        ));
    }

    private function onlyMitraAccountsChangeOrSeeTheseData(): void
    {
        [, $service, $commissions] = $this->fixture();

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->updatePromo(['id' => 7, 'role' => 'seller'], ['promo_greeting' => 'Halo']);
        });
        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->updatePromo(['id' => 777, 'role' => 'partner'], ['promo_greeting' => 'Halo']);
        });
        foreach ([['id' => 7, 'role' => 'seller'], ['id' => 1, 'role' => 'admin']] as $user) {
            $this->expectException(ForbiddenException::class, static function () use ($commissions, $user): void {
                $commissions->ratesForPartner($user);
            });
        }
    }

    /**
     * @return array{0: PDO, 1: PartnerService, 2: PartnerCommissionService}
     */
    private function fixture(bool $withPromoColumns = true): array
    {
        $pdo = $this->sqlite();
        $promoColumns = $withPromoColumns ? 'promo_greeting TEXT NULL, is_phone_public INTEGER NOT NULL DEFAULT 1,' : '';
        $pdo->exec("CREATE TABLE partners (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE, referral_code TEXT UNIQUE, full_name TEXT,
            phone_number TEXT, city_name TEXT, {$promoColumns} bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL,
            status TEXT, total_clicks INTEGER NOT NULL DEFAULT 0, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )");
        $pdo->exec("INSERT INTO partners (id, user_id, referral_code, full_name, phone_number, city_name, bank_type, bank_account_number, bank_account_name, status, created_at) VALUES
            (1, 500, 'andi-jualmobil', 'Andi', '6281234567890', 'Bandung', 'bca', '1234567890', 'Andi', 'active', '2026-12-01 08:00:00'),
            (2, 501, 'budi', 'Budi', '6281299990000', 'Depok', 'bca', '5555555555', 'Budi', 'active', '2026-12-01 08:00:00')");
        $pdo->exec('CREATE TABLE partner_commission_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT, plan_id TEXT NOT NULL, billing_months INTEGER NOT NULL,
            commission_type TEXT NOT NULL, commission_value REAL NOT NULL, updated_by INTEGER NULL,
            created_at TEXT NOT NULL, updated_at TEXT NULL, UNIQUE (plan_id, billing_months)
        )');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number INTEGER)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY, master_key TEXT, data_json TEXT, api_version_id INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $plans = json_encode(['plans' => [
            ['id' => 'plan_lama', 'name' => 'Lama', 'status' => 'inactive', 'price' => 90000, 'billing_period' => '/bulan'],
            ['id' => 'plan_pro', 'name' => 'Pro', 'status' => 'active', 'display_order' => 0, 'price' => 1500000, 'billing_period' => '/bulan',
                'additional_billing_options' => [
                    ['billing_period' => '/bulan', 'status' => 'active', 'price_mode' => 'nominal', 'price' => 1500000],
                    ['billing_period' => '/6 bulan', 'status' => 'active', 'price_mode' => 'nominal', 'price' => 8000000],
                    ['billing_period' => '/tahun', 'status' => 'active', 'price_mode' => 'nominal', 'price' => 15000000],
                    ['billing_period' => '/3 bulan', 'status' => 'inactive', 'price_mode' => 'nominal', 'price' => 4000000],
                ]],
            ['id' => 'plan_promo', 'name' => 'Promo', 'status' => 'active', 'display_order' => 0, 'is_recommended' => true,
                'price' => 400000, 'original_price' => 500000, 'discount_first_payment_only' => true, 'billing_period' => '/bulan'],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('pricing.plans', :data, '2026-12-22 08:00:00')");
        $stmt->execute(['data' => $plans]);

        return [
            $pdo,
            new PartnerService(new PartnerRepository($pdo), new MasterDataRepository($pdo)),
            new PartnerCommissionService(new PartnerCommissionRepository($pdo), new MasterDataRepository($pdo)),
        ];
    }
}
