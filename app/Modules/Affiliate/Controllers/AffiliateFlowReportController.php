<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Affiliate\Requests\AffiliateSalesReportRequest;
use App\Modules\Affiliate\Services\AffiliateFlowReportService;

class AffiliateFlowReportController extends Controller
{
    private AffiliateFlowReportService $service;

    public function __construct(AffiliateFlowReportService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    /**
     * GET /api/seller/affiliate-flow-report?period=this_month&affiliate_id=
     * (tab Booking Fee, Dibagikan, Pelunasan, dan Alur; saringan sama dengan Report Penjualan)
     */
    public function seller(Request $request): JsonResponse
    {
        $filters = (new AffiliateSalesReportRequest($request))->validate();

        return JsonResponse::success([
            'report' => $this->service->sellerReport($this->user($request), $filters),
        ], 'Report alur Marketing berhasil diambil.');
    }
}
