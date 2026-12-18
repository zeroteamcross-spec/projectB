<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\Exceptions\ValidationException;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Infrastructure\Storage\TransferProofFile;
use App\Modules\Showrooms\Requests\AddonManualInstructionsRequest;
use App\Modules\Showrooms\Requests\AddonMidtransChargeRequest;
use App\Modules\Showrooms\Requests\AddonRenewalRequest;
use App\Modules\Showrooms\Services\ShowroomAddonService;
use App\Modules\Transactions\Requests\RejectManualTransferRequest;
use App\Modules\Transactions\Requests\SubmitManualTransferProofRequest;

/**
 * Add-on paket showroom (Add-on Listing dan Add-on Marketing), lihat
 * ShowroomAddonService. Pemilik membeli lewat halaman Langganan; Admin
 * memeriksa bukti transfernya di Tagihan Berulang.
 */
class ShowroomAddonController extends Controller
{
    private ShowroomAddonService $service;

    public function __construct(ShowroomAddonService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    public function overview(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'addons' => $this->service->overview($this->user($request)),
        ], 'Add-on berhasil diambil.');
    }

    public function purchaseWithProof(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $optionId = trim((string) $request->input('addon_option_id', ''));
        if ($optionId === '') {
            throw new ValidationException(['addon_option_id' => 'Pilih add-on yang ingin dibeli.']);
        }
        $payload = (new SubmitManualTransferProofRequest($request))->validate();

        return JsonResponse::success([
            'addons' => $this->service->purchaseWithProof($user, $payload + ['addon_option_id' => $optionId]),
        ], 'Bukti transfer add-on berhasil diunggah.');
    }

    public function purchaseWithMidtrans(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new AddonMidtransChargeRequest($request))->validate();

        return JsonResponse::success([
            'addons' => $this->service->purchaseWithMidtrans($user, $payload),
        ], strtolower(trim((string) $payload['bank'])) === 'qris' ? 'Kode QRIS berhasil dibuat.' : 'Pembayaran Virtual Account berhasil dibuat.');
    }

    /** Transfer manual dipilih untuk satu pilihan add-on: arahan transfer dikirim ke email pemilik. */
    public function sendManualInstructions(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new AddonManualInstructionsRequest($request))->validate();
        $result = $this->service->sendManualInstructions($user, $payload);

        return JsonResponse::success($result, $result['queued'] ? 'Arahan transfer dikirim ke email Anda.' : 'Tidak ada arahan transfer yang perlu dikirim.');
    }

    public function setRenewal(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new AddonRenewalRequest($request))->validate();

        return JsonResponse::success([
            'addons' => $this->service->setRenewal($user, (string) $request->routeParam('type'), $payload),
        ], 'Rencana add-on berhasil disimpan.');
    }

    /** Dipakai pemilik dan Admin: ShowroomPolicy::ensureOwnedByUser() meloloskan keduanya. */
    public function proof(Request $request): Response
    {
        return TransferProofFile::response(
            $this->service->proof($this->user($request), (int) $request->routeParam('payment_id'))
        );
    }

    public function pending(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'payments' => $this->service->pendingPayments($this->user($request)),
        ], 'Pembayaran add-on berhasil diambil.');
    }

    public function confirm(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'payment' => $this->service->confirmPayment($this->user($request), (int) $request->routeParam('payment_id')),
        ], 'Pembayaran add-on berhasil dikonfirmasi.');
    }

    public function reject(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RejectManualTransferRequest($request))->validate();

        return JsonResponse::success([
            'payment' => $this->service->rejectPayment($user, (int) $request->routeParam('payment_id'), $payload),
        ], 'Bukti transfer add-on ditolak.');
    }
}
