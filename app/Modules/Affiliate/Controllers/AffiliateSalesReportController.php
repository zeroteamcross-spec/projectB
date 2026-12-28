<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Affiliate\Requests\AffiliateSalesReportRequest;
use App\Modules\Affiliate\Services\AffiliateSalesReportService;

class AffiliateSalesReportController extends Controller
{
    private AffiliateSalesReportService $service;

    public function __construct(AffiliateSalesReportService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    /** GET /api/seller/affiliate-sales-report?period=this_month&affiliate_id= */
    public function seller(Request $request): JsonResponse
    {
        $filters = (new AffiliateSalesReportRequest($request))->validate();

        return JsonResponse::success([
            'report' => $this->service->sellerReport($this->user($request), $filters),
        ], 'Report penjualan Marketing berhasil diambil.');
    }
}
