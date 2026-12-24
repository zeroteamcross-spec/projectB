<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\Partners\Controllers\PartnerAdminController;
use App\Modules\Partners\Controllers\PartnerCommissionController;
use App\Modules\Partners\Controllers\PartnerController;
use App\Modules\Partners\Controllers\PartnerToolsController;

return static function (Router $router): void {
    // Akun Mitra Carlynk (users.role = 'partner'; peran dicek di service).
    // Pendaftarannya lewat Google: /api/auth/google/partner-signup.
    $router->group('/api/partner/me', static function (Router $router): void {
        $router->get('', [PartnerController::class, 'me']);
        $router->patch('', [PartnerController::class, 'updateProfile']);
        $router->get('/summary', [PartnerController::class, 'summary']);
        $router->get('/stats', [PartnerController::class, 'stats']);
        $router->get('/showrooms', [PartnerController::class, 'showrooms']);
        $router->get('/commissions', [PartnerController::class, 'commissions']);
        // Tools Mitra: pengaturan materi promosi dan komisi per paket.
        $router->patch('/promo', [PartnerToolsController::class, 'updatePromo']);
        $router->get('/commission-rates', [PartnerToolsController::class, 'commissionRates']);
    }, [AuthenticatedUserMiddleware::class]);

    // Publik: link Mitra (carlynk.id/?sub={kode}) dibuka. Kode yang tidak
    // dikenal atau milik Mitra nonaktif dijawab 404 dan tidak dicatat.
    $router->post('/api/partner/clicks', [PartnerController::class, 'recordClick']);

    // Publik: kotak "Direkomendasikan oleh" di carlynk.id untuk pengunjung
    // yang datang dari link Mitra. Hanya Mitra aktif; nomor WhatsApp hanya
    // bila Mitra memilih menampilkannya. Dibatasi per alamat IP.
    $router->get('/api/partner/promo/{referral_code}', [PartnerToolsController::class, 'publicPromo']);

    // Admin: komisi Mitra per pilihan harga, dari halaman Master Harga.
    // Peran admin dicek di service.
    $router->group('/api/admin/partner-commission-rules', static function (Router $router): void {
        $router->get('', [PartnerCommissionController::class, 'rules']);
        $router->put('/{plan_id}', [PartnerCommissionController::class, 'savePlanRules']);
    }, [AuthenticatedUserMiddleware::class]);

    // Admin: menu "Mitra Carlynk" (Daftar Mitra, Komisi, Pencairan). Peran
    // admin dicek di service.
    $router->group('/api/admin/partners', static function (Router $router): void {
        $router->get('', [PartnerAdminController::class, 'partners']);
        $router->get('/{id}', [PartnerAdminController::class, 'partner']);
        $router->patch('/{id}/status', [PartnerAdminController::class, 'setStatus']);
    }, [AuthenticatedUserMiddleware::class]);
    $router->get('/api/admin/partner-commissions', [PartnerAdminController::class, 'commissions'], [AuthenticatedUserMiddleware::class]);
    $router->group('/api/admin/partner-payouts', static function (Router $router): void {
        $router->get('', [PartnerAdminController::class, 'payouts']);
        $router->get('/pending', [PartnerAdminController::class, 'pendingPayouts']);
        $router->post('', [PartnerAdminController::class, 'createPayout']);
    }, [AuthenticatedUserMiddleware::class]);

    // Bukti transfer komisi: admin, atau Mitra penerima transfernya.
    $router->get('/api/partner-payouts/{id}/proof', [PartnerAdminController::class, 'payoutProof'], [AuthenticatedUserMiddleware::class]);
};
