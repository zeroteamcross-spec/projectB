<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

/**
 * Membatasi pemeriksaan "email ini sudah terdaftar atau belum" di halaman
 * Daftar Showroom, dihitung per alamat IP. Hasil pemeriksaan yang sama juga
 * muncul saat formulir dikirim, jadi batas ini hanya menahan pengecekan
 * massal daftar email, bukan pendaftar yang sedang mengetik.
 */
class RegistrationEmailCheckThrottle extends LoginThrottle
{
    public function __construct()
    {
        parent::__construct(
            (string) config('auth.registration_email_check.path'),
            (int) config('auth.registration_email_check.max_attempts', 30),
            (int) config('auth.registration_email_check.window_seconds', 600)
        );
    }

    protected function limitMessage(int $waitSeconds): string
    {
        return 'Email belum bisa diperiksa sekarang. Email akan diperiksa lagi saat formulir dikirim.';
    }
}
