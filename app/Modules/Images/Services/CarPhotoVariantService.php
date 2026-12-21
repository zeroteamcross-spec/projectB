<?php

declare(strict_types=1);

namespace App\Modules\Images\Services;

use RuntimeException;

/**
 * Versi kecil foto mobil (A6 audit kecepatan 2026-12-18).
 *
 * Foto mobil disimpan dalam ukuran unggahan (sampai 1920 piksel atau lebih,
 * ratusan KB), padahal kartu katalog di HP hanya selebar sekitar 175 piksel.
 * Tampilan sekarang meminta /storage/uploads/cars/{id}/{file}?w=640 atau
 * ?w=1280. Versi itu dibuat sekali saat pertama diminta, disimpan di
 * storage/cache/car-photos/, lalu dipakai ulang. Foto lama ikut otomatis
 * tanpa perlu diproses ulang, dan foto asli tidak pernah diubah.
 *
 * Format WebP dipakai bila peramban menyatakan mendukungnya (header Accept),
 * selain itu JPEG. Bila versi kecil tidak bisa dibuat (foto JPEG/WebP yang
 * sudah lebih kecil dari ukuran yang diminta, terlalu besar untuk memori,
 * atau rusak), foto asli yang dikirim, jadi tampilan tidak pernah kosong
 * karena langkah ini. Foto tidak pernah diperbesar.
 */
final class CarPhotoVariantService
{
    /** Lebar yang boleh diminta; selain ini foto asli yang dikirim. */
    public const WIDTHS = [640, 1280];

    private const STORED_PATH = '~^cars/(\d+)/([A-Za-z0-9_-]+\.(?:jpe?g|png|webp))$~i';

    private const WEBP_QUALITY = 78;

    private const JPEG_QUALITY = 80;

    /** Batas piksel foto sumber: lebih dari ini foto asli yang dikirim. */
    private const MAX_SOURCE_PIXELS = 30000000;

    private string $cacheRoot;

    public function __construct(?string $cacheRoot = null)
    {
        $this->cacheRoot = rtrim($cacheRoot ?? base_path('storage/cache/car-photos'), '/\\');
    }

    public static function requestedWidth($value): ?int
    {
        // Persis "640" atau "1280": bentuk lain seperti "0640" ditolak, supaya
        // satu foto tidak punya banyak alamat untuk isi yang sama.
        if (! is_string($value) || ! in_array($value, array_map('strval', self::WIDTHS), true)) {
            return null;
        }

        return (int) $value;
    }

    public static function acceptsWebp(?string $acceptHeader): bool
    {
        return is_string($acceptHeader) && stripos($acceptHeader, 'image/webp') !== false;
    }

    public static function isCarPhoto(string $storedPath): bool
    {
        return preg_match(self::STORED_PATH, $storedPath) === 1;
    }

    /**
     * Berkas versi kecil untuk foto ini, dibuat bila belum ada.
     *
     * @return array{file: string, mime: string}|null null berarti kirim foto asli
     */
    public function variant(string $sourceFile, string $storedPath, int $width, bool $webp): ?array
    {
        if (! in_array($width, self::WIDTHS, true) || preg_match(self::STORED_PATH, $storedPath, $match) !== 1 || ! is_file($sourceFile)) {
            return null;
        }

        $info = @getimagesize($sourceFile);
        if (! is_array($info) || (int) $info[0] < 1 || (int) $info[1] < 1) {
            return null;
        }

        [$sourceWidth, $sourceHeight] = [(int) $info[0], (int) $info[1]];
        $type = (int) $info[2];
        if (! in_array($type, [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)
            || $sourceWidth * $sourceHeight > self::MAX_SOURCE_PIXELS) {
            return null;
        }

        $orientation = $type === IMAGETYPE_JPEG ? $this->exifOrientation($sourceFile) : 1;
        $turned = in_array($orientation, [5, 6, 7, 8], true);
        $shownWidth = $turned ? $sourceHeight : $sourceWidth;
        $shownHeight = $turned ? $sourceWidth : $sourceHeight;

        // Tidak diperbesar: foto yang sudah lebih kecil dikirim apa adanya,
        // kecuali PNG. Foto PNG berat walau kecil (548 piksel bisa 430 KB),
        // jadi diubah ke format ringan dengan lebar aslinya.
        if ($shownWidth <= $width && $type !== IMAGETYPE_PNG) {
            return null;
        }
        $targetWidth = min($width, $shownWidth);

        $useWebp = $webp && function_exists('imagewebp');
        $extension = $useWebp ? 'webp' : 'jpg';
        $target = $this->cacheRoot . DIRECTORY_SEPARATOR . 'cars' . DIRECTORY_SEPARATOR . $match[1]
            . DIRECTORY_SEPARATOR . $match[2] . '.w' . $width . '.' . $extension;
        $result = ['file' => $target, 'mime' => $useWebp ? 'image/webp' : 'image/jpeg'];

        if (is_file($target) && filemtime($target) >= filemtime($sourceFile)) {
            return $result;
        }

        if (! $this->hasMemoryFor($sourceWidth, $sourceHeight, $targetWidth, (int) round($shownHeight * $targetWidth / $shownWidth))) {
            return null;
        }

        $image = $this->load($sourceFile, $type);
        if ($image === null) {
            return null;
        }

        try {
            $image = $this->applyOrientation($image, $orientation);
            $height = max(1, (int) round(imagesy($image) * $targetWidth / imagesx($image)));
            $resized = imagecreatetruecolor($targetWidth, $height);
            if ($resized === false) {
                return null;
            }

            if ($useWebp) {
                imagealphablending($resized, false);
                imagesavealpha($resized, true);
                imagefill($resized, 0, 0, imagecolorallocatealpha($resized, 255, 255, 255, 127));
            } else {
                imagefill($resized, 0, 0, imagecolorallocate($resized, 255, 255, 255));
            }
            imagecopyresampled($resized, $image, 0, 0, 0, 0, $targetWidth, $height, imagesx($image), imagesy($image));

            $this->write($resized, $target, $useWebp);
            imagedestroy($resized);
        } finally {
            imagedestroy($image);
        }

        return is_file($target) ? $result : null;
    }

    /**
     * Menghapus semua versi kecil sebuah foto, mis. saat foto aslinya dibuang.
     * Menerima jalur simpan (cars/12/a.jpg) maupun alamatnya (/storage/uploads/cars/12/a.jpg).
     */
    public function forget(string $storedPath): int
    {
        $storedPath = (string) preg_replace('~^/?storage/uploads/~', '', str_replace('\\', '/', $storedPath));
        if (preg_match(self::STORED_PATH, $storedPath, $match) !== 1) {
            return 0;
        }

        $removed = 0;
        $folder = $this->cacheRoot . DIRECTORY_SEPARATOR . 'cars' . DIRECTORY_SEPARATOR . $match[1];
        foreach (self::WIDTHS as $width) {
            foreach (['webp', 'jpg'] as $extension) {
                $file = $folder . DIRECTORY_SEPARATOR . $match[2] . '.w' . $width . '.' . $extension;
                if (is_file($file) && unlink($file)) {
                    $removed++;
                }
            }
        }

        return $removed;
    }

    private function exifOrientation(string $file): int
    {
        if (! function_exists('exif_read_data')) {
            return 1;
        }

        $exif = @exif_read_data($file, 'IFD0');
        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;

        return $orientation >= 1 && $orientation <= 8 ? $orientation : 1;
    }

    /**
     * @param \GdImage $image
     * @return \GdImage
     */
    private function applyOrientation($image, int $orientation)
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
     * @return \GdImage|null
     */
    private function load(string $file, int $type)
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

    /**
     * @param \GdImage $image
     */
    private function write($image, string $target, bool $webp): void
    {
        $folder = dirname($target);
        if (! is_dir($folder) && ! @mkdir($folder, 0775, true) && ! is_dir($folder)) {
            throw new RuntimeException('Folder versi kecil foto tidak bisa dibuat.');
        }

        // Ditulis ke berkas sementara lalu dipindah, supaya dua permintaan
        // bersamaan tidak pernah mengirim berkas yang baru setengah jadi.
        $temporary = $target . '.' . bin2hex(random_bytes(4)) . '.tmp';
        $written = $webp
            ? imagewebp($image, $temporary, self::WEBP_QUALITY)
            : imagejpeg($image, $temporary, self::JPEG_QUALITY);

        if (! $written || ! @rename($temporary, $target)) {
            @unlink($temporary);
            throw new RuntimeException('Versi kecil foto tidak bisa disimpan.');
        }
    }

    private function hasMemoryFor(int $sourceWidth, int $sourceHeight, int $width, int $height): bool
    {
        // GD memakai sekitar 4 byte per piksel; foto yang diputar butuh salinan.
        $needed = (int) (($sourceWidth * $sourceHeight * 2 + $width * $height) * 5) + memory_get_usage();
        $limit = $this->bytes((string) ini_get('memory_limit'));
        if ($limit < 0 || $needed < $limit) {
            return true;
        }

        @ini_set('memory_limit', '256M');
        $limit = $this->bytes((string) ini_get('memory_limit'));

        return $limit < 0 || $needed < $limit;
    }

    private function bytes(string $value): int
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
