<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Affiliate\Controllers\AffiliateApplicationController;
use App\Modules\Affiliate\Controllers\AffiliateController;
use App\Modules\Affiliate\Controllers\AffiliateClickReportController;
use App\Modules\Affiliate\Controllers\AffiliateFlowReportController;
use App\Modules\Affiliate\Controllers\AffiliateSalesReportController;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;

return static function (Router $router): void {
    $router->get(
        '/api/affiliate/referral-codes/{referral_code}/validate',
        [AffiliateController::class, 'validateReferralCode']
    );

    $router->post(
        '/api/affiliate/clicks',
        [AffiliateController::class, 'recordClick']
    );

    $router->group('/api/affiliates', static function (Router $router): void {
        $router->post('', [AffiliateController::class, 'create']);
        $router->patch('/{affiliate_id}/settings', [AffiliateController::class, 'updateSettings']);
        $router->get('/{affiliate_id}/commission-ledgers', [AffiliateController::class, 'listLedgers']);
        $router->post('/{affiliate_id}/commission-ledgers', [AffiliateController::class, 'createLedger']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/affiliate/referral-codes', static function (Router $router): void {
        $router->post('/generate', [AffiliateController::class, 'generateReferralCode']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/affiliate', static function (Router $router): void {
        $router->get('/me', [AffiliateController::class, 'me']);
        $router->patch('/me/bank-account', [AffiliateController::class, 'updateMyBankAccount']);
        $router->get('/me/clicks', [AffiliateController::class, 'myClicks']);
        $router->get('/me/ledgers', [AffiliateController::class, 'myLedgers']);
        $router->get('/me/stats', [AffiliateController::class, 'myStats']);
        $router->get('/me/settlements', [AffiliateController::class, 'mySettlements']);
        $router->get('/me/settlements/{settlement_batch_id}', [AffiliateController::class, 'mySettlementDetail']);
        // Dipakai admin dan marketing pemilik settlement, diperiksa di service.
        $router->get('/settlements/{settlement_batch_id}/proof', [AffiliateController::class, 'settlementProof']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/seller/affiliates', static function (Router $router): void {
        $router->get('', [AffiliateController::class, 'listMine']);
        $router->post('', [AffiliateController::class, 'sellerCreate']);
        $router->get('/{affiliate_id}', [AffiliateController::class, 'sellerDetail']);
        $router->patch('/{affiliate_id}', [AffiliateController::class, 'sellerUpdate']);
    }, [AuthenticatedUserMiddleware::class]);

    // Report Penjualan Marketing (Komisi Marketing + kartu Dashboard).
    $router->get('/api/seller/affiliate-sales-report', [AffiliateSalesReportController::class, 'seller'], [AuthenticatedUserMiddleware::class]);
    $router->get('/api/seller/affiliate-click-report', [AffiliateClickReportController::class, 'seller'], [AuthenticatedUserMiddleware::class]);
    // Tab Booking Fee, Dibagikan, Pelunasan, dan Alur (tugas 080-083).
    $router->get('/api/seller/affiliate-flow-report', [AffiliateFlowReportController::class, 'seller'], [AuthenticatedUserMiddleware::class]);
    $router->get('/api/seller/marketing-summary', [AffiliateClickReportController::class, 'summary'], [AuthenticatedUserMiddleware::class]);

    $router->group('/api/seller/affiliate-slugs', static function (Router $router): void {
        $router->get('/{slug}/availability', [AffiliateController::class, 'sellerCheckAvailability']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/seller/affiliate-commission-rules', static function (Router $router): void {
        $router->get('', [AffiliateController::class, 'sellerCommissionRules']);
        $router->patch('/global', [AffiliateController::class, 'upsertSellerGlobalCommissionRule']);
        $router->post('/overrides', [AffiliateController::class, 'createSellerCommissionOverride']);
        $router->patch('/overrides/{rule_id}', [AffiliateController::class, 'updateSellerCommissionOverride']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/admin/sellers/{seller_user_id}/affiliates', static function (Router $router): void {
        $router->get('', [AffiliateController::class, 'listBySeller']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/admin/affiliate-settlements', static function (Router $router): void {
        $router->get('', [AffiliateController::class, 'adminSettlements']);
        $router->post('', [AffiliateController::class, 'createSettlement']);
        $router->get('/{settlement_batch_id}', [AffiliateController::class, 'adminSettlementDetail']);
        $router->post('/{settlement_batch_id}/settle', [AffiliateController::class, 'settleSettlement']);
        $router->post('/{settlement_batch_id}/cancel', [AffiliateController::class, 'cancelSettlement']);
        $router->patch('/{settlement_batch_id}/status', [AffiliateController::class, 'updateSettlementStatus']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/admin/affiliate-ledgers', static function (Router $router): void {
        $router->get('', [AffiliateController::class, 'adminLedgers']);
    }, [AuthenticatedUserMiddleware::class]);

    // Pendaftaran Marketing mandiri (docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md).
    // Publik: halaman Daftar Marketing sebuah showroom dan kirim formulirnya.
    // Kode verifikasi email memakai /api/auth/register/email-verification/*.
    $router->get('/api/affiliate-applications/showrooms/{slug}', [AffiliateApplicationController::class, 'showroom']);
    $router->post('/api/affiliate-applications', [AffiliateApplicationController::class, 'submit']);

    // Pemilik showroom: pendaftar, keputusan, dan saklar pendaftaran. Peran
    // dicek di service; foto KTP juga terbuka untuk Admin Carlynk.
    $router->group('/api/seller/affiliate-applications', static function (Router $router): void {
        $router->get('', [AffiliateApplicationController::class, 'index']);
        $router->get('/{application_id}', [AffiliateApplicationController::class, 'show']);
        $router->get('/{application_id}/ktp', [AffiliateApplicationController::class, 'ktp']);
        $router->post('/{application_id}/approve', [AffiliateApplicationController::class, 'approve']);
        $router->post('/{application_id}/reject', [AffiliateApplicationController::class, 'reject']);
    }, [AuthenticatedUserMiddleware::class]);
    $router->patch('/api/seller/affiliate-application-settings', [AffiliateApplicationController::class, 'updateSettings'], [AuthenticatedUserMiddleware::class]);
    // Saklar "Alihkan chat ke Showroom" di menu Marketing, khusus pemilik.
    $router->patch('/api/seller/affiliate-chat-settings', [AffiliateController::class, 'updateSellerChatSettings'], [AuthenticatedUserMiddleware::class]);
};
