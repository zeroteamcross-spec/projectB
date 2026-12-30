<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\DealerVisits\Controllers\DealerVisitController;

return static function (Router $router): void {
    $auth = [AuthenticatedUserMiddleware::class];

    // Pembeli (wajib login di showroom mobilnya): tombol Visit Dealer di halaman mobil.
    $router->get('/api/dealer-visits/mine', [DealerVisitController::class, 'buyerCurrent'], $auth);
    // Kartu Jadwal Visit di Beranda buyer (QR check-in).
    $router->get('/api/dealer-visits/mine/scheduled', [DealerVisitController::class, 'buyerScheduled'], $auth);
    $router->post('/api/dealer-visits', [DealerVisitController::class, 'schedule'], $auth);
    $router->post('/api/dealer-visits/{visit_id}/cancel', [DealerVisitController::class, 'cancel'], $auth);
    // Popup QR: ditanya berkala, tertutup sendiri saat showroom mencatat hadir.
    $router->get('/api/dealer-visits/{visit_id}/status', [DealerVisitController::class, 'buyerStatus'], $auth);

    // Pemilik showroom (staf ditolak di service): tab Visit Dealer di Data Pelanggan.
    $router->get('/api/showrooms/{showroom_id}/mine/dealer-visits', [DealerVisitController::class, 'listForShowroom'], $auth);
    $router->post('/api/showrooms/{showroom_id}/mine/dealer-visits', [DealerVisitController::class, 'record'], $auth);
    // Scan barcode: pemilik (tab Visit Dealer) dan staf cabang ini (menu Scan Visit).
    $router->post('/api/showrooms/{showroom_id}/mine/dealer-visits/check-in', [DealerVisitController::class, 'checkIn'], $auth);
    $router->post('/api/showrooms/{showroom_id}/mine/dealer-visits/{visit_id}/visited', [DealerVisitController::class, 'markVisited'], $auth);
    $router->post('/api/showrooms/{showroom_id}/mine/dealer-visits/{visit_id}/no-show', [DealerVisitController::class, 'markNoShow'], $auth);
    $router->delete('/api/showrooms/{showroom_id}/mine/dealer-visits/{visit_id}', [DealerVisitController::class, 'remove'], $auth);
    $router->get('/api/showrooms/{showroom_id}/mine/dealer-visits/{visit_id}/photo', [DealerVisitController::class, 'photo'], $auth);

    // Marketing: kunjungan pelanggan yang dibawanya (hanya lihat).
    $router->get('/api/affiliate/dealer-visits', [DealerVisitController::class, 'forAffiliate'], $auth);
};
