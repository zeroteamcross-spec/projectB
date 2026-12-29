<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Policies\AffiliatePolicy;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateFlowReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Support\AffiliateClickReport;
use App\Modules\Affiliate\Support\AffiliateFlowReport;
use App\Modules\Affiliate\Support\AffiliateSalesReport;

/**
 * Tab Booking Fee, Dibagikan, Pelunasan, dan Alur di Komisi Marketing
 * (tugas 080-083) untuk pemilik showroom. Saringan sama dengan Report
 * Penjualan dan Report Klik.
 */
class AffiliateFlowReportService
{
    private AffiliateFlowReportRepository $flows;
    private AffiliateClickReportRepository $clicks;
    private AffiliateSalesReportRepository $sales;

    public function __construct(AffiliateFlowReportRepository $flows, AffiliateClickReportRepository $clicks, AffiliateSalesReportRepository $sales)
    {
        $this->flows = $flows;
        $this->clicks = $clicks;
        $this->sales = $sales;
    }

    public function sellerReport(array $user, array $filters, ?int $now = null): array
    {
        $sellerUserId = (int) ($user['id'] ?? 0);
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);

        $period = AffiliateSalesReport::period((string) ($filters['period'] ?? 'this_month'), $now ?? time());
        $affiliates = $this->sales->affiliates($sellerUserId);
        $affiliateId = isset($filters['affiliate_id']) && $filters['affiliate_id'] !== '' ? (int) $filters['affiliate_id'] : null;
        if ($affiliateId !== null && ! in_array($affiliateId, array_map(static fn (array $row): int => (int) $row['id'], $affiliates), true)) {
            throw new ValidationException(['affiliate_id' => 'Marketing tidak ditemukan di showroom ini.']);
        }

        $transactions = $this->flows->transactions($sellerUserId, $period['from'], $period['to'], $affiliateId);
        $clicks = $this->clicks->clicks($sellerUserId, $period['from'], $period['to'], $affiliateId);
        $cars = $this->clicks->cars($sellerUserId, AffiliateClickReport::carIds($clicks));

        $report = AffiliateFlowReport::build(
            $period,
            $affiliates,
            $transactions,
            $clicks,
            $cars,
            $affiliateId,
            count($clicks) >= AffiliateClickReportRepository::MAX_ROWS || count($transactions) >= AffiliateFlowReportRepository::MAX_ROWS
        );
        $report['affiliate_options'] = AffiliateSalesReport::affiliateOptions($affiliates);

        return $report;
    }
}
