<?php

declare(strict_types=1);

namespace App\Modules\MasterData\Services;

use App\Infrastructure\Storage\GdImageTools;
use App\Modules\Admin\Support\HomeShareMetadata;
use RuntimeException;

class MasterAssetService
{
    private const BANK_ICON_SIZE = 96;

    // Cuma dipakai untuk logo header (bukan favicon), yang boleh memanjang.
    // Ini batas kotak muat, bukan ukuran akhir -- gambarnya diskalakan
    // proporsional supaya pas di dalamnya, tidak pernah dipotong atau
    // diperbesar melebihi ukuran aslinya.
    private const LOGO_MAX_WIDTH = 640;
    private const LOGO_MAX_HEIGHT = 200;

    // Favicon aplikasi (Konfigurasi WEB): persegi, cukup besar untuk tab
    // browser dan ikon layar utama ponsel (apple-touch-icon 180 px).
    private const APP_FAVICON_SIZE = 192;

    public function storeBankIcon(array $file, string $mimeType): array
    {
        if ($mimeType === 'image/svg+xml') {
            return $this->storeSvgBankIcon($file);
        }

        if (! function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('Image processing extension is not available.');
        }

        $source = $this->createSourceImage((string) $file['tmp_name'], $mimeType);
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $cropSize = min($sourceWidth, $sourceHeight);
        $sourceX = (int) floor(($sourceWidth - $cropSize) / 2);
        $sourceY = (int) floor(($sourceHeight - $cropSize) / 2);

        $target = imagecreatetruecolor(self::BANK_ICON_SIZE, self::BANK_ICON_SIZE);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        $transparent = imagecolorallocatealpha($target, 0, 0, 0, 127);
        imagefill($target, 0, 0, $transparent);

        imagecopyresampled(
            $target,
            $source,
            0,
            0,
            $sourceX,
            $sourceY,
            self::BANK_ICON_SIZE,
            self::BANK_ICON_SIZE,
            $cropSize,
            $cropSize
        );

        $directory = base_path('public/uploads/master/banks');
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create bank icon directory.');
        }

        $fileName = 'bank-icon-' . bin2hex(random_bytes(10)) . '.png';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;
        if (! imagepng($target, $path, 8)) {
            throw new RuntimeException('Unable to store bank icon.');
        }

        imagedestroy($source);
        imagedestroy($target);

        return [
            'path' => '/uploads/master/banks/' . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/png',
            'width' => self::BANK_ICON_SIZE,
            'height' => self::BANK_ICON_SIZE,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    public function storeAppIcon(array $file, string $mimeType): array
    {
        if ($mimeType === 'image/svg+xml') {
            return $this->storeSvgIcon($file, 'apps', 'app-icon');
        }

        if (! function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('Image processing extension is not available.');
        }

        $source = $this->createSourceImage((string) $file['tmp_name'], $mimeType);
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $cropSize = min($sourceWidth, $sourceHeight);
        $sourceX = (int) floor(($sourceWidth - $cropSize) / 2);
        $sourceY = (int) floor(($sourceHeight - $cropSize) / 2);

        $target = imagecreatetruecolor(self::BANK_ICON_SIZE, self::BANK_ICON_SIZE);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        $transparent = imagecolorallocatealpha($target, 0, 0, 0, 127);
        imagefill($target, 0, 0, $transparent);
        imagecopyresampled($target, $source, 0, 0, $sourceX, $sourceY, self::BANK_ICON_SIZE, self::BANK_ICON_SIZE, $cropSize, $cropSize);

        $directory = base_path('public/uploads/master/apps');
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create app icon directory.');
        }

        $fileName = 'app-icon-' . bin2hex(random_bytes(10)) . '.png';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;
        if (! imagepng($target, $path, 8)) {
            throw new RuntimeException('Unable to store app icon.');
        }

        imagedestroy($source);
        imagedestroy($target);

        return [
            'path' => '/uploads/master/apps/' . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/png',
            'width' => self::BANK_ICON_SIZE,
            'height' => self::BANK_ICON_SIZE,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    public function storeShowroomIcon(array $file, string $mimeType, int $showroomId): array
    {
        if ($mimeType === 'image/svg+xml') {
            return $this->storeSvgIconAt(
                $file,
                base_path('public/uploads/showrooms/' . $showroomId),
                '/uploads/showrooms/' . $showroomId . '/',
                'showroom-icon'
            );
        }

        if (! function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('Image processing extension is not available.');
        }

        $source = $this->createSourceImage((string) $file['tmp_name'], $mimeType);
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $cropSize = min($sourceWidth, $sourceHeight);
        $sourceX = (int) floor(($sourceWidth - $cropSize) / 2);
        $sourceY = (int) floor(($sourceHeight - $cropSize) / 2);

        $target = imagecreatetruecolor(self::BANK_ICON_SIZE, self::BANK_ICON_SIZE);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        $transparent = imagecolorallocatealpha($target, 0, 0, 0, 127);
        imagefill($target, 0, 0, $transparent);
        imagecopyresampled($target, $source, 0, 0, $sourceX, $sourceY, self::BANK_ICON_SIZE, self::BANK_ICON_SIZE, $cropSize, $cropSize);

        $directory = base_path('public/uploads/showrooms/' . $showroomId);
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create showroom icon directory.');
        }

        $fileName = 'showroom-icon-' . bin2hex(random_bytes(10)) . '.png';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;
        if (! imagepng($target, $path, 8)) {
            throw new RuntimeException('Unable to store showroom icon.');
        }

        imagedestroy($source);
        imagedestroy($target);

        return [
            'path' => '/uploads/showrooms/' . $showroomId . '/' . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/png',
            'width' => self::BANK_ICON_SIZE,
            'height' => self::BANK_ICON_SIZE,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    /**
     * Beda dari storeShowroomIcon(): itu untuk favicon, jadi selalu dipotong
     * persegi. Ini untuk logo header, yang biasanya wordmark memanjang --
     * dipotong persegi akan merusak bentuknya. Jadi rasternya diskalakan
     * proporsional supaya muat dalam kotak LOGO_MAX_WIDTH x LOGO_MAX_HEIGHT,
     * tanpa pernah dipotong atau diperbesar melebihi ukuran aslinya.
     */
    public function storeShowroomLogo(array $file, string $mimeType, int $showroomId): array
    {
        if ($mimeType === 'image/svg+xml') {
            return $this->storeSvgIconAt(
                $file,
                base_path('public/uploads/showrooms/' . $showroomId),
                '/uploads/showrooms/' . $showroomId . '/',
                'showroom-logo'
            );
        }

        if (! function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('Image processing extension is not available.');
        }

        $source = $this->createSourceImage((string) $file['tmp_name'], $mimeType);
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $scale = min(self::LOGO_MAX_WIDTH / $sourceWidth, self::LOGO_MAX_HEIGHT / $sourceHeight, 1.0);
        $targetWidth = max(1, (int) round($sourceWidth * $scale));
        $targetHeight = max(1, (int) round($sourceHeight * $scale));

        $target = imagecreatetruecolor($targetWidth, $targetHeight);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        $transparent = imagecolorallocatealpha($target, 0, 0, 0, 127);
        imagefill($target, 0, 0, $transparent);
        imagecopyresampled($target, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $sourceWidth, $sourceHeight);

        $directory = base_path('public/uploads/showrooms/' . $showroomId);
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create showroom logo directory.');
        }

        $fileName = 'showroom-logo-' . bin2hex(random_bytes(10)) . '.png';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;
        if (! imagepng($target, $path, 8)) {
            throw new RuntimeException('Unable to store showroom logo.');
        }

        imagedestroy($source);
        imagedestroy($target);

        return [
            'path' => '/uploads/showrooms/' . $showroomId . '/' . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/png',
            'width' => $targetWidth,
            'height' => $targetHeight,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    /**
     * Favicon aplikasi dari Konfigurasi WEB. Gambar biasa dipotong persegi di
     * tengah lalu disimpan PNG 192x192; SVG disimpan apa adanya (sudah dicek
     * aman oleh UploadAppIconRequest).
     */
    public function storeAppFavicon(array $file, string $mimeType): array
    {
        if ($mimeType === 'image/svg+xml') {
            return $this->storeSvgIcon($file, 'apps', 'app-favicon');
        }

        if (! function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('Image processing extension is not available.');
        }

        $source = $this->createSourceImage((string) $file['tmp_name'], $mimeType);
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $cropSize = min($sourceWidth, $sourceHeight);
        $sourceX = (int) floor(($sourceWidth - $cropSize) / 2);
        $sourceY = (int) floor(($sourceHeight - $cropSize) / 2);
        // Gambar kecil tidak diperbesar supaya tidak buram.
        $size = min(self::APP_FAVICON_SIZE, $cropSize);

        $target = imagecreatetruecolor($size, $size);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        $transparent = imagecolorallocatealpha($target, 0, 0, 0, 127);
        imagefill($target, 0, 0, $transparent);
        imagecopyresampled($target, $source, 0, 0, $sourceX, $sourceY, $size, $size, $cropSize, $cropSize);

        $directory = base_path('public/uploads/master/apps');
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create app favicon directory.');
        }

        $fileName = 'app-favicon-' . bin2hex(random_bytes(10)) . '.png';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;
        if (! imagepng($target, $path, 8)) {
            throw new RuntimeException('Unable to store app favicon.');
        }

        imagedestroy($source);
        imagedestroy($target);

        return [
            'path' => '/uploads/master/apps/' . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/png',
            'width' => $size,
            'height' => $size,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    /**
     * Gambar meta halaman utama (menu Meta, Konfigurasi WEB). Foto dari HP
     * ditegakkan dulu, lalu bagian tengahnya dipotong ke bentuk 1200 x 630
     * dan disimpan JPG (latar putih untuk bagian transparan): ukuran umum
     * pratinjau link, dan JPG pasti ditampilkan aplikasi chat.
     */
    public function storeAppShareImage(array $file, string $mimeType): array
    {
        if (! function_exists('imagecreatetruecolor') || ! function_exists('imagejpeg')) {
            throw new RuntimeException('Image processing extension is not available.');
        }

        $tmp = (string) $file['tmp_name'];
        $sizeInfo = @getimagesize($tmp);
        $pixels = is_array($sizeInfo) ? (int) $sizeInfo[0] * (int) $sizeInfo[1] : 0;
        if ($pixels <= 0 || ! GdImageTools::hasMemoryForPixels($pixels * 2 + HomeShareMetadata::IMAGE_WIDTH * HomeShareMetadata::IMAGE_HEIGHT)) {
            throw new RuntimeException('Share image is too large to process.');
        }

        $source = $this->createSourceImage($tmp, $mimeType);
        if ($mimeType === 'image/jpeg') {
            $source = GdImageTools::applyOrientation($source, GdImageTools::exifOrientation($tmp));
        }

        $width = HomeShareMetadata::IMAGE_WIDTH;
        $height = HomeShareMetadata::IMAGE_HEIGHT;
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        // Potongan terbesar berbentuk 1200:630 di tengah gambar.
        if ($sourceWidth * $height > $sourceHeight * $width) {
            $cropHeight = $sourceHeight;
            $cropWidth = (int) round($sourceHeight * $width / $height);
        } else {
            $cropWidth = $sourceWidth;
            $cropHeight = (int) round($sourceWidth * $height / $width);
        }
        $sourceX = (int) floor(($sourceWidth - $cropWidth) / 2);
        $sourceY = (int) floor(($sourceHeight - $cropHeight) / 2);

        $target = imagecreatetruecolor($width, $height);
        imagefill($target, 0, 0, imagecolorallocate($target, 255, 255, 255));
        imagealphablending($target, true);
        imagecopyresampled($target, $source, 0, 0, $sourceX, $sourceY, $width, $height, $cropWidth, $cropHeight);

        $directory = base_path('public/uploads/master/apps');
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create app share image directory.');
        }

        $fileName = basename(HomeShareMetadata::UPLOAD_PATH_PREFIX) . bin2hex(random_bytes(10)) . '.jpg';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;
        imageinterlace($target, true);
        if (! imagejpeg($target, $path, 82)) {
            throw new RuntimeException('Unable to store app share image.');
        }

        imagedestroy($source);
        imagedestroy($target);

        return [
            'path' => '/uploads/master/apps/' . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/jpeg',
            'width' => $width,
            'height' => $height,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    private function storeSvgBankIcon(array $file): array
    {
        return $this->storeSvgIcon($file, 'banks', 'bank-icon');
    }

    private function storeSvgIcon(array $file, string $directoryName, string $prefix): array
    {
        return $this->storeSvgIconAt(
            $file,
            base_path('public/uploads/master/' . $directoryName),
            '/uploads/master/' . $directoryName . '/',
            $prefix
        );
    }

    private function storeSvgIconAt(array $file, string $directory, string $urlPrefix, string $prefix): array
    {
        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create icon directory.');
        }

        $svg = file_get_contents((string) ($file['tmp_name'] ?? '')) ?: '';
        $svg = $this->normalizeSvgIcon($svg);
        $fileName = $prefix . '-' . bin2hex(random_bytes(10)) . '.svg';
        $path = $directory . DIRECTORY_SEPARATOR . $fileName;

        if (file_put_contents($path, $svg) === false) {
            throw new RuntimeException('Unable to store SVG icon.');
        }

        return [
            'path' => $urlPrefix . $fileName,
            'file_name' => $fileName,
            'mime_type' => 'image/svg+xml',
            'width' => self::BANK_ICON_SIZE,
            'height' => self::BANK_ICON_SIZE,
            'size' => is_file($path) ? filesize($path) : null,
        ];
    }

    private function normalizeSvgIcon(string $svg): string
    {
        $content = trim($svg);
        $content = preg_replace('/<\?xml[^>]*\?>/i', '', $content) ?? $content;
        $content = preg_replace('/<!doctype[^>]*>/i', '', $content) ?? $content;
        $content = preg_replace('/<!--.*?-->/s', '', $content) ?? $content;
        $content = preg_replace('/\swidth\s*=\s*([\'"])[^\'"]*\1/i', '', $content) ?? $content;
        $content = preg_replace('/\sheight\s*=\s*([\'"])[^\'"]*\1/i', '', $content) ?? $content;

        if (! preg_match('/<svg\b[^>]*\sviewBox\s*=/i', $content)) {
            $content = preg_replace('/<svg\b/i', '<svg viewBox="0 0 96 96"', $content, 1) ?? $content;
        }

        // Lebar dan tinggi sengaja TIDAK dipasang lagi.
        //
        // Dulu di sini ditulis width="96" height="96", dan itu memaksa setiap
        // logo jadi persegi. Logo yang memanjang -- misalnya wordmark dengan
        // viewBox 22048x3688, rasio hampir 6:1 -- tetap dilaporkan ke peramban
        // sebagai 96x96, lalu gambarnya diletakkan di tengah kotak itu sebagai
        // pita tipis. Hasilnya logo terlihat kecil dengan ruang kosong lebar di
        // atas dan bawahnya, dan tidak ada CSS di sisi frontend yang bisa
        // memperbaikinya karena rasio bawaannya sudah telanjur salah.
        //
        // Tanpa keduanya, viewBox yang menentukan rasio, dan `w-auto` di CSS
        // menghasilkan ukuran yang benar untuk logo persegi maupun memanjang.
        return trim($content);
    }

    private function createSourceImage(string $path, string $mimeType)
    {
        switch ($mimeType) {
            case 'image/jpeg':
                $image = imagecreatefromjpeg($path);
                break;
            case 'image/png':
                $image = imagecreatefrompng($path);
                break;
            case 'image/webp':
                if (! function_exists('imagecreatefromwebp')) {
                    throw new RuntimeException('WebP image processing is not available.');
                }
                $image = imagecreatefromwebp($path);
                break;
            default:
                $image = false;
        }

        if (! $image) {
            throw new RuntimeException('Unable to read bank icon image.');
        }

        return $image;
    }
}
