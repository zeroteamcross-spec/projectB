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
