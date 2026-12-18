<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Infrastructure\Payment\Midtrans\MidtransCallbackHandler;
use App\Infrastructure\Storage\TransferProofFile;
use App\Modules\MasterData\Requests\UploadAppIconRequest;
use App\Modules\MasterData\Services\MasterAssetService;
use App\Modules\Showrooms\Requests\DeactivateShowroomRequest;
use App\Modules\Showrooms\Requests\RequestCustomDomainRequest;
use App\Modules\Showrooms\Requests\UpsertShowroomRequest;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Transactions\Requests\ProviderCallbackRequest;
use App\Modules\Transactions\Requests\RejectManualTransferRequest;
use App\Modules\Transactions\Requests\SubmitManualTransferProofRequest;
use App\Modules\Transactions\Services\TransactionService;

class ShowroomController extends Controller
{
    private ShowroomService $service;
    private MasterAssetService $assets;
    private MidtransCallbackHandler $callbackHandler;
    private TransactionService $transactions;

    public function __construct(
        ShowroomService $service,
        MasterAssetService $assets,
        MidtransCallbackHandler $callbackHandler,
        TransactionService $transactions
    ) {
        parent::__construct();

        $this->service = $service;
        $this->assets = $assets;
        $this->callbackHandler = $callbackHandler;
        $this->transactions = $transactions;
    }

    public function mine(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->mine($user),
        ], 'Showroom berhasil diambil.');
    }

    public function upsertMine(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UpsertShowroomRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->upsertMine($user, $payload),
        ], 'Showroom berhasil disimpan.');
    }

    /**
     * Semua cabang milik seller yang sedang login -- dipakai pemilih cabang
     * di frontend.
     */
    public function mineList(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showrooms' => $this->service->mineList($user),
        ], 'Daftar showroom berhasil diambil.');
    }

    /**
     * Tambah cabang ke-2 dst -- cabang pertama TETAP lewat pendaftaran
     * (AuthService::register()), lihat ShowroomService::createBranch().
     */
    public function createBranch(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UpsertShowroomRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->createBranch($user, $payload),
        ], 'Cabang berhasil dibuat.', [], 201);
    }

    /**
     * Versi seller-facing dari show() -- showroom_id eksplisit, tapi
     * otorisasinya kepemilikan (ShowroomPolicy), bukan admin.
     */
    public function showMine(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->mineById($user, (int) $request->routeParam('id')),
        ], 'Showroom berhasil diambil.');
    }

    public function updateBranch(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UpsertShowroomRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->updateBranch($user, (int) $request->routeParam('id'), $payload),
        ], 'Showroom berhasil disimpan.');
    }

    public function show(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->show((int) $request->routeParam('id'), $user),
        ], 'Showroom berhasil diambil.');
    }

    public function deactivate(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new DeactivateShowroomRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->deactivate($user, (int) $request->routeParam('id'), $payload['reason']),
        ], 'Showroom berhasil dinonaktifkan.');
    }

    public function activate(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->activate($user, (int) $request->routeParam('id')),
        ], 'Showroom berhasil diaktifkan kembali.');
    }

    public function requestCustomDomain(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RequestCustomDomainRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->requestCustomDomain($user, (int) $request->routeParam('id'), $payload['domain']),
        ], 'Domain custom berhasil didaftarkan, menunggu verifikasi DNS.');
    }

    public function checkCustomDomainAvailability(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RequestCustomDomainRequest($request))->validate();

        return JsonResponse::success([
            'availability' => $this->service->checkCustomDomainAvailability($user, (int) $request->routeParam('id'), $payload['domain']),
        ], 'Ketersediaan domain berhasil diperiksa.');
    }

    public function checkCustomDomainDns(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->checkCustomDomainDns($user, (int) $request->routeParam('id')),
        ], 'DNS domain custom terverifikasi.');
    }

    public function removeCustomDomain(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->removeCustomDomain($user, (int) $request->routeParam('id')),
        ], 'Domain custom berhasil dicabut.');
    }

    public function activateCustomDomain(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->activateCustomDomain($user, (int) $request->routeParam('id')),
        ], 'Domain custom berhasil diaktifkan.');
    }

    public function submitSubscriptionProof(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new SubmitManualTransferProofRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->submitSubscriptionProof($user, $payload),
        ], 'Bukti transfer berhasil diunggah.');
    }

    public function submitSubscriptionProofFor(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new SubmitManualTransferProofRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->submitSubscriptionProofFor($user, (int) $request->routeParam('id'), $payload),
        ], 'Bukti transfer berhasil diunggah.');
    }

    public function subscriptionProof(Request $request): Response
    {
        return TransferProofFile::response(
            $this->service->subscriptionProof($this->user($request), (int) $request->routeParam('id'))
        );
    }

    public function subscriptionHistoryProof(Request $request): Response
    {
        return TransferProofFile::response($this->service->subscriptionProof(
            $this->user($request),
            (int) $request->routeParam('id'),
            (int) $request->routeParam('payment_id')
        ));
    }

    public function confirmSubscriptionPayment(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showroom' => $this->service->confirmSubscriptionPayment($user, (int) $request->routeParam('id')),
        ], 'Pembayaran paket berhasil dikonfirmasi.');
    }

    public function rejectSubscriptionPayment(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RejectManualTransferRequest($request))->validate();

        return JsonResponse::success([
            'showroom' => $this->service->rejectSubscriptionPayment($user, (int) $request->routeParam('id'), $payload),
        ], 'Bukti transfer ditolak.');
    }

    public function dueSubscriptions(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'showrooms' => $this->service->dueSubscriptions($user),
        ], 'Tagihan berulang berhasil diambil.');
    }

    public function subscriptionHistory(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'history' => $this->service->subscriptionHistory($user),
        ], 'Riwayat pembayaran berhasil diambil.');
    }

    public function subscriptionHistoryForAdmin(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'history' => $this->service->subscriptionHistoryForAdmin($user, (int) $request->routeParam('id')),
        ], 'Riwayat pembayaran berhasil diambil.');
    }

    public function subscriptionHistoryForOwned(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'history' => $this->service->subscriptionHistoryForOwnedShowroom($user, (int) $request->routeParam('id')),
        ], 'Riwayat pembayaran berhasil diambil.');
    }

    /** Transfer manual dipilih untuk tagihan paket: arahan transfer dikirim ke email pemilik. */
    public function sendSubscriptionManualInstructions(Request $request): JsonResponse
    {
        $result = $this->service->sendSubscriptionManualInstructions($this->user($request));

        return JsonResponse::success($result, $result['queued'] ? 'Arahan transfer dikirim ke email Anda.' : 'Tidak ada arahan transfer yang perlu dikirim.');
    }

    public function sendSubscriptionManualInstructionsFor(Request $request): JsonResponse
    {
        $result = $this->service->sendSubscriptionManualInstructionsFor($this->user($request), (int) $request->routeParam('id'));

        return JsonResponse::success($result, $result['queued'] ? 'Arahan transfer dikirim ke email Anda.' : 'Tidak ada arahan transfer yang perlu dikirim.');
    }

    public function createSubscriptionMidtransPayment(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $bank = (string) ($request->input()['bank'] ?? '');

        return JsonResponse::success([
            'showroom' => $this->service->createSubscriptionMidtransPayment($user, $bank),
        ], strtolower(trim($bank)) === 'qris' ? 'Kode QRIS berhasil dibuat.' : 'Pembayaran Virtual Account berhasil dibuat.');
    }

    public function createSubscriptionMidtransPaymentFor(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $bank = (string) ($request->input()['bank'] ?? '');

        return JsonResponse::success([
            'showroom' => $this->service->createSubscriptionMidtransPaymentFor($user, (int) $request->routeParam('id'), $bank),
        ], strtolower(trim($bank)) === 'qris' ? 'Kode QRIS berhasil dibuat.' : 'Pembayaran Virtual Account berhasil dibuat.');
    }

    /**
     * Endpoint callback Midtrans pembayaran paket showroom (lihat
     * ShowroomService::handleSubscriptionMidtransCallback()).
     *
     * Akun Midtrans hanya punya satu Notification URL untuk semua order, jadi
     * kabar transaksi mobil bisa tiba di sini dan diteruskan ke pemiliknya.
     * Kebalikannya ada di TransactionController::providerCallback().
     */
    public function providerCallback(Request $request): JsonResponse
    {
        if ($request->input() === []) {
            return JsonResponse::success(
                ['acknowledged' => true, 'processed' => false],
                'Midtrans subscription callback endpoint is ready.'
            );
        }

        $payload = (new ProviderCallbackRequest($request))->validate();
        $payload = $this->callbackHandler->normalize($payload);

        return JsonResponse::success(
            ShowroomService::isSubscriptionOrderId($payload['order_id'])
                ? $this->service->handleSubscriptionMidtransCallback($payload)
                : $this->transactions->handleProviderCallback($payload),
            'Callback provider berhasil diproses.'
        );
    }

    public function validateSlug(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'showroom' => $this->service->validateSlug((string) $request->routeParam('slug')),
        ], 'Validasi slug showroom selesai.');
    }

    public function uploadBrandingIcon(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $this->service->ensureSellerAccess($user);
        $showroom = $this->service->mine($user);
        $payload = (new UploadAppIconRequest($request))->validate();

        return JsonResponse::success([
            'asset' => $this->assets->storeShowroomIcon($payload['icon'], $payload['mime_type'], (int) $showroom['id']),
        ], 'Icon showroom berhasil diupload.', [], 201);
    }

    public function uploadBrandingLogo(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $this->service->ensureSellerAccess($user);
        $showroom = $this->service->mine($user);
        $payload = (new UploadAppIconRequest($request))->validate();

        return JsonResponse::success([
            'asset' => $this->assets->storeShowroomLogo($payload['icon'], $payload['mime_type'], (int) $showroom['id']),
        ], 'Logo header showroom berhasil diupload.', [], 201);
    }

    public function uploadBrandingIconFor(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $showroom = $this->service->mineById($user, (int) $request->routeParam('id'));
        $payload = (new UploadAppIconRequest($request))->validate();

        return JsonResponse::success([
            'asset' => $this->assets->storeShowroomIcon($payload['icon'], $payload['mime_type'], (int) $showroom['id']),
        ], 'Icon showroom berhasil diupload.', [], 201);
    }

    public function uploadBrandingLogoFor(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $showroom = $this->service->mineById($user, (int) $request->routeParam('id'));
        $payload = (new UploadAppIconRequest($request))->validate();

        return JsonResponse::success([
            'asset' => $this->assets->storeShowroomLogo($payload['icon'], $payload['mime_type'], (int) $showroom['id']),
        ], 'Logo header showroom berhasil diupload.', [], 201);
    }
}
