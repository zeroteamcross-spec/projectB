<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

/**
 * Membatasi permintaan kode verifikasi email dari formulir Daftar Showroom,
 * dihitung per alamat IP. Batas per email (jeda 60 detik, 5 kode per 24 jam)
 * ada di RegistrationEmailVerificationService; batas ini menahan satu pengirim
 * yang mengirim kode ke banyak email sekaligus.
 */
class RegistrationEmailCodeSendThrottle extends LoginThrottle
{
    public function __construct()
    {
        parent::__construct(
            (string) config('auth.registration_email_code_send.path'),
            (int) config('auth.registration_email_code_send.max_attempts', 10),
            (int) config('auth.registration_email_code_send.window_seconds', 900)
        );
    }

    protected function limitMessage(int $waitSeconds): string
    {
        return sprintf(
            'Terlalu sering meminta kode verifikasi dari perangkat ini. Coba lagi dalam %d menit.',
            max(1, (int) ceil($waitSeconds / 60))
        );
    }
}
