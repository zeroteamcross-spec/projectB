<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Modules\Affiliate\Policies\AffiliatePolicy;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Support\AffiliateClickReport;
use App\Modules\Affiliate\Support\AffiliateSalesReport;

/**
 * Kartu Dashboard showroom, semuanya dari link Marketing: Leads (klik =
 * pengunjung unik per hari), Booking, Pelunasan (nilai + unit), Total Komisi,
 * dan Total Visit (semua halaman yang dibuka). Hitungannya sama dengan
 * Report Penjualan dan Report Klik, plus periode pembanding untuk naik/turun.
 */
class AffiliateMarketingSummaryService
{
    private AffiliateClickReportRepository $clicks;
    private AffiliateSalesReportRepository $sales;

    public function __construct(AffiliateClickReportRepository $clicks, AffiliateSalesReportRepository $sales)
    {
        $this->clicks = $clicks;
        $this->sales = $sales;
    }

    public function sellerSummary(array $user, array $filters, ?int $now = null): array
    {
        $sellerUserId = (int) ($user['id'] ?? 0);
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);
        $now ??= time();

        $period = AffiliateSalesReport::period((string) ($filters['period'] ?? 'this_month'), $now);
        $previous = AffiliateSalesReport::previousPeriod($period['key'], $now);
        $affiliates = $this->sales->affiliates($sellerUserId);

        return [
            'period' => $period,
            'previous_period' => $previous,
            'current' => $this->totals($sellerUserId, $affiliates, $period),
            'previous' => $previous === null ? null : $this->totals($sellerUserId, $affiliates, $previous),
        ];
    }

    private function totals(int $sellerUserId, array $affiliates, array $period): array
    {
        $sales = AffiliateSalesReport::build(
            $period,
            $affiliates,
            $this->sales->transactions($sellerUserId, $period['from'], $period['to'], null),
            null
        )['summary'];
        $clicks = AffiliateClickReport::totals($this->clicks->clicks($sellerUserId, $period['from'], $period['to'], null));

        return [
            'leads' => $clicks['visitors'],
            'visits' => $clicks['page_views'],
            'booking_count' => (int) $sales['booking_count'],
            'paid_off_value' => (int) $sales['sales_value'],
            'paid_off_count' => (int) $sales['sold_count'],
            'commission_amount' => (int) $sales['commission_amount'],
        ];
    }
}
