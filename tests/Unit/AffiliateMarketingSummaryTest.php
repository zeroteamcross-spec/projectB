<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Services\AffiliateMarketingSummaryService;
use App\Modules\Affiliate\Support\AffiliateSalesReport;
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
        $service = new AffiliateMarketingSummaryService(new AffiliateClickReportRepository($pdo), new AffiliateSalesReportRepository($pdo));
        $seller = ['id' => 7, 'role' => 'seller'];

        $month = $service->sellerSummary($seller, ['period' => 'this_month'], $now);
        $this->assertSame('this_month', $month['period']['key']);
        $this->assertSame([
            'leads' => 8,
            'visits' => 10,
            'booking_count' => 3,
            'paid_off_value' => 100000000,
            'paid_off_count' => 1,
            'commission_amount' => 1000000,
        ], $month['current']);
        $this->assertSame('Nov', $month['previous_period']['label']);
        $this->assertSame(['leads' => 1, 'visits' => 1, 'booking_count' => 0, 'paid_off_value' => 0, 'paid_off_count' => 0, 'commission_amount' => 0], $month['previous']);

        $days = $service->sellerSummary($seller, ['period' => 'last_30_days'], $now);
        $this->assertSame([9, 11], [$days['current']['leads'], $days['current']['visits']]);

        $all = $service->sellerSummary($seller, ['period' => 'all'], $now);
        $this->assertSame([null, null, 9], [$all['previous_period'], $all['previous'], $all['current']['leads']]);

        $this->expectException(ForbiddenException::class, fn () => $service->sellerSummary(['id' => 7, 'role' => 'seller_staff'], [], $now));
        $this->expectException(ForbiddenException::class, fn () => $service->sellerSummary(['id' => 7, 'role' => 'buyer'], [], $now));
    }
}
