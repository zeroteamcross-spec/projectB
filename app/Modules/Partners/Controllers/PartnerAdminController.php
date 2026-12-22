<?php

declare(strict_types=1);

namespace App\Modules\Partners\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Infrastructure\Storage\TransferProofFile;
use App\Modules\Partners\Services\PartnerAdminService;
use App\Modules\Transactions\Requests\SubmitManualTransferProofRequest;

/** Menu admin "Mitra Carlynk": Daftar Mitra, Komisi, dan Pencairan. */
class PartnerAdminController extends Controller
{
    private PartnerAdminService $service;

    public function __construct(PartnerAdminService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    public function partners(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'partners' => $this->service->partners($this->user($request), [
                'search' => $request->query('search', ''),
                'status' => $request->query('status', ''),
            ]),
        ], 'Daftar Mitra berhasil diambil.');
    }

    public function partner(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'partner' => $this->service->partner($this->user($request), (int) $request->routeParam('id')),
        ], 'Detail Mitra berhasil diambil.');
    }

    public function setStatus(Request $request): JsonResponse
    {
        $partner = $this->service->setStatus($this->user($request), (int) $request->routeParam('id'), $request->input('status'));

        return JsonResponse::success([
            'partner' => $partner,
        ], $partner['status'] === 'active' ? 'Mitra diaktifkan.' : 'Mitra dinonaktifkan.');
    }

    public function commissions(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'commissions' => $this->service->commissions($this->user($request), [
                'search' => $request->query('search', ''),
                'status' => $request->query('status', ''),
                'partner_id' => $request->query('partner_id', 0),
            ]),
        ], 'Komisi Mitra berhasil diambil.');
    }

    public function pendingPayouts(Request $request): JsonResponse
    {
        return JsonResponse::success(
            $this->service->payoutCandidates($this->user($request)),
            'Pencairan Mitra berhasil diambil.'
        );
    }

    public function payouts(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'payouts' => $this->service->payouts($this->user($request)),
        ], 'Riwayat transfer Mitra berhasil diambil.');
    }

    /** "Sudah ditransfer": multipart dengan partner_id, expected_amount, proof, note. */
    public function createPayout(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $proof = (new SubmitManualTransferProofRequest($request))->validate();

        return JsonResponse::success([
            'payout' => $this->service->createPayout($user, [
                'partner_id' => $request->input('partner_id'),
                'expected_amount' => $request->input('expected_amount'),
                'proof' => $proof['proof'],
                'note' => $proof['note'],
            ]),
        ], 'Transfer komisi Mitra tercatat.');
    }

    /** Bukti transfer, untuk admin dan Mitra penerimanya. */
    public function payoutProof(Request $request): Response
    {
        return TransferProofFile::response(
            $this->service->payoutProof($this->user($request), (int) $request->routeParam('id'))
        );
    }
}
