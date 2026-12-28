<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Showrooms\Services\ShowroomWaGatewayService;

/**
 * WA Gateway dasbor showroom: status nomor WhatsApp showroom, siapkan QR,
 * ambil QR terbaru, dan putuskan nomor. Aturannya di
 * ShowroomWaGatewayService.
 */
class ShowroomWaGatewayController extends Controller
{
    private ShowroomWaGatewayService $service;

    public function __construct(ShowroomWaGatewayService $service)
    {
        parent::__construct();
        $this->service = $service;
    }

    public function show(Request $request): JsonResponse
    {
        $status = $this->service->status($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success(['wa_gateway' => $status], 'Status WA Gateway.');
    }

    public function connect(Request $request): JsonResponse
    {
        $status = $this->service->connect($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success(['wa_gateway' => $status], 'QR WhatsApp sedang disiapkan.');
    }

    public function qr(Request $request): JsonResponse
    {
        $result = $this->service->qr($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success(['wa_gateway' => $result['status'], 'qr' => $result['qr']], 'QR WhatsApp.');
    }

    public function disconnect(Request $request): JsonResponse
    {
        $status = $this->service->disconnect($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success(['wa_gateway' => $status], 'WhatsApp showroom sudah diputus.');
    }
}
