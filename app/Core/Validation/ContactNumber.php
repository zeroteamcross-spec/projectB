<?php

declare(strict_types=1);

namespace App\Core\Validation;

/**
 * Bentuk nomor telepon/WhatsApp dan nomor rekening yang masuk akal.
 *
 * Telepon: hanya angka, boleh diawali + dan dipisah spasi, tanda minus,
 * titik, atau kurung; 9-15 angka. Nomor kantor (mis. 021...) tetap boleh
 * karena WhatsApp Business bisa memakai nomor kantor.
 * Rekening: hanya angka, boleh dipisah spasi atau tanda minus; 5-20 angka.
 */
final class ContactNumber
{
    public const PHONE_MIN_DIGITS = 9;
    public const PHONE_MAX_DIGITS = 15;
    public const ACCOUNT_MIN_DIGITS = 5;
    public const ACCOUNT_MAX_DIGITS = 20;

    /** Pesan galat, atau null bila kosong atau sesuai. */
    public static function phoneError(string $label, $value): ?string
    {
        $text = trim((string) $value);
        if ($text === '') {
            return null;
        }

        if (preg_match('/^\+?[\d\s().-]+$/', $text) !== 1) {
            return $label . ' hanya boleh berisi angka.';
        }

        $digits = strlen((string) preg_replace('/\D/', '', $text));
        if ($digits < self::PHONE_MIN_DIGITS || $digits > self::PHONE_MAX_DIGITS) {
            return sprintf('%s harus %d-%d angka.', $label, self::PHONE_MIN_DIGITS, self::PHONE_MAX_DIGITS);
        }

        return null;
    }

    /** Pesan galat, atau null bila kosong atau sesuai. */
    public static function accountNumberError(string $label, $value): ?string
    {
        $text = trim((string) $value);
        if ($text === '') {
            return null;
        }

        if (preg_match('/^[\d\s-]+$/', $text) !== 1) {
            return $label . ' hanya boleh berisi angka.';
        }

        $digits = strlen((string) preg_replace('/\D/', '', $text));
        if ($digits < self::ACCOUNT_MIN_DIGITS || $digits > self::ACCOUNT_MAX_DIGITS) {
            return sprintf('%s harus %d-%d angka.', $label, self::ACCOUNT_MIN_DIGITS, self::ACCOUNT_MAX_DIGITS);
        }

        return null;
    }
}
