<?php

declare(strict_types=1);

namespace App\Modules\Transactions\Policies;

use App\Core\Exceptions\ValidationException;

final class TransactionPaymentModePolicy
{
    private const MODES = ['manual', 'midtrans', 'both'];

    /**
     * Metode untuk booking baru, sama dengan pembayaran showroom: Virtual
     * Account BCA, BNI, BRI, Mandiri, QRIS, dan transfer manual. GoPay tidak
     * lagi ditawarkan (2026-12-18); transaksi GoPay lama tetap tampil.
     */
    public const PAYMENT_METHODS = ['bca_va', 'bni_va', 'bri_va', 'mandiri_va', 'qris', 'manual_transfer'];

    public static function normalizeMode($value): string
    {
        $mode = strtolower(trim((string) ($value ?? 'both')));

        return in_array($mode, self::MODES, true) ? $mode : 'both';
    }

    public static function allows(string $mode, string $paymentMethod): bool
    {
        $mode = self::normalizeMode($mode);
        if (! in_array($paymentMethod, self::PAYMENT_METHODS, true)) {
            return false;
        }

        if ($mode === 'both') {
            return true;
        }

        $isManualTransfer = $paymentMethod === 'manual_transfer';

        return $mode === 'manual' ? $isManualTransfer : ! $isManualTransfer;
    }

    public static function assertAllowed(string $mode, string $paymentMethod): void
    {
        $mode = self::normalizeMode($mode);
        if (self::allows($mode, $paymentMethod)) {
            return;
        }

        if (! in_array($paymentMethod, self::PAYMENT_METHODS, true)) {
            throw new ValidationException([
                'payment_method' => 'Metode pembayaran ini tidak tersedia. Pilih Virtual Account, QRIS, atau transfer manual.',
            ]);
        }

        throw new ValidationException([
            'payment_method' => $mode === 'manual'
                ? 'Pembayaran otomatis tidak tersedia sesuai pengaturan Master Pembayaran. Gunakan transfer manual.'
                : 'Transfer manual tidak tersedia sesuai pengaturan Master Pembayaran. Gunakan pembayaran otomatis.',
        ]);
    }
}
