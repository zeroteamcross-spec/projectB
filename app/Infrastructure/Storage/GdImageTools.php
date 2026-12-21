<?php

declare(strict_types=1);

namespace App\Infrastructure\Storage;

/**
 * Langkah GD yang dipakai bersama oleh versi kecil foto mobil
 * (CarPhotoVariantService) dan penyimpanan unggahan sebagai WebP (WebpUpload).
 */
final class GdImageTools
{
    /**
     * @return \GdImage|null
     */
    public static function load(string $file, int $type)
    {
        $image = null;
        if ($type === IMAGETYPE_JPEG) {
            $image = @imagecreatefromjpeg($file);
        } elseif ($type === IMAGETYPE_PNG) {
            $image = @imagecreatefrompng($file);
        } elseif ($type === IMAGETYPE_WEBP && function_exists('imagecreatefromwebp')) {
            $image = @imagecreatefromwebp($file);
        }

        return $image === false ? null : $image;
    }

    public static function exifOrientation(string $file): int
    {
        if (! function_exists('exif_read_data')) {
            return 1;
        }

        $exif = @exif_read_data($file, 'IFD0');
        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;

        return $orientation >= 1 && $orientation <= 8 ? $orientation : 1;
    }

    /** Arah foto 5 sampai 8 berarti lebar dan tinggi yang tampil tertukar. */
    public static function swapsSides(int $orientation): bool
    {
        return in_array($orientation, [5, 6, 7, 8], true);
    }

    /**
     * @param \GdImage $image
     * @return \GdImage
     */
    public static function applyOrientation($image, int $orientation)
    {
        $rotate = [3 => 180, 4 => 180, 5 => 270, 6 => 270, 7 => 90, 8 => 90][$orientation] ?? 0;
        if ($rotate !== 0) {
            $rotated = imagerotate($image, $rotate, 0);
            if ($rotated !== false) {
                imagedestroy($image);
                $image = $rotated;
            }
        }

        if (in_array($orientation, [2, 4, 5, 7], true)) {
            imageflip($image, IMG_FLIP_HORIZONTAL);
        }

        return $image;
    }

    /**
     * Cukup memori untuk sekian piksel gambar GD sekaligus? Bila belum, batas
     * memori dinaikkan ke 256M sekali, lalu dihitung lagi.
     */
    public static function hasMemoryForPixels(int $pixels): bool
    {
        // GD memakai sekitar 4 byte per piksel, ditambah sedikit cadangan.
        $needed = $pixels * 5 + memory_get_usage();
        $limit = self::bytes((string) ini_get('memory_limit'));
        if ($limit < 0 || $needed < $limit) {
            return true;
        }

        @ini_set('memory_limit', '256M');
        $limit = self::bytes((string) ini_get('memory_limit'));

        return $limit < 0 || $needed < $limit;
    }

    private static function bytes(string $value): int
    {
        $value = trim($value);
        if ($value === '' || $value === '-1') {
            return -1;
        }

        $number = (int) $value;
        $unit = strtolower(substr($value, -1));

        return $unit === 'g' ? $number * 1073741824 : ($unit === 'm' ? $number * 1048576 : ($unit === 'k' ? $number * 1024 : $number));
    }
}
