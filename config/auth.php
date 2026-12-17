<?php

declare(strict_types=1);

return [
    // Domain untuk semua cookie autentikasi. Kosong berarti host-only: cookie
    // yang diterbitkan carlynk.id tidak akan terbawa ke admin.carlynk.id, dan
    // adminnya diminta login lagi di subdomain. Isi ".carlynk.id" supaya sesi
    // dibagi -- termasuk saat impersonation melempar admin dari subdomain ke
    // domain utama.
    'cookie_domain' => env('AUTH_COOKIE_DOMAIN', ''),

    // Jeda setelah terlalu banyak password salah, dihitung per akun.
    'login_throttle' => [
        'path' => base_path('storage/cache/login-attempts'),
        'max_attempts' => 10,
        'lockout_seconds' => 900,
    ],

    // Pemeriksaan email saat mengetik di halaman Daftar Showroom, per alamat
    // IP (RegistrationEmailCheckThrottle).
    'registration_email_check' => [
        'path' => base_path('storage/cache/registration-email-checks'),
        'max_attempts' => 30,
        'window_seconds' => 600,
    ],

    // Lupa password pemilik showroom, per alamat IP: meminta kode
    // (PasswordResetRequestThrottle) dan memasukkan kode
    // (PasswordResetConfirmThrottle).
    'password_reset_request' => [
        'path' => base_path('storage/cache/password-reset-requests'),
        'max_attempts' => 10,
        'window_seconds' => 900,
    ],
    'password_reset_confirm' => [
        'path' => base_path('storage/cache/password-reset-confirms'),
        'max_attempts' => 20,
        'window_seconds' => 900,
    ],

    // Tombol "Verifikasi" email di formulir Daftar Showroom, per alamat IP:
    // meminta kode (RegistrationEmailCodeSendThrottle) dan memasukkan kode
    // (RegistrationEmailCodeConfirmThrottle).
    'registration_email_code_send' => [
        'path' => base_path('storage/cache/registration-email-code-sends'),
        'max_attempts' => 10,
        'window_seconds' => 900,
    ],
    'registration_email_code_confirm' => [
        'path' => base_path('storage/cache/registration-email-code-confirms'),
        'max_attempts' => 20,
        'window_seconds' => 900,
    ],

    'remember_cookie' => [
        'name' => 'remember_me',
        'ttl_days' => 365,
        'session_ttl_hours' => 12,
        'secure' => env('AUTH_REMEMBER_SECURE', false),
        'same_site' => env('AUTH_REMEMBER_SAME_SITE', 'Lax'),
    ],
    'impersonation_cookie' => [
        'name' => 'admin_impersonation',
        'ttl_hours' => 4,
        'secure' => env('AUTH_REMEMBER_SECURE', false),
        'same_site' => env('AUTH_REMEMBER_SAME_SITE', 'Lax'),
    ],
];
