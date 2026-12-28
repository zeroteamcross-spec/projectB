<?php

declare(strict_types=1);

namespace App\Modules\Transactions\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Modules\Transactions\Requests\CancelTransactionRequest;
use App\Modules\Transactions\Requests\CompleteTransactionRequest;
use App\Modules\Transactions\Requests\CreateTransactionRequest;
use App\Modules\Transactions\Requests\CreateOfflineBookingRequest;
use App\Modules\Transactions\Requests\MarkDeliveredRequest;
use App\Modules\Transactions\Requests\RecordCompletionRequest;
use App\Modules\Transactions\Requests\RecordOfflinePaymentRequest;
use App\Modules\Transactions\Requests\ProviderCallbackRequest;
use App\Modules\Transactions\Requests\RejectManualTransferRequest;
use App\Modules\Transactions\Requests\ReturnTransactionRequest;
use App\Modules\Transactions\Requests\SubmitManualTransferProofRequest;
use App\Modules\Transactions\Requests\UpdateFulfillmentChecklistRequest;
use App\Modules\Transactions\Requests\UpdateTransactionStatusRequest;
use App\Infrastructure\Payment\Midtrans\MidtransCallbackHandler;
use App\Infrastructure\Storage\TransferProofFile;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Transactions\Services\TransactionService;

class TransactionController extends Controller
{
    private TransactionService $service;

    private MidtransCallbackHandler $callbackHandler;

    private ShowroomService $showrooms;

    public function __construct(
        TransactionService $service,
        MidtransCallbackHandler $callbackHandler,
        ShowroomService $showrooms
    ) {
        parent::__construct();

        $this->service = $service;
        $this->callbackHandler = $callbackHandler;
        $this->showrooms = $showrooms;
    }

    public function create(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new CreateTransactionRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->create($user, $payload),
        ], 'Transaksi berhasil dibuat.', [], 201);
    }

    public function createOfflineBooking(Request $request): JsonResponse
    {
        $payload = (new CreateOfflineBookingRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->createOfflineBooking($this->user($request), $payload),
        ], 'Booking offline berhasil dibuat.', [], 201);
    }

    public function recordOfflinePayment(Request $request): JsonResponse
    {
        $payload = (new RecordOfflinePaymentRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->recordOfflinePayment(
                $this->user($request),
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Pembayaran offline berhasil dicatat.');
    }

    public function list(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $result = $this->service->list($user, $request->query());

        return JsonResponse::success([
            'transactions' => $result['transactions'],
        ], 'Daftar transaksi berhasil diambil.', $result['meta']);
    }

    /**
     * Ringkasan jumlah transaksi untuk Dashboard showroom (semua transaksi
     * dalam cakupan user, bukan hanya halaman pertama daftar).
     */
    public function summary(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'summary' => $this->service->summary($user),
        ], 'Ringkasan transaksi berhasil diambil.');
    }

    /**
     * GET /api/transactions/stats -- data grafik Dashboard showroom.
     */
    public function stats(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'stats' => $this->service->dashboardStats($user),
        ], 'Statistik transaksi berhasil diambil.');
    }

    public function detail(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'transaction' => $this->service->detail($user, (int) $request->routeParam('transaction_id')),
        ], 'Transaksi berhasil diambil.');
    }

    public function status(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'transaction' => $this->service->status($user, (int) $request->routeParam('transaction_id')),
        ], 'Status transaksi berhasil diambil.');
    }

    public function syncPaymentStatus(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'transaction' => $this->service->syncPaymentStatus($user, (int) $request->routeParam('transaction_id')),
        ], 'Status pembayaran berhasil disinkronkan.');
    }

    public function downloadPaymentQr(Request $request): Response
    {
        $user = $this->user($request);
        $file = $this->service->downloadPaymentQr($user, (int) $request->routeParam('transaction_id'));

        return (new Response($file['body'], 200, [
            'Content-Type' => $file['content_type'],
            'Content-Disposition' => 'attachment; filename="' . $file['filename'] . '"',
            'Cache-Control' => 'private, max-age=300',
            'X-Content-Type-Options' => 'nosniff',
        ]));
    }

    public function manualTransferProof(Request $request): Response
    {
        $user = $this->user($request);

        return TransferProofFile::response(
            $this->service->manualTransferProof($user, (int) $request->routeParam('transaction_id'))
        );
    }

    public function updateStatus(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UpdateTransactionStatusRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->updateStatus($user, (int) $request->routeParam('transaction_id'), $payload),
        ], 'Status transaksi berhasil diperbarui.');
    }

    public function updateFulfillmentChecklist(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new UpdateFulfillmentChecklistRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->updateFulfillmentChecklist($user, (int) $request->routeParam('transaction_id'), $payload),
        ], 'Checklist transaksi berhasil diperbarui.');
    }

    public function completePayment(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new CompleteTransactionRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->completePayment($user, (int) $request->routeParam('transaction_id'), $payload),
        ], 'Tagihan pelunasan dibuat.');
    }

    public function cancelCompletionPayment(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'transaction' => $this->service->cancelCompletionPayment($user, (int) $request->routeParam('transaction_id')),
        ], 'Tagihan pelunasan dibatalkan.');
    }

    public function completionTransferProof(Request $request): Response
    {
        $user = $this->user($request);

        return TransferProofFile::response(
            $this->service->completionTransferProof($user, (int) $request->routeParam('transaction_id'))
        );
    }

    public function submitCompletionTransferProof(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new SubmitManualTransferProofRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->submitCompletionTransferProof(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Bukti transfer pelunasan berhasil diunggah.');
    }

    public function confirmCompletionTransfer(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'transaction' => $this->service->confirmCompletionTransfer(
                $user,
                (int) $request->routeParam('transaction_id')
            ),
        ], 'Transfer pelunasan dikonfirmasi.');
    }

    public function rejectCompletionTransfer(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RejectManualTransferRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->rejectCompletionTransfer(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Bukti transfer pelunasan ditolak.');
    }

    public function cancel(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new CancelTransactionRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->cancel($user, (int) $request->routeParam('transaction_id'), $payload),
        ], 'Transaksi berhasil dibatalkan.');
    }

    public function recordCompletion(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RecordCompletionRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->recordCompletion(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Pelunasan berhasil dicatat.');
    }

    public function markDelivered(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new MarkDeliveredRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->markDelivered(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Unit ditandai sudah diserahkan.');
    }

    public function deliveryPhoto(Request $request): Response
    {
        $user = $this->user($request);

        return TransferProofFile::response(
            $this->service->deliveryPhoto($user, (int) $request->routeParam('transaction_id'))
        );
    }

    public function returnTransaction(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new ReturnTransactionRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->returnTransaction(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Transaksi berhasil diretur.');
    }

    public function submitManualTransferProof(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new SubmitManualTransferProofRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->submitManualTransferProof(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Bukti transfer berhasil diunggah.');
    }

    public function confirmManualTransfer(Request $request): JsonResponse
    {
        $user = $this->user($request);

        return JsonResponse::success([
            'transaction' => $this->service->confirmManualTransfer(
                $user,
                (int) $request->routeParam('transaction_id')
            ),
        ], 'Transfer manual berhasil dikonfirmasi.');
    }

    public function rejectManualTransfer(Request $request): JsonResponse
    {
        $user = $this->user($request);
        $payload = (new RejectManualTransferRequest($request))->validate();

        return JsonResponse::success([
            'transaction' => $this->service->rejectManualTransfer(
                $user,
                (int) $request->routeParam('transaction_id'),
                $payload
            ),
        ], 'Bukti transfer ditolak.');
    }

    /**
     * Akun Midtrans hanya punya satu Notification URL untuk semua order, jadi
     * kabar paket langganan bisa tiba di sini dan diteruskan ke pemiliknya.
     * Kebalikannya ada di ShowroomController::providerCallback().
     */
    public function providerCallback(Request $request): JsonResponse
    {
        if ($request->input() === []) {
            return JsonResponse::success(
                ['acknowledged' => true, 'processed' => false],
                'Midtrans callback endpoint is ready.'
            );
        }

        $payload = (new ProviderCallbackRequest($request))->validate();
        $payload = $this->callbackHandler->normalize($payload);

        return JsonResponse::success(
            ShowroomService::isSubscriptionOrderId($payload['order_id'])
                ? $this->showrooms->handleSubscriptionMidtransCallback($payload)
                : $this->service->handleProviderCallback($payload),
            'Callback provider berhasil diproses.'
        );
    }
}
