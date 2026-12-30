<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Infrastructure\Storage\TransferProofFile;
use App\Modules\DealerVisits\Requests\CheckInDealerVisitRequest;
use App\Modules\DealerVisits\Requests\RecordDealerVisitRequest;
use App\Modules\DealerVisits\Requests\ScheduleDealerVisitRequest;
use App\Modules\DealerVisits\Services\DealerVisitService;

class DealerVisitController extends Controller
{
    private DealerVisitService $service;

    public function __construct(DealerVisitService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    /** Pembeli: jadwal yang masih aktif untuk satu mobil (?car_id=). */
    public function buyerCurrent(Request $request): JsonResponse
    {
        $visit = $this->service->buyerCurrent($this->user($request), (int) $request->query('car_id', 0));

        return JsonResponse::success(['visit' => $visit], 'Jadwal Visit Dealer berhasil diambil.');
    }

    /** Pembeli: semua jadwal aktif di showroom sesinya (kartu Jadwal Visit Beranda). */
    public function buyerScheduled(Request $request): JsonResponse
    {
        return JsonResponse::success(['visits' => $this->service->buyerScheduled($this->user($request))], 'Jadwal Visit Dealer berhasil diambil.');
    }

    public function schedule(Request $request): JsonResponse
    {
        $payload = (new ScheduleDealerVisitRequest($request))->validate();
        $visit = $this->service->schedule($this->user($request), $payload);

        return JsonResponse::success(['visit' => $visit], 'Jadwal Visit Dealer tersimpan.', [], 201);
    }

    /** Popup QR Beranda: status jadwal (tertutup sendiri saat tercatat hadir). */
    public function buyerStatus(Request $request): JsonResponse
    {
        $visit = $this->service->buyerVisitStatus($this->user($request), (int) $request->routeParam('visit_id'));

        return JsonResponse::success(['visit' => $visit], 'Status Visit Dealer berhasil diambil.');
    }

    public function cancel(Request $request): JsonResponse
    {
        $visit = $this->service->cancel($this->user($request), (int) $request->routeParam('visit_id'));

        return JsonResponse::success(['visit' => $visit], 'Jadwal Visit Dealer dibatalkan.');
    }

    /** Pemilik showroom: tab Visit Dealer di Data Pelanggan. */
    public function listForShowroom(Request $request): JsonResponse
    {
        $result = $this->service->listForShowroom($this->user($request), (int) $request->routeParam('showroom_id'));

        return JsonResponse::success([
            'visits' => $result['visits'],
            'affiliates' => $result['affiliates'],
            'cars' => $result['cars'],
        ], 'Data Visit Dealer berhasil diambil.', $result['meta']);
    }

    public function record(Request $request): JsonResponse
    {
        $payload = (new RecordDealerVisitRequest($request, true))->validate();
        $visit = $this->service->record($this->user($request), (int) $request->routeParam('showroom_id'), $payload);

        return JsonResponse::success(['visit' => $visit], 'Kunjungan tercatat.', [], 201);
    }

    public function markVisited(Request $request): JsonResponse
    {
        $payload = (new RecordDealerVisitRequest($request, false))->validate();
        $visit = $this->service->markVisited(
            $this->user($request),
            (int) $request->routeParam('showroom_id'),
            (int) $request->routeParam('visit_id'),
            $payload
        );

        return JsonResponse::success(['visit' => $visit], 'Pelanggan ditandai sudah datang.');
    }

    /** Pemilik atau staf cabang: scan barcode / kode cadangan pembeli. */
    public function checkIn(Request $request): JsonResponse
    {
        $payload = (new CheckInDealerVisitRequest($request))->validate();
        $visit = $this->service->checkIn($this->user($request), (int) $request->routeParam('showroom_id'), (string) $payload['code']);

        return JsonResponse::success(
            ['visit' => $visit],
            $visit['already_visited'] ? 'Pelanggan ini sudah tercatat datang.' : 'Pelanggan tercatat datang.'
        );
    }

    public function markNoShow(Request $request): JsonResponse
    {
        $visit = $this->service->markNoShow($this->user($request), (int) $request->routeParam('showroom_id'), (int) $request->routeParam('visit_id'));

        return JsonResponse::success(['visit' => $visit], 'Jadwal ditandai tidak datang.');
    }

    public function remove(Request $request): JsonResponse
    {
        $visit = $this->service->remove($this->user($request), (int) $request->routeParam('showroom_id'), (int) $request->routeParam('visit_id'));

        return JsonResponse::success(['visit' => $visit], 'Kunjungan dihapus.');
    }

    public function photo(Request $request): Response
    {
        return TransferProofFile::response($this->service->photo(
            $this->user($request),
            (int) $request->routeParam('showroom_id'),
            (int) $request->routeParam('visit_id')
        ));
    }

    /** Marketing: kunjungan pelanggan yang dibawanya. */
    public function forAffiliate(Request $request): JsonResponse
    {
        return JsonResponse::success(['visits' => $this->service->forAffiliateUser($this->user($request))], 'Kunjungan pelanggan berhasil diambil.');
    }
}
