<?php

declare(strict_types=1);

namespace App\Modules\Partners\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Partners\Services\PartnerCommissionService;
use App\Modules\Partners\Services\PartnerPromoThrottle;
use App\Modules\Partners\Services\PartnerService;

/**
 * Tools Mitra (mitra.carlynk.id/mitra/tools): pengaturan materi promosi,
 * contoh komisi per paket, dan data publik untuk kotak "Direkomendasikan
 * oleh" di carlynk.id. docs/RANCANGAN_MITRA_CARLYNK.md bagian 11.
 */
class PartnerToolsController extends Controller
{
    private PartnerService $partners;

    private PartnerCommissionService $commissions;

    private ?PartnerPromoThrottle $promoThrottle;

    public function __construct(
        PartnerService $partners,
        PartnerCommissionService $commissions,
        ?PartnerPromoThrottle $promoThrottle = null
    ) {
        parent::__construct();

        $this->partners = $partners;
        $this->commissions = $commissions;
        $this->promoThrottle = $promoThrottle;
    }

    /** Sapaan promosi dan pilihan menampilkan nomor WhatsApp. */
    public function updatePromo(Request $request): JsonResponse
    {
        $data = $request->input();

        return JsonResponse::success([
            'partner' => $this->partners->updatePromo($this->user($request), is_array($data) ? $data : []),
        ], 'Pengaturan promosi berhasil disimpan.');
    }

    /** "Hitung komisi": komisi setiap pilihan harga paket aktif. */
    public function commissionRates(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'plans' => $this->commissions->ratesForPartner($this->user($request)),
        ], 'Komisi per paket berhasil diambil.');
    }

    /**
     * Publik: nama, kota, sapaan, dan (bila diizinkan Mitra) nomor WhatsApp
     * Mitra pemilik kode. Dibatasi per alamat IP (REMOTE_ADDR saja).
     */
    public function publicPromo(Request $request): JsonResponse
    {
        if ($this->promoThrottle !== null) {
            $remoteAddr = $request->server('REMOTE_ADDR');
            $this->promoThrottle->hit('partner-promo|' . (is_string($remoteAddr) && $remoteAddr !== '' ? $remoteAddr : 'unknown'));
        }

        return JsonResponse::success([
            'partner' => $this->partners->publicPromo($request->routeParam('referral_code')),
        ], 'Data Mitra berhasil diambil.');
    }
}
