<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Images\Services\CarPhotoVariantService;
use Tests\TestCase;

/**
 * Versi kecil foto mobil (A6 audit kecepatan 2026-12-18): hanya lebar yang
 * disepakati, hanya foto mobil, tidak pernah memperbesar, foto asli tidak
 * diubah, dan pengiriman foto tetap menutup bukti transfer.
 */
class CarPhotoVariantServiceTest extends TestCase
{
    private string $root;

    public function run(): void
    {
        $this->onlyAgreedWidthsAndCarPhotosAreAccepted();
        $this->storageServingKeepsProofsClosedBeforeResizing();

        if (! function_exists('imagecreatetruecolor') || ! function_exists('imagewebp')) {
            return;
        }

        $this->root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'car_photo_variants_' . bin2hex(random_bytes(4));
        try {
            $this->makesSmallerWebpAndJpegAndReusesThem();
            $this->neverEnlargesOrTouchesOtherFiles();
            $this->forgetRemovesEveryVersionOfOnePhoto();
            $this->sliderBannersGetOnlyTheirOwnWidth();
        } finally {
            $this->removeTree($this->root);
        }
    }

    private function onlyAgreedWidthsAndCarPhotosAreAccepted(): void
    {
        $this->assertSame(320, CarPhotoVariantService::requestedWidth('320'));
        $this->assertSame(640, CarPhotoVariantService::requestedWidth('640'));
        $this->assertSame(960, CarPhotoVariantService::requestedWidth('960'));
        $this->assertSame(1280, CarPhotoVariantService::requestedWidth('1280'));
        foreach (['641', '0640', '0320', '64', '99999', '640px', '', ' 640', '800'] as $value) {
            $this->assertSame(null, CarPhotoVariantService::requestedWidth($value), 'Lebar ' . var_export($value, true) . ' harus ditolak.');
        }
        $this->assertSame(null, CarPhotoVariantService::requestedWidth(['640']));
        $this->assertSame(null, CarPhotoVariantService::requestedWidth(null));

        $this->assertTrue(CarPhotoVariantService::isCarPhoto('cars/12/4948741316f84bed.jpg'));
        $this->assertTrue(CarPhotoVariantService::isCarPhoto('cars/12/abc.WEBP'));
        foreach (['transactions/12/a.jpg', 'showrooms/3/subscription/a.jpg', 'cars/12/../a.jpg', 'cars/x/a.jpg', 'cars/12/a.gif', 'cars/12/sub/a.jpg'] as $path) {
            $this->assertTrue(! CarPhotoVariantService::isCarPhoto($path), $path . ' bukan foto mobil.');
        }

        $this->assertTrue(CarPhotoVariantService::isSliderImage('sliders/bd117cbc9705a195.webp'));
        $this->assertTrue(CarPhotoVariantService::isSliderImage('sliders/showrooms/94/a1b2.webp'));
        foreach (['sliders/x/a.webp', 'sliders/showrooms/x/a.webp', 'sliders/../a.webp', 'sliders/a.gif', 'cars/1/a.jpg', 'transactions/1/a.webp'] as $path) {
            $this->assertTrue(! CarPhotoVariantService::isSliderImage($path), $path . ' bukan banner slider.');
        }

        $this->assertTrue(CarPhotoVariantService::acceptsWebp('image/avif,image/webp,image/apng,*/*;q=0.8'));
        $this->assertTrue(! CarPhotoVariantService::acceptsWebp('image/png,image/*;q=0.8'));
        $this->assertTrue(! CarPhotoVariantService::acceptsWebp(null));
    }

    private function storageServingKeepsProofsClosedBeforeResizing(): void
    {
        $index = (string) file_get_contents(dirname(__DIR__, 2) . '/public/index.php');
        $proofs = strpos($index, "preg_match('#^(transactions|settlements|showrooms/[^/]+/subscription|partner-payouts|affiliate-applications|dealer-visits)/#'");
        $variant = strpos($index, 'carPhotoRequestedWidth($_GET');
        $this->assertTrue($proofs !== false && $variant !== false && $proofs < $variant, 'Bukti transfer harus ditolak sebelum versi kecil foto dibuat.');
        $this->assertTrue(strpos($index, "header('Vary: Accept');") !== false, 'Versi kecil bergantung pada format yang diterima browser.');
        $this->assertTrue(strpos($index, "in_array(\$value, ['320', '640', '960', '1280'], true)") !== false, 'Lebar di index.php harus sama dengan CarPhotoVariantService::ALL_WIDTHS.');
        $this->assertTrue(strpos($index, "preg_match('#^(cars/\\d+|sliders(/showrooms/\\d+)?|inspections/cars/\\d+)/[^/]+$#', \$storedPath)") !== false, 'Hanya foto mobil, banner slider, dan gambar Upload Inspeksi yang punya versi kecil.');
        $this->assertSame([320, 640, 1280], CarPhotoVariantService::WIDTHS);
        $this->assertSame([960], CarPhotoVariantService::SLIDER_WIDTHS);
        $this->assertSame([320, 640, 960, 1280], CarPhotoVariantService::ALL_WIDTHS);
    }

    private function makesSmallerWebpAndJpegAndReusesThem(): void
    {
        $source = $this->photo('cars/7/wide.jpg', 1800, 900);
        $before = hash_file('sha256', $source);
        $service = new CarPhotoVariantService($this->root . '/cache');

        $webp = $service->variant($source, 'cars/7/wide.jpg', 640, true);
        $this->assertNotNull($webp, 'Foto 1800 piksel harus punya versi 640.');
        $this->assertSame('image/webp', $webp['mime']);
        $size = getimagesize($webp['file']);
        $this->assertSame([640, 320], [$size[0], $size[1]], 'Perbandingan sisi harus tetap.');
        $this->assertSame(IMAGETYPE_WEBP, $size[2]);
        $this->assertTrue(filesize($webp['file']) < filesize($source), 'Versi kecil harus lebih ringan dari foto asli.');
        $this->assertSame(
            str_replace('\\', '/', $this->root . '/cache/cars/7/wide.jpg.w640.webp'),
            str_replace('\\', '/', $webp['file']),
            'Versi kecil disimpan di folder cache, terpisah dari foto asli.'
        );

        $jpeg = $service->variant($source, 'cars/7/wide.jpg', 1280, false);
        $this->assertNotNull($jpeg);
        $this->assertSame('image/jpeg', $jpeg['mime']);
        $this->assertSame(IMAGETYPE_JPEG, getimagesize($jpeg['file'])[2]);
        $this->assertSame(1280, getimagesize($jpeg['file'])[0]);

        // Dipakai ulang: tidak dibuat lagi selama foto aslinya tidak berubah.
        $marked = time() + 60;
        touch($webp['file'], $marked);
        $again = $service->variant($source, 'cars/7/wide.jpg', 640, true);
        clearstatcache();
        $this->assertSame($webp['file'], $again['file']);
        $this->assertSame($marked, filemtime($again['file']), 'Versi yang sudah ada harus dipakai ulang, bukan dibuat lagi.');

        $this->assertSame($before, hash_file('sha256', $source), 'Foto asli tidak boleh berubah.');
        $this->assertSame([], glob(dirname($webp['file']) . '/*.tmp') ?: [], 'Tidak boleh ada berkas sementara yang tertinggal.');
    }

    private function neverEnlargesOrTouchesOtherFiles(): void
    {
        $service = new CarPhotoVariantService($this->root . '/cache');
        $smallJpeg = $this->photo('cars/8/small.jpg', 500, 400);
        $this->assertSame(null, $service->variant($smallJpeg, 'cars/8/small.jpg', 640, true), 'JPEG yang lebih kecil dikirim apa adanya.');

        // PNG kecil tetap diubah ke format ringan, dengan lebar aslinya.
        $smallPng = $this->photo('cars/6/small.png', 500, 400);
        $png = $service->variant($smallPng, 'cars/6/small.png', 640, true);
        $this->assertNotNull($png, 'PNG kecil diubah ke WebP.');
        $this->assertSame([500, 400], array_slice(getimagesize($png['file']), 0, 2), 'PNG kecil tidak diperbesar.');
        $this->assertSame('image/webp', $png['mime']);

        $wide = $this->photo('cars/8/wide.jpg', 1000, 600);
        $this->assertSame(null, $service->variant($wide, 'cars/8/wide.jpg', 1280, true));
        $this->assertSame(null, $service->variant($wide, 'cars/8/wide.jpg', 800, true), 'Lebar di luar daftar ditolak.');
        $this->assertSame(null, $service->variant($wide, 'transactions/8/wide.jpg', 640, true), 'Hanya foto mobil.');

        $broken = $this->root . '/uploads/cars/8/broken.jpg';
        file_put_contents($broken, 'bukan gambar');
        $this->assertSame(null, $service->variant($broken, 'cars/8/broken.jpg', 640, true), 'Berkas rusak dikirim apa adanya.');
        $this->assertSame(false, is_dir($this->root . '/cache/cars/8'), 'Tidak ada versi yang dibuat untuk foto di atas.');
    }

    private function forgetRemovesEveryVersionOfOnePhoto(): void
    {
        $service = new CarPhotoVariantService($this->root . '/cache');
        $first = $this->photo('cars/9/first.jpg', 1600, 1200);
        $other = $this->photo('cars/9/other.jpg', 1600, 1200);
        foreach ([[640, true], [640, false], [1280, true]] as [$width, $webp]) {
            $service->variant($first, 'cars/9/first.jpg', $width, $webp);
        }
        $kept = $service->variant($other, 'cars/9/other.jpg', 640, true);

        $this->assertSame(3, $service->forget('/storage/uploads/cars/9/first.jpg'));
        $this->assertSame(0, count(glob($this->root . '/cache/cars/9/first.jpg.*') ?: []));
        $this->assertTrue(is_file($kept['file']), 'Versi foto lain tidak ikut terhapus.');
        $this->assertSame(0, $service->forget('/storage/uploads/transactions/9/first.jpg'));
    }

    private function sliderBannersGetOnlyTheirOwnWidth(): void
    {
        $service = new CarPhotoVariantService($this->root . '/cache');
        $banner = $this->photo('sliders/showrooms/94/banner.jpg', 1600, 670);
        $small = $service->variant($banner, 'sliders/showrooms/94/banner.jpg', 960, true);
        $this->assertNotNull($small, 'Banner 1600 piksel harus punya versi 960.');
        $this->assertSame([960, 402], array_slice(getimagesize($small['file']), 0, 2), 'Perbandingan sisi banner tetap.');
        $this->assertSame(
            str_replace('\\', '/', $this->root . '/cache/sliders/showrooms/94/banner.jpg.w960.webp'),
            str_replace('\\', '/', $small['file'])
        );
        $this->assertSame(null, $service->variant($banner, 'sliders/showrooms/94/banner.jpg', 640, true), 'Banner hanya punya versi 960.');

        $admin = $this->photo('sliders/admin.jpg', 1600, 670);
        $adminSmall = $service->variant($admin, 'sliders/admin.jpg', 960, false);
        $this->assertSame(str_replace('\\', '/', $this->root . '/cache/sliders/admin.jpg.w960.jpg'), str_replace('\\', '/', $adminSmall['file']));

        $car = $this->photo('cars/10/front.jpg', 1600, 1200);
        $this->assertSame(null, $service->variant($car, 'cars/10/front.jpg', 960, true), 'Foto mobil tidak punya versi 960.');
        $thumb = $service->variant($car, 'cars/10/front.jpg', 320, true);
        $this->assertSame([320, 240], array_slice(getimagesize($thumb['file']), 0, 2), 'Foto mobil punya versi 320.');

        $this->assertSame(2, $service->forget('/storage/uploads/sliders/showrooms/94/banner.jpg') + $service->forget('sliders/admin.jpg'));
        $this->assertSame(false, is_file($small['file']));
    }

    private function photo(string $storedPath, int $width, int $height): string
    {
        $file = $this->root . '/uploads/' . $storedPath;
        if (! is_dir(dirname($file))) {
            mkdir(dirname($file), 0775, true);
        }

        $image = imagecreatetruecolor($width, $height);
        for ($x = 0; $x < $width; $x += 40) {
            imagefilledrectangle($image, $x, 0, $x + 19, $height, imagecolorallocate($image, ($x * 7) % 256, 90, 160));
        }
        if (substr($file, -4) === '.png') {
            imagepng($image, $file);
        } else {
            imagejpeg($image, $file, 92);
        }
        imagedestroy($image);

        return $file;
    }

    private function removeTree(string $path): void
    {
        if (! file_exists($path)) {
            return;
        }

        $items = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($path, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($items as $item) {
            $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
        }
        rmdir($path);
    }
}
