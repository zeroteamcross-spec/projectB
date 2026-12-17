<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

/**
 * Membatasi percobaan memasukkan kode verifikasi email pendaftaran, dihitung
 * per alamat IP. Tiap kode sendiri hanya boleh dicoba 5 kali
 * (RegistrationEmailVerificationService); batas ini menahan satu pengirim yang
 * menebak kode untuk banyak email sekaligus.
 */
class RegistrationEmailCodeConfirmThrottle extends LoginThrottle
{
    public function __construct()
    {
        parent::__construct(
            (string) config('auth.registration_email_code_confirm.path'),
            (int) config('auth.registration_email_code_confirm.max_attempts', 20),
            (int) config('auth.registration_email_code_confirm.window_seconds', 900)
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
