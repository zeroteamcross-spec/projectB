<?php

declare(strict_types=1);

namespace App\Modules\Auth\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Auth\Requests\PasswordResetCodeRequest;
use App\Modules\Auth\Requests\PasswordResetConfirmRequest;
use App\Modules\Auth\Services\PasswordResetConfirmThrottle;
use App\Modules\Auth\Services\PasswordResetRequestThrottle;
use App\Modules\Auth\Services\PasswordResetService;

/**
 * Lupa password pemilik showroom (publik, tanpa sesi). Kedua endpoint
 * dibatasi per alamat IP: REMOTE_ADDR saja, karena X-Forwarded-For bisa diisi
 * bebas oleh pengirim.
 */
class PasswordResetController extends Controller
{
    private PasswordResetService $service;

    private ?PasswordResetRequestThrottle $requestThrottle;

    private ?PasswordResetConfirmThrottle $confirmThrottle;

    public function __construct(
        PasswordResetService $service,
        ?PasswordResetRequestThrottle $requestThrottle = null,
        ?PasswordResetConfirmThrottle $confirmThrottle = null
    ) {
        parent::__construct();

        $this->service = $service;
        $this->requestThrottle = $requestThrottle;
        $this->confirmThrottle = $confirmThrottle;
    }

    /**
     * Jawabannya selalu sama, terdaftar atau tidak, supaya endpoint ini tidak
     * bisa dipakai memeriksa email mana yang punya akun showroom.
     */
    public function requestCode(Request $request): JsonResponse
    {
        $payload = (new PasswordResetCodeRequest($request))->validate();

        if ($this->requestThrottle !== null) {
            $this->requestThrottle->hit('password-reset-request|' . $this->remoteAddr($request));
        }

        return JsonResponse::success(
            $this->service->requestCode((string) $payload['email']),
            PasswordResetService::REQUEST_MESSAGE
        );
    }

    /** Berhasil: password diganti, semua sesi akun berakhir, tanpa login otomatis. */
    public function confirm(Request $request): JsonResponse
    {
        $payload = (new PasswordResetConfirmRequest($request))->validate();

        if ($this->confirmThrottle !== null) {
            $this->confirmThrottle->hit('password-reset-confirm|' . $this->remoteAddr($request));
        }

        $this->service->confirm(
            (string) $payload['email'],
            (string) $payload['code'],
            (string) $payload['new_password']
        );

        return JsonResponse::success(['password_changed' => true], PasswordResetService::SUCCESS_MESSAGE);
    }

    private function remoteAddr(Request $request): string
    {
        $remoteAddr = $request->server('REMOTE_ADDR');

        return is_string($remoteAddr) && $remoteAddr !== '' ? $remoteAddr : 'unknown';
    }
}
