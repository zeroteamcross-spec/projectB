<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Policies\AffiliatePolicy;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Support\AffiliateClickReport;
use App\Modules\Affiliate\Support\AffiliateSalesReport;

/**
 * Report Klik Marketing untuk pemilik showroom (tab Report Klik di Komisi
 * Marketing). Periode dan saringan Marketing sama dengan Report Penjualan.
 */
class AffiliateClickReportService
{
    private AffiliateClickReportRepository $clicks;
    private AffiliateSalesReportRepository $sales;

    public function __construct(AffiliateClickReportRepository $clicks, AffiliateSalesReportRepository $sales)
    {
        $this->clicks = $clicks;
        $this->sales = $sales;
    }

    public function sellerReport(array $user, array $filters, ?int $now = null): array
    {
        $sellerUserId = (int) ($user['id'] ?? 0);
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);
        $now ??= time();

        $period = AffiliateSalesReport::period((string) ($filters['period'] ?? 'this_month'), $now);
        $affiliates = $this->sales->affiliates($sellerUserId);
        $affiliateId = isset($filters['affiliate_id']) && $filters['affiliate_id'] !== '' ? (int) $filters['affiliate_id'] : null;
        if ($affiliateId !== null && ! in_array($affiliateId, array_map(static fn (array $row): int => (int) $row['id'], $affiliates), true)) {
            throw new ValidationException(['affiliate_id' => 'Marketing tidak ditemukan di showroom ini.']);
        }

        $rows = $this->clicks->clicks($sellerUserId, $period['from'], $period['to'], $affiliateId);
        $cars = $this->clicks->cars($sellerUserId, AffiliateClickReport::carIds($rows));
        // Booking dihitung sama persis dengan Report Penjualan.
        $sales = AffiliateSalesReport::build(
            $period,
            $affiliates,
            $this->sales->transactions($sellerUserId, $period['from'], $period['to'], $affiliateId),
            $affiliateId
        );
        $bookings = [
            'total' => (int) $sales['summary']['booking_count'],
            'per_affiliate' => array_map('intval', array_column($sales['affiliates'], 'booking_count', 'id')),
        ];

        $report = AffiliateClickReport::build(
            $period,
            $affiliates,
            $rows,
            $bookings,
            $cars,
            $affiliateId,
            $now,
            count($rows) >= AffiliateClickReportRepository::MAX_ROWS
        );
        $report['affiliate_options'] = AffiliateSalesReport::affiliateOptions($affiliates);

        return $report;
    }
}
