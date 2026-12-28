<?php

declare(strict_types=1);

namespace App\Modules\Auth\Controllers;

use App\Core\Controller;
use App\Core\JsonResponse;
use App\Core\Request;
use App\Modules\Auth\Requests\RegistrationEmailCodeConfirmRequest;
use App\Modules\Auth\Requests\RegistrationEmailCodeSendRequest;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\RegistrationEmailCodeConfirmThrottle;
use App\Modules\Auth\Services\RegistrationEmailCodeSendThrottle;
use App\Modules\Email\Services\RegistrationEmailCodeEmailService;

/**
 * Tombol "Verifikasi" di kolom Email formulir Daftar Showroom (publik, tanpa
 * sesi): kirim kode ke email, lalu tukar kodenya dengan token verifikasi yang
 * dibawa saat mendaftar. Kedua endpoint dibatasi per alamat IP: REMOTE_ADDR
 * saja, karena X-Forwarded-For bisa diisi bebas oleh pengirim.
 */
class RegistrationEmailController extends Controller
{
    private AuthService $service;

    private ?RegistrationEmailCodeSendThrottle $sendThrottle;

    private ?RegistrationEmailCodeConfirmThrottle $confirmThrottle;

    public function __construct(
        AuthService $service,
        ?RegistrationEmailCodeSendThrottle $sendThrottle = null,
        ?RegistrationEmailCodeConfirmThrottle $confirmThrottle = null
    ) {
        parent::__construct();

        $this->service = $service;
        $this->sendThrottle = $sendThrottle;
        $this->confirmThrottle = $confirmThrottle;
    }

    public function send(Request $request): JsonResponse
    {
        $payload = (new RegistrationEmailCodeSendRequest($request))->validate();

        if ($this->sendThrottle !== null) {
            $this->sendThrottle->hit('registration-email-code-send|' . $this->remoteAddr($request));
        }

        $reuse = in_array($payload['reuse_valid_code'] ?? false, [true, 1, '1'], true);
        $purpose = ($payload['purpose'] ?? null) === RegistrationEmailCodeEmailService::PURPOSE_MARKETING
            ? RegistrationEmailCodeEmailService::PURPOSE_MARKETING
            : RegistrationEmailCodeEmailService::PURPOSE_SHOWROOM;
        $result = $this->service->sendRegistrationEmailCode((string) $payload['email'], $reuse, $purpose);

        if (($result['reused'] ?? false) === true) {
            $message = 'Kode verifikasi sebelumnya masih berlaku. Masukkan kode dari email Anda.';
        } elseif (($result['sent'] ?? false) === true) {
            $message = 'Kode verifikasi sudah dikirim ke email Anda.';
        } else {
            $message = 'Kode sudah dibuat, tetapi emailnya belum berhasil dikirim. Coba kirim ulang sebentar lagi.';
        }

        return JsonResponse::success(['email_verification' => $result], $message);
    }

    public function confirm(Request $request): JsonResponse
    {
        $payload = (new RegistrationEmailCodeConfirmRequest($request))->validate();

        if ($this->confirmThrottle !== null) {
            $this->confirmThrottle->hit('registration-email-code-confirm|' . $this->remoteAddr($request));
        }

        return JsonResponse::success(
            ['email_verification' => $this->service->confirmRegistrationEmailCode((string) $payload['email'], (string) $payload['code'])],
            'Email berhasil diverifikasi.'
        );
    }

    private function remoteAddr(Request $request): string
    {
        $remoteAddr = $request->server('REMOTE_ADDR');

        return is_string($remoteAddr) && $remoteAddr !== '' ? $remoteAddr : 'unknown';
    }
}
