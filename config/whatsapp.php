<?php

declare(strict_types=1);

/**
 * WA Gateway: WAHA (WhatsApp HTTP API) di Docker server ini, hanya bisa
 * dihubungi dari server sendiri (http://127.0.0.1:3100). Kunci API asli
 * ada di .env; WAHA sendiri hanya menyimpan sha512-nya. Kosong = WA Gateway
 * belum disiapkan (halaman WA Gateway memberi tahu pemilik showroom).
 */
return [
    'waha' => [
        'base_url' => rtrim((string) env('WAHA_BASE_URL', ''), '/'),
        'api_key' => (string) env('WAHA_API_KEY', ''),
        'timeout' => (int) env('WAHA_TIMEOUT', 15),
    ],
];
