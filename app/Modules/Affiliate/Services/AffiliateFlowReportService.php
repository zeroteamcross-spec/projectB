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
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\DealerVisits\Repositories\DealerVisitRepository;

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
    private DealerVisitRepository $visits;

    public function __construct(AffiliateFlowReportRepository $flows, AffiliateClickReportRepository $clicks, AffiliateSalesReportRepository $sales, DealerVisitRepository $visits)
    {
        $this->flows = $flows;
        $this->clicks = $clicks;
        $this->sales = $sales;
        $this->visits = $visits;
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
        // Visit = pelanggan datang ke dealer (Visit Dealer), bukan klik link.
        $visits = $this->visits->visitedForSeller($sellerUserId, $period['from'], $period['to'], $affiliateId);
        $customerVisits = $this->visits->visitedForPeople(
            $sellerUserId,
            array_map(static fn (array $row): int => (int) ($row['buyer_user_id'] ?? 0), $transactions),
            array_map(static fn (array $row): string => CustomerContactService::normalizePhone((string) ($row['buyer_phone'] ?? '')), $transactions)
        );

        $report = AffiliateFlowReport::build(
            $period,
            $affiliates,
            $transactions,
            $clicks,
            $cars,
            $affiliateId,
            count($clicks) >= AffiliateClickReportRepository::MAX_ROWS || count($transactions) >= AffiliateFlowReportRepository::MAX_ROWS,
            $visits,
            $customerVisits
        );
        $report['affiliate_options'] = AffiliateSalesReport::affiliateOptions($affiliates);

        return $report;
    }
}
