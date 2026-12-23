<?php

declare(strict_types=1);

namespace App\Modules\Cars\Support;

/**
 * Pratinjau tautan halaman mobil (audit buyer 2026-12-23, G). Tautan
 * /{showroom}/cars/{id} yang dibagikan (WhatsApp dsb.) dulu hanya menampilkan
 * nama dan ikon showroom. Sekarang judulnya nama mobil dan harganya,
 * keterangannya tahun, kilometer, transmisi, dan lokasi, gambarnya foto
 * sampul mobil, dan judul tab memuat nama mobil.
 *
 * Hanya mobil yang memang terbuka untuk publik (published atau view_sold,
 * CarPolicy::canView) dan milik showroom di alamat itu; selain itu pratinjau
 * showroom biasa yang dipakai.
 */
final class CarShareMetadata
{
    private const CAR_PATH = '~^/[^/]+(?:/[^/]+)?/cars/(\d+)$~';

    private const CAR_PHOTO = '~^/storage/uploads/cars/\d+/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$~i';

    /** Lebar foto pratinjau: ringan untuk aplikasi chat, cukup tajam. */
    public const IMAGE_WIDTH = 640;

    /** Id mobil dari /{showroom}/cars/{id} atau /{showroom}/{marketing}/cars/{id}. */
    public static function carIdFromPath(string $path): ?int
    {
        if (preg_match(self::CAR_PATH, $path, $match) !== 1) {
            return null;
        }
        $id = (int) $match[1];

        return $id > 0 ? $id : null;
    }

    /**
     * Mobil ini boleh dipratinjau di alamat showroom itu.
     *
     * @param array<string, mixed> $car     baris CarRepository::findById()
     * @param array<string, mixed> $showroom baris ShowroomRepository::findPublicContextBySlug()
     */
    public static function belongsTo(array $car, array $showroom, bool $viaMarketing): bool
    {
        if (! in_array($car['listing_status'] ?? null, ['published', 'view_sold'], true)) {
            return false;
        }

        // Katalog marketing berlaku untuk semua cabang satu akun; katalog
        // showroom per cabang (sama dengan publicCatalogService di frontend).
        return $viaMarketing
            ? (int) ($car['seller_user_id'] ?? 0) > 0 && (int) $car['seller_user_id'] === (int) ($showroom['user_id'] ?? 0)
            : (int) ($car['showroom_id'] ?? 0) > 0 && (int) $car['showroom_id'] === (int) ($showroom['id'] ?? 0);
    }

    /**
     * @param array<string, mixed> $car
     * @return array{tab_title: string, share_title: string, share_description: string, share_image_url: string}
     */
    public static function fromCar(array $car, string $showroomTitle): array
    {
        $name = self::carName($car);
        $sold = ($car['listing_status'] ?? null) === 'view_sold';
        $price = $sold ? 'Terjual' : self::priceText($car);
        $showroomTitle = trim($showroomTitle);

        return [
            'tab_title' => $showroomTitle !== '' ? $name . ' | ' . $showroomTitle : $name,
            'share_title' => $price !== '' ? $name . ' – ' . $price : $name,
            'share_description' => self::summary($car),
            'share_image_url' => self::imageUrl((string) ($car['car_cover_image'] ?? '')),
        ];
    }

    /** Sama dengan carName() di publicMobileCarDetail.js. */
    public static function carName(array $car): string
    {
        $parts = array_filter(array_map(
            static fn ($part): string => trim((string) $part),
            [$car['brand_name'] ?? '', $car['model_name'] ?? '', $car['sub_model_name'] ?? '']
        ), static fn (string $part): bool => $part !== '');

        return $parts !== [] ? implode(' ', $parts) : 'Mobil pilihan';
    }

    /** Sama dengan priceText() di publicMobileCarDetail.js: "Rp199.000.000". */
    public static function priceText(array $car): string
    {
        $cash = (float) ($car['price_cash'] ?? 0);
        $discount = (float) ($car['price_discount'] ?? 0);
        $value = $discount > 0 && $discount < $cash ? $discount : ($cash > 0 ? $cash : (float) ($car['price_credit'] ?? 0));

        return $value > 0 ? 'Rp' . number_format($value, 0, ',', '.') : '';
    }

    /** "2019 · 81.100 km · Automatic · Jakarta Selatan" */
    public static function summary(array $car): string
    {
        $parts = [];
        if (preg_match('/^(\d{4})/', (string) ($car['registration_date'] ?? ''), $year) === 1) {
            $parts[] = $year[1];
        }
        if (is_numeric($car['mileage_km'] ?? null) && (float) $car['mileage_km'] > 0) {
            $parts[] = number_format((float) $car['mileage_km'], 0, ',', '.') . ' km';
        }
        $transmission = self::transmissionLabel((string) ($car['transmission'] ?? ''));
        if ($transmission !== '') {
            $parts[] = $transmission;
        }
        $location = trim((string) ($car['location_name'] ?? ''));
        if ($location !== '') {
            $parts[] = $location;
        }

        return implode(' · ', $parts);
    }

    /** Sama dengan utils/transmissionLabel.js. */
    public static function transmissionLabel(string $value): string
    {
        $key = strtolower(trim($value));
        $labels = ['automatic' => 'Automatic', 'manual' => 'Manual', 'cvt' => 'CVT', 'amt' => 'AMT', 'dct' => 'DCT'];

        return $labels[$key] ?? ($key !== '' ? strtoupper($key) : '');
    }

    /** Foto sampul dalam versi kecil; alamat lain tidak dipakai. */
    public static function imageUrl(string $coverPath): string
    {
        $coverPath = trim($coverPath);

        return preg_match(self::CAR_PHOTO, $coverPath) === 1 ? $coverPath . '?w=' . self::IMAGE_WIDTH : '';
    }
}
