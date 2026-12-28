<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Infrastructure\Storage\TransferProofFile;
use App\Modules\Affiliate\Requests\DecideAffiliateApplicationRequest;
use App\Modules\Affiliate\Requests\SubmitAffiliateApplicationRequest;
use App\Modules\Affiliate\Services\AffiliateApplicationService;
use App\Modules\Affiliate\Services\AffiliateApplicationThrottle;

/**
 * Pendaftaran Marketing mandiri. Halaman daftar dan kirim formulir publik
 * (kiriman dibatasi per alamat IP); sisanya untuk pemilik showroom, dan foto
 * KTP juga untuk Admin Carlynk. Lihat AffiliateApplicationService.
 */
class AffiliateApplicationController extends Controller
{
    private AffiliateApplicationService $service;

    private ?AffiliateApplicationThrottle $throttle;

    public function __construct(AffiliateApplicationService $service, ?AffiliateApplicationThrottle $throttle = null)
    {
        parent::__construct();
        $this->service = $service;
        $this->throttle = $throttle;
    }

    public function showroom(Request $request): JsonResponse
    {
        return JsonResponse::success(
            $this->service->publicShowroom((string) $request->routeParam('slug')),
            'Data pendaftaran Marketing berhasil diambil.'
        );
    }

    public function submit(Request $request): JsonResponse
    {
        // Dihitung setelah isian lolos pemeriksaan: isian yang salah tidak
        // mengirim apa pun, dan pendaftar yang membetulkan isiannya tidak
        // menghabiskan jatahnya.
        $payload = (new SubmitAffiliateApplicationRequest($request))->validate();
        if ($this->throttle !== null) {
            $this->throttle->hit('affiliate-application|' . $this->remoteAddr($request));
        }

        return JsonResponse::success(
            $this->service->submit($payload),
            'Pendaftaran terkirim. Showroom akan memeriksa data Anda.',
            [],
            201
        );
    }

    public function index(Request $request): JsonResponse
    {
        $result = $this->service->listForOwner($this->user($request), $request->query());

        return JsonResponse::success([
            'applications' => $result['applications'],
            'counts' => $result['counts'],
            'settings' => $result['settings'],
        ], 'Daftar pendaftar Marketing berhasil diambil.', $result['meta']);
    }

    public function show(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'application' => $this->service->detailForOwner($this->user($request), (int) $request->routeParam('application_id')),
        ], 'Detail pendaftar Marketing berhasil diambil.');
    }

    public function ktp(Request $request): Response
    {
        return TransferProofFile::response(
            $this->service->ktpFile($this->user($request), (int) $request->routeParam('application_id'))
        );
    }

    public function approve(Request $request): JsonResponse
    {
        $payload = (new DecideAffiliateApplicationRequest($request))->validate();

        return JsonResponse::success(
            $this->service->approve($this->user($request), (int) $request->routeParam('application_id'), (string) $payload['referral_code']),
            'Pendaftar disetujui. Akun Marketing sudah aktif.'
        );
    }

    public function reject(Request $request): JsonResponse
    {
        $payload = (new DecideAffiliateApplicationRequest($request))->validate();

        return JsonResponse::success(
            $this->service->reject($this->user($request), (int) $request->routeParam('application_id'), $payload['reason'] ?? null),
            'Pendaftaran ditolak.'
        );
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $isOpen = in_array($request->input('is_open'), [true, 1, '1', 'true'], true);

        return JsonResponse::success([
            'settings' => $this->service->updateSettings($this->user($request), $isOpen),
        ], $isOpen ? 'Pendaftaran Marketing dibuka.' : 'Pendaftaran Marketing ditutup.');
    }

    private function remoteAddr(Request $request): string
    {
        $remoteAddr = $request->server('REMOTE_ADDR');

        return is_string($remoteAddr) && $remoteAddr !== '' ? $remoteAddr : 'unknown';
    }
}
