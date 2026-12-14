<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\NotFoundException;
use App\Modules\Cars\Policies\CarPolicy;
use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Cars\Services\CarService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use Tests\TestCase;

/**
 * Yang boleh dilihat pengunjung dari sebuah mobil: nomor polisi, mesin, dan
 * rangka hanya untuk pengelolanya, dan mobil showroom nonaktif tidak terbuka.
 */
class PublicCarExposureTest extends TestCase
{
    private const CAR = [
        'id' => 1, 'seller_user_id' => 7, 'showroom_id' => 5, 'showroom_name' => 'Showroom Uji',
        'showroom_slug' => 'showroom-uji', 'listing_status' => 'published', 'stock' => 1,
        'license_plate_number' => 'B 1234 XYZ', 'brand_name' => 'Toyota', 'model_name' => 'Avanza',
        'sub_model_name' => null, 'primary_color' => null, 'secondary_color' => null, 'color_variation' => null,
        'document_type' => null, 'registration_date' => null, 'transmission' => null, 'fuel_type' => null,
        'engine_number' => 'MESIN-1', 'chassis_number' => 'RANGKA-1', 'location_name' => null,
        'engine_capacity_cc' => null, 'mileage_km' => null, 'seat_count' => null, 'previous_owner_count' => null,
        'has_service_book' => 0, 'key_count' => 1, 'description' => null, 'price_cash' => 1, 'price_discount' => null,
        'price_credit' => null, 'inspection_summary_status' => 'not_checked', 'external_sale_note' => 'Catatan admin',
        'published_at' => null, 'created_at' => '2026-01-01 00:00:00', 'updated_at' => null,
    ];

    public function run(): void
    {
        $this->internalFieldsAreHiddenFromVisitors();
        $this->inactiveShowroomCarsAreHiddenFromVisitors();
        $this->onlyManagersCountAsManagers();
    }

    private function internalFieldsAreHiddenFromVisitors(): void
    {
        $service = $this->service(1);
        $fields = ['license_plate_number', 'engine_number', 'chassis_number', 'external_sale_note'];
        $visitors = [null, ['id' => 1, 'role' => 'buyer'], ['id' => 9, 'role' => 'seller'], ['id' => 3, 'role' => 'affiliate_admin']];

        foreach ($visitors as $visitor) {
            $car = $service->detail(1, $visitor);
            foreach ($fields as $field) {
                $this->assertTrue(array_key_exists($field, $car) && $car[$field] === null, $field . ' must be hidden.');
            }
            $this->assertSame('showroom-uji', $car['showroom_slug']);
        }

        foreach ($service->catalog([])['cars'] as $car) {
            foreach ($fields as $field) {
                $this->assertTrue($car[$field] === null, $field . ' must be hidden in the catalog.');
            }
        }

        foreach ([['id' => 7, 'role' => 'seller'], ['id' => 2, 'role' => 'admin']] as $manager) {
            $this->assertSame('B 1234 XYZ', $service->detail(1, $manager)['license_plate_number']);
        }
        $this->assertSame('B 1234 XYZ', $service->sellerCars(['id' => 7, 'role' => 'seller'], [])['cars'][0]['license_plate_number']);
        $this->assertSame('MESIN-1', $service->adminCars(['id' => 2, 'role' => 'admin'], [])['cars'][0]['engine_number']);
    }

    private function inactiveShowroomCarsAreHiddenFromVisitors(): void
    {
        foreach ([$this->service(0), $this->service(null)] as $service) {
            foreach ([null, ['id' => 1, 'role' => 'buyer']] as $visitor) {
                $this->expectException(NotFoundException::class, static function () use ($service, $visitor): void {
                    $service->detail(1, $visitor);
                });
            }

            $this->assertSame(1, $service->detail(1, ['id' => 7, 'role' => 'seller'])['id']);
            $this->assertSame(1, $service->detail(1, ['id' => 2, 'role' => 'admin'])['id']);
        }
    }

    private function onlyManagersCountAsManagers(): void
    {
        $this->assertTrue(! CarPolicy::canManage(self::CAR, null));
        $this->assertTrue(! CarPolicy::canManage(self::CAR, ['id' => 7, 'role' => 'buyer']));
        $this->assertTrue(CarPolicy::canManage(self::CAR, ['id' => 7, 'role' => 'seller']));
        $this->assertTrue(CarPolicy::canManage(self::CAR, ['id' => 20, 'role' => 'seller_staff', 'staff_showroom_id' => 5]));
        $this->assertTrue(! CarPolicy::canManage(self::CAR, ['id' => 20, 'role' => 'seller_staff', 'staff_showroom_id' => 6]));
    }

    /** @param int|null $isActive null = showroom sudah dihapus */
    private function service(?int $isActive): CarService
    {
        $pdo = $this->sqlite();
        $cars = new class($pdo) extends CarRepository {
            public array $row = [];

            public function findById(int $id, bool $includeArchived = false): ?array
            {
                return $this->row;
            }

            public function list(array $filters, int $limit, int $offset): array
            {
                return [$this->row];
            }

            public function count(array $filters): int
            {
                return 1;
            }
        };
        $cars->row = self::CAR;
        $showrooms = new class($pdo) extends ShowroomRepository {
            public ?int $isActive = 1;

            public function findById(int $id): ?array
            {
                return $this->isActive === null ? null : ['id' => $id, 'is_active' => $this->isActive];
            }
        };
        $showrooms->isActive = $isActive;

        return new CarService($cars, $showrooms);
    }
}
