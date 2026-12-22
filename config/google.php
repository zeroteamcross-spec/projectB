<?php

declare(strict_types=1);

$allowedDomains = array_values(array_filter(array_map(
    static fn (string $domain): string => strtolower(trim($domain)),
    explode(',', (string) env('GOOGLE_ALLOWED_DOMAINS', ''))
)));

/**
 * Host mana yang boleh memulai login Google, dan sebagai peran apa.
 *
 * Dibangun dari ROLE_HOST_* yang sama dengan penjaga domain di frontend, bukan
 * ditulis tetap. Sebelumnya daftarnya dipatok ke empat host garasi-mobil.com,
 * jadi begitu aplikasi pindah ke carlynk.id host-nya tidak ada di daftar dan
 * contextForHost() menolak dengan "Domain login tidak diizinkan." -- tanpa
 * petunjuk bahwa yang salah adalah daftarnya, bukan akun Google-nya.
 *
 * Host utama masuk sebagai buyer: itu peran pengunjung umum yang mendaftar
 * sendiri. Marketing juga boleh memakai Google, tapi hanya untuk akun yang
 * sudah dibuat showroom-nya (GoogleAuthService::resolveUser()). Alamat
 * callback host marketing harus terdaftar di Google Cloud Console, sama seperti
 * host showroom.
 */
$peranPerHost = [];

foreach ([
    'ROLE_HOST_DEFAULT' => 'buyer',
    'ROLE_HOST_BUYER' => 'buyer',
    'ROLE_HOST_ADMIN' => 'admin',
    'ROLE_HOST_SELLER' => 'seller',
    'ROLE_HOST_AFFILIATE' => 'affiliate_admin',
    // Mitra Carlynk mendaftar sendiri lewat Google di host ini. Alamat
    // callback-nya (https://<host>/api/auth/google/callback) juga harus
    // terdaftar di Google Cloud Console.
    'ROLE_HOST_MITRA' => 'partner',
] as $kunci => $peran) {
    $host = strtolower(trim((string) env($kunci, '')));

    if ($host === '' || isset($peranPerHost[$host])) {
        continue;
    }

    $peranPerHost[$host] = [
        'role' => $peran,
        'google_enabled' => true,
    ];
}

// Pemasangan yang belum menyetel ROLE_HOST_* sama sekali -- garasi-mobil.com
// termasuk -- tetap memakai daftar lamanya. Baris ini boleh dihapus begitu
// setiap pemasangan sudah punya ROLE_HOST_* di .env-nya.
if ($peranPerHost === []) {
    $peranPerHost = [
        'admin.garasi-mobil.com' => ['role' => 'admin', 'google_enabled' => true],
        'garasi-mobil.com' => ['role' => 'buyer', 'google_enabled' => true],
        'showroom.garasi-mobil.com' => ['role' => 'seller', 'google_enabled' => true],
        'marketing.garasi-mobil.com' => ['role' => 'affiliate_admin', 'google_enabled' => true],
    ];
}

return [
    'auth' => [
        'enabled' => env('GOOGLE_AUTH_ENABLED', false),
        'client_id' => env('GOOGLE_CLIENT_ID', ''),
        'client_secret' => env('GOOGLE_CLIENT_SECRET', ''),
        'redirect_uri' => env('GOOGLE_REDIRECT_URI', ''),
        'allowed_domains' => $allowedDomains,
        'hosts' => $peranPerHost,
        'broker' => [
            // Custom showroom domains cannot all be registered as a separate
            // Google OAuth redirect URI. They enter through one owned host,
            // then receive a one-time handoff back to their own domain.
            'enabled' => env('GOOGLE_AUTH_BROKER_ENABLED', true),
            'host' => env('GOOGLE_AUTH_BROKER_HOST', 'auth.carlynk.id'),
            'state_ttl_minutes' => env('GOOGLE_AUTH_BROKER_STATE_TTL_MINUTES', 15),
            'handoff_ttl_seconds' => env('GOOGLE_AUTH_BROKER_HANDOFF_TTL_SECONDS', 90),
        ],
        'state_cookie' => [
            'name' => 'google_oauth_state',
            'ttl_minutes' => 15,
            'secure' => env('AUTH_REMEMBER_SECURE', false),
            'same_site' => 'Lax',
        ],
        'completion_cookie' => [
            'name' => 'google_profile_completion',
            'ttl_minutes' => 60,
            'secure' => env('AUTH_REMEMBER_SECURE', false),
            'same_site' => 'Lax',
        ],
        // Pendaftaran Mitra Carlynk: data Google (bertanda tangan) dibawa ke
        // formulir data diri. Akunnya baru dibuat saat formulir dikirim.
        'partner_signup_cookie' => [
            'name' => 'partner_signup',
            'ttl_minutes' => 60,
            'secure' => env('AUTH_REMEMBER_SECURE', false),
            'same_site' => 'Lax',
        ],
    ],
];
