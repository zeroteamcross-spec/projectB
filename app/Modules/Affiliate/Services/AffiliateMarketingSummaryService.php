<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Modules\Affiliate\Policies\AffiliatePolicy;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Support\AffiliateClickReport;
use App\Modules\Affiliate\Support\AffiliateMarketingSummary;
use App\Modules\Affiliate\Support\AffiliateSalesReport;
use App\Modules\DealerVisits\Repositories\DealerVisitRepository;

/**
 * Kartu Dashboard showroom, semuanya dari Marketing: Leads (klik link =
 * pengunjung unik per hari), Booking, Pelunasan (nilai + unit), Total Komisi,
 * dan Total Visit (pelanggan yang datang ke dealer, Visit Dealer). Hitungannya
 * sama dengan Report Penjualan, Report Klik, dan tab Alur, plus periode
 * pembanding untuk naik/turun.
 * details = grafik per hari/bulan dan angka per Marketing (tugas 087).
 */
class AffiliateMarketingSummaryService
{
    private AffiliateClickReportRepository $clicks;
    private AffiliateSalesReportRepository $sales;
    private DealerVisitRepository $visits;

    public function __construct(AffiliateClickReportRepository $clicks, AffiliateSalesReportRepository $sales, DealerVisitRepository $visits)
    {
        $this->clicks = $clicks;
        $this->sales = $sales;
        $this->visits = $visits;
    }

    public function sellerSummary(array $user, array $filters, ?int $now = null): array
    {
        $sellerUserId = (int) ($user['id'] ?? 0);
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);
        $now ??= time();

        $period = AffiliateSalesReport::period((string) ($filters['period'] ?? 'this_month'), $now);
        $previous = AffiliateSalesReport::previousPeriod($period['key'], $now);
        $affiliates = $this->sales->affiliates($sellerUserId);
        [$current, $details] = $this->measure($sellerUserId, $affiliates, $period, $now, true);

        return [
            'period' => $period,
            'previous_period' => $previous,
            'current' => $current,
            'previous' => $previous === null ? null : $this->measure($sellerUserId, $affiliates, $previous, $now, false)[0],
            'details' => $details,
        ];
    }

    /** @return array{0: array, 1: ?array} angka kartu, lalu rincian grafik (bila diminta) */
    private function measure(int $sellerUserId, array $affiliates, array $period, int $now, bool $withDetails): array
    {
        $report = AffiliateSalesReport::build(
            $period,
            $affiliates,
            $this->sales->transactions($sellerUserId, $period['from'], $period['to'], null),
            null
        );
        $sales = $report['summary'];
        $clickRows = $this->clicks->clicks($sellerUserId, $period['from'], $period['to'], null);
        $clicks = AffiliateClickReport::totals($clickRows);
        $visits = $this->visits->visitedForSeller($sellerUserId, $period['from'], $period['to']);

        $totals = [
            'leads' => $clicks['visitors'],
            'visits' => count($visits),
            'booking_count' => (int) $sales['booking_count'],
            'paid_off_value' => (int) $sales['sales_value'],
            'paid_off_count' => (int) $sales['sold_count'],
            'commission_amount' => (int) $sales['commission_amount'],
        ];

        return [
            $totals,
            $withDetails ? AffiliateMarketingSummary::details($period, $affiliates, $report, AffiliateClickReport::daily($clickRows), $now, $visits) : null,
        ];
    }
}
