<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Support;

/**
 * Kode check-in Visit Dealer: isi QR di popup jadwal pembeli dan kode
 * cadangan yang diketik showroom. Tanpa huruf/angka yang mudah tertukar
 * (0/O, 1/I/L, 2/Z, 5/S, 8/B).
 */
final class DealerVisitCheckInCode
{
    public const ALPHABET = 'ACDEFGHJKMNPQRTUVWXY34679';

    public const LENGTH = 8;

    public static function generate(): string
    {
        $code = '';
        $last = strlen(self::ALPHABET) - 1;
        for ($i = 0; $i < self::LENGTH; $i++) {
            $code .= self::ALPHABET[random_int(0, $last)];
        }

        return $code;
    }

    /** "acdf-ghjk " → "ACDFGHJK"; null bila bukan kode check-in. */
    public static function normalize(string $input): ?string
    {
        $code = strtoupper((string) preg_replace('/[\s\-]+/', '', trim($input)));
        if (strlen($code) !== self::LENGTH || strspn($code, self::ALPHABET) !== self::LENGTH) {
            return null;
        }

        return $code;
    }
}
