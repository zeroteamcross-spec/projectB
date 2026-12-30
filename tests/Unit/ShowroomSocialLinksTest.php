<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Showrooms\Requests\UpsertShowroomRequest;
use App\Modules\Showrooms\Support\ShowroomSocialLinks;
use ReflectionMethod;
use Tests\TestCase;

/**
 * Sosial media showroom: nama akun atau link, disimpan sebagai link https
 * lengkap ke situs jaringan itu saja.
 */
class ShowroomSocialLinksTest extends TestCase
{
    public function run(): void
    {
        $this->usernamesBecomeProfileLinks();
        $this->linksAreKeptOnTheirOwnSite();
        $this->emptyValueClearsTheAccount();
        $this->wrongOrUnsafeValuesAreRejected();
        $this->requestReportsTheFieldThatIsWrong();
        $this->serviceKeepsAccountsThatAreNotSent();
    }

    private function usernamesBecomeProfileLinks(): void
    {
        $this->assertSame('https://www.instagram.com/hakimmobil', ShowroomSocialLinks::normalize('instagram_url', '@hakimmobil'));
        $this->assertSame('https://www.instagram.com/toko.jaya_88', ShowroomSocialLinks::normalize('instagram_url', ' toko.jaya_88 '));
        $this->assertSame('https://www.facebook.com/tokojaya', ShowroomSocialLinks::normalize('facebook_url', 'tokojaya'));
        $this->assertSame('https://www.youtube.com/@tokojaya', ShowroomSocialLinks::normalize('youtube_url', '@tokojaya'));
        $this->assertSame('https://www.youtube.com/@tokojaya', ShowroomSocialLinks::normalize('youtube_url', 'tokojaya'));
        $this->assertSame('https://www.tiktok.com/@toko.jaya', ShowroomSocialLinks::normalize('tiktok_url', '@toko.jaya'));
    }

    private function linksAreKeptOnTheirOwnSite(): void
    {
        $this->assertSame('https://instagram.com/hakimmobil', ShowroomSocialLinks::normalize('instagram_url', 'instagram.com/hakimmobil'));
        $this->assertSame('https://www.instagram.com/hakimmobil/', ShowroomSocialLinks::normalize('instagram_url', 'http://www.instagram.com/hakimmobil/'));
        $this->assertSame('https://www.facebook.com/profile.php?id=100012345', ShowroomSocialLinks::normalize('facebook_url', 'https://www.facebook.com/profile.php?id=100012345#about'));
        $this->assertSame('https://m.facebook.com/tokojaya', ShowroomSocialLinks::normalize('facebook_url', 'm.facebook.com/tokojaya'));
        $this->assertSame('https://youtu.be/abcdefghijk', ShowroomSocialLinks::normalize('youtube_url', 'https://youtu.be/abcdefghijk'));
        $this->assertSame('https://www.youtube.com/@tokojaya', ShowroomSocialLinks::normalize('youtube_url', 'www.youtube.com/@tokojaya'));
        $this->assertSame('https://vt.tiktok.com/ZSabc123/', ShowroomSocialLinks::normalize('tiktok_url', 'https://vt.tiktok.com/ZSabc123/'));
    }

    private function emptyValueClearsTheAccount(): void
    {
        foreach (['', '   ', null] as $value) {
            $this->assertNull(ShowroomSocialLinks::normalize('instagram_url', $value));
            $this->assertNull(ShowroomSocialLinks::error('instagram_url', $value));
        }
    }

    private function wrongOrUnsafeValuesAreRejected(): void
    {
        $cases = [
            ['instagram_url', 'https://evil.example/hakimmobil'],
            ['instagram_url', 'https://instagram.com.evil.example/x'],
            ['instagram_url', 'https://www.facebook.com/tokojaya'],
            ['instagram_url', 'instagram.com'],
            ['instagram_url', 'https://www.instagram.com/'],
            ['instagram_url', 'javascript:alert(1)'],
            ['instagram_url', 'ftp://instagram.com/x'],
            ['instagram_url', 'https://instagram.com:8443/x'],
            ['instagram_url', 'https://user@instagram.com/x'],
            ['instagram_url', 'https://instagram.com/a"b'],
            ['instagram_url', 'Toko Jaya Mobil'],
            ['instagram_url', '@'],
            ['instagram_url', '...'],
            ['facebook_url', 'Toko Jaya Mobil'],
            ['tiktok_url', 'https://www.youtube.com/@tokojaya'],
            ['youtube_url', 'https://www.youtube.com/@' . str_repeat('a', 260)],
        ];
        foreach ($cases as [$field, $value]) {
            $this->assertNull(ShowroomSocialLinks::normalize($field, $value), "Seharusnya ditolak: {$field} = {$value}");
            $this->assertNotNull(ShowroomSocialLinks::error($field, $value), "Seharusnya ada pesan: {$field} = {$value}");
        }
        $this->assertSame(
            'Isi Instagram dengan nama akun (contoh: @namaakun) atau link instagram.com/namaakun.',
            ShowroomSocialLinks::error('instagram_url', 'https://evil.example/x')
        );
    }

    private function requestReportsTheFieldThatIsWrong(): void
    {
        $payload = (new UpsertShowroomRequest($this->request([
            'instagram_url' => '@hakimmobil',
            'facebook_url' => '',
            'youtube_url' => 'youtube.com/@tokojaya',
            'tiktok_url' => '@tokojaya',
        ])))->validate();
        $this->assertSame('@hakimmobil', $payload['instagram_url']);
        $this->assertSame(true, array_key_exists('facebook_url', $payload));

        foreach (['instagram_url', 'facebook_url', 'youtube_url', 'tiktok_url'] as $field) {
            $request = $this->request([$field => 'https://evil.example/akun']);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new UpsertShowroomRequest($request))->validate();
            }, $field);
        }
    }

    /**
     * Simpan showroom menulis ulang seluruh baris: akun yang tidak dikirim
     * (mis. simpan paket saja) harus diambil dari data lama, bukan dikosongkan.
     */
    private function serviceKeepsAccountsThatAreNotSent(): void
    {
        // Showroom tiruan (sqlite) yang sama dengan tes batas Marketing.
        [$pdo, $service] = (new ReflectionMethod(MarketingLimitTest::class, 'showroomFixture'))->invoke(new MarketingLimitTest());
        $seller = ['id' => 1, 'role' => 'seller'];

        $saved = $service->upsertMine($seller, ['instagram_url' => '@jayamotor', 'tiktok_url' => 'tiktok.com/@jayamotor']);
        $this->assertSame('https://www.instagram.com/jayamotor', $saved['instagram_url']);
        $this->assertSame('https://tiktok.com/@jayamotor', $saved['tiktok_url']);
        $this->assertNull($saved['facebook_url']);
        $this->assertNull($saved['youtube_url']);

        $service->upsertMine($seller, ['name' => 'Jaya Motor Baru']);
        $service->upsertMine($seller, ['selected_plan_name' => 'Basic']);
        $row = $pdo->query('SELECT instagram_url, tiktok_url FROM showrooms WHERE id = 100')->fetch();
        $this->assertSame('https://www.instagram.com/jayamotor', $row['instagram_url'], 'Simpan nama/paket tidak menghapus Instagram.');
        $this->assertSame('https://tiktok.com/@jayamotor', $row['tiktok_url'], 'Simpan nama/paket tidak menghapus TikTok.');

        $cleared = $service->upsertMine($seller, ['instagram_url' => '']);
        $this->assertNull($cleared['instagram_url'], 'Isian kosong menghapus akun itu.');
        $this->assertSame('https://tiktok.com/@jayamotor', $cleared['tiktok_url']);

        $repository = str_replace("\r\n", "\n", (string) file_get_contents(__DIR__ . '/../../app/Modules/Showrooms/Repositories/ShowroomRepository.php'));
        $this->assertSame(3, substr_count($repository, "tab_title,\n                    instagram_url, facebook_url, youtube_url, tiktok_url,"), 'findById/findByUserId/findAllByUserId membaca sosial media.');
        $this->assertTrue(str_contains($repository, 'sh.instagram_url, sh.facebook_url, sh.youtube_url, sh.tiktok_url,'), 'Halaman publik membaca sosial media.');
    }

    private function request(array $body): Request
    {
        return new Request('PATCH', '/api/seller/showroom', '/api/seller/showroom', [], $body);
    }
}
