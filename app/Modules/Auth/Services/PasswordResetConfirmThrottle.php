<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

/**
 * Membatasi percobaan memasukkan kode lupa password, dihitung per alamat IP.
 * Tiap kode sendiri hanya boleh dicoba 5 kali (PasswordResetService); batas
 * ini menahan satu pengirim yang menebak kode banyak akun sekaligus.
 */
class PasswordResetConfirmThrottle extends LoginThrottle
{
    public function __construct()
    {
        parent::__construct(
            (string) config('auth.password_reset_confirm.path'),
            (int) config('auth.password_reset_confirm.max_attempts', 20),
            (int) config('auth.password_reset_confirm.window_seconds', 900)
        );
    }

    protected function limitMessage(int $waitSeconds): string
    {
        return sprintf(
            'Terlalu banyak percobaan dari perangkat ini. Coba lagi dalam %d menit.',
            max(1, (int) ceil($waitSeconds / 60))
        );
    }
}
