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

    /**
     * Mandiri tidak dibuat lewat bank_transfer: untuk "bank" => "mandiri"
     * Midtrans membuat VA Permata (dicek di sandbox 2026-12-18). Mandiri Bill
     * Payment (payment_type echannel) memberi kode perusahaan (biller_code)
     * dan kode pembayaran (bill_key), yang dibayar lewat menu Mandiri.
     */
    public const MANDIRI = 'mandiri';

    public static function virtualAccount(array $response): array
    {
        $data = [
            'va_number' => null,
            'bank' => null,
        ];

        $billKey = trim((string) ($response['bill_key'] ?? ''));
        if ($billKey !== '') {
            return ['method' => 'va', 'bank' => self::MANDIRI, 'va_number' => null, 'bill_key' => $billKey, 'biller_code' => trim((string) ($response['biller_code'] ?? '')) ?: null];
        }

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

    /**
     * Baris email untuk Virtual Account yang menunggu dibayar: nomor VA, atau
     * kode perusahaan dan kode pembayaran untuk Mandiri.
     *
     * @return array<string, string>
     */
    public static function instructionRows(array $data, string $missingText): array
    {
        $bank = strtoupper(trim((string) ($data['bank'] ?? ''))) ?: '-';
        $billKey = trim((string) ($data['bill_key'] ?? ''));
        if ($billKey !== '') {
            return [
                'Bank' => $bank,
                'Kode perusahaan' => trim((string) ($data['biller_code'] ?? '')) ?: '-',
                'Kode pembayaran' => $billKey,
            ];
        }

        return [
            'Bank' => $bank,
            'Nomor Virtual Account' => trim((string) ($data['va_number'] ?? '')) ?: $missingText,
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

        $expiry = [
            'expiry_duration' => self::VA_EXPIRY_HOURS,
            'unit' => 'hour',
        ];
        if ($method === self::MANDIRI) {
            // bill_info1 paling panjang 10 huruf, bill_info2 30 huruf.
            return [[
                'payment_type' => 'echannel',
                'echannel' => ['bill_info1' => 'Pembayaran', 'bill_info2' => 'Tagihan Carlynk'],
                'custom_expiry' => $expiry,
            ], date('Y-m-d H:i:s', $now + self::VA_EXPIRY_HOURS * 3600)];
        }

        return [[
            'payment_type' => 'bank_transfer',
            'bank_transfer' => ['bank' => $method],
            'custom_expiry' => $expiry,
        ], date('Y-m-d H:i:s', $now + self::VA_EXPIRY_HOURS * 3600)];
    }
}
