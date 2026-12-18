<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

use App\Core\Exceptions\ValidationException;
use App\Modules\MasterData\Services\MasterDataService;
use Throwable;

/**
 * Cara bayar yang dibuka Admin untuk tagihan paket (dan add-on paket):
 * master payments.subscription_destination, kolom payment_mode
 * ("both" | "manual" | "midtrans").
 */
final class SubscriptionPaymentMode
{
    public const MODES = ['both', 'manual', 'midtrans'];

    public static function current(MasterDataService $masterData): string
    {
        try {
            $master = $masterData->get('payments.subscription_destination');
            $candidate = strtolower(trim((string) ($master['data']['payment_mode'] ?? 'both')));
            if (in_array($candidate, self::MODES, true)) {
                return $candidate;
            }
        } catch (Throwable $exception) {
            // Master belum pernah disimpan: kedua metode tetap tersedia.
        }

        return 'both';
    }

    /**
     * Rekening tujuan transfer manual yang diatur Admin (master yang sama,
     * yang juga tampil di halaman bayar); null kalau nomor rekening kosong.
     *
     * @return array{bank_name: string, account_number: string, account_holder: string}|null
     */
    public static function destination(MasterDataService $masterData): ?array
    {
        try {
            $data = $masterData->get('payments.subscription_destination')['data'] ?? [];
        } catch (Throwable $exception) {
            return null;
        }
        $accountNumber = trim((string) ($data['account_number'] ?? ''));
        if ($accountNumber === '') {
            return null;
        }

        return [
            'bank_name' => trim((string) ($data['bank_name'] ?? '')),
            'account_number' => $accountNumber,
            'account_holder' => trim((string) ($data['account_holder'] ?? '')),
        ];
    }

    /** $method: "manual" atau "midtrans" (Virtual Account dan QRIS). */
    public static function ensureAllowed(MasterDataService $masterData, string $method): void
    {
        $mode = self::current($masterData);
        if ($mode === 'both' || $mode === $method) {
            return;
        }

        throw new ValidationException([
            'payment_method' => $mode === 'manual'
                ? 'Pembayaran Virtual Account dan QRIS sedang tidak tersedia. Gunakan transfer manual.'
                : 'Transfer manual sedang tidak tersedia. Gunakan Virtual Account atau QRIS.',
        ]);
    }
}
