<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Partners\Repositories\PartnerRepository;
use App\Modules\Partners\Services\PartnerService;
use DateTimeImmutable;
use PDO;
use Tests\TestCase;

/**
 * Mitra Carlynk tahap 4: data halaman akun Mitra (Beranda, Showroom, Komisi,
 * Profil). docs/RANCANGAN_MITRA_CARLYNK.md bagian 5, keputusan D1, K5, K7.
 */
class PartnerAccountTest extends TestCase
{
    private const MITRA = ['id' => 500, 'role' => 'partner', 'email' => 'andi@example.test'];

    public function run(): void
    {
        $this->summaryCountsOnlyThisMitrasShowroomsAndCommission();
        $this->nextPayoutFollowsTheMondayRule();
        $this->showroomListLeavesOutTheOwnersContact();
        $this->commissionListIsNewestFirst();
        $this->statsFeedTheHomeCharts();
        $this->profileUpdateKeepsTheMitraCode();
        $this->profileUpdateIsValidated();
        $this->bankAccountIsFilledLaterInTheProfile();
        $this->onlyMitraAccountsOpenTheseData();
    }

    private function summaryCountsOnlyThisMitrasShowroomsAndCommission(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->seedShowrooms($pdo);

        $summary = $service->summary(self::MITRA, new DateTimeImmutable('2026-12-23 10:00:00'));

        $this->assertSame(12, $summary['total_clicks']);
        $this->assertSame(2, $summary['showrooms_registered'], 'A deleted showroom and another Mitra\'s showroom are not counted.');
        $this->assertSame(1, $summary['showrooms_paid']);
        $this->assertSame(['total' => 190000, 'ready' => 150000, 'paid_out' => 40000, 'count' => 2], $summary['commission']);
    }

    private function nextPayoutFollowsTheMondayRule(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->ledger($pdo, 1, 60000, 'accrued', '2026-12-27 23:59:00');
        $this->ledger($pdo, 1, 30000, 'accrued', '2026-12-28 08:00:00');

        $wednesday = $service->summary(self::MITRA, new DateTimeImmutable('2026-12-23 10:00:00'))['next_payout'];
        $this->assertSame(['date' => '2026-12-28', 'amount' => 90000, 'minimum' => 50000, 'meets_minimum' => true], $wednesday);

        $sunday = $service->summary(self::MITRA, new DateTimeImmutable('2026-12-27 23:00:00'))['next_payout'];
        $this->assertSame('2026-12-28', $sunday['date'], 'Sunday looks at the next day.');

        $monday = $service->summary(self::MITRA, new DateTimeImmutable('2026-12-28 10:00:00'))['next_payout'];
        $this->assertSame('2026-12-28', $monday['date'], 'On Monday the payout is today.');
        $this->assertSame(60000, $monday['amount'], 'Commission from Monday itself waits for next Monday.');

        // Senin, tetapi komisi sampai Minggu belum Rp50.000: semuanya ikut Senin depan.
        [$pdo, $service] = $this->fixture();
        $this->ledger($pdo, 1, 20000, 'accrued', '2026-12-27 12:00:00');
        $this->ledger($pdo, 1, 30000, 'accrued', '2026-12-28 08:00:00');
        $monday = $service->summary(self::MITRA, new DateTimeImmutable('2026-12-28 10:00:00'))['next_payout'];
        $this->assertSame(['date' => '2027-01-04', 'amount' => 50000, 'minimum' => 50000, 'meets_minimum' => true], $monday);

        [$pdo, $service] = $this->fixture();
        $this->ledger($pdo, 1, 49999, 'accrued', '2026-12-22 12:00:00');
        $this->ledger($pdo, 1, 80000, 'paid_out', '2026-12-14 12:00:00');
        $short = $service->summary(self::MITRA, new DateTimeImmutable('2026-12-23 10:00:00'))['next_payout'];
        $this->assertSame(49999, $short['amount'], 'Transferred commission is not counted again.');
        $this->assertSame(false, $short['meets_minimum']);
    }

    private function showroomListLeavesOutTheOwnersContact(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->seedShowrooms($pdo);

        $list = $service->showrooms(self::MITRA);

        $this->assertSame(['Maju Motor', 'Jaya Motor'], array_column($list, 'name'), 'Newest first, without deleted or other Mitra showrooms.');
        $this->assertSame(['name', 'city_name', 'registered_at', 'payment_status', 'paid_at', 'commission_amount'], array_keys($list[0]));
        $this->assertSame(['unpaid', null, null], [$list[0]['payment_status'], $list[0]['paid_at'], $list[0]['commission_amount']]);
        $this->assertSame(['paid', '2026-12-20 09:00:00', 150000, 'Bandung'], [$list[1]['payment_status'], $list[1]['paid_at'], $list[1]['commission_amount'], $list[1]['city_name']]);
        $this->assertTrue(strpos(json_encode($list), '0812') === false && strpos(json_encode($list), '@') === false, 'No phone number or email reaches the Mitra.');
    }

    private function commissionListIsNewestFirst(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->seedShowrooms($pdo);

        $result = $service->commissions(self::MITRA, new DateTimeImmutable('2026-12-23 10:00:00'));

        $this->assertSame(['commission', 'next_payout', 'commissions', 'payouts'], array_keys($result));
        $this->assertSame([150000, 40000], array_column($result['commissions'], 'commission_amount'));
        $first = $result['commissions'][0];
        $this->assertSame('Jaya Motor', $first['showroom_name']);
        $this->assertSame(['Pro', '/bulan', 1500000, 'percent', 10.0, 'accrued'], [
            $first['plan_name'], $first['plan_billing_period'], $first['base_amount'], $first['commission_type'], $first['commission_value'], $first['status'],
        ]);
        $this->assertSame('Toko Lama', $result['commissions'][1]['showroom_name'], 'A deleted showroom keeps its name in the commission list.');
        $this->assertSame(['flat', 40000, 'paid_out'], [$result['commissions'][1]['commission_type'], $result['commissions'][1]['commission_value'], $result['commissions'][1]['status']]);
    }

    private function profileUpdateKeepsTheMitraCode(): void
    {
        [$pdo, $service] = $this->fixture();

        $saved = $service->updateProfile(self::MITRA, [
            'full_name' => '  Andi   Saputra ',
            'phone_number' => '0812-3456-7899',
            'city_name' => 'Surabaya',
            'bank_type' => 'BNI',
            'bank_account_number' => '0987 654 321',
            'bank_account_name' => 'Andi Saputra',
            'referral_code' => 'kode-baru',
        ]);

        $this->assertSame('Andi Saputra', $saved['full_name']);
        $this->assertSame('6281234567899', $saved['phone_number']);
        $this->assertSame('Surabaya', $saved['city_name']);
        $this->assertSame('bni', $saved['bank_type']);
        $this->assertSame('BNI', $saved['bank_name']);
        $this->assertSame('0987654321', $saved['bank_account_number']);
        $this->assertSame('andi-jualmobil', $saved['referral_code'], 'The Mitra code never changes.');
        $this->assertSame('andi-jualmobil', $pdo->query('SELECT referral_code FROM partners WHERE id = 1')->fetchColumn());
        $this->assertSame('Budi', $pdo->query('SELECT full_name FROM partners WHERE id = 2')->fetchColumn(), 'Another Mitra is untouched.');
    }

    private function profileUpdateIsValidated(): void
    {
        [$pdo, $service] = $this->fixture();
        $valid = [
            'full_name' => 'Andi', 'phone_number' => '081234567890', 'city_name' => 'Bandung',
            'bank_type' => 'bca', 'bank_account_number' => '1234567890', 'bank_account_name' => 'Andi',
        ];

        $cases = [
            ['full_name', ''],
            ['phone_number', '12'],
            ['city_name', ''],
            ['bank_type', 'tidak-ada'],
            ['bank_type', 'bank-lama'],
            ['bank_account_number', '12'],
            ['bank_account_name', ''],
        ];
        foreach ($cases as [$field, $value]) {
            $this->expectException(ValidationException::class, static function () use ($service, $valid, $field, $value): void {
                $service->updateProfile(self::MITRA, [$field => $value] + $valid);
            }, $field);
        }
        $this->assertSame('Andi', $pdo->query('SELECT full_name FROM partners WHERE id = 1')->fetchColumn(), 'Refused changes save nothing.');

        // Bank yang sudah tersimpan tetap boleh walau sudah nonaktif di Master Bank.
        $pdo->exec("UPDATE partners SET bank_type = 'bank-lama' WHERE id = 1");
        $saved = $service->updateProfile(self::MITRA, ['bank_type' => 'bank-lama', 'full_name' => 'Andi Baru'] + $valid);
        $this->assertSame(['bank-lama', 'Andi Baru'], [$saved['bank_type'], $saved['full_name']]);
    }

    /** Daftar tanpa rekening (2026-12-23): rekening diisi nanti di Profil, lengkap atau tidak sama sekali. */
    private function bankAccountIsFilledLaterInTheProfile(): void
    {
        [$pdo, $service] = $this->fixture();
        $pdo->exec('UPDATE partners SET bank_type = NULL, bank_account_number = NULL, bank_account_name = NULL WHERE id = 1');
        $base = ['full_name' => 'Andi', 'phone_number' => '081234567890', 'city_name' => 'Bandung'];

        $me = $service->me(self::MITRA);
        $this->assertSame([null, null, null, null, false], [$me['bank_type'], $me['bank_name'], $me['bank_account_number'], $me['bank_account_name'], $me['has_bank_account']]);

        $saved = $service->updateProfile(self::MITRA, ['full_name' => 'Andi Tanpa Rekening', 'bank_type' => '', 'bank_account_number' => ' ', 'bank_account_name' => ''] + $base);
        $this->assertSame(['Andi Tanpa Rekening', null, false], [$saved['full_name'], $saved['bank_type'], $saved['has_bank_account']], 'Other data can be saved without a bank account.');
        $this->assertSame(null, $pdo->query('SELECT bank_account_number FROM partners WHERE id = 1')->fetchColumn());

        try {
            $service->updateProfile(self::MITRA, $base + ['bank_type' => 'bca']);
            throw new \RuntimeException('Expected validation errors.');
        } catch (ValidationException $exception) {
            $this->assertSame(['bank_account_number', 'bank_account_name'], array_keys($exception->errors()), 'Half a bank account is refused.');
        }

        $saved = $service->updateProfile(self::MITRA, $base + ['bank_type' => 'BCA', 'bank_account_number' => '1234 567 890', 'bank_account_name' => 'Andi']);
        $this->assertSame(['bca', 'BCA', '1234567890', 'Andi', true], [$saved['bank_type'], $saved['bank_name'], $saved['bank_account_number'], $saved['bank_account_name'], $saved['has_bank_account']]);

        try {
            $service->updateProfile(self::MITRA, $base + ['bank_type' => '', 'bank_account_number' => '', 'bank_account_name' => '']);
            throw new \RuntimeException('Expected validation errors.');
        } catch (ValidationException $exception) {
            $this->assertSame(['bank_type', 'bank_account_number', 'bank_account_name'], array_keys($exception->errors()), 'A saved bank account cannot be emptied.');
        }
        $this->assertSame('1234567890', $pdo->query('SELECT bank_account_number FROM partners WHERE id = 1')->fetchColumn());
    }

    private function statsFeedTheHomeCharts(): void
    {
        [$pdo, $service] = $this->fixture();
        $this->seedShowrooms($pdo);
        // Hari pertama grafik 30 hari sampai 23 Des adalah 24 Nov.
        $pdo->exec("INSERT INTO partner_click_logs (partner_id, clicked_at, created_at) VALUES
            (1, '2026-12-23 08:00:00', '2026-12-23 08:00:00'),
            (1, '2026-12-23 09:30:00', '2026-12-23 09:30:00'),
            (1, '2026-11-24 00:00:00', '2026-11-24 00:00:00'),
            (1, '2026-11-23 23:59:59', '2026-11-23 23:59:59'),
            (2, '2026-12-23 08:00:00', '2026-12-23 08:00:00')");
        // Grafik 6 bulan sampai Desember mulai 1 Juli.
        $this->ledger($pdo, 1, 25000, 'paid_out', '2026-07-01 00:00:00', 1);
        $this->ledger($pdo, 1, 30000, 'paid_out', '2026-06-30 23:59:59', 1);

        $stats = $service->stats(self::MITRA, new DateTimeImmutable('2026-12-23 10:00:00'));
        $daily = array_column($stats['daily'], null, 'date');

        $this->assertSame(30, $stats['days']);
        $this->assertSame(30, count($stats['daily']));
        $this->assertSame(['2026-11-24', '2026-12-23'], [$stats['daily'][0]['date'], $stats['daily'][29]['date']]);
        $this->assertSame(['date' => '2026-12-23', 'clicks' => 2, 'registered' => 0, 'paid' => 0], $daily['2026-12-23'], 'Another Mitra\'s click is not counted.');
        $this->assertSame(1, $daily['2026-11-24']['clicks'], 'A click from the day before the window is left out.');
        $this->assertSame(3, array_sum(array_column($stats['daily'], 'clicks')));
        $this->assertSame([1, 1], [$daily['2026-12-10']['registered'], $daily['2026-12-21']['registered']]);
        $this->assertSame(2, array_sum(array_column($stats['daily'], 'registered')), 'A deleted showroom and another Mitra\'s showroom are not counted.');
        $this->assertSame(1, $daily['2026-12-20']['paid'], 'Paid on the day of the first successful payment.');
        $this->assertSame(1, array_sum(array_column($stats['daily'], 'paid')));

        $this->assertSame(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], array_column($stats['monthly'], 'month'));
        $this->assertSame(['month' => '2026-12', 'accrued' => 150000, 'paid_out' => 40000, 'count' => 2], $stats['monthly'][5]);
        $this->assertSame(['month' => '2026-07', 'accrued' => 0, 'paid_out' => 25000, 'count' => 1], $stats['monthly'][0], 'June is outside the six months.');
        $this->assertSame(0, $stats['monthly'][3]['count']);

        $this->assertSame(['Maju Motor', 'Jaya Motor'], array_column($stats['recent_showrooms'], 'name'));
        $this->assertSame(array_keys($service->showrooms(self::MITRA)[0]), array_keys($stats['recent_showrooms'][0]), 'Same shape as the Showroom page.');
        $this->assertTrue(strpos(json_encode($stats), '0812') === false, 'No owner phone number reaches the Mitra.');
        $this->assertSame([150000, 40000, 25000], array_column($stats['recent_commissions'], 'commission_amount'), 'Three newest commissions.');
        $this->assertSame(array_keys($service->commissions(self::MITRA)['commissions'][0]), array_keys($stats['recent_commissions'][0]), 'Same shape as the Komisi page.');
    }

    private function onlyMitraAccountsOpenTheseData(): void
    {
        [, $service] = $this->fixture();
        $calls = [
            static fn (array $user) => $service->summary($user),
            static fn (array $user) => $service->showrooms($user),
            static fn (array $user) => $service->commissions($user),
            static fn (array $user) => $service->stats($user),
            static fn (array $user) => $service->updateProfile($user, []),
        ];

        foreach ($calls as $call) {
            $this->expectException(ForbiddenException::class, static function () use ($call): void {
                $call(['id' => 7, 'role' => 'seller']);
            });
            $this->expectException(NotFoundException::class, static function () use ($call): void {
                $call(['id' => 777, 'role' => 'partner']);
            });
        }
    }

    private function seedShowrooms(PDO $pdo): void
    {
        $pdo->exec("UPDATE partners SET total_clicks = 12 WHERE id = 1");
        $pdo->exec("INSERT INTO showrooms (id, user_id, name, city_name, phone_number, partner_id, created_at, deleted_at) VALUES
            (1, 7, 'Jaya Motor', 'Bandung', '081211112222', 1, '2026-12-10 08:00:00', NULL),
            (2, 8, 'Maju Motor', NULL, '081233334444', 1, '2026-12-21 08:00:00', NULL),
            (3, 9, 'Toko Lama', 'Bogor', '081255556666', 1, '2026-12-01 08:00:00', '2026-12-15 08:00:00'),
            (4, 10, 'Milik Budi', 'Depok', '081277778888', 2, '2026-12-22 08:00:00', NULL)");
        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, status, decided_at) VALUES
            (1, 'rejected', '2026-12-18 09:00:00'),
            (1, 'paid', '2026-12-20 09:00:00'),
            (1, 'paid', '2027-01-20 09:00:00'),
            (2, 'rejected', '2026-12-22 09:00:00'),
            (3, 'paid', '2026-12-02 09:00:00'),
            (4, 'paid', '2026-12-22 09:00:00')");
        $this->ledger($pdo, 1, 150000, 'accrued', '2026-12-20 09:00:00', 1, ['Pro', '/bulan', 1500000, 'percent', 10]);
        $this->ledger($pdo, 1, 40000, 'paid_out', '2026-12-02 09:00:00', 3, ['Basic', '/bulan', 500000, 'flat', 40000]);
        $this->ledger($pdo, 2, 99000, 'accrued', '2026-12-22 09:00:00', 4);
    }

    private function ledger(PDO $pdo, int $partnerId, int $amount, string $status, string $accruedAt, int $showroomId = 1, array $rule = ['Pro', '/bulan', 1500000, 'flat', 0]): void
    {
        static $paymentId = 1000;
        $paymentId++;
        [$plan, $period, $base, $type, $value] = $rule;
        $stmt = $pdo->prepare("INSERT INTO partner_commission_ledgers
            (partner_id, showroom_id, subscription_payment_id, plan_id, plan_name, plan_billing_period, billing_months, base_amount,
             commission_type, commission_value_snapshot, commission_amount, ledger_status, accrued_at, created_at)
            VALUES (:partner, :showroom, :payment, 'plan_x', :plan, :period, 1, :base, :type, :value, :amount, :status, :accrued, :accrued)");
        $stmt->execute([
            'partner' => $partnerId, 'showroom' => $showroomId, 'payment' => $paymentId, 'plan' => $plan, 'period' => $period,
            'base' => $base, 'type' => $type, 'value' => $value ?: $amount, 'amount' => $amount, 'status' => $status, 'accrued' => $accruedAt,
        ]);
    }

    /**
     * @return array{0: PDO, 1: PartnerService}
     */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE partners (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER UNIQUE, referral_code TEXT UNIQUE, full_name TEXT,
            phone_number TEXT, city_name TEXT, bank_type TEXT, bank_account_number TEXT, bank_account_name TEXT,
            status TEXT, total_clicks INTEGER NOT NULL DEFAULT 0, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec("INSERT INTO partners (id, user_id, referral_code, full_name, phone_number, city_name, bank_type, bank_account_number, bank_account_name, status, created_at) VALUES
            (1, 500, 'andi-jualmobil', 'Andi', '6281234567890', 'Bandung', 'bca', '1234567890', 'Andi', 'active', '2026-12-01 08:00:00'),
            (2, 501, 'budi', 'Budi', '6281299990000', 'Depok', 'bca', '5555555555', 'Budi', 'active', '2026-12-01 08:00:00')");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, city_name TEXT NULL, phone_number TEXT NULL,
            partner_id INTEGER NULL, created_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE partner_click_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, partner_id INTEGER NOT NULL, clicked_at TEXT NOT NULL,
            ip_address TEXT NULL, user_agent TEXT NULL, landing_url TEXT NULL, created_at TEXT NOT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_subscription_payments (id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, status TEXT, decided_at TEXT NULL)');
        $pdo->exec("CREATE TABLE partner_commission_ledgers (
            id INTEGER PRIMARY KEY AUTOINCREMENT, partner_id INTEGER NOT NULL, showroom_id INTEGER NOT NULL,
            subscription_payment_id INTEGER NOT NULL UNIQUE, plan_id TEXT NULL, plan_name TEXT NULL, plan_billing_period TEXT NULL,
            billing_months INTEGER NOT NULL, base_amount REAL NOT NULL, commission_type TEXT NOT NULL,
            commission_value_snapshot REAL NOT NULL, commission_amount REAL NOT NULL, ledger_status TEXT NOT NULL DEFAULT 'accrued',
            payout_id INTEGER NULL, accrued_at TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )");
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number INTEGER)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY, master_key TEXT, data_json TEXT, api_version_id INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $banks = json_encode(['banks' => [
            ['slug' => 'bca', 'bank_name' => 'BCA', 'status' => 'active'],
            ['slug' => 'bni', 'bank_name' => 'BNI', 'status' => 'active'],
            ['slug' => 'bank-lama', 'bank_name' => 'Bank Lama', 'status' => 'inactive'],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('payments.banks', :data, '2026-12-01 08:00:00')");
        $stmt->execute(['data' => $banks]);

        return [$pdo, new PartnerService(new PartnerRepository($pdo), new MasterDataRepository($pdo))];
    }
}
