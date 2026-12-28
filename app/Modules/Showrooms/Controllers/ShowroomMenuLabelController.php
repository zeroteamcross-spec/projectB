<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Showrooms\Requests\UpdateShowroomMenuLabelsRequest;
use App\Modules\Showrooms\Services\ShowroomMenuLabelService;

/**
 * Master Menu dasbor showroom: simpan nama menu pilihan showroom dan menu
 * yang disembunyikan. Keduanya ikut dikirim di data showroom milik sendiri
 * (menu_labels dan hidden_menus di GET /api/showrooms/me dan
 * /api/showrooms/{id}/mine), jadi tidak ada endpoint baca terpisah.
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
        $showroomId = (int) $request->routeParam('id');
        $hidden = array_key_exists('hidden_menus', $payload) ? ($payload['hidden_menus'] ?? []) : null;
        $labels = $this->service->update($user, $showroomId, $payload['labels'] ?? [], $hidden);

        return JsonResponse::success([
            'menu_labels' => (object) $labels,
            'hidden_menus' => $this->service->hiddenFor($showroomId),
        ], 'Menu berhasil disimpan.');
    }
}
