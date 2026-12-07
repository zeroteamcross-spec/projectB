<?php

declare(strict_types=1);

/**
 * Pengiriman email lewat SMTP. Selama MAIL_HOST atau MAIL_FROM_ADDRESS kosong,
 * tidak ada email yang dikirim: setiap percobaan tetap dicatat di email_logs
 * dengan status `failed` beserta alasannya, dan alur bisnis pemanggilnya
 * (mis. registrasi showroom) tetap berhasil.
 */
return [
    'host' => (string) env('MAIL_HOST', ''),
    'port' => (int) env('MAIL_PORT', 587),
    // tls = STARTTLS (biasanya port 587), ssl = TLS langsung (port 465),
    // none = tanpa enkripsi (hanya untuk server lokal/pengujian).
    'encryption' => strtolower((string) env('MAIL_ENCRYPTION', 'tls')),
    'username' => (string) env('MAIL_USERNAME', ''),
    'password' => (string) env('MAIL_PASSWORD', ''),
    'from_address' => (string) env('MAIL_FROM_ADDRESS', ''),
    'from_name' => (string) env('MAIL_FROM_NAME', ''),
    'timeout' => (int) env('MAIL_TIMEOUT', 10),
    // Nama host yang diperkenalkan pada EHLO. Kosong = host dari APP_URL.
    'ehlo_domain' => (string) env('MAIL_EHLO_DOMAIN', ''),
];
