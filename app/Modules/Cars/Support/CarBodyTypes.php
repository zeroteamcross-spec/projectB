<?php

declare(strict_types=1);

namespace App\Modules\Cars\Support;

/**
 * Jenis bodi mobil yang dipakai tombol filter katalog. Jenis disimpan admin
 * per model di master data `cars.brands` (field `body_type` pada model),
 * bukan per mobil -- semua mobil dengan merek+model yang sama ikut jenis
 * itu. Daftar yang sama ada di public/assets/js/core/carBodyTypes.js.
 */
final class CarBodyTypes
{
    public const OTHER = 'lainnya';

    public const LABELS = [
        'suv' => 'SUV',
        'mpv' => 'MPV',
        'hatchback' => 'Hatchback',
        'citycar' => 'City Car',
        'sedan' => 'Sedan',
        'pickup' => 'Pick-up',
        self::OTHER => 'Lainnya',
    ];

    public static function values(): array
    {
        return array_keys(self::LABELS);
    }

    /**
     * Nilai yang tidak dikenal (atau kosong) dianggap "lainnya", supaya
     * mobil yang modelnya belum diberi jenis tetap bisa ditemukan lewat
     * tombol Lainnya.
     */
    public static function normalize($value): string
    {
        $value = strtolower(trim((string) $value));

        return array_key_exists($value, self::LABELS) ? $value : self::OTHER;
    }
}
