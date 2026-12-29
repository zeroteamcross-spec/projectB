<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\CustomerContacts\Controllers\CustomerContactController;

return static function (Router $router): void {
    // Publik: popup "Chat dengan Showroom" di katalog (pengunjung tanpa login).
    $router->post('/api/customer-contacts', [CustomerContactController::class, 'record']);

    // Data Pelanggan per cabang, hanya pemilik showroom (dicek di service).
    // Pola /{id}/mine/... sama dengan endpoint milik showroom lainnya.
    $router->get(
        '/api/showrooms/{showroom_id}/mine/customer-contacts',
        [CustomerContactController::class, 'listForShowroom'],
        [AuthenticatedUserMiddleware::class]
    );

    // Halaman Pelanggan akun Marketing (role affiliate_admin, dicek di service).
    $router->get(
        '/api/affiliate/me/customer-contacts',
        [CustomerContactController::class, 'listForAffiliate'],
        [AuthenticatedUserMiddleware::class]
    );
};
