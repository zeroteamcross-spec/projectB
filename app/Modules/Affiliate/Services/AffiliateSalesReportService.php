<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Policies\AffiliatePolicy;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Support\AffiliateSalesReport;

/**
 * Report Penjualan Marketing untuk pemilik showroom (Komisi Marketing dan
 * kartu Dashboard). Penjualan dihitung saat pelunasan, bukan saat Booking Fee.
 */
class AffiliateSalesReportService
{
    private AffiliateSalesReportRepository $reports;

    public function __construct(AffiliateSalesReportRepository $reports)
    {
        $this->reports = $reports;
    }

    public function sellerReport(array $user, array $filters, ?int $now = null): array
    {
        $sellerUserId = (int) ($user['id'] ?? 0);
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);

        $period = AffiliateSalesReport::period((string) ($filters['period'] ?? 'this_month'), $now);
        $affiliates = $this->reports->affiliates($sellerUserId);
        $affiliateId = isset($filters['affiliate_id']) && $filters['affiliate_id'] !== '' ? (int) $filters['affiliate_id'] : null;
        if ($affiliateId !== null && ! in_array($affiliateId, array_map(static fn (array $row): int => (int) $row['id'], $affiliates), true)) {
            throw new ValidationException(['affiliate_id' => 'Marketing tidak ditemukan di showroom ini.']);
        }

        $rows = $this->reports->transactions($sellerUserId, $period['from'], $period['to'], $affiliateId);
        $report = AffiliateSalesReport::build($period, $affiliates, $rows, $affiliateId);
        // Pilihan filter Marketing: semua Marketing showroom, termasuk yang nonaktif.
        $report['affiliate_options'] = array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => trim((string) ($row['name'] ?? '')) !== '' ? trim((string) $row['name']) : 'Marketing #' . (int) $row['id'],
            'status' => (string) ($row['status'] ?? 'active'),
        ], $affiliates);

        return $report;
    }
}
