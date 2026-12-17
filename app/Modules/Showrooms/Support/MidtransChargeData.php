<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Data pembayaran dari respons charge Midtrans (Virtual Account atau QRIS),
 * dalam bentuk yang disimpan di kolom *_midtrans_payment_data dan dibaca
 * halaman (utils/subscriptionPaymentState.js). Dipakai tagihan paket
 * (ShowroomService) dan pembayaran add-on (ShowroomAddonService).
 */
final class MidtransChargeData
{
    public const QRIS = 'qris';

    public const VA_BANKS = ['bca', 'bni', 'bri', 'mandiri'];

    /** Kode QRIS dibayar saat itu juga dari HP; Virtual Account 24 jam. */
    public const QRIS_EXPIRY_MINUTES = 15;

    public const VA_EXPIRY_HOURS = 24;

    public static function virtualAccount(array $response): array
    {
        $data = [
            'va_number' => null,
            'bank' => null,
        ];

        if (isset($response['va_numbers'][0])) {
            $data['bank'] = $response['va_numbers'][0]['bank'] ?? null;
            $data['va_number'] = $response['va_numbers'][0]['va_number'] ?? null;
        }

        if (isset($response['permata_va_number'])) {
            $data['bank'] = 'permata';
            $data['va_number'] = $response['permata_va_number'];
        }

        return ['method' => 'va'] + $data;
    }

    /**
     * Kode QRIS: gambar QR (aksi generate-qr-code) dan isi QR mentahnya.
     * bank/va_number tetap ada (null) supaya bentuk datanya sama dengan
     * Virtual Account.
     */
    public static function qris(array $response): array
    {
        $qrCodeUrl = null;
        foreach (($response['actions'] ?? []) as $action) {
            if (($action['name'] ?? null) === 'generate-qr-code' && is_string($action['url'] ?? null) && trim($action['url']) !== '') {
                $qrCodeUrl = trim($action['url']);
                break;
            }
        }
        $qrString = is_string($response['qr_string'] ?? null) && trim($response['qr_string']) !== '' ? trim($response['qr_string']) : null;

        return [
            'method' => self::QRIS,
            'bank' => null,
            'va_number' => null,
            'qr_code_url' => $qrCodeUrl,
            'qr_string' => $qrString,
        ];
    }

    /** @param mixed $raw */
    public static function decode($raw): array
    {
        $decoded = is_string($raw) ? json_decode($raw, true) : null;

        return is_array($decoded) ? $decoded : [];
    }

    /**
     * Bagian payload charge yang berbeda antara QRIS dan Virtual Account,
     * beserta batas waktunya.
     *
     * @return array{0: array<string, mixed>, 1: string} [payload, expires_at]
     */
    public static function methodPayload(string $method, int $now): array
    {
        if ($method === self::QRIS) {
            return [[
                'payment_type' => 'qris',
                'custom_expiry' => [
                    'expiry_duration' => self::QRIS_EXPIRY_MINUTES,
                    'unit' => 'minute',
                ],
            ], date('Y-m-d H:i:s', $now + self::QRIS_EXPIRY_MINUTES * 60)];
        }

        return [[
            'payment_type' => 'bank_transfer',
            'bank_transfer' => ['bank' => $method],
            'custom_expiry' => [
                'expiry_duration' => self::VA_EXPIRY_HOURS,
                'unit' => 'hour',
            ],
        ], date('Y-m-d H:i:s', $now + self::VA_EXPIRY_HOURS * 3600)];
    }
}
