<?php

declare(strict_types=1);

namespace App\Modules\Images\Services;

use App\Infrastructure\Storage\GdImageTools;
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
 * Audit buyer 2026-12-23 (D): foto mobil juga punya versi 320 piksel (kartu
 * katalog dan gambar kecil), dan banner slider (sliders/...) punya versi 960
 * piksel untuk kolom HP pembeli. Banner diunggah selebar 1600 piksel.
 *
 * Format WebP dipakai bila peramban menyatakan mendukungnya (header Accept),
 * selain itu JPEG. Bila versi kecil tidak bisa dibuat (foto JPEG/WebP yang
 * sudah lebih kecil dari ukuran yang diminta, terlalu besar untuk memori,
 * atau rusak), foto asli yang dikirim, jadi tampilan tidak pernah kosong
 * karena langkah ini. Foto tidak pernah diperbesar.
 */
final class CarPhotoVariantService
{
    /** Lebar foto mobil yang boleh diminta; selain ini foto asli yang dikirim. */
    public const WIDTHS = [320, 640, 1280];

    /** Lebar banner slider yang boleh diminta. */
    public const SLIDER_WIDTHS = [960];

    /** Semua lebar yang dikenal; dicek index.php sebelum kode aplikasi dimuat. */
    public const ALL_WIDTHS = [320, 640, 960, 1280];

    private const STORED_PATH = '~^cars/(\d+)/([A-Za-z0-9_-]+\.(?:jpe?g|png|webp))$~i';

    /** Banner admin (sliders/a.webp) dan banner showroom (sliders/showrooms/3/a.webp). */
    private const SLIDER_PATH = '~^sliders/(?:showrooms/(\d+)/)?([A-Za-z0-9_-]+\.(?:jpe?g|png|webp))$~i';

    /** Gambar Upload Inspeksi (inspections/cars/12/a.webp): lebarnya sama dengan foto mobil. */
    private const INSPECTION_PATH = '~^inspections/cars/(\d+)/([A-Za-z0-9_-]+\.(?:jpe?g|png|webp))$~i';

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
        // Persis salah satu lebar yang dikenal: bentuk lain seperti "0640"
        // ditolak, supaya satu foto tidak punya banyak alamat untuk isi yang sama.
        if (! is_string($value) || ! in_array($value, array_map('strval', self::ALL_WIDTHS), true)) {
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

    public static function isSliderImage(string $storedPath): bool
    {
        return preg_match(self::SLIDER_PATH, $storedPath) === 1;
    }

    /**
     * Lebar yang boleh dan folder cache untuk jalur simpan ini.
     *
     * @return array{widths: int[], folder: string, file: string}|null null berarti bukan foto yang punya versi kecil
     */
    private function kindOf(string $storedPath): ?array
    {
        if (preg_match(self::STORED_PATH, $storedPath, $match) === 1) {
            return [
                'widths' => self::WIDTHS,
                'folder' => $this->cacheRoot . DIRECTORY_SEPARATOR . 'cars' . DIRECTORY_SEPARATOR . $match[1],
                'file' => $match[2],
            ];
        }
        if (preg_match(self::SLIDER_PATH, $storedPath, $match) === 1) {
            $folder = $this->cacheRoot . DIRECTORY_SEPARATOR . 'sliders';
            if ($match[1] !== '') {
                $folder .= DIRECTORY_SEPARATOR . 'showrooms' . DIRECTORY_SEPARATOR . $match[1];
            }

            return ['widths' => self::SLIDER_WIDTHS, 'folder' => $folder, 'file' => $match[2]];
        }
        if (preg_match(self::INSPECTION_PATH, $storedPath, $match) === 1) {
            return [
                'widths' => self::WIDTHS,
                'folder' => $this->cacheRoot . DIRECTORY_SEPARATOR . 'inspections' . DIRECTORY_SEPARATOR . $match[1],
                'file' => $match[2],
            ];
        }

        return null;
    }

    /**
     * Berkas versi kecil untuk foto ini, dibuat bila belum ada.
     *
     * @return array{file: string, mime: string}|null null berarti kirim foto asli
     */
    public function variant(string $sourceFile, string $storedPath, int $width, bool $webp): ?array
    {
        $kind = $this->kindOf($storedPath);
        if ($kind === null || ! in_array($width, $kind['widths'], true) || ! is_file($sourceFile)) {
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

        $orientation = $type === IMAGETYPE_JPEG ? GdImageTools::exifOrientation($sourceFile) : 1;
        $turned = GdImageTools::swapsSides($orientation);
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
        $target = $kind['folder'] . DIRECTORY_SEPARATOR . $kind['file'] . '.w' . $width . '.' . $extension;
        $result = ['file' => $target, 'mime' => $useWebp ? 'image/webp' : 'image/jpeg'];

        if (is_file($target) && filemtime($target) >= filemtime($sourceFile)) {
            return $result;
        }

        // Foto yang diputar butuh salinan, jadi sumbernya dihitung dua kali.
        $targetHeight = (int) round($shownHeight * $targetWidth / $shownWidth);
        if (! GdImageTools::hasMemoryForPixels($sourceWidth * $sourceHeight * 2 + $targetWidth * $targetHeight)) {
            return null;
        }

        $image = GdImageTools::load($sourceFile, $type);
        if ($image === null) {
            return null;
        }

        try {
            $image = GdImageTools::applyOrientation($image, $orientation);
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
        $kind = $this->kindOf($storedPath);
        if ($kind === null) {
            return 0;
        }

        $removed = 0;
        foreach ($kind['widths'] as $width) {
            foreach (['webp', 'jpg'] as $extension) {
                $file = $kind['folder'] . DIRECTORY_SEPARATOR . $kind['file'] . '.w' . $width . '.' . $extension;
                if (is_file($file) && unlink($file)) {
                    $removed++;
                }
            }
        }

        return $removed;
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
}
