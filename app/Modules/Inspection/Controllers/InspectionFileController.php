<?php

declare(strict_types=1);

namespace App\Modules\Inspection\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Inspection\Requests\UpdateInspectionModeRequest;
use App\Modules\Inspection\Requests\UploadInspectionFileRequest;
use App\Modules\Inspection\Services\InspectionFileService;

/** Upload Inspeksi: file inspeksi per mobil dan versi inspeksi showroom. */
class InspectionFileController extends Controller
{
    private InspectionFileService $service;

    public function __construct(InspectionFileService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    /** GET /api/cars/{car_id}/inspection-files (login tidak wajib). */
    public function index(Request $request): JsonResponse
    {
        return JsonResponse::success(
            $this->service->listForCar((int) $request->routeParam('car_id'), $request->user()),
            'File inspeksi berhasil diambil.'
        );
    }

    /** POST /api/cars/{car_id}/inspection-files (multipart, field "file"). */
    public function upload(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UploadInspectionFileRequest($request))->validate();

        return JsonResponse::success([
            'file' => $this->service->upload((int) $request->routeParam('car_id'), $user, $payload),
        ], 'File inspeksi berhasil diunggah.', [], 201);
    }

    /** DELETE /api/cars/{car_id}/inspection-files/{file_id}. */
    public function delete(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'file' => $this->service->delete(
                (int) $request->routeParam('car_id'),
                (int) $request->routeParam('file_id'),
                $this->user($request)
            ),
        ], 'File inspeksi berhasil dihapus.');
    }

    /** PATCH /api/showrooms/{showroom_id}/mine/inspection-mode {inspection_mode: input|upload}. */
    public function updateMode(Request $request): JsonResponse
    {
        $payload = (new UpdateInspectionModeRequest($request))->validate();

        return JsonResponse::success(
            $this->service->updateMode(
                (int) $request->routeParam('showroom_id'),
                $this->user($request),
                (string) $payload['inspection_mode']
            ),
            'Versi inspeksi berhasil disimpan.'
        );
    }
}
