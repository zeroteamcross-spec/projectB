<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Showrooms\Services\PricingPlanService;

/**
 * Master Harga dilihat dari showroom yang memakainya (PricingPlanService),
 * untuk Admin.
 */
class PricingPlanController extends Controller
{
    private PricingPlanService $service;

    public function __construct(PricingPlanService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    /** "Dipakai N showroom" per paket dan per durasi di Master Harga. */
    public function usage(Request $request): JsonResponse
    {
        return JsonResponse::success(
            $this->service->usage($this->user($request)),
            'Pemakaian paket berhasil diambil.'
        );
    }
}
