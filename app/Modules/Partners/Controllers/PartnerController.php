<?php

declare(strict_types=1);

namespace App\Modules\Partners\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Partners\Requests\RecordPartnerClickRequest;
use App\Modules\Partners\Services\PartnerClickThrottle;
use App\Modules\Partners\Services\PartnerService;

class PartnerController extends Controller
{
    private PartnerService $service;

    private ?PartnerClickThrottle $clickThrottle;

    public function __construct(PartnerService $service, ?PartnerClickThrottle $clickThrottle = null)
    {
        parent::__construct();

        $this->service = $service;
        $this->clickThrottle = $clickThrottle;
    }

    /** Halaman akun Mitra: data diri, rekening, dan kode Mitra. */
    public function me(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'partner' => $this->service->me($this->user($request)),
        ], 'Data Mitra berhasil diambil.');
    }

    /** Halaman Profil: mengubah data diri dan rekening (kode Mitra tetap). */
    public function updateProfile(Request $request): JsonResponse
    {
        $data = $request->input();

        return JsonResponse::success([
            'partner' => $this->service->updateProfile($this->user($request), is_array($data) ? $data : []),
        ], 'Profil Mitra berhasil disimpan.');
    }

    /** Beranda: klik, showroom bawaan, komisi, dan perkiraan pencairan. */
    public function summary(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'summary' => $this->service->summary($this->user($request)),
        ], 'Ringkasan Mitra berhasil diambil.');
    }

    /** Beranda: grafik 30 hari dan 6 bulan, showroom dan komisi terbaru. */
    public function stats(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'stats' => $this->service->stats($this->user($request)),
        ], 'Statistik Mitra berhasil diambil.');
    }

    /** Showroom bawaan Mitra, tanpa kontak pemilik. */
    public function showrooms(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'showrooms' => $this->service->showrooms($this->user($request)),
        ], 'Showroom bawaan Mitra berhasil diambil.');
    }

    /** Riwayat komisi Mitra dan jumlahnya. */
    public function commissions(Request $request): JsonResponse
    {
        return JsonResponse::success($this->service->commissions($this->user($request)), 'Komisi Mitra berhasil diambil.');
    }

    /**
     * Publik: browser yang membuka link Mitra melaporkan kodenya. Dibatasi
     * per alamat IP (REMOTE_ADDR saja, karena X-Forwarded-For bisa diisi
     * bebas oleh pengirim).
     */
    public function recordClick(Request $request): JsonResponse
    {
        $payload = (new RecordPartnerClickRequest($request))->validate();
        $remoteAddr = $request->server('REMOTE_ADDR');
        $ipAddress = is_string($remoteAddr) && $remoteAddr !== '' ? $remoteAddr : null;

        if ($this->clickThrottle !== null) {
            $this->clickThrottle->hit('partner-click|' . ($ipAddress ?? 'unknown'));
        }

        $userAgent = $request->header('user-agent');

        return JsonResponse::success([
            'click' => $this->service->recordClick(
                $payload,
                $ipAddress,
                is_string($userAgent) ? $userAgent : null
            ),
        ], 'Klik link Mitra berhasil dicatat.', [], 201);
    }
}
