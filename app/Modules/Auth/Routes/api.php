<?php

declare(strict_types=1);

use App\Core\Router;
use App\Modules\Auth\Controllers\AuthController;
use App\Modules\Auth\Controllers\GoogleAuthController;
use App\Modules\Auth\Controllers\PasswordResetController;
use App\Modules\Auth\Controllers\RegistrationEmailController;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;

return static function (Router $router): void {
    $router->group('/api/auth', static function (Router $router): void {
        $router->post('/register', [AuthController::class, 'register']);
        $router->post('/register/email-availability', [AuthController::class, 'registrationEmailAvailability']);
        // Tombol "Verifikasi" di formulir Daftar Showroom, sebelum akunnya dibuat.
        $router->post('/register/email-verification/send', [RegistrationEmailController::class, 'send']);
        $router->post('/register/email-verification/confirm', [RegistrationEmailController::class, 'confirm']);
        $router->post('/login', [AuthController::class, 'login']);
        $router->post('/logout', [AuthController::class, 'logout']);
        $router->get('/autologin', [AuthController::class, 'autologin']);
        $router->get('/google/status', [GoogleAuthController::class, 'status']);
        $router->get('/google/redirect', [GoogleAuthController::class, 'redirect']);
        $router->get('/google/start', [GoogleAuthController::class, 'start']);
        $router->get('/google/callback', [GoogleAuthController::class, 'callback']);
        $router->get('/google/consume', [GoogleAuthController::class, 'consume']);
        $router->post('/google/complete-profile', [GoogleAuthController::class, 'completeProfile']);
        // Pendaftaran Mitra Carlynk sesudah Google (cookie partner_signup).
        $router->get('/google/partner-signup', [GoogleAuthController::class, 'partnerSignup']);
        $router->post('/google/partner-signup', [GoogleAuthController::class, 'completePartnerSignup']);
        $router->post('/otp/confirm', [AuthController::class, 'confirmOtp']);
        $router->post('/email-verification/confirm', [AuthController::class, 'confirmEmailVerification']);
        $router->post('/email-verification/resend', [AuthController::class, 'resendEmailVerification']);
        $router->post('/email-verification/change-email', [AuthController::class, 'changeRegistrationEmail']);
        $router->post('/password-reset/request', [PasswordResetController::class, 'requestCode']);
        $router->post('/password-reset/confirm', [PasswordResetController::class, 'confirm']);
        $router->get('/pending-users', [AuthController::class, 'pendingUsers'], [AuthenticatedUserMiddleware::class]);
        $router->post('/approve-users', [AuthController::class, 'approveUsers'], [AuthenticatedUserMiddleware::class]);
    });
};
