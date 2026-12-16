<?php

declare(strict_types=1);

namespace App\Modules\Auth\Controllers;

use App\Core\Auth\AuthCookie;
use App\Core\Controller;
use App\Core\Exceptions\UnauthorizedException;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Auth\Requests\ApproveUsersRequest;
use App\Modules\Auth\Requests\ConfirmOtpRequest;
use App\Modules\Auth\Requests\EmailVerificationChangeEmailRequest;
use App\Modules\Auth\Requests\EmailVerificationConfirmRequest;
use App\Modules\Auth\Requests\EmailVerificationResendRequest;
use App\Modules\Auth\Requests\ListPendingUsersRequest;
use App\Modules\Auth\Requests\LoginRequest;
use App\Modules\Auth\Requests\LogoutRequest;
use App\Modules\Auth\Requests\RegisterRequest;
use App\Modules\Auth\Requests\RegistrationEmailAvailabilityRequest;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\AuthSessionService;
use App\Modules\Auth\Services\RegistrationEmailCheckThrottle;

class AuthController extends Controller
{
    private AuthService $service;
    private AuthSessionService $sessionService;
    private ?RegistrationEmailCheckThrottle $emailCheckThrottle;

    public function __construct(
        AuthService $service,
        AuthSessionService $sessionService,
        ?RegistrationEmailCheckThrottle $emailCheckThrottle = null
    ) {
        parent::__construct();

        $this->service = $service;
        $this->sessionService = $sessionService;
        $this->emailCheckThrottle = $emailCheckThrottle;
    }

    /**
     * Publik: halaman Daftar Showroom memeriksa email saat diketik. POST
     * supaya alamat email tidak tercatat di log akses sebagai bagian URL.
     * Dibatasi per alamat IP (REMOTE_ADDR saja, karena X-Forwarded-For bisa
     * diisi bebas oleh pengirim).
     */
    public function registrationEmailAvailability(Request $request): JsonResponse
    {
        $payload = (new RegistrationEmailAvailabilityRequest($request))->validate();
        $remoteAddr = $request->server('REMOTE_ADDR');

        if ($this->emailCheckThrottle !== null) {
            $this->emailCheckThrottle->hit('registration-email-check|' . (is_string($remoteAddr) ? $remoteAddr : 'unknown'));
        }

        return JsonResponse::success(
            $this->service->registrationEmailAvailability((string) $payload['email']),
            'Email berhasil diperiksa.'
        );
    }

    public function register(Request $request): JsonResponse
    {
        $payload = (new RegisterRequest($request))->validate();
        $result = $this->service->register($payload);
        $verification = $result['email_verification'] ?? null;
        $response = JsonResponse::success([
            'user' => $result['user'],
            'remember_expires_at' => $result['remember_token']['expires_at'] ?? null,
            'email_verification' => $verification,
        ], $verification !== null
            ? 'Pendaftaran tersimpan. Masukkan kode konfirmasi yang kami kirim ke email Anda.'
            : 'Registrasi berhasil.', [], 201);

        return $this->withRememberCookie($response, $result['remember_token'] ?? null);
    }

    public function confirmEmailVerification(Request $request): JsonResponse
    {
        $payload = (new EmailVerificationConfirmRequest($request))->validate();
        $result = $this->service->confirmEmailVerification($payload);
        $response = JsonResponse::success([
            'user' => $result['user'],
            'remember_expires_at' => $result['remember_token']['expires_at'] ?? null,
        ], 'Email berhasil dikonfirmasi.');

        return $this->withRememberCookie($response, $result['remember_token']);
    }

    public function resendEmailVerification(Request $request): JsonResponse
    {
        $payload = (new EmailVerificationResendRequest($request))->validate();
        $result = $this->service->resendEmailVerification($payload);

        return JsonResponse::success($result, $this->codeSentMessage($result, 'Kode baru sudah dikirim ke email Anda.'));
    }

    public function changeRegistrationEmail(Request $request): JsonResponse
    {
        $payload = (new EmailVerificationChangeEmailRequest($request))->validate();
        $result = $this->service->changeRegistrationEmail($payload);

        return JsonResponse::success($result, $this->codeSentMessage($result, 'Email diganti. Kode baru sudah dikirim ke email itu.'));
    }

    private function codeSentMessage(array $result, string $sentMessage): string
    {
        return ($result['email_verification']['sent'] ?? false) === true
            ? $sentMessage
            : 'Kode baru sudah dibuat, tetapi emailnya belum berhasil dikirim. Coba kirim ulang sebentar lagi.';
    }

    public function login(Request $request): JsonResponse
    {
        $payload = (new LoginRequest($request))->validate();
        $result = $this->service->login($payload);
        $response = JsonResponse::success([
            'user' => $result['user'],
            'remember_expires_at' => $result['remember_token']['expires_at'] ?? null,
        ], 'Login berhasil.');

        return $this->withRememberCookie($response, $result['remember_token']);
    }

    public function autologin(Request $request): JsonResponse
    {
        try {
            $rawToken = $this->rememberTokenFromRequest($request);

            if (! $rawToken) {
                throw new UnauthorizedException('Remember token tidak ditemukan.');
            }

            $impersonationCookieName = (string) config('auth.impersonation_cookie.name', 'admin_impersonation');
            $impersonationToken = $request->cookie($impersonationCookieName);
            $result = $this->sessionService->authenticate($rawToken, is_string($impersonationToken) ? $impersonationToken : null);

            return JsonResponse::success($result, 'Autologin berhasil.');
        } catch (UnauthorizedException $exception) {
            return JsonResponse::error($exception->getMessage(), [], 401)
                ->withHeader('Set-Cookie', $this->expiredRememberCookieHeader());
        }
    }

    public function logout(Request $request): JsonResponse
    {
        (new LogoutRequest($request))->validate();
        $rawToken = $this->rememberTokenFromRequest($request);

        if ($rawToken) {
            $this->service->logout($rawToken);
        }

        return JsonResponse::success(null, 'Logout berhasil.')->withHeader(
            'Set-Cookie',
            $this->expiredRememberCookieHeader()
        );
    }

    public function confirmOtp(Request $request): JsonResponse
    {
        $payload = (new ConfirmOtpRequest($request))->validate();
        $result = $this->service->confirmOtp($payload);
        $response = JsonResponse::success([
            'user' => $result['user'],
            'remember_expires_at' => $result['remember_token']['expires_at'] ?? null,
        ], 'Konfirmasi OTP berhasil.');

        return $this->withRememberCookie($response, $result['remember_token']);
    }

    public function pendingUsers(Request $request): JsonResponse
    {
        $actor = $this->user($request);
        $payload = (new ListPendingUsersRequest($request))->validate();
        $limit = (int) ($payload['limit'] ?? 500);

        return JsonResponse::success([
            'users' => $this->service->pendingUsers($actor, $limit),
        ], 'Data user pending berhasil diambil.', [
            'limit' => $limit,
        ]);
    }

    public function approveUsers(Request $request): JsonResponse
    {
        $actor = $this->user($request);
        $payload = (new ApproveUsersRequest($request))->validate();

        return JsonResponse::success(
            $this->service->approveUsers($actor, $payload['user_ids']),
            'Approval user berhasil diproses.'
        );
    }

    private function rememberTokenFromRequest(Request $request): ?string
    {
        $cookieName = (string) config('auth.remember_cookie.name', 'remember_me');

        return $request->cookie($cookieName);
    }

    private function withRememberCookie(JsonResponse $response, ?array $token): JsonResponse
    {
        if (! $token) {
            return $response;
        }

        return $response->withHeader('Set-Cookie', $this->rememberCookieHeader($token['value'], $token['expires_at']));
    }

    private function rememberCookieHeader(string $value, string $expiresAt): string
    {
        return AuthCookie::header(
            (string) config('auth.remember_cookie.name', 'remember_me'),
            $value,
            $expiresAt,
            (bool) config('auth.remember_cookie.secure', false),
            (string) config('auth.remember_cookie.same_site', 'Strict')
        );
    }

    private function expiredRememberCookieHeader(): string
    {
        return AuthCookie::expiredHeader(
            (string) config('auth.remember_cookie.name', 'remember_me'),
            (bool) config('auth.remember_cookie.secure', false),
            (string) config('auth.remember_cookie.same_site', 'Strict')
        );
    }
}
