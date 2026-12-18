<?php

declare(strict_types=1);

return [
    'default_provider' => env('PAYMENT_DEFAULT_PROVIDER', 'midtrans'),
    // Dibungkus fungsi: berkas config dimuat dengan require di dalam config(),
    // jadi variabel bantu di sini tidak boleh bocor ke sana.
    'midtrans' => (static function (): array {
        $isProduction = (bool) env('MIDTRANS_IS_PRODUCTION', false);

        // Alamat Midtrans mengikuti MIDTRANS_IS_PRODUCTION. MIDTRANS_*_BASE_URL
        // hanya untuk menimpa; kosong dianggap tidak diisi.
        $url = static function (string $key, string $production, string $sandbox) use ($isProduction): string {
            $value = trim((string) env($key, ''));

            return $value !== '' ? $value : ($isProduction ? $production : $sandbox);
        };

        return [
            'server_key' => env('MIDTRANS_SERVER_KEY', ''),
            'client_key' => env('MIDTRANS_CLIENT_KEY', ''),
            'is_production' => $isProduction,
            'is_sanitized' => env('MIDTRANS_IS_SANITIZED', true),
            'is_3ds' => env('MIDTRANS_IS_3DS', true),
            'callback_url' => env('MIDTRANS_CALLBACK_URL', env('APP_URL', 'http://localhost:8000') . '/api/payments/midtrans/callbacks'),
            'verify_signature' => env('MIDTRANS_VERIFY_SIGNATURE', true),
            'snap_base_url' => $url('MIDTRANS_SNAP_BASE_URL', 'https://app.midtrans.com', 'https://app.sandbox.midtrans.com'),
            'core_api_base_url' => $url('MIDTRANS_CORE_API_BASE_URL', 'https://api.midtrans.com', 'https://api.sandbox.midtrans.com'),
        ];
    })(),
];
