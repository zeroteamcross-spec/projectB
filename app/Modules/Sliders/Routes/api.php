<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\Sliders\Controllers\ShowroomSliderController;
use App\Modules\Sliders\Controllers\SliderController;

return static function (Router $router): void {
    $router->get('/api/sliders', [SliderController::class, 'publicIndex']);

    $router->group('/api/admin/sliders', static function (Router $router): void {
        $router->get('', [SliderController::class, 'adminIndex']);
        $router->get('/{id}', [SliderController::class, 'show']);
        $router->post('', [SliderController::class, 'create']);
        $router->post('/upload-image', [SliderController::class, 'uploadImage']);
        $router->post('/reorder', [SliderController::class, 'reorder']);
        $router->put('/{id}', [SliderController::class, 'update']);
        $router->patch('/{id}', [SliderController::class, 'update']);
        $router->post('/{id}/toggle', [SliderController::class, 'toggle']);
        $router->post('/{id}/restore', [SliderController::class, 'restore']);
        $router->delete('/{id}', [SliderController::class, 'delete']);
    }, [AuthenticatedUserMiddleware::class]);

    // Slider Showroom: pemilik showroom mengatur slider Beranda pembeli
    // showroomnya (ShowroomSliderService). Polanya sama dengan
    // /api/showrooms/{showroom_id}/mine/inspection-templates.
    $router->group('/api/showrooms/{showroom_id}/mine/sliders', static function (Router $router): void {
        $router->get('', [ShowroomSliderController::class, 'index']);
        $router->post('', [ShowroomSliderController::class, 'create']);
        $router->post('/upload-image', [ShowroomSliderController::class, 'uploadImage']);
        $router->post('/reorder', [ShowroomSliderController::class, 'reorder']);
        $router->put('/{slider_id}', [ShowroomSliderController::class, 'update']);
        $router->post('/{slider_id}/toggle', [ShowroomSliderController::class, 'toggle']);
        $router->post('/{slider_id}/restore', [ShowroomSliderController::class, 'restore']);
        $router->delete('/{slider_id}', [ShowroomSliderController::class, 'archive']);
    }, [AuthenticatedUserMiddleware::class]);
};
