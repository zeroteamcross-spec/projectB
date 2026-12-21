<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Support\AffiliateDashboardStats;
use PDO;
use Tests\TestCase;

/**
 * Grafik Dashboard marketing: hanya data marketing itu sendiri, komisi batal
 * tidak dihitung ke grafik bulanan, dan bulan/hari tanpa data tetap muncul
 * dengan angka nol.
 */
class AffiliateDashboardStatsTest extends TestCase
{
    public function run(): void
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        $pdo->exec('CREATE TABLE affiliate_click_logs (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER, clicked_at TEXT, ip_address TEXT NULL,
            user_agent TEXT NULL, landing_url TEXT NULL, created_at TEXT
        )');
        $click = $pdo->prepare('INSERT INTO affiliate_click_logs (affiliate_id, clicked_at, landing_url, created_at) VALUES (?, ?, ?, ?)');
        foreach ([
            [5, '2026-12-21 09:00:00', 'https://carlynk.id/m/abc'],
            [5, '2026-12-21 18:30:00', 'https://carlynk.id/m/abc'],
            [5, '2026-12-20 10:00:00', 'https://carlynk.id/m/abc/mobil/7'],
            [5, '2026-11-02 10:00:00', 'https://carlynk.id/m/abc'],
            [5, '2026-05-30 10:00:00', 'https://carlynk.id/m/abc'],
            [5, '2026-12-19 10:00:00', ''],
            [6, '2026-12-21 09:00:00', 'https://carlynk.id/m/lain'],
        ] as [$affiliateId, $at, $url]) {
            $click->execute([$affiliateId, $at, $url, $at]);
        }

        $clicks = new AffiliateClickLogRepository($pdo);
        $since = AffiliateDashboardStats::since('2026-12-21 20:00:00', 6);
        $this->assertSame('2026-07-01 00:00:00', $since);
        $daily = $clicks->dailyCountsByAffiliate(5, $since);
        ksort($daily);
        // Klik Mei di luar rentang; klik marketing lain tidak ikut.
        $this->assertSame(['2026-11-02' => 1, '2026-12-19' => 1, '2026-12-20' => 1, '2026-12-21' => 2], $daily);
        $this->assertSame([
            ['landing_url' => 'https://carlynk.id/m/abc', 'total' => 4],
            ['landing_url' => 'https://carlynk.id/m/abc/mobil/7', 'total' => 1],
        ], $clicks->topLandingsByAffiliate(5, 5));
        $this->assertSame(1, count($clicks->topLandingsByAffiliate(5, 1)));

        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER, transaction_id INTEGER NULL, entry_type TEXT,
            amount REAL, ledger_status TEXT NULL, accrued_at TEXT NULL, created_at TEXT, deleted_at TEXT NULL
        )');
        $ledger = $pdo->prepare('INSERT INTO affiliate_commission_ledgers (affiliate_id, transaction_id, entry_type, amount, ledger_status, accrued_at, created_at, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ([
            [5, 71, 'accrual', 500000, 'paid_out', '2026-12-03 10:00:00', '2026-12-01 10:00:00', null],
            [5, 72, 'accrual', 250000, 'accrued', null, '2026-12-10 10:00:00', null],
            [5, 73, 'accrual', 300000, 'voided', '2026-12-11 10:00:00', '2026-12-11 10:00:00', null],
            [5, 74, 'accrual', 100000, 'pending', '2026-11-20 10:00:00', '2026-11-20 10:00:00', null],
            [5, 75, 'accrual', 900000, 'accrued', '2026-04-01 10:00:00', '2026-04-01 10:00:00', null],
            [5, 76, 'accrual', 800000, 'accrued', '2026-12-12 10:00:00', '2026-12-12 10:00:00', '2026-12-13 10:00:00'],
            [5, null, 'payout', 500000, 'paid_out', null, '2026-12-15 10:00:00', null],
            [5, null, 'adjustment', 50000, 'accrued', null, '2026-12-16 10:00:00', null],
            [6, 77, 'accrual', 999000, 'accrued', '2026-12-05 10:00:00', '2026-12-05 10:00:00', null],
        ] as $row) {
            $ledger->execute($row);
        }

        $ledgers = new AffiliateCommissionLedgerRepository($pdo);
        $rows = $ledgers->dashboardRowsByAffiliate(5, $since);
        // April di luar rentang, baris terhapus, payout, dan marketing lain tidak ikut.
        $this->assertSame([71, 72, 73, 74], array_map(static fn (array $row): int => (int) $row['transaction_id'], $rows));
        $statusTotals = $ledgers->statusTotalsByAffiliate(5);
        ksort($statusTotals);
        $this->assertSame([
            'accrued' => ['count' => 2, 'amount' => 1150000.0],
            'paid_out' => ['count' => 1, 'amount' => 500000.0],
            'pending' => ['count' => 1, 'amount' => 100000.0],
            'voided' => ['count' => 1, 'amount' => 300000.0],
        ], $statusTotals);

        // Halaman Komisi: penyesuaian admin ikut dihitung, payout tidak.
        $ledgerPage = AffiliateDashboardStats::statuses($ledgers->statusTotalsByAffiliate(5, ['accrual', 'adjustment']));
        $this->assertSame(['pending', 'accrued', 'paid_out', 'voided'], array_keys($ledgerPage));
        $this->assertSame(['count' => 3, 'amount' => 1200000.0], $ledgerPage['accrued']);
        $this->assertSame(['count' => 1, 'amount' => 500000.0], $ledgerPage['paid_out']);
        $this->assertSame([], $ledgers->statusTotalsByAffiliate(5, ['bukan_jenis']));
        $this->assertSame(['count' => 0, 'amount' => 0.0], AffiliateDashboardStats::statuses([])['pending']);

        $stats = AffiliateDashboardStats::build(
            $daily,
            $rows,
            $statusTotals,
            $clicks->topLandingsByAffiliate(5, 5),
            ['clicks' => 6, 'today_clicks' => 2, 'transactions' => 4, 'commission' => 1250000],
            '2026-12-21 20:00:00',
            6,
            14
        );

        $this->assertSame(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], array_column($stats['monthly'], 'month'));
        $december = $stats['monthly'][5];
        $november = $stats['monthly'][4];
        // Desember: komisi #71 (accrued_at 3 Des) + #72 (created_at), #73 batal tidak dihitung.
        $this->assertSame(['month' => '2026-12', 'clicks' => 4, 'transactions' => 2, 'commission' => 750000.0], $december);
        $this->assertSame(['month' => '2026-11', 'clicks' => 1, 'transactions' => 1, 'commission' => 100000.0], $november);
        $this->assertSame(['month' => '2026-07', 'clicks' => 0, 'transactions' => 0, 'commission' => 0.0], $stats['monthly'][0]);

        $this->assertSame(14, count($stats['daily_clicks']));
        $this->assertSame(['date' => '2026-12-08', 'clicks' => 0], $stats['daily_clicks'][0]);
        $this->assertSame(['date' => '2026-12-21', 'clicks' => 2], $stats['daily_clicks'][13]);
        $this->assertSame(['date' => '2026-12-19', 'clicks' => 1], $stats['daily_clicks'][11]);

        $this->assertSame(['pending', 'accrued', 'paid_out', 'voided'], array_keys($stats['commission_statuses']));
        $this->assertSame(['count' => 2, 'amount' => 1150000.0], $stats['commission_statuses']['accrued']);
        $this->assertSame(['landing_url' => 'https://carlynk.id/m/abc', 'clicks' => 4], $stats['top_landings'][0]);
        $this->assertSame(['clicks' => 6, 'today_clicks' => 2, 'transactions' => 4, 'commission' => 1250000.0], $stats['totals']);

        // Awal tahun: 6 bulan terakhir melewati pergantian tahun.
        $january = AffiliateDashboardStats::build([], [], [], [], [], '2027-01-05 08:00:00', 6, 3);
        $this->assertSame(['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01'], array_column($january['monthly'], 'month'));
        $this->assertSame(['2027-01-03', '2027-01-04', '2027-01-05'], array_column($january['daily_clicks'], 'date'));
        $this->assertSame(['count' => 0, 'amount' => 0.0], $january['commission_statuses']['pending']);
    }
}
