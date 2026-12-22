<?php

declare(strict_types=1);

namespace App\Modules\Partners\Support;

/**
 * Kode Mitra Carlynk: bagian {kode} di link carlynk.id/?sub={kode}.
 *
 * Dipilih Mitra sendiri saat mendaftar dan tidak berubah sesudahnya, karena
 * link yang sudah dibagikan harus tetap bekerja. Huruf kecil, angka, dan
 * tanda hubung; diawali dan diakhiri huruf atau angka; 3-30 karakter.
 * Huruf besar diterima lalu dijadikan huruf kecil.
 *
 * Aturan yang sama ada di public/assets/js/modules/partner/services/partnerReferralCode.js.
 */
final class PartnerReferralCode
{
    public const MIN_LENGTH = 3;

    public const MAX_LENGTH = 30;

    public static function normalize($value): string
    {
        return strtolower(trim((string) $value));
    }

    /** Pesan galat, atau null bila kode sesuai. */
    public static function error(string $code): ?string
    {
        if ($code === '') {
            return 'Kode Mitra wajib diisi.';
        }

        $length = strlen($code);
        if ($length < self::MIN_LENGTH || $length > self::MAX_LENGTH) {
            return sprintf('Kode Mitra harus %d-%d karakter.', self::MIN_LENGTH, self::MAX_LENGTH);
        }

        if (preg_match('/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/', $code) !== 1 || strpos($code, '--') !== false) {
            return 'Kode Mitra hanya boleh huruf kecil, angka, dan tanda hubung (-), diawali dan diakhiri huruf atau angka.';
        }

        return null;
    }
}
