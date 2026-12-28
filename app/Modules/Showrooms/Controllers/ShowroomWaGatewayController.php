<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Showrooms\Requests\UpdateShowroomWaNotificationsRequest;
use App\Modules\Showrooms\Services\ShowroomWaGatewayService;
use App\Modules\Showrooms\Services\ShowroomWaNotificationSettingsService;

/**
 * WA Gateway dasbor showroom: status nomor WhatsApp showroom, siapkan QR,
 * ambil QR terbaru, putuskan nomor (ShowroomWaGatewayService), serta
 * pengaturan dan riwayat Notifikasi WA (ShowroomWaNotificationSettingsService).
 */
class ShowroomWaGatewayController extends Controller
{
    private ShowroomWaGatewayService $service;

    private ShowroomWaNotificationSettingsService $notifications;

    public function __construct(ShowroomWaGatewayService $service, ShowroomWaNotificationSettingsService $notifications)
    {
        parent::__construct();
        $this->service = $service;
        $this->notifications = $notifications;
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

    public function notifications(Request $request): JsonResponse
    {
        $settings = $this->notifications->settings($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success(['notifications' => $settings], 'Pengaturan Notifikasi WA.');
    }

    public function updateNotifications(Request $request): JsonResponse
    {
        $payload = (new UpdateShowroomWaNotificationsRequest($request))->validate();
        $settings = $this->notifications->update($this->user($request), (int) $request->routeParam('id'), ['settings' => $payload['settings'] ?? []]);

        return JsonResponse::success(['notifications' => $settings], 'Pengaturan Notifikasi WA disimpan.');
    }

    public function messages(Request $request): JsonResponse
    {
        $messages = $this->notifications->messages($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success(['messages' => $messages], 'Riwayat Notifikasi WA.');
    }
}
