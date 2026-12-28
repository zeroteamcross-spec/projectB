<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Affiliate\Requests\AffiliateSalesReportRequest;
use App\Modules\Affiliate\Services\AffiliateClickReportService;
use App\Modules\Affiliate\Services\AffiliateMarketingSummaryService;

class AffiliateClickReportController extends Controller
{
    private AffiliateClickReportService $service;
    private AffiliateMarketingSummaryService $summaries;

    public function __construct(AffiliateClickReportService $service, AffiliateMarketingSummaryService $summaries)
    {
        parent::__construct();

        $this->service = $service;
        $this->summaries = $summaries;
    }

    /** GET /api/seller/marketing-summary?period=this_month (kartu Dashboard showroom) */
    public function summary(Request $request): JsonResponse
    {
        $filters = (new AffiliateSalesReportRequest($request))->validate();

        return JsonResponse::success([
            'summary' => $this->summaries->sellerSummary($this->user($request), $filters),
        ], 'Ringkasan Marketing berhasil diambil.');
    }

    /** GET /api/seller/affiliate-click-report?period=this_month&affiliate_id= (saringan sama dengan Report Penjualan) */
    public function seller(Request $request): JsonResponse
    {
        $filters = (new AffiliateSalesReportRequest($request))->validate();

        return JsonResponse::success([
            'report' => $this->service->sellerReport($this->user($request), $filters),
        ], 'Report klik Marketing berhasil diambil.');
    }
}
