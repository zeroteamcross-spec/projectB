<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Showrooms\Requests\UpdateShowroomMenuLabelsRequest;
use App\Modules\Showrooms\Services\ShowroomMenuLabelService;

/**
 * Master Menu dasbor showroom: simpan nama menu pilihan showroom. Nama yang
 * tersimpan ikut dikirim di data showroom milik sendiri (menu_labels di
 * GET /api/showrooms/me dan /api/showrooms/{id}/mine), jadi tidak ada
 * endpoint baca terpisah.
 */
class ShowroomMenuLabelController extends Controller
{
    private ShowroomMenuLabelService $service;

    public function __construct(ShowroomMenuLabelService $service)
    {
        parent::__construct();
        $this->service = $service;
    }

    public function update(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UpdateShowroomMenuLabelsRequest($request))->validate();
        $labels = $this->service->update($user, (int) $request->routeParam('id'), $payload['labels'] ?? []);

        return JsonResponse::success(['menu_labels' => (object) $labels], 'Nama menu berhasil disimpan.');
    }
}
