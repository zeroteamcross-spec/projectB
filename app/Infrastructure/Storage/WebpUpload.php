<?php

declare(strict_types=1);

namespace App\Infrastructure\Storage;

use Throwable;

/**
 * Gambar yang diunggah disimpan sebagai .webp (21 Desember 2026).
 *
 * Dipakai untuk foto mobil (termasuk hasil crop), banner, foto profil, dan
 * bukti transfer, tepat sebelum berkasnya disimpan. Hanya unggahan baru;
 * berkas lama tidak disentuh. Logo dan ikon tidak lewat sini, karena dipakai
 * juga sebagai ikon di layar HP dan gambar pratinjau link.
 *
 * - JPG dan PNG diubah ke WebP. Arah foto dari HP dibetulkan dulu, dan data
 *   tersembunyi di foto (termasuk lokasi GPS) tidak ikut.
 * - Bukti transfer: PNG (biasanya tangkapan layar) diubah tanpa mengurangi
 *   mutu sama sekali, JPG dengan mutu tinggi, supaya tulisannya tetap tajam.
 * - Berkas WebP, PDF, dan jenis lain dibiarkan apa adanya.
 * - Bila pengubahan tidak bisa (gambar rusak, terlalu besar untuk memori,
 *   server tanpa WebP), berkas aslinya yang disimpan, jadi unggahan tidak
 *   pernah gagal karena langkah ini.
 */
final class WebpUpload
{
    /** Foto mobil, banner, foto profil. */
    public const PHOTO = 'photo';

    /** Bukti transfer. */
    public const PROOF = 'proof';

    public const MIME_TYPE = 'image/webp';

    private const PHOTO_QUALITY = 82;

    private const PROOF_QUALITY = 90;

    /** Sama dengan batas versi kecil foto mobil: lebih dari ini berkas asli yang disimpan. */
    private const MAX_PIXELS = 30000000;

    /**
     * @param array $file berkas unggahan (bentuk $_FILES) yang sudah lolos pemeriksaan
     * @param string|null $mimeType jenis berkas yang sudah diperiksa, dikembalikan bila tidak diubah
     * @return array{file: array, mime_type: string|null, converted: bool}
     */
    public static function convert(array $file, ?string $mimeType = null, string $profile = self::PHOTO): array
    {
        $unchanged = ['file' => $file, 'mime_type' => $mimeType, 'converted' => false];
        $source = (string) ($file['tmp_name'] ?? '');

        if (! function_exists('imagewebp') || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK
            || $source === '' || ! is_file($source)) {
            return $unchanged;
        }

        $info = @getimagesize($source);
        if (! is_array($info)) {
            return $unchanged;
        }

        [$width, $height, $type] = [(int) $info[0], (int) $info[1], (int) $info[2]];
        if (! in_array($type, [IMAGETYPE_JPEG, IMAGETYPE_PNG], true) || $width < 1 || $height < 1
            || $width * $height > self::MAX_PIXELS
            // Gambar asli, salinan saat diputar atau diubah ke warna penuh.
            || ! GdImageTools::hasMemoryForPixels($width * $height * 2)) {
            return $unchanged;
        }

        $target = null;
        try {
            $target = self::write($source, $type, $profile);
        } catch (Throwable $exception) {
            error_log('Gambar unggahan tidak bisa diubah ke WebP: ' . $exception->getMessage());
        }

        if ($target === null) {
            return $unchanged;
        }

        $name = pathinfo((string) ($file['name'] ?? ''), PATHINFO_FILENAME);

        return [
            'file' => [
                'name' => ($name !== '' ? $name : 'gambar') . '.webp',
                'type' => self::MIME_TYPE,
                'tmp_name' => $target,
                'error' => UPLOAD_ERR_OK,
                'size' => (int) filesize($target),
            ],
            'mime_type' => self::MIME_TYPE,
            'converted' => true,
        ];
    }

    /** Jalur berkas WebP sementara, atau null bila gambarnya tidak bisa dibaca atau ditulis. */
    private static function write(string $source, int $type, string $profile): ?string
    {
        $image = GdImageTools::load($source, $type);
        if ($image === null) {
            return null;
        }

        $target = null;
        try {
            if ($type === IMAGETYPE_JPEG) {
                $image = GdImageTools::applyOrientation($image, GdImageTools::exifOrientation($source));
            }

            // WebP hanya bisa ditulis dari gambar warna penuh; PNG berpalet diubah dulu.
            if (! imageistruecolor($image) && ! imagepalettetotruecolor($image)) {
                return null;
            }
            if ($type === IMAGETYPE_PNG) {
                imagealphablending($image, false);
                imagesavealpha($image, true);
            }

            $temporary = @tempnam(dirname($source), 'webp');
            if ($temporary === false) {
                $temporary = @tempnam(sys_get_temp_dir(), 'webp');
            }
            if ($temporary === false) {
                return null;
            }
            // Dibuang di akhir permintaan bila belum dipindah ke penyimpanan.
            register_shutdown_function(static function () use ($temporary): void {
                if (is_file($temporary)) {
                    @unlink($temporary);
                }
            });

            $written = imagewebp($image, $temporary, self::quality($type, $profile));
            clearstatcache(true, $temporary);
            if ($written && (int) filesize($temporary) > 0) {
                @chmod($temporary, 0644);
                $target = $temporary;
            } else {
                @unlink($temporary);
            }
        } finally {
            imagedestroy($image);
        }

        return $target;
    }

    private static function quality(int $type, string $profile): int
    {
        if ($profile !== self::PROOF) {
            return self::PHOTO_QUALITY;
        }

        // Tangkapan layar bukti transfer: tanpa mengurangi mutu.
        if ($type === IMAGETYPE_PNG) {
            return defined('IMG_WEBP_LOSSLESS') ? IMG_WEBP_LOSSLESS : 100;
        }

        return self::PROOF_QUALITY;
    }
}
