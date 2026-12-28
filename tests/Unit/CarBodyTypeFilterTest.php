<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Cars\Services\CarBodyTypeService;
use App\Modules\Cars\Services\CarService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use Tests\TestCase;

/**
 * Tombol jenis mobil (SUV, MPV, ...) di katalog: jenis diambil dari master
 * merek per model, dicocokkan ke mobil lewat nama merek+model tanpa
 * membedakan huruf besar-kecil, dan "lainnya" menangkap model tanpa jenis.
 */
class CarBodyTypeFilterTest extends TestCase
{
    public function run(): void
    {
        $this->catalogFiltersByBodyTypeAndReportsCounts();
        $this->otherTypeCatchesModelsWithoutType();
        $this->typeWithoutModelsReturnsNothing();
        $this->yearFilterUsesRegistrationDate();
        $this->brandOptionsUseMasterNamesFromAllCars();
        $this->brandNamesFilterRunsOnServer();
        $this->fuelTypeFilterRunsOnServer();
        $this->priceBelowFilterUsesBuyerPrice();
    }

    private function priceBelowFilterUsesBuyerPrice(): void
    {
        // Tombol "< 200jt": harga promo dipakai bila lebih murah, harga
        // tepat 200 juta tidak ikut, dan mobil tanpa harga tidak ikut.
        $result = $this->service()->catalog(['price_below' => 200000000, 'limit' => 20]);
        $names = array_map(static fn (array $car): string => $car['model_name'], $result['cars']);
        sort($names);

        $this->assertSame(['Avanza', 'Brio'], $names, 'Avanza 210 juta promo 195 juta ikut; Xpander tepat 200 juta dan Cortez tanpa harga tidak.');
        $this->assertSame(2, $result['meta']['total']);

        $both = $this->service()->catalog(['price_below' => 200000000, 'fuel_type' => 'listrik', 'limit' => 20]);
        $this->assertSame(['Brio'], array_map(static fn (array $car): string => $car['model_name'], $both['cars']), 'Bisa digabung dengan bahan bakar.');
    }

    private function fuelTypeFilterRunsOnServer(): void
    {
        // Tombol bahan bakar katalog (Bensin, Diesel, EV, Hybrid) dipakai
        // juga saat memuat halaman berikutnya, jadi server ikut menyaring.
        $models = function (string $fuel): array {
            $result = $this->service()->catalog(['fuel_type' => $fuel, 'limit' => 20]);
            $names = array_map(static fn (array $car): string => $car['model_name'], $result['cars']);
            sort($names);

            return $names;
        };

        $this->assertSame(['Avanza'], $models('bensin'), 'Fortuner juga bensin tetapi masih draft.');
        $this->assertSame(['Xpander'], $models('solar'));
        $this->assertSame(['Brio'], $models('listrik'));
        $this->assertSame([], $models('hybrid'), 'Cortez belum punya bahan bakar tersimpan.');
    }

    private function brandOptionsUseMasterNamesFromAllCars(): void
    {
        // limit 1: pilihan merek tetap dari seluruh mobil, bukan halaman ini.
        $result = $this->service()->catalog(['limit' => 1]);

        $this->assertSame([
            ['name' => 'Honda', 'total' => 1],
            ['name' => 'Mitsubishi', 'total' => 1],
            ['name' => 'Toyota', 'total' => 1],
            ['name' => 'Wuling', 'total' => 1],
        ], $result['meta']['brand_options'], 'Nama dari master (TOYOTA -> Toyota); mobil draft tidak dihitung.');
    }

    private function brandNamesFilterRunsOnServer(): void
    {
        $result = $this->service()->catalog(['brand_names' => 'toyota, HONDA', 'limit' => 20]);
        $models = array_map(static fn (array $car): string => $car['model_name'], $result['cars']);
        sort($models);

        $this->assertSame(['Avanza', 'Brio'], $models);
        $this->assertSame(2, $result['meta']['total']);
        // Pilihan merek tidak ikut menyempit oleh merek yang dipilih.
        $this->assertSame(4, count($result['meta']['brand_options']));
    }

    private function catalogFiltersByBodyTypeAndReportsCounts(): void
    {
        $service = $this->service();
        $result = $service->catalog(['body_type' => 'mpv', 'limit' => 20]);
        $models = array_map(static fn (array $car): string => $car['model_name'], $result['cars']);
        sort($models);

        $this->assertSame(['Avanza', 'Xpander'], $models, 'MPV harus memuat Avanza (merek TOYOTA huruf besar) dan Xpander.');
        $this->assertSame(2, $result['meta']['total']);
        foreach ($result['cars'] as $car) {
            $this->assertSame('mpv', $car['body_type']);
        }

        // Jumlah per jenis dihitung tanpa filter jenis itu sendiri; mobil
        // draft tidak ikut karena katalog hanya published/view_sold.
        $counts = $result['meta']['body_type_counts'];
        ksort($counts);
        $this->assertSame(['hatchback' => 1, 'lainnya' => 1, 'mpv' => 2], $counts);
    }

    private function otherTypeCatchesModelsWithoutType(): void
    {
        $result = $this->service()->catalog(['body_type' => 'lainnya', 'limit' => 20]);

        $this->assertSame(1, count($result['cars']));
        $this->assertSame('Cortez', $result['cars'][0]['model_name']);
        $this->assertSame('lainnya', $result['cars'][0]['body_type']);
    }

    private function typeWithoutModelsReturnsNothing(): void
    {
        $result = $this->service()->catalog(['body_type' => 'sedan', 'limit' => 20]);

        $this->assertSame(0, count($result['cars']));
        $this->assertSame(0, $result['meta']['total']);
    }

    private function yearFilterUsesRegistrationDate(): void
    {
        // Tahun di kartu = tahun tanggal registrasi; filter Tahun memakai itu.
        $result = $this->service()->catalog(['year' => 2021, 'limit' => 20]);
        $models = array_map(static fn (array $car): string => $car['model_name'], $result['cars']);
        sort($models);

        $this->assertSame(['Brio', 'Xpander'], $models);
    }

    private function service(): CarService
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE cars (
            id INTEGER PRIMARY KEY,
            seller_user_id INTEGER, showroom_id INTEGER NULL, listing_status TEXT, stock INTEGER,
            license_plate_number TEXT NULL, brand_name TEXT, model_name TEXT, sub_model_name TEXT NULL,
            primary_color TEXT NULL, secondary_color TEXT NULL, color_variation TEXT NULL,
            document_type TEXT NULL, registration_date TEXT NULL, transmission TEXT NULL, fuel_type TEXT NULL,
            engine_number TEXT NULL, chassis_number TEXT NULL, location_name TEXT NULL,
            engine_capacity_cc INTEGER NULL, battery_capacity_kwh REAL NULL, electric_range_km INTEGER NULL,
            mileage_km INTEGER NULL, seat_count INTEGER NULL,
            previous_owner_count INTEGER NULL, has_service_book INTEGER, key_count INTEGER,
            description TEXT NULL, youtube_url TEXT NULL, price_cash INTEGER NULL, price_discount INTEGER NULL,
            price_credit INTEGER NULL,
            dp_amount INTEGER NULL, inspection_summary_status TEXT, published_at TEXT NULL,
            external_sale_note TEXT NULL, external_sale_marked_at TEXT NULL, external_sale_marked_by INTEGER NULL,
            created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE car_images (
            id INTEGER PRIMARY KEY, car_id INTEGER, file_path TEXT, is_cover INTEGER,
            sort_order INTEGER, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, slug TEXT NULL, name TEXT NULL, is_active INTEGER, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE master_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT, master_key TEXT NOT NULL, data_json TEXT NOT NULL,
            api_version_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE api_versions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, resource_name TEXT NOT NULL, display_name TEXT NULL,
            version_number INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');

        $brands = json_encode(['brands' => [
            ['name' => 'Toyota', 'models' => [
                ['name' => 'Avanza', 'body_type' => 'mpv'],
                ['name' => 'Fortuner', 'body_type' => 'suv'],
            ]],
            ['name' => 'Mitsubishi', 'models' => [['name' => 'Xpander', 'body_type' => 'mpv']]],
            ['name' => 'Honda', 'models' => [['name' => 'Brio', 'body_type' => 'hatchback']]],
            ['name' => 'Wuling', 'models' => [['name' => 'Cortez']]],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('cars.brands', :json, '2026-01-01 00:00:00')");
        $stmt->execute(['json' => $brands]);

        $cars = [
            [1, 'published', 'TOYOTA', 'Avanza', '2020-12-31', 'bensin', 210000000, 195000000],
            [2, 'published', 'Mitsubishi', 'Xpander', '2021-01-01', 'solar', 200000000, null],
            [3, 'published', 'Honda', 'Brio', '2021-12-31', 'listrik', 150000000, null],
            [4, 'view_sold', 'Wuling', 'Cortez', '2022-01-01', null, null, null],
            [5, 'draft', 'Toyota', 'Fortuner', '2021-06-01', 'bensin', 100000000, null],
        ];
        $insert = $pdo->prepare("INSERT INTO cars
            (id, seller_user_id, showroom_id, listing_status, stock, brand_name, model_name,
             has_service_book, key_count, inspection_summary_status, registration_date, fuel_type,
             price_cash, price_discount, created_at)
            VALUES (:id, 7, NULL, :status, 1, :brand, :model, 0, 1, 'not_checked', :reg, :fuel, :cash, :discount, '2026-01-01 00:00:00')");
        foreach ($cars as [$id, $status, $brand, $model, $reg, $fuel, $cash, $discount]) {
            $insert->execute(['id' => $id, 'status' => $status, 'brand' => $brand, 'model' => $model, 'reg' => $reg, 'fuel' => $fuel, 'cash' => $cash, 'discount' => $discount]);
        }

        return new CarService(
            new CarRepository($pdo),
            new ShowroomRepository($pdo),
            null,
            new CarBodyTypeService(new MasterDataRepository($pdo))
        );
    }
}
