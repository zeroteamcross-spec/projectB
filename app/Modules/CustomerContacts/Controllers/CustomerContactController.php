<?php

declare(strict_types=1);

namespace App\Modules\CustomerContacts\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\CustomerContacts\Requests\RecordCustomerContactRequest;
use App\Modules\CustomerContacts\Services\CustomerContactService;

class CustomerContactController extends Controller
{
    private CustomerContactService $service;

    public function __construct(CustomerContactService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    /** Publik: dipanggil popup "Chat dengan Showroom" saat WhatsApp dibuka. */
    public function record(Request $request): JsonResponse
    {
        $payload = (new RecordCustomerContactRequest($request))->validate();
        $this->service->record($payload, $this->clientIp($request));

        return JsonResponse::success(['recorded' => true], 'Data pelanggan tersimpan.', [], 201);
    }

    /** Halaman Data Pelanggan pemilik showroom. */
    public function listForShowroom(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $result = $this->service->listForShowroom($user, (int) $request->routeParam('showroom_id'));

        return JsonResponse::success([
            'contacts' => $result['contacts'],
        ], 'Data pelanggan berhasil diambil.', $result['meta']);
    }

    /** Halaman Pelanggan akun Marketing: hanya pelanggan dari link-nya sendiri. */
    public function listForAffiliate(Request $request): JsonResponse
    {
        $result = $this->service->listForAffiliate($this->user($request));

        return JsonResponse::success([
            'contacts' => $result['contacts'],
        ], 'Data pelanggan berhasil diambil.', $result['meta']);
    }

    /**
     * Sengaja hanya REMOTE_ADDR: alamat ini dipakai untuk membatasi kiriman
     * beruntun, dan header X-Forwarded-For bisa diisi bebas oleh pengirim.
     */
    private function clientIp(Request $request): ?string
    {
        $remoteAddr = $request->server('REMOTE_ADDR');

        return is_string($remoteAddr) && $remoteAddr !== '' ? $remoteAddr : null;
    }
}
