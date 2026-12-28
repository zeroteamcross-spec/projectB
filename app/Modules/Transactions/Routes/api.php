<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\Transactions\Controllers\TransactionController;
use App\Modules\Transactions\Controllers\TransactionCronController;

return static function (Router $router): void {
    $router->post(
        '/api/payments/midtrans/callbacks',
        [TransactionController::class, 'providerCallback']
    );

    $router->get(
        '/api/internal/cron/transactions/expire',
        [TransactionCronController::class, 'expirePending']
    );

    $router->group('/api/transactions', static function (Router $router): void {
        $router->get('', [TransactionController::class, 'list']);
        $router->post('', [TransactionController::class, 'create']);
        $router->post('/offline-bookings', [TransactionController::class, 'createOfflineBooking']);
        $router->get('/summary', [TransactionController::class, 'summary']);
        $router->get('/stats', [TransactionController::class, 'stats']);
        $router->get('/{transaction_id}',[TransactionController::class, 'detail']);
        $router->post('/{transaction_id}/offline-payment', [TransactionController::class, 'recordOfflinePayment']);
        $router->get('/{transaction_id}/status', [TransactionController::class, 'status']);
        $router->post('/{transaction_id}/payment-status/sync', [TransactionController::class, 'syncPaymentStatus']);
        $router->get('/{transaction_id}/payment-qr', [TransactionController::class, 'downloadPaymentQr']);
        $router->patch('/{transaction_id}/status', [TransactionController::class, 'updateStatus']);
        $router->patch('/{transaction_id}/fulfillment-checklist', [TransactionController::class, 'updateFulfillmentChecklist']);
        $router->post('/{transaction_id}/complete-payment', [TransactionController::class, 'completePayment']);
        $router->post('/{transaction_id}/complete-payment/cancel', [TransactionController::class, 'cancelCompletionPayment']);
        $router->get('/{transaction_id}/completion-transfer/proof', [TransactionController::class, 'completionTransferProof']);
        $router->post('/{transaction_id}/completion-transfer/proof', [TransactionController::class, 'submitCompletionTransferProof']);
        $router->post('/{transaction_id}/completion-transfer/confirm', [TransactionController::class, 'confirmCompletionTransfer']);
        $router->post('/{transaction_id}/completion-transfer/reject', [TransactionController::class, 'rejectCompletionTransfer']);
        $router->post('/{transaction_id}/cancel', [TransactionController::class, 'cancel']);
        $router->post('/{transaction_id}/return', [TransactionController::class, 'returnTransaction']);
        $router->post('/{transaction_id}/completion', [TransactionController::class, 'recordCompletion']);
        $router->post('/{transaction_id}/delivery', [TransactionController::class, 'markDelivered']);
        $router->get('/{transaction_id}/delivery/photo', [TransactionController::class, 'deliveryPhoto']);
        $router->get('/{transaction_id}/manual-transfer/proof', [TransactionController::class, 'manualTransferProof']);
        $router->post('/{transaction_id}/manual-transfer/proof', [TransactionController::class, 'submitManualTransferProof']);
        $router->post('/{transaction_id}/manual-transfer/confirm', [TransactionController::class, 'confirmManualTransfer']);
        $router->post('/{transaction_id}/manual-transfer/reject', [TransactionController::class, 'rejectManualTransfer']);
    }, [AuthenticatedUserMiddleware::class]);
};
