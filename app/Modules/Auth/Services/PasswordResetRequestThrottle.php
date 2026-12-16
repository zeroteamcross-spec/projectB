<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

/**
 * Membatasi permintaan kode lupa password, dihitung per alamat IP. Batas per
 * akun (jeda 60 detik, 5 kode per 24 jam) ada di PasswordResetService; batas
 * ini menahan satu pengirim yang mencoba banyak email sekaligus.
 */
class PasswordResetRequestThrottle extends LoginThrottle
{
    public function __construct()
    {
        parent::__construct(
            (string) config('auth.password_reset_request.path'),
            (int) config('auth.password_reset_request.max_attempts', 10),
            (int) config('auth.password_reset_request.window_seconds', 900)
        );
    }

    protected function limitMessage(int $waitSeconds): string
    {
        return sprintf(
            'Terlalu sering meminta kode dari perangkat ini. Coba lagi dalam %d menit.',
            max(1, (int) ceil($waitSeconds / 60))
        );
    }
}
