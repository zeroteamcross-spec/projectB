<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\Showrooms\Controllers\PricingPlanController;
use App\Modules\Showrooms\Controllers\ShowroomAddonController;
use App\Modules\Showrooms\Controllers\ShowroomController;
use App\Modules\Showrooms\Controllers\ShowroomCronController;
use App\Modules\Showrooms\Controllers\ShowroomMenuLabelController;
use App\Modules\Showrooms\Controllers\ShowroomWaGatewayController;

return static function (Router $router): void {
    $router->get(
        '/api/showrooms/slugs/{slug}/validate',
        [ShowroomController::class, 'validateSlug']
    );

    // Dipanggil server-to-server oleh Midtrans, bukan dari SPA -- di luar
    // AuthenticatedUserMiddleware, sama seperti pola callback transaksi mobil
    // di app/Modules/Transactions/Routes/api.php.
    $router->post(
        '/api/payments/midtrans/subscription-callbacks',
        [ShowroomController::class, 'providerCallback']
    );

    // Dipanggil cron server, bukan dari SPA -- pola sama persis dengan
    // /api/internal/cron/transactions/expire di
    // app/Modules/Transactions/Routes/api.php.
    $router->get(
        '/api/internal/cron/showrooms/suspend-overdue',
        [ShowroomCronController::class, 'suspendOverdue']
    );

    $router->group('/api/showrooms', static function (Router $router): void {
        // Endpoint singular lama -- dipertahankan apa adanya untuk
        // kompatibilitas mundur (resolve ke "cabang pertama", lihat
        // ShowroomRepository::findByUserId()). Seller satu-cabang tidak
        // pernah menyentuh endpoint di bawah ini sama sekali.
        $router->get('/me', [ShowroomController::class, 'mine']);
        $router->get('/subscriptions/due', [ShowroomController::class, 'dueSubscriptions']);
        $router->patch('/me', [ShowroomController::class, 'upsertMine']);
        $router->post('/me/branding-icon', [ShowroomController::class, 'uploadBrandingIcon']);
        $router->post('/me/branding-logo', [ShowroomController::class, 'uploadBrandingLogo']);
        $router->post('/me/subscription/proof', [ShowroomController::class, 'submitSubscriptionProof']);
        $router->post('/me/subscription/midtrans/charge', [ShowroomController::class, 'createSubscriptionMidtransPayment']);
        $router->post('/me/subscription/manual/instructions', [ShowroomController::class, 'sendSubscriptionManualInstructions']);
        $router->get('/me/subscription/history', [ShowroomController::class, 'subscriptionHistory']);

        // Add-on paket (Add-on Listing/Marketing) untuk showroom utama --
        // lihat ShowroomAddonService. Admin memeriksa bukti transfer add-on
        // lewat /addon-payments/... (didaftarkan sebelum rute "/{id}/...").
        $router->get('/me/addons', [ShowroomAddonController::class, 'overview']);
        $router->post('/me/addons/payments/proof', [ShowroomAddonController::class, 'purchaseWithProof']);
        $router->post('/me/addons/payments/midtrans/charge', [ShowroomAddonController::class, 'purchaseWithMidtrans']);
        $router->post('/me/addons/payments/manual/instructions', [ShowroomAddonController::class, 'sendManualInstructions']);
        $router->patch('/me/addons/{type}/renewal', [ShowroomAddonController::class, 'setRenewal']);
        $router->get('/addon-payments/pending', [ShowroomAddonController::class, 'pending']);
        $router->post('/addon-payments/{payment_id}/confirm', [ShowroomAddonController::class, 'confirm']);
        $router->post('/addon-payments/{payment_id}/reject', [ShowroomAddonController::class, 'reject']);
        $router->get('/addon-payments/{payment_id}/proof', [ShowroomAddonController::class, 'proof']);

        // Master Harga: jumlah showroom per paket dan durasi (Admin). Sebelum
        // rute "/{id}" supaya "plan-usage" tidak dibaca sebagai id showroom.
        $router->get('/plan-usage', [PricingPlanController::class, 'usage']);

        // Fitur multi-cabang: daftar & tambah cabang, lalu satu set endpoint
        // per cabang tertentu (".../{id}/mine/...", bukan "/{id}/..." polos)
        // supaya tidak bentrok dengan endpoint ADMIN di bawah yang sama-sama
        // pakai {id} tapi model otorisasinya beda (admin boleh showroom
        // manapun, di sini cuma showroom milik sendiri -- lihat
        // ShowroomPolicy::ensureOwnedByUser()).
        $router->get('/mine', [ShowroomController::class, 'mineList']);
        $router->post('/', [ShowroomController::class, 'createBranch']);
        $router->get('/{id}/mine', [ShowroomController::class, 'showMine']);
        $router->patch('/{id}/mine', [ShowroomController::class, 'updateBranch']);
        $router->post('/{id}/mine/branding-icon', [ShowroomController::class, 'uploadBrandingIconFor']);
        $router->post('/{id}/mine/branding-logo', [ShowroomController::class, 'uploadBrandingLogoFor']);
        $router->post('/{id}/mine/subscription/proof', [ShowroomController::class, 'submitSubscriptionProofFor']);
        $router->post('/{id}/mine/subscription/midtrans/charge', [ShowroomController::class, 'createSubscriptionMidtransPaymentFor']);
        $router->post('/{id}/mine/subscription/manual/instructions', [ShowroomController::class, 'sendSubscriptionManualInstructionsFor']);
        $router->get('/{id}/mine/subscription/history', [ShowroomController::class, 'subscriptionHistoryForOwned']);
        // Master Menu: nama menu pilihan showroom (hanya pemilik, lihat
        // ShowroomMenuLabelService). Dibaca lewat menu_labels di data showroom.
        $router->put('/{id}/mine/menu-labels', [ShowroomMenuLabelController::class, 'update']);
        // WA Gateway: sambungkan nomor WhatsApp showroom lewat QR WAHA (hanya
        // pemilik, hanya paket yang dicentang di Master Harga; lihat
        // ShowroomWaGatewayService).
        $router->get('/{id}/mine/wa-gateway', [ShowroomWaGatewayController::class, 'show']);
        $router->post('/{id}/mine/wa-gateway/connect', [ShowroomWaGatewayController::class, 'connect']);
        $router->get('/{id}/mine/wa-gateway/qr', [ShowroomWaGatewayController::class, 'qr']);
        $router->delete('/{id}/mine/wa-gateway', [ShowroomWaGatewayController::class, 'disconnect']);
        // Notifikasi WA (tugas 084): pengaturan pemilik dan riwayat kirim.
        $router->get('/{id}/mine/wa-gateway/notifications', [ShowroomWaGatewayController::class, 'notifications']);
        $router->put('/{id}/mine/wa-gateway/notifications', [ShowroomWaGatewayController::class, 'updateNotifications']);
        $router->get('/{id}/mine/wa-gateway/messages', [ShowroomWaGatewayController::class, 'messages']);

        // Domain custom (backlog #7): owner mendaftarkan & cek DNS lewat
        // ".../mine/...", admin mengaktifkan lewat ".../{id}/custom-domain/activate"
        // (bukan owner -- lihat ShowroomService::activateCustomDomain(), murni
        // flag setelah admin menyiapkan nginx/SSL manual).
        $router->post('/{id}/mine/custom-domain', [ShowroomController::class, 'requestCustomDomain']);
        $router->post('/{id}/mine/custom-domain/availability', [ShowroomController::class, 'checkCustomDomainAvailability']);
        $router->post('/{id}/mine/custom-domain/check', [ShowroomController::class, 'checkCustomDomainDns']);
        $router->delete('/{id}/mine/custom-domain', [ShowroomController::class, 'removeCustomDomain']);
        $router->post('/{id}/custom-domain/activate', [ShowroomController::class, 'activateCustomDomain']);

        $router->post('/{id}/deactivate', [ShowroomController::class, 'deactivate']);
        $router->post('/{id}/activate', [ShowroomController::class, 'activate']);
        $router->post('/{id}/subscription/confirm', [ShowroomController::class, 'confirmSubscriptionPayment']);
        $router->post('/{id}/subscription/reject', [ShowroomController::class, 'rejectSubscriptionPayment']);
        $router->get('/{id}/subscription/history', [ShowroomController::class, 'subscriptionHistoryForAdmin']);
        // Dipakai owner dan admin: ShowroomPolicy::ensureOwnedByUser() meloloskan keduanya.
        $router->get('/{id}/subscription/proof', [ShowroomController::class, 'subscriptionProof']);
        $router->get('/{id}/subscription/history/{payment_id}/proof', [ShowroomController::class, 'subscriptionHistoryProof']);
        $router->get('/{id}', [ShowroomController::class, 'show']);
    }, [AuthenticatedUserMiddleware::class]);
};
