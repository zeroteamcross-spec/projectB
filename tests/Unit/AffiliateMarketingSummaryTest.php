<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Services\AffiliateMarketingSummaryService;
use App\Modules\Affiliate\Support\AffiliateSalesReport;
use App\Modules\DealerVisits\Repositories\DealerVisitRepository;
use Tests\TestCase;

/**
 * Kartu Dashboard showroom (tugas 086): semua angka dari link Marketing,
 * sama dengan Report Penjualan/Klik, plus periode pembanding.
 */
class AffiliateMarketingSummaryTest extends TestCase
{
    public function run(): void
    {
        $now = strtotime('2026-12-28 12:00:00');
        $this->assertSame(['previous_this_month', 'Nov', '2026-11-01 00:00:00', '2026-12-01 00:00:00'], array_values(AffiliateSalesReport::previousPeriod('this_month', $now)));
        $this->assertSame(['Okt', '2026-10-01 00:00:00', '2026-11-01 00:00:00'], array_slice(array_values(AffiliateSalesReport::previousPeriod('last_month', $now)), 1));
        $this->assertSame(['30 hari sebelumnya', '2026-10-30 00:00:00', '2026-11-29 00:00:00'], array_slice(array_values(AffiliateSalesReport::previousPeriod('last_30_days', $now)), 1));
        $this->assertSame(['2025', '2025-01-01 00:00:00', '2026-01-01 00:00:00'], array_slice(array_values(AffiliateSalesReport::previousPeriod('this_year', $now)), 1));
        $this->assertSame(null, AffiliateSalesReport::previousPeriod('all', $now));
        // Januari: pembandingnya Desember tahun lalu.
        $this->assertSame(['Des', '2025-12-01 00:00:00'], array_slice(array_values(AffiliateSalesReport::previousPeriod('this_month', strtotime('2026-01-10 08:00:00'))), 1, 2));

        $pdo = AffiliateClickReportTest::seed();
        // Visit = pelanggan dibawa Marketing yang datang ke dealer (Visit Dealer).
        $pdo->exec('CREATE TABLE dealer_visits (id INTEGER PRIMARY KEY, affiliate_id INTEGER NULL, car_id INTEGER NULL, buyer_user_id INTEGER NULL, customer_phone TEXT NULL, visit_status TEXT, visited_at TEXT NULL, deleted_at TEXT NULL)');
        $pdo->exec("INSERT INTO dealer_visits (affiliate_id, visit_status, visited_at, deleted_at) VALUES
            (1, 'visited', '2026-12-05 10:00:00', NULL), (1, 'visited', '2026-12-20 10:00:00', NULL), (2, 'visited', '2026-12-06 09:00:00', NULL),
            (1, 'visited', '2026-11-30 12:00:00', NULL), (1, 'scheduled', NULL, NULL), (2, 'visited', '2026-12-07 09:00:00', '2026-12-08 00:00:00'),
            (5, 'visited', '2026-12-05 10:00:00', NULL), (NULL, 'visited', '2026-12-05 10:00:00', NULL)");
        $service = new AffiliateMarketingSummaryService(new AffiliateClickReportRepository($pdo), new AffiliateSalesReportRepository($pdo), new DealerVisitRepository($pdo));
        $seller = ['id' => 7, 'role' => 'seller'];

        $month = $service->sellerSummary($seller, ['period' => 'this_month'], $now);
        $this->assertSame('this_month', $month['period']['key']);
        $this->assertSame([
            'leads' => 8,
            'visits' => 3,
            'booking_count' => 3,
            'paid_off_value' => 100000000,
            'paid_off_count' => 1,
            'commission_amount' => 1000000,
        ], $month['current']);
        $this->assertSame('Nov', $month['previous_period']['label']);
        $this->assertSame(['leads' => 1, 'visits' => 1, 'booking_count' => 0, 'paid_off_value' => 0, 'paid_off_count' => 0, 'commission_amount' => 0], $month['previous']);

        // Rincian grafik (tugas 087): per hari sampai hari ini, jumlahnya sama dengan kartu.
        $series = $month['details']['series'];
        $this->assertSame(['day', 28, '2026-12-01', '2026-12-28'], [$series['unit'], count($series['points']), $series['points'][0]['key'], $series['points'][27]['key']]);
        $byDay = array_column($series['points'], null, 'key');
        $this->assertSame(['key' => '2026-12-05', 'leads' => 3, 'visits' => 1, 'booking_count' => 0, 'paid_off_value' => 0, 'paid_off_count' => 0, 'commission_amount' => 0], $byDay['2026-12-05']);
        $this->assertSame([1, 1, 1], [$byDay['2026-12-06']['leads'], $byDay['2026-12-06']['visits'], $byDay['2026-12-06']['booking_count']]);
        $this->assertSame([100000000, 1, 1000000], [$byDay['2026-12-15']['paid_off_value'], $byDay['2026-12-15']['paid_off_count'], $byDay['2026-12-15']['commission_amount']]);
        foreach ($month['current'] as $metric => $total) {
            $this->assertSame($total, array_sum(array_column($series['points'], $metric)), 'jumlah grafik ' . $metric);
        }
        // Per Marketing: Dodi (nonaktif, tanpa angka) tidak tampil; Cici (nonaktif) tampil karena ada klik.
        $people = array_column($month['details']['affiliates'], null, 'name');
        $this->assertSame(['Budi', 'Ani', 'Cici', 'Eka'], array_column($month['details']['affiliates'], 'name'));
        $this->assertSame([5, 2, 1, 100000000, 1, 1000000], array_values(array_intersect_key($people['Budi'], array_flip(['leads', 'visits', 'booking_count', 'paid_off_value', 'paid_off_count', 'commission_amount']))));
        $this->assertSame([2, 1, 2], [$people['Ani']['leads'], $people['Ani']['visits'], $people['Ani']['booking_count']]);
        $this->assertSame(['inactive', 1], [$people['Cici']['status'], $people['Cici']['leads']]);
        $this->assertSame(['active', 0, 0], [$people['Eka']['status'], $people['Eka']['leads'], $people['Eka']['paid_off_value']]);
        $this->assertSame(null, $month['previous']['details'] ?? null);

        $days = $service->sellerSummary($seller, ['period' => 'last_30_days'], $now);
        $this->assertSame([9, 4], [$days['current']['leads'], $days['current']['visits']]);

        $all = $service->sellerSummary($seller, ['period' => 'all'], $now);
        $this->assertSame([null, null, 9], [$all['previous_period'], $all['previous'], $all['current']['leads']]);
        // Semua waktu: mulai dari klik pertama (30 Nov), 29 hari -> masih per hari.
        $allPoints = $all['details']['series']['points'];
        $this->assertSame(['day', 29, '2026-11-30', 9], [$all['details']['series']['unit'], count($allPoints), $allPoints[0]['key'], array_sum(array_column($allPoints, 'leads'))]);
        $year = $service->sellerSummary($seller, ['period' => 'this_year'], $now);
        $this->assertSame(['month', 12], [$year['details']['series']['unit'], count($year['details']['series']['points'])]);

        $this->expectException(ForbiddenException::class, fn () => $service->sellerSummary(['id' => 7, 'role' => 'seller_staff'], [], $now));
        $this->expectException(ForbiddenException::class, fn () => $service->sellerSummary(['id' => 7, 'role' => 'buyer'], [], $now));
    }
}
