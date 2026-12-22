<?php

declare(strict_types=1);

namespace App\Modules\Auth\Controllers;

use App\Core\Controller;
use App\Core\Exceptions\HttpException;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Core\Response;
use App\Modules\Auth\Services\GoogleAuthService;
use Throwable;

class GoogleAuthController extends Controller
{
    private GoogleAuthService $service;

    public function __construct(GoogleAuthService $service)
    {
        parent::__construct();

        $this->service = $service;
    }

    public function status(Request $request): JsonResponse
    {
        $cookie = $request->cookie((string) config('google.auth.completion_cookie.name', 'google_profile_completion'));

        return JsonResponse::success(
            $this->service->status(is_string($cookie) ? $cookie : null),
            'Status Google Login berhasil diambil.'
        );
    }

    public function redirect(Request $request): JsonResponse
    {
        $next = $request->query('next');
        $showroomSlug = $request->query('showroom_slug');
        $result = $this->service->redirectForHost(
            (string) $request->server('HTTP_HOST', ''),
            is_string($next) ? $next : null,
            is_string($showroomSlug) ? $showroomSlug : null
        );

        $response = JsonResponse::success([
            'auth_url' => $result['auth_url'],
            'state_expires_at' => $result['state_expires_at'],
            'role' => $result['role'] ?? null,
        ], 'URL Google Login berhasil dibuat.');

        if (($result['set_state_cookie'] ?? true) === true) {
            return $response->withHeader(
                'Set-Cookie',
                $this->service->stateCookieHeader($result['state'])
            );
        }

        return $response;
    }

    public function start(Request $request): Response
    {
        try {
            $result = $this->service->brokerStart(
                (string) $request->query('ticket', ''),
                (string) $request->server('HTTP_HOST', '')
            );

            return $this->redirectTo($result['auth_url'])
                ->withHeader('Set-Cookie', $this->service->stateCookieHeader($result['state']))
                ->withHeader('Cache-Control', 'no-store')
                ->withHeader('Referrer-Policy', 'no-referrer');
        } catch (Throwable $exception) {
            return $this->redirectTo('/google-login/complete?' . http_build_query([
                'status' => 'error',
                'message' => $exception->getMessage(),
            ]));
        }
    }

    public function callback(Request $request): Response
    {
        $host = (string) $request->server('HTTP_HOST', '');
        $state = (string) $request->query('state', '');

        if ($this->service->isBrokerHost($host)) {
            return $this->brokerCallback($request, $state, $host);
        }

        $error = (string) $request->query('error', '');

        if ($error !== '') {
            return $this->redirectToFrontend($this->service->loginFailurePath($host, [
                'message' => 'Google Login dibatalkan atau ditolak.',
            ]));
        }

        try {
            $stateCookie = $request->cookie((string) config('google.auth.state_cookie.name', 'google_oauth_state'));
            $result = $this->service->callback(
                (string) $request->query('code', ''),
                (string) $request->query('state', ''),
                is_string($stateCookie) ? $stateCookie : null,
                $host
            );
            $response = $this->redirectToFrontend($result['redirect_path']);

            if (is_string($result['completion_cookie'] ?? null) && $result['completion_cookie'] !== '') {
                return $response->withHeader(
                    'Set-Cookie',
                    $this->service->completionCookieHeader($result['completion_cookie'])
                );
            }

            // Mitra Carlynk baru: lanjut ke formulir data diri (/mitra/daftar).
            if (is_string($result['partner_signup_cookie'] ?? null) && $result['partner_signup_cookie'] !== '') {
                return $response->withHeader(
                    'Set-Cookie',
                    $this->service->partnerSignupCookieHeader($result['partner_signup_cookie'])
                );
            }

            if (is_array($result['remember_token'] ?? null)) {
                return $response->withHeader(
                    'Set-Cookie',
                    $this->service->rememberCookieHeader($result['remember_token'])
                );
            }

            return $response;
        } catch (Throwable $exception) {
            $query = [
                'message' => $exception->getMessage(),
            ];
            // Alasan yang bisa ditindaklanjuti halaman hasil, mis. tombol
            // Daftar Showroom untuk email yang belum punya akun showroom.
            $reason = $exception instanceof HttpException ? ($exception->meta()['google_reason'] ?? null) : null;

            if (is_string($reason) && $reason !== '') {
                $query['reason'] = $reason;
            }

            return $this->redirectToFrontend($this->service->loginFailurePath($host, $query));
        }
    }

    public function consume(Request $request): Response
    {
        try {
            $result = $this->service->consumeHandoff(
                (string) $request->query('token', ''),
                (string) $request->server('HTTP_HOST', '')
            );
            $response = $this->redirectTo($result['redirect_url'])
                ->withHeader('Cache-Control', 'no-store')
                ->withHeader('Referrer-Policy', 'no-referrer');

            if (is_string($result['completion_cookie'] ?? null) && $result['completion_cookie'] !== '') {
                return $response->withHeader(
                    'Set-Cookie',
                    // The response is already on the custom showroom host;
                    // .carlynk.id would be rejected by the browser here.
                    $this->service->completionCookieHeader($result['completion_cookie'], '')
                );
            }

            if (is_array($result['remember_token'] ?? null)) {
                return $response->withHeader(
                    'Set-Cookie',
                    // An arbitrary custom domain cannot opt into the shared
                    // Carlynk cookie domain. Empty means host-only.
                    $this->service->rememberCookieHeader($result['remember_token'], '')
                );
            }

            return $response;
        } catch (Throwable $exception) {
            return $this->redirectTo('/google-login/complete?' . http_build_query([
                'status' => 'error',
                'message' => $exception->getMessage(),
            ]));
        }
    }

    private function brokerCallback(Request $request, string $state, string $host): Response
    {
        $error = (string) $request->query('error', '');

        if ($error !== '') {
            return $this->redirectTo($this->service->brokerFailureLocation(
                $state,
                'Google Login dibatalkan atau ditolak.'
            ));
        }

        try {
            $stateCookie = $request->cookie((string) config('google.auth.state_cookie.name', 'google_oauth_state'));
            $result = $this->service->brokerCallback(
                (string) $request->query('code', ''),
                $state,
                is_string($stateCookie) ? $stateCookie : null,
                $host
            );

            return $this->redirectTo($result['consume_url'])
                ->withHeader('Set-Cookie', $this->service->expiredStateCookieHeader())
                ->withHeader('Cache-Control', 'no-store')
                ->withHeader('Referrer-Policy', 'no-referrer');
        } catch (Throwable $exception) {
            return $this->redirectTo($this->service->brokerFailureLocation(
                $state,
                $exception->getMessage()
            ));
        }
    }

    public function completeProfile(Request $request): JsonResponse
    {
        $cookie = $request->cookie((string) config('google.auth.completion_cookie.name', 'google_profile_completion'));
        $result = $this->service->completeProfile(is_string($cookie) ? $cookie : null, $request->input());
        $cookieDomain = $this->service->usesHostOnlyAuthCookie(
            (string) $request->server('HTTP_HOST', '')
        ) ? '' : null;
        $response = JsonResponse::success([
            'user' => $result['user'],
            'profile_completion_required' => $result['profile_completion_required'],
            'login_available' => $result['login_available'],
            'next' => $result['next'],
            'remember_expires_at' => $result['remember_token']['expires_at'] ?? null,
        ], 'Profil Google berhasil dilengkapi.');

        if (is_array($result['remember_token'] ?? null)) {
            return $response->withHeader(
                'Set-Cookie',
                $this->service->rememberCookieHeader($result['remember_token'], $cookieDomain)
            );
        }

        return $response->withHeader(
            'Set-Cookie',
            $this->service->expiredCompletionCookieHeader($cookieDomain)
        );
    }

    /** Formulir data diri Mitra Carlynk: email dan nama dari akun Google-nya. */
    public function partnerSignup(Request $request): JsonResponse
    {
        return JsonResponse::success([
            'signup' => $this->service->partnerSignupContext($this->partnerSignupCookie($request)),
        ], 'Status pendaftaran Mitra berhasil diambil.');
    }

    /** Mengirim formulir data diri Mitra Carlynk: akun dibuat dan langsung masuk. */
    public function completePartnerSignup(Request $request): JsonResponse
    {
        $result = $this->service->completePartnerSignup($this->partnerSignupCookie($request), $request->input());

        return JsonResponse::success([
            'user' => $result['user'],
            'redirect_path' => $result['redirect_path'],
            'remember_expires_at' => $result['remember_token']['expires_at'] ?? null,
        ], 'Pendaftaran Mitra Carlynk berhasil.')->withHeader(
            'Set-Cookie',
            $this->service->rememberCookieHeader($result['remember_token'])
        );
    }

    private function partnerSignupCookie(Request $request): ?string
    {
        $cookie = $request->cookie((string) config('google.auth.partner_signup_cookie.name', 'partner_signup'));

        return is_string($cookie) ? $cookie : null;
    }

    private function redirectToFrontend(string $path): Response
    {
        return $this->redirectTo(strpos($path, '/') === 0 ? $path : '/' . $path);
    }

    private function redirectTo(string $location): Response
    {
        return new Response('', 302, [
            'Location' => $location,
        ]);
    }
}
