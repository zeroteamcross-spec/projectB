<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Storage\LocalStorageService;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Images\Repositories\CarImageRepository;
use App\Modules\Images\Services\CarImageService;
use Tests\TestCase;

/**
 * Unggahan gambar disimpan sebagai .webp (21 Desember 2026): foto dari HP
 * tetap tegak dan tanpa data tersembunyi, transparansi PNG tetap, bukti
 * transfer tanpa kehilangan mutu, berkas lain tidak disentuh, dan setiap
 * jalur unggah lewat langkah ini.
 */
class WebpUploadTest extends TestCase
{
    private string $root;

    public function run(): void
    {
        $this->everyUploadPathGoesThroughWebp();

        if (! function_exists('imagecreatetruecolor') || ! function_exists('imagewebp') || ! function_exists('imagecreatefromwebp')) {
            return;
        }

        $this->root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'webp_upload_' . bin2hex(random_bytes(4));
        mkdir($this->root, 0775, true);
        try {
            $this->phonePhotoBecomesUprightWebpWithoutHiddenData();
            $this->pngKeepsTransparency();
            $this->proofScreenshotKeepsEveryPixel();
            $this->otherFilesAreLeftAlone();
            $this->storageKeepsTheWebpAndNoTemporaryFileStays();
            $this->carPhotoUploadAndCropAreSavedAsWebp();
        } finally {
            $this->removeTree($this->root);
        }
    }

    private function everyUploadPathGoesThroughWebp(): void
    {
        $base = dirname(__DIR__, 2) . '/app/Modules/';
        $paths = [
            'Images/Services/CarImageService.php' => [2, '$this->asWebp($payload)'],
            'Sliders/Services/SliderService.php' => [1, 'WebpUpload::convert($payload[\'image\']'],
            'Users/Services/ProfileAvatarService.php' => [1, 'WebpUpload::convert($payload[\'avatar\'])'],
            // Bukti transfer manual Booking Fee + bukti transfer pelunasan + foto serah terima unit.
            'Transactions/Services/TransactionService.php' => [3, [
                'WebpUpload::convert($data[\'proof\'], null, WebpUpload::PROOF)',
                'WebpUpload::convert($data[\'photo\'], $data[\'photo_mime_type\'] ?? null)',
            ]],
            'Showrooms/Services/ShowroomService.php' => [1, 'WebpUpload::convert($data[\'proof\'], null, WebpUpload::PROOF)'],
            'Showrooms/Services/ShowroomAddonService.php' => [1, 'WebpUpload::convert($data[\'proof\'], null, WebpUpload::PROOF)'],
            'Partners/Services/PartnerAdminService.php' => [1, 'WebpUpload::convert($data[\'proof\'], null, WebpUpload::PROOF)'],
            // Bukti transfer komisi Marketing saat admin menandai settlement dibayar.
            'Affiliate/Services/AffiliateService.php' => [1, 'WebpUpload::convert($data[\'proof\'], $data[\'mime_type\'] ?? null, WebpUpload::PROOF)'],
            // Foto KTP pendaftar Marketing: mutu bukti transfer, supaya tulisannya tajam.
            'Affiliate/Services/AffiliateApplicationService.php' => [1, 'WebpUpload::convert($file, $mime, WebpUpload::PROOF)'],
            // Upload Inspeksi: gambar diubah ke WebP, PDF disimpan apa adanya.
            'Inspection/Services/InspectionFileService.php' => [1, 'WebpUpload::convert($file, $mimeType)'],
            // Foto bukti Visit Dealer: mutu foto biasa, disimpan privat.
            'DealerVisits/Services/DealerVisitService.php' => [1, 'WebpUpload::convert($data[\'photo\'], $data[\'photo_mime_type\'] ?? null)'],
        ];

        foreach ($paths as $path => [$uploads, $conversion]) {
            $source = (string) file_get_contents($base . $path);
            $this->assertSame($uploads, substr_count($source, 'storeUploadedFile('), $path . ': jumlah jalur unggah berubah, periksa apakah semuanya lewat WebpUpload.');
            $converted = array_sum(array_map(
                static fn (string $needle): int => substr_count($source, $needle),
                (array) $conversion
            ));
            $this->assertSame($uploads, $converted, $path . ': setiap unggahan harus diubah ke WebP lebih dulu.');
        }

        // Jalur unggah baru harus didaftarkan di sini juga.
        $found = [];
        foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($base, \FilesystemIterator::SKIP_DOTS)) as $file) {
            if ($file->getExtension() === 'php' && strpos((string) file_get_contents($file->getPathname()), 'storeUploadedFile(') !== false) {
                $found[] = str_replace('\\', '/', substr($file->getPathname(), strlen($base)));
            }
        }
        sort($found);
        $expected = array_keys($paths);
        sort($expected);
        $this->assertSame($expected, $found, 'Ada jalur unggah yang belum lewat WebpUpload.');
    }

    private function phonePhotoBecomesUprightWebpWithoutHiddenData(): void
    {
        // Foto mendatar dari HP yang ditandai "putar 90 derajat": kiri merah, kanan biru.
        $image = imagecreatetruecolor(40, 20);
        imagefilledrectangle($image, 0, 0, 19, 19, imagecolorallocate($image, 255, 0, 0));
        imagefilledrectangle($image, 20, 0, 39, 19, imagecolorallocate($image, 0, 0, 255));
        $file = $this->root . '/hp.jpg';
        imagejpeg($image, $file, 92);
        imagedestroy($image);
        file_put_contents($file, $this->withExifOrientation((string) file_get_contents($file), 6));
        $this->assertSame(6, (int) (@exif_read_data($file)['Orientation'] ?? 0), 'Fixture harus membawa arah foto.');

        $upload = WebpUpload::convert($this->upload($file, 'foto-hp.jpg'), 'image/jpeg');

        $this->assertTrue($upload['converted'], 'JPG harus diubah ke WebP.');
        $this->assertSame('image/webp', $upload['mime_type']);
        $this->assertSame('foto-hp.webp', $upload['file']['name']);
        $this->assertSame('image/webp', $upload['file']['type']);
        $this->assertSame(UPLOAD_ERR_OK, $upload['file']['error']);
        $converted = $upload['file']['tmp_name'];
        $this->assertSame(filesize($converted), $upload['file']['size'], 'Ukuran yang dicatat harus ukuran berkas WebP.');

        $info = getimagesize($converted);
        $this->assertSame(IMAGETYPE_WEBP, $info[2]);
        $this->assertSame([20, 40], [$info[0], $info[1]], 'Foto harus sudah diputar tegak.');
        $webp = imagecreatefromwebp($converted);
        $top = imagecolorsforindex($webp, imagecolorat($webp, 10, 5));
        $bottom = imagecolorsforindex($webp, imagecolorat($webp, 10, 34));
        imagedestroy($webp);
        $this->assertTrue($top['red'] > 200 && $top['blue'] < 60, 'Sisi kiri foto asli harus jadi bagian atas.');
        $this->assertTrue($bottom['blue'] > 200 && $bottom['red'] < 60, 'Sisi kanan foto asli harus jadi bagian bawah.');
        $this->assertTrue(strpos((string) file_get_contents($converted), 'Exif') === false, 'Data tersembunyi foto (EXIF, termasuk lokasi) tidak boleh ikut.');
        $this->assertTrue(is_file($file), 'Berkas unggahan asli tidak dihapus oleh langkah ini.');
    }

    private function pngKeepsTransparency(): void
    {
        $image = imagecreate(30, 30);
        $clear = imagecolorallocate($image, 0, 255, 0);
        imagecolortransparent($image, $clear);
        imagefilledrectangle($image, 10, 10, 19, 19, imagecolorallocate($image, 200, 30, 30));
        $file = $this->root . '/banner.png';
        imagepng($image, $file);
        imagedestroy($image);

        $upload = WebpUpload::convert($this->upload($file, 'banner.png'), 'image/png');
        $this->assertTrue($upload['converted'], 'PNG berpalet harus bisa diubah ke WebP.');
        $webp = imagecreatefromwebp($upload['file']['tmp_name']);
        $corner = imagecolorsforindex($webp, imagecolorat($webp, 2, 2));
        $middle = imagecolorsforindex($webp, imagecolorat($webp, 15, 15));
        imagedestroy($webp);
        $this->assertTrue($corner['alpha'] > 120, 'Bagian transparan harus tetap transparan.');
        $this->assertTrue($middle['alpha'] < 10 && $middle['red'] > 150, 'Bagian berisi harus tetap berisi.');
    }

    private function proofScreenshotKeepsEveryPixel(): void
    {
        mt_srand(7);
        $image = imagecreatetruecolor(36, 14);
        for ($x = 0; $x < 36; $x++) {
            for ($y = 0; $y < 14; $y++) {
                imagesetpixel($image, $x, $y, imagecolorallocate($image, mt_rand(0, 255), mt_rand(0, 255), mt_rand(0, 255)));
            }
        }
        $file = $this->root . '/bukti.png';
        imagepng($image, $file);

        $upload = WebpUpload::convert($this->upload($file, 'bukti.png'), null, WebpUpload::PROOF);
        $this->assertTrue($upload['converted'], 'Tangkapan layar bukti transfer harus diubah ke WebP.');
        $this->assertSame('image/webp', $upload['mime_type']);
        $this->assertTrue(strpos((string) file_get_contents($upload['file']['tmp_name']), 'VP8L') !== false, 'Bukti PNG harus disimpan tanpa mengurangi mutu.');
        $webp = imagecreatefromwebp($upload['file']['tmp_name']);
        $same = true;
        for ($x = 0; $x < 36 && $same; $x++) {
            for ($y = 0; $y < 14 && $same; $y++) {
                $a = imagecolorsforindex($image, imagecolorat($image, $x, $y));
                $b = imagecolorsforindex($webp, imagecolorat($webp, $x, $y));
                $same = [$a['red'], $a['green'], $a['blue']] === [$b['red'], $b['green'], $b['blue']];
            }
        }
        imagedestroy($image);
        imagedestroy($webp);
        $this->assertTrue($same, 'Setiap titik tangkapan layar bukti transfer harus sama persis.');
    }

    private function otherFilesAreLeftAlone(): void
    {
        $image = imagecreatetruecolor(20, 10);
        $webpFile = $this->root . '/sudah.webp';
        imagewebp($image, $webpFile, 80);
        imagedestroy($image);
        $pdfFile = $this->root . '/bukti.pdf';
        file_put_contents($pdfFile, "%PDF-1.4\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n");
        $broken = $this->root . '/rusak.jpg';
        file_put_contents($broken, "\xFF\xD8\xFF\xE0" . str_repeat('x', 200));

        foreach ([[$webpFile, 'sudah.webp', 'image/webp'], [$pdfFile, 'bukti.pdf', 'application/pdf'], [$broken, 'rusak.jpg', 'image/jpeg']] as [$path, $name, $mime]) {
            $file = $this->upload($path, $name);
            $upload = WebpUpload::convert($file, $mime);
            $this->assertSame(false, $upload['converted'], $name . ' harus dibiarkan apa adanya.');
            $this->assertSame($file, $upload['file'], $name . ' harus disimpan dengan berkas aslinya.');
            $this->assertSame($mime, $upload['mime_type'], $name . ' jenisnya tetap.');
        }

        $failed = ['name' => 'x.jpg', 'tmp_name' => '', 'error' => UPLOAD_ERR_NO_FILE, 'size' => 0];
        $this->assertSame($failed, WebpUpload::convert($failed)['file'], 'Unggahan yang gagal tidak diproses.');
        $missing = ['name' => 'foto.jpg', 'size' => 10];
        $this->assertSame($missing, WebpUpload::convert($missing, 'image/jpeg')['file'], 'Berkas tanpa isi tidak diproses.');
    }

    private function storageKeepsTheWebpAndNoTemporaryFileStays(): void
    {
        $file = $this->photo($this->root . '/simpan.jpg', 64, 48);
        $upload = WebpUpload::convert($this->upload($file, 'simpan.jpg'), 'image/jpeg');
        $temporary = $upload['file']['tmp_name'];

        $storage = new LocalStorageService($this->root . '/uploads');
        $stored = $storage->storeUploadedFile($upload['file'], 'cars/5');
        $this->assertTrue(substr($stored['file_name'], -5) === '.webp', 'Berkas tersimpan harus berakhiran .webp.');
        $this->assertSame(IMAGETYPE_WEBP, getimagesize($this->root . '/uploads/' . $stored['storage_path'])[2]);
        $this->assertTrue(! is_file($temporary), 'Berkas WebP sementara harus sudah dipindah.');
    }

    private function carPhotoUploadAndCropAreSavedAsWebp(): void
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE cars (id INTEGER PRIMARY KEY, seller_user_id INTEGER, showroom_id INTEGER, listing_status TEXT, deleted_at TEXT NULL)');
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status) VALUES (10, 7, 3, 'draft')");
        $pdo->exec('CREATE TABLE car_images (id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER, user_id INTEGER, file_path TEXT, file_name TEXT NULL, file_size INTEGER NULL, mime_type TEXT NULL, sort_order INTEGER, is_cover INTEGER, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL)');
        $service = new CarImageService($pdo, new CarImageRepository($pdo), new LocalStorageService($this->root . '/uploads'));
        $seller = ['id' => 7, 'role' => 'seller'];

        $uploaded = $service->upload(10, $seller, [
            'image' => $this->upload($this->photo($this->root . '/depan.jpg', 80, 60), 'depan.jpg'),
            'is_cover' => false,
            'mime_type' => 'image/jpeg',
        ]);
        $row = $pdo->query('SELECT file_path, file_name, file_size, mime_type FROM car_images WHERE id = ' . (int) $uploaded['id'])->fetch(\PDO::FETCH_ASSOC);
        $stored = $this->root . '/uploads/' . substr((string) $row['file_path'], strlen('/storage/uploads/'));
        $this->assertSame('image/webp', $row['mime_type'], 'Jenis foto yang dicatat harus WebP.');
        $this->assertTrue(substr((string) $row['file_name'], -5) === '.webp');
        $this->assertSame(filesize($stored), (int) $row['file_size'], 'Ukuran yang dicatat harus ukuran berkas WebP.');
        $this->assertSame(IMAGETYPE_WEBP, getimagesize($stored)[2]);

        $service->replace(10, (int) $uploaded['id'], $seller, [
            'image' => $this->upload($this->photo($this->root . '/crop.jpg', 50, 50), 'depan-crop.jpg'),
            'mime_type' => 'image/jpeg',
        ]);
        $row = $pdo->query('SELECT file_path, file_name, file_size, mime_type FROM car_images WHERE id = ' . (int) $uploaded['id'])->fetch(\PDO::FETCH_ASSOC);
        $cropped = $this->root . '/uploads/' . substr((string) $row['file_path'], strlen('/storage/uploads/'));
        $this->assertSame('image/webp', $row['mime_type'], 'Hasil crop juga disimpan sebagai WebP.');
        $this->assertSame([50, 50], array_slice(getimagesize($cropped), 0, 2));
        $this->assertSame(filesize($cropped), (int) $row['file_size']);
        $this->assertTrue(! is_file($stored), 'Berkas sebelum crop dibuang.');
    }

    private function upload(string $path, string $name): array
    {
        // Disalin dulu: berkas unggahan dipindah saat disimpan.
        $copy = $this->root . '/upload-' . bin2hex(random_bytes(4)) . '.tmp';
        copy($path, $copy);

        return ['name' => $name, 'type' => '', 'tmp_name' => $copy, 'error' => UPLOAD_ERR_OK, 'size' => filesize($copy)];
    }

    private function photo(string $path, int $width, int $height): string
    {
        $image = imagecreatetruecolor($width, $height);
        for ($x = 0; $x < $width; $x += 4) {
            imagefilledrectangle($image, $x, 0, $x + 3, $height - 1, imagecolorallocate($image, ($x * 7) % 256, ($x * 3) % 256, 120));
        }
        imagejpeg($image, $path, 90);
        imagedestroy($image);

        return $path;
    }

    /** Menyisipkan EXIF berisi arah foto, seperti foto dari kamera HP. */
    private function withExifOrientation(string $jpeg, int $orientation): string
    {
        $tiff = "MM\x00\x2A\x00\x00\x00\x08" . "\x00\x01" . "\x01\x12\x00\x03\x00\x00\x00\x01" . pack('n', $orientation) . "\x00\x00" . "\x00\x00\x00\x00";
        $payload = "Exif\x00\x00" . $tiff;
        $segment = "\xFF\xE1" . pack('n', strlen($payload) + 2) . $payload;
        // Sesudah penanda awal dan bagian JFIF.
        $app0Length = unpack('n', substr($jpeg, 4, 2))[1];
        $at = 4 + $app0Length;

        return substr($jpeg, 0, $at) . $segment . substr($jpeg, $at);
    }

    private function removeTree(string $path): void
    {
        if (! is_dir($path)) {
            return;
        }
        foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($path, \FilesystemIterator::SKIP_DOTS), \RecursiveIteratorIterator::CHILD_FIRST) as $item) {
            $item->isDir() ? @rmdir($item->getPathname()) : @unlink($item->getPathname());
        }
        @rmdir($path);
    }
}
