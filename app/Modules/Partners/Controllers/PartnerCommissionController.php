<?php

declare(strict_types=1);

namespace App\Modules\Partners\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Partners\Services\PartnerCommissionService;

/** Komisi Mitra per pilihan harga, diisi admin dari halaman Master Harga. */
class PartnerCommissionController extends Controller
{
    private PartnerCommissionService $service;

    public function __construct(PartnerCommissionService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    public function rules(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'rules' => $this->service->rules($this->user($request)),
        ], 'Komisi Mitra berhasil diambil.');
    }

    public function savePlanRules(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'rules' => $this->service->savePlanRules(
                $this->user($request),
                (string) $request->routeParam('plan_id', ''),
                $request->input('rules')
            ),
        ], 'Komisi Mitra berhasil disimpan.');
    }
}
