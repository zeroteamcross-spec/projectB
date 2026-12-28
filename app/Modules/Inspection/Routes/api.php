<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\Auth\Middleware\OptionalAuthenticatedUserMiddleware;
use App\Modules\Inspection\Controllers\InspectionController;
use App\Modules\Inspection\Controllers\InspectionFileController;

return static function (Router $router): void {
    $router->get('/api/inspection-templates', [InspectionController::class, 'templates']);
    $router->get('/api/cars/{car_id}/inspection-report', [InspectionController::class, 'publicDetailByCar']);

    // Upload Inspeksi (2026-12-28): file inspeksi per mobil. Daftar terbuka
    // untuk pembeli (iklan tayang, showroom versi upload); unggah dan hapus
    // hanya untuk yang boleh mengisi inspeksi mobil itu.
    $router->get(
        '/api/cars/{car_id}/inspection-files',
        [InspectionFileController::class, 'index'],
        [OptionalAuthenticatedUserMiddleware::class]
    );
    $router->group('/api/cars/{car_id}/inspection-files', static function (Router $router): void {
        $router->post('', [InspectionFileController::class, 'upload']);
        $router->delete('/{file_id}', [InspectionFileController::class, 'delete']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/showrooms/{showroom_id}/mine', static function (Router $router): void {
        $router->patch('/inspection-mode', [InspectionFileController::class, 'updateMode']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/cars/{car_id}', static function (Router $router): void {
        $router->get('/inspection-templates', [InspectionController::class, 'templatesForCar']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/cars/{car_id}/inspection-reports', static function (Router $router): void {
        $router->post('', [InspectionController::class, 'createReport']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/seller/cars/{car_id}', static function (Router $router): void {
        $router->get('/inspection-report', [InspectionController::class, 'detailByCar']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/seller/inspection', static function (Router $router): void {
        $router->get('/overview', [InspectionController::class, 'sellerOverview']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/admin/inspection-templates', static function (Router $router): void {
        $router->get('', [InspectionController::class, 'adminTemplates']);
        $router->post('', [InspectionController::class, 'createTemplate']);
        $router->patch('/{template_id}', [InspectionController::class, 'updateTemplate']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/showrooms/{showroom_id}/mine/inspection-templates', static function (Router $router): void {
        $router->get('', [InspectionController::class, 'showroomTemplates']);
        $router->post('', [InspectionController::class, 'createShowroomTemplate']);
        $router->post('/copy', [InspectionController::class, 'copyShowroomTemplates']);
        $router->patch('/reorder', [InspectionController::class, 'reorderShowroomTemplates']);
        $router->patch('/{template_id}', [InspectionController::class, 'updateShowroomTemplate']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/admin/cars/{car_id}', static function (Router $router): void {
        $router->get('/inspection-report', [InspectionController::class, 'detailByCar']);
    }, [AuthenticatedUserMiddleware::class]);

    $router->group('/api/inspection-reports', static function (Router $router): void {
        $router->patch('/{report_id}', [InspectionController::class, 'updateReport']);
        $router->post('/{report_id}/items', [InspectionController::class, 'createItem']);
        $router->patch('/{report_id}/items/{item_id}', [InspectionController::class, 'updateItem']);
    }, [AuthenticatedUserMiddleware::class]);
};
