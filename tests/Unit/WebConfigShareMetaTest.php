<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Admin\Support\HomeShareMetadata;
use App\Modules\MasterData\Requests\UploadAppShareImageRequest;
use App\Modules\MasterData\Services\MasterAssetService;
use App\Modules\MasterData\Services\MasterDataService;
use ReflectionMethod;
use Tests\TestCase;

/**
 * Menu Meta di Konfigurasi WEB (2026-12-28): judul, deskripsi, dan gambar
 * yang tampil saat halaman utama carlynk.id/ dibagikan ke WhatsApp. Hanya
 * halaman utama; isian kosong tetap Nama Web, Tagline, dan logo.
 */
class WebConfigShareMetaTest extends TestCase
{
    private const ADMIN = ['id' => 1, 'role' => 'admin'];

    private const BASE_PAYLOAD = [
        'app_name' => 'Carlynk',
        'tagline' => 'Satu platform untuk manajemen Showroom Mobil',
        'whatsapp_number' => '081234567890',
        'icon_url' => '/uploads/master/apps/app-icon-1.svg',
    ];

    /** @var string[] */
    private array $temporaryFiles = [];

    public function run(): void
    {
        try {
            $this->onlyFilledFieldsReachTheHomePage();
            $this->onlyRasterImagesOnThisSiteOrHttpsAreUsed();
            $this->savingKeepsTheRestOfTheThemeAndEmptyFieldsAreRemoved();
            $this->onlySentFieldsChange();
            $this->tooLongTextsAndSvgImagesAreRejected();
            $this->uploadsBecomeA1200x630JpegCutFromTheMiddle();
            $this->uploadRulesRejectSvgAndSmallImages();
            $this->theServerShellUsesItOnlyOnTheHomePage();
        } finally {
            foreach ($this->temporaryFiles as $file) {
                if (is_file($file)) {
                    unlink($file);
                }
            }
        }
    }

    private function onlyFilledFieldsReachTheHomePage(): void
    {
        $this->assertSame([], HomeShareMetadata::forPage([]), 'Belum diisi: halaman utama tetap seperti sebelumnya.');
        $this->assertSame(
            ['meta_title' => null, 'meta_description' => null, 'meta_image_url' => null],
            HomeShareMetadata::config(['brand' => ['appName' => 'Carlynk']])
        );

        $page = HomeShareMetadata::forPage([HomeShareMetadata::THEME_KEY => [
            'title' => 'Carlynk - Website showroom mobil',
            'description' => 'Kelola katalog, Marketing, dan transaksi showroom dalam satu tempat.',
            'imageUrl' => '/uploads/master/apps/app-share-abc.jpg',
        ]]);
        $this->assertSame('Carlynk - Website showroom mobil', $page['share_title']);
        $this->assertSame('Kelola katalog, Marketing, dan transaksi showroom dalam satu tempat.', $page['share_description']);
        $this->assertSame('/uploads/master/apps/app-share-abc.jpg', $page['share_image_url']);
        $this->assertSame('1200', $page['share_image_width'], 'Ukuran gambar unggahan sudah pasti.');
        $this->assertSame('630', $page['share_image_height']);

        $onlyDescription = HomeShareMetadata::forPage([HomeShareMetadata::THEME_KEY => ['description' => 'Hanya deskripsi']]);
        $this->assertSame(['share_description' => 'Hanya deskripsi'], $onlyDescription, 'Judul dan gambar kosong tetap Nama Web dan logo.');
    }

    private function onlyRasterImagesOnThisSiteOrHttpsAreUsed(): void
    {
        $external = HomeShareMetadata::forPage([HomeShareMetadata::THEME_KEY => ['imageUrl' => 'https://cdn.example.test/banner.png']]);
        $this->assertSame('https://cdn.example.test/banner.png', $external['share_image_url']);
        $this->assertTrue(! isset($external['share_image_width']), 'Ukuran gambar dari luar tidak diketahui, jadi tidak disebut.');

        $this->assertSame([], HomeShareMetadata::forPage([HomeShareMetadata::THEME_KEY => ['imageUrl' => '/uploads/master/apps/app-icon-1.svg']]), 'SVG tidak tampil di WhatsApp.');
        $this->assertTrue(! HomeShareMetadata::isShareableImageUrl('javascript:alert(1)'));
        $this->assertTrue(! HomeShareMetadata::isShareableImageUrl('//evil.example/x.jpg'));
        $this->assertTrue(! HomeShareMetadata::isShareableImageUrl('https://x.test/a b.jpg'));
        $this->assertSame('Dua baris jadi satu', HomeShareMetadata::line("  Dua\nbaris \t jadi   satu "));
        $this->assertSame(null, HomeShareMetadata::line('   '));
        $this->assertSame(null, HomeShareMetadata::line(['bukan teks']));
    }

    private function savingKeepsTheRestOfTheThemeAndEmptyFieldsAreRemoved(): void
    {
        $saved = $this->save([
            'brand' => ['appName' => 'Lama', 'shortMark' => 'CL'],
            'colors' => ['primary' => '#b91c1c'],
        ], self::BASE_PAYLOAD + [
            'meta_title' => '  Carlynk   untuk showroom ',
            'meta_description' => "Website showroom\nlengkap",
            'meta_image_url' => '/uploads/master/apps/app-share-abc.jpg',
        ]);

        $this->assertSame([
            'title' => 'Carlynk untuk showroom',
            'description' => 'Website showroom lengkap',
            'imageUrl' => '/uploads/master/apps/app-share-abc.jpg',
        ], $saved['theme'][HomeShareMetadata::THEME_KEY]);
        $this->assertSame('#b91c1c', $saved['theme']['colors']['primary'], 'Isian tema lain (Design Studio) tetap.');
        $this->assertSame('CL', $saved['theme']['brand']['shortMark']);
        $this->assertSame('Carlynk untuk showroom', $saved['config']['meta_title']);
        $this->assertSame('/uploads/master/apps/app-share-abc.jpg', $saved['config']['meta_image_url']);

        $cleared = $this->save($saved['theme'], self::BASE_PAYLOAD + [
            'meta_title' => '',
            'meta_description' => '   ',
            'meta_image_url' => '',
        ]);
        $this->assertTrue(! array_key_exists(HomeShareMetadata::THEME_KEY, $cleared['theme']), 'Semua isian kosong: Meta dihapus dari tema.');
        $this->assertSame(null, $cleared['config']['meta_description']);
    }

    private function onlySentFieldsChange(): void
    {
        $theme = [HomeShareMetadata::THEME_KEY => ['title' => 'Judul', 'description' => 'Deskripsi', 'imageUrl' => '/uploads/master/apps/app-share-abc.jpg']];

        $withoutMeta = $this->save($theme, self::BASE_PAYLOAD);
        $this->assertSame($theme[HomeShareMetadata::THEME_KEY], $withoutMeta['theme'][HomeShareMetadata::THEME_KEY], 'Tanpa isian Meta: Meta tidak berubah.');

        $titleOnly = $this->save($theme, self::BASE_PAYLOAD + ['meta_title' => 'Judul baru']);
        $this->assertSame('Judul baru', $titleOnly['theme'][HomeShareMetadata::THEME_KEY]['title']);
        $this->assertSame('Deskripsi', $titleOnly['theme'][HomeShareMetadata::THEME_KEY]['description']);
        $this->assertSame('/uploads/master/apps/app-share-abc.jpg', $titleOnly['theme'][HomeShareMetadata::THEME_KEY]['imageUrl']);
    }

    private function tooLongTextsAndSvgImagesAreRejected(): void
    {
        $this->expectException(ValidationException::class, fn () => $this->save([], self::BASE_PAYLOAD + [
            'meta_title' => str_repeat('a', HomeShareMetadata::MAX_TITLE_LENGTH + 1),
        ]), 'meta_title');
        $this->expectException(ValidationException::class, fn () => $this->save([], self::BASE_PAYLOAD + [
            'meta_description' => str_repeat('é', HomeShareMetadata::MAX_DESCRIPTION_LENGTH + 1),
        ]), 'meta_description');
        $this->expectException(ValidationException::class, fn () => $this->save([], self::BASE_PAYLOAD + [
            'meta_image_url' => '/uploads/master/apps/app-icon-1.svg',
        ]), 'meta_image_url');

        // Tepat di batas (dihitung per huruf, bukan per byte) masih boleh.
        $limit = $this->save([], self::BASE_PAYLOAD + [
            'meta_title' => str_repeat('é', HomeShareMetadata::MAX_TITLE_LENGTH),
        ]);
        $this->assertSame(HomeShareMetadata::MAX_TITLE_LENGTH, mb_strlen((string) $limit['config']['meta_title']));
    }

    private function uploadsBecomeA1200x630JpegCutFromTheMiddle(): void
    {
        $assets = new MasterAssetService();

        // Gambar lebar 3000 x 1000: tepi kiri/kanan merah, tengah (500-2500) biru.
        $wide = imagecreatetruecolor(3000, 1000);
        imagefill($wide, 0, 0, imagecolorallocate($wide, 220, 30, 30));
        imagefilledrectangle($wide, 500, 0, 2500, 999, imagecolorallocate($wide, 30, 60, 220));
        $wideFile = $this->temporaryImage($wide, 'png');
        $stored = $assets->storeAppShareImage(['tmp_name' => $wideFile], 'image/png');
        $output = base_path('public' . $stored['path']);
        $this->temporaryFiles[] = $output;

        $this->assertTrue(strpos($stored['path'], HomeShareMetadata::UPLOAD_PATH_PREFIX) === 0, $stored['path']);
        $this->assertSame('image/jpeg', $stored['mime_type']);
        $info = getimagesize($output);
        $this->assertSame([1200, 630, IMAGETYPE_JPEG], [$info[0], $info[1], $info[2]]);
        $result = imagecreatefromjpeg($output);
        [$red, , $blue] = $this->rgb($result, 600, 315);
        $this->assertTrue($blue > 180 && $red < 80, 'Bagian tengah gambar yang dipakai.');
        [$edgeRed, , $edgeBlue] = $this->rgb($result, 5, 315);
        $this->assertTrue($edgeBlue > 180 && $edgeRed < 80, 'Potongan 1905 px di tengah: tepi merahnya terbuang.');

        // PNG transparan: bagian transparan menjadi putih, bukan hitam.
        $clear = imagecreatetruecolor(1200, 630);
        imagesavealpha($clear, true);
        imagealphablending($clear, false);
        imagefill($clear, 0, 0, imagecolorallocatealpha($clear, 0, 0, 0, 127));
        $clearStored = $assets->storeAppShareImage(['tmp_name' => $this->temporaryImage($clear, 'png')], 'image/png');
        $clearOutput = base_path('public' . $clearStored['path']);
        $this->temporaryFiles[] = $clearOutput;
        [$r, $g, $b] = $this->rgb(imagecreatefromjpeg($clearOutput), 100, 100);
        $this->assertTrue($r > 240 && $g > 240 && $b > 240, 'Latar transparan menjadi putih.');
    }

    private function uploadRulesRejectSvgAndSmallImages(): void
    {
        $svgBase = tempnam(sys_get_temp_dir(), 'meta');
        $this->temporaryFiles[] = $svgBase;
        $svg = $svgBase . '.svg';
        file_put_contents($svg, '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"></svg>');
        $this->temporaryFiles[] = $svg;
        $this->expectException(ValidationException::class, fn () => $this->validateUpload($svg), 'image');

        $small = $this->temporaryImage(imagecreatetruecolor(500, 300), 'jpg');
        $this->expectException(ValidationException::class, fn () => $this->validateUpload($small), 'image');

        $this->expectException(ValidationException::class, fn () => (new UploadAppShareImageRequest(
            new Request('POST', '/api/master-data/assets/app-share-images', '/api/master-data/assets/app-share-images')
        ))->validate(), 'image');

        $good = $this->temporaryImage(imagecreatetruecolor(800, 600), 'jpg');
        $payload = $this->validateUpload($good);
        $this->assertSame('image/jpeg', $payload['mime_type']);
    }

    private function theServerShellUsesItOnlyOnTheHomePage(): void
    {
        $index = (string) file_get_contents(dirname(__DIR__, 2) . '/public/index.php');
        foreach ([
            "\$isMainHomePage = \$normalizedPath === '/'\n            && \$customDomainShowroomSlug === ''\n            && isMainCarlynkHost();",
            "HomeShareMetadata::forPage(\$theme)",
            "upsertPublicHtmlMeta(\$html, 'property', 'og:image:width', \$shareImageWidth)",
            "upsertPublicHtmlMeta(\$html, 'property', 'og:image:height', \$shareImageHeight)",
        ] as $needle) {
            $normalized = str_replace("\r\n", "\n", $index);
            $this->assertTrue(strpos($normalized, $needle) !== false, $needle);
        }
    }

    private function save(array $theme, array $payload): array
    {
        $service = new WebConfigService($this->unusedMasters());
        $config = (new ReflectionMethod($service, 'normalizePayload'))->invoke($service, $payload, self::ADMIN);
        $next = (new ReflectionMethod($service, 'themeWithConfig'))->invoke($service, $theme, $config);

        return [
            'theme' => $next,
            'config' => (new ReflectionMethod($service, 'configFromTheme'))->invoke($service, $next),
        ];
    }

    private function unusedMasters(): MasterDataService
    {
        return new class extends MasterDataService {
            public function __construct()
            {
            }
        };
    }

    private function validateUpload(string $file): array
    {
        $request = new Request('POST', '/api/master-data/assets/app-share-images', '/api/master-data/assets/app-share-images', [], [], [], [
            'image' => ['name' => basename($file), 'tmp_name' => $file, 'error' => UPLOAD_ERR_OK, 'size' => filesize($file)],
        ]);

        return (new UploadAppShareImageRequest($request))->validate();
    }

    /** @param \GdImage $image */
    private function temporaryImage($image, string $type): string
    {
        $base = tempnam(sys_get_temp_dir(), 'meta');
        $this->temporaryFiles[] = $base;
        $file = $base . '.' . $type;
        $type === 'png' ? imagepng($image, $file) : imagejpeg($image, $file, 90);
        imagedestroy($image);
        $this->temporaryFiles[] = $file;

        return $file;
    }

    /** @param \GdImage $image */
    private function rgb($image, int $x, int $y): array
    {
        $color = imagecolorat($image, $x, $y);

        return [($color >> 16) & 0xFF, ($color >> 8) & 0xFF, $color & 0xFF];
    }
}
