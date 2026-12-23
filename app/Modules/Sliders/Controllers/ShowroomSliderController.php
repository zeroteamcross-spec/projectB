<?php

declare(strict_types=1);

namespace App\Modules\Sliders\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Sliders\Requests\SliderPayloadRequest;
use App\Modules\Sliders\Requests\UploadSliderImageRequest;
use App\Modules\Sliders\Services\ShowroomSliderService;

/** Slider Showroom milik pemilik showroom: /api/showrooms/{showroom_id}/mine/sliders. */
class ShowroomSliderController extends Controller
{
    private ShowroomSliderService $service;

    public function __construct(ShowroomSliderService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    public function index(Request $request): JsonResponse
    {
        $result = $this->service->list($this->user($request), $this->showroomId($request));

        return JsonResponse::success([
            'sliders' => $result['sliders'],
            'feature' => $result['feature'],
        ], 'Slider showroom berhasil diambil.', ['total' => count($result['sliders'])]);
    }

    public function create(Request $request): JsonResponse
    {
        $payload = (new SliderPayloadRequest($request, true))->validate();

        return JsonResponse::success([
            'slider' => $this->service->create($this->user($request), $this->showroomId($request), $payload),
        ], 'Slider berhasil ditambahkan.', [], 201);
    }

    public function update(Request $request): JsonResponse
    {
        $payload = (new SliderPayloadRequest($request))->validate();

        return JsonResponse::success([
            'slider' => $this->service->update($this->user($request), $this->showroomId($request), $this->sliderId($request), $payload),
        ], 'Slider berhasil disimpan.');
    }

    public function toggle(Request $request): JsonResponse
    {
        $slider = $this->service->toggle($this->user($request), $this->showroomId($request), $this->sliderId($request));

        return JsonResponse::success([
            'slider' => $slider,
        ], $slider['is_active'] ? 'Slider diaktifkan.' : 'Slider dinonaktifkan.');
    }

    public function archive(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'slider' => $this->service->archive($this->user($request), $this->showroomId($request), $this->sliderId($request)),
        ], 'Slider diarsipkan.');
    }

    public function restore(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'slider' => $this->service->restore($this->user($request), $this->showroomId($request), $this->sliderId($request)),
        ], 'Slider dipulihkan.');
    }

    public function reorder(Request $request): JsonResponse
    {
        $items = $request->input('items', []);
        $result = $this->service->reorder($this->user($request), $this->showroomId($request), is_array($items) ? $items : []);

        return JsonResponse::success([
            'sliders' => $result['sliders'],
            'feature' => $result['feature'],
        ], 'Urutan slider disimpan.', ['total' => count($result['sliders'])]);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $payload = (new UploadSliderImageRequest($request))->validate();
        $asset = $this->service->uploadImage($this->user($request), $this->showroomId($request), $payload);

        return JsonResponse::success([
            'asset' => $asset,
            'url' => $asset['url'] ?? null,
        ], 'Gambar slider berhasil diunggah.', [], 201);
    }

    private function showroomId(Request $request): int
    {
        return (int) $request->routeParam('showroom_id');
    }

    private function sliderId(Request $request): int
    {
        return (int) $request->routeParam('slider_id');
    }
}
