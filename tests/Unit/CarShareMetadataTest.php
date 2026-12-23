<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Cars\Support\CarShareMetadata;
use Tests\TestCase;

/**
 * Pratinjau tautan halaman mobil (audit buyer 2026-12-23, G): judul, harga,
 * ringkasan, dan foto mobilnya, hanya untuk mobil publik milik showroom di
 * alamat itu.
 */
class CarShareMetadataTest extends TestCase
{
    private const CAR = [
        'id' => 31, 'seller_user_id' => 7, 'showroom_id' => 2, 'listing_status' => 'published',
        'brand_name' => 'Toyota', 'model_name' => 'Avanza', 'sub_model_name' => '1.5 G',
        'registration_date' => '2019-03-01', 'mileage_km' => 81100, 'transmission' => 'automatic',
        'location_name' => 'Jakarta Selatan', 'price_cash' => 205000000, 'price_discount' => 199000000,
        'price_credit' => null, 'car_cover_image' => '/storage/uploads/cars/31/fa9328a788e130e8.jpg',
    ];

    private const SHOWROOM = ['id' => 2, 'user_id' => 7];

    public function run(): void
    {
        $this->readsCarIdFromShowroomAndMarketingPaths();
        $this->onlyPublicCarsOfThatShowroom();
        $this->buildsTitleSummaryAndPhoto();
        $this->serverHtmlUsesIt();
    }

    private function readsCarIdFromShowroomAndMarketingPaths(): void
    {
        $this->assertSame(31, CarShareMetadata::carIdFromPath('/hakim-mobilindo/cars/31'));
        $this->assertSame(31, CarShareMetadata::carIdFromPath('/hakim-mobilindo/budi/cars/31'));
        foreach (['/hakim-mobilindo', '/hakim-mobilindo/cars/abc', '/hakim-mobilindo/cars/31/', '/cars/31', '/a/b/c/cars/31', '/hakim/cars/0'] as $path) {
            $this->assertSame(null, CarShareMetadata::carIdFromPath($path), $path);
        }
    }

    private function onlyPublicCarsOfThatShowroom(): void
    {
        $this->assertTrue(CarShareMetadata::belongsTo(self::CAR, self::SHOWROOM, false));
        $this->assertTrue(CarShareMetadata::belongsTo(['listing_status' => 'view_sold'] + self::CAR, self::SHOWROOM, false), 'Mobil terjual tetap boleh dipratinjau.');
        $this->assertTrue(! CarShareMetadata::belongsTo(['showroom_id' => 3] + self::CAR, self::SHOWROOM, false), 'Mobil cabang lain tidak.');
        $this->assertTrue(CarShareMetadata::belongsTo(['showroom_id' => 3] + self::CAR, self::SHOWROOM, true), 'Tautan marketing: semua cabang satu akun.');
        $this->assertTrue(! CarShareMetadata::belongsTo(['seller_user_id' => 8] + self::CAR, self::SHOWROOM, true));
        foreach (['draft', 'archived', 'reserved', null] as $status) {
            $this->assertTrue(! CarShareMetadata::belongsTo(['listing_status' => $status] + self::CAR, self::SHOWROOM, false), var_export($status, true));
        }
    }

    private function buildsTitleSummaryAndPhoto(): void
    {
        $meta = CarShareMetadata::fromCar(self::CAR, 'Hakim Mobilindo');
        $this->assertSame('Toyota Avanza 1.5 G | Hakim Mobilindo', $meta['tab_title']);
        $this->assertSame('Toyota Avanza 1.5 G – Rp199.000.000', $meta['share_title']);
        $this->assertSame('2019 · 81.100 km · Automatic · Jakarta Selatan', $meta['share_description']);
        $this->assertSame('/storage/uploads/cars/31/fa9328a788e130e8.jpg?w=640', $meta['share_image_url']);

        $sold = CarShareMetadata::fromCar(['listing_status' => 'view_sold'] + self::CAR, 'Hakim Mobilindo');
        $this->assertSame('Toyota Avanza 1.5 G – Terjual', $sold['share_title']);

        $bare = CarShareMetadata::fromCar(['sub_model_name' => null, 'registration_date' => null, 'mileage_km' => 0, 'transmission' => 'cvt', 'location_name' => '', 'price_cash' => 0, 'price_discount' => 0, 'price_credit' => 0, 'car_cover_image' => 'https://example.com/a.jpg'] + self::CAR, '');
        $this->assertSame('Toyota Avanza', $bare['tab_title']);
        $this->assertSame('Toyota Avanza', $bare['share_title']);
        $this->assertSame('CVT', $bare['share_description']);
        $this->assertSame('', $bare['share_image_url'], 'Hanya foto mobil di folder unggahan.');
        $this->assertSame('Rp150.000.000', CarShareMetadata::priceText(['price_cash' => 150000000, 'price_discount' => 160000000]));
        $this->assertSame('Mobil pilihan', CarShareMetadata::carName([]));
    }

    private function serverHtmlUsesIt(): void
    {
        $index = (string) file_get_contents(dirname(__DIR__, 2) . '/public/index.php');
        foreach ([
            "CarShareMetadata::carIdFromPath(\$path)",
            "! empty(\$context['seller_is_approved']) && ! empty(\$context['is_active'])",
            "CarShareMetadata::belongsTo(\$car, \$context, \$referralCode !== null)",
            "\$tabTitleOverride = \$ownBranding['tab_title'];",
            "['property', 'og:title', \$shareTitle],",
            "upsertPublicHtmlMeta(\$html, 'property', 'og:image', \$absoluteShareImageUrl)",
        ] as $needle) {
            $this->assertTrue(strpos($index, $needle) !== false, $needle);
        }
    }
}
