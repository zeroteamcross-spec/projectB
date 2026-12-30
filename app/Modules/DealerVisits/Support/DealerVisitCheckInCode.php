<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Support;

/**
 * Kode check-in Visit Dealer: isi QR di popup jadwal pembeli dan kode
 * cadangan yang diketik showroom. Sejak 2026-12-30 hanya angka (8 digit,
 * boleh diawali 0) supaya mudah diketik dari papan angka HP. Kode huruf
 * lama dianggap tidak berlaku dan diganti saat pembeli membuka jadwalnya.
 */
final class DealerVisitCheckInCode
{
    public const LENGTH = 8;

    public static function generate(): string
    {
        $code = '';
        for ($i = 0; $i < self::LENGTH; $i++) {
            $code .= (string) random_int(0, 9);
        }

        return $code;
    }

    /** " 1234-5678 " → "12345678"; null bila bukan kode check-in. */
    public static function normalize(string $input): ?string
    {
        $code = (string) preg_replace('/[\s\-]+/', '', trim($input));
        if (strlen($code) !== self::LENGTH || !ctype_digit($code)) {
            return null;
        }

        return $code;
    }

    public static function isValid(?string $code): bool
    {
        return $code !== null && self::normalize($code) === $code;
    }
}
