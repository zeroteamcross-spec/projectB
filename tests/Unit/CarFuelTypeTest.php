<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Cars\Mappers\CarMapper;
use App\Modules\Cars\Requests\CreateCarRequest;
use App\Modules\Cars\Requests\UpdateCarRequest;
use App\Modules\Cars\Services\CarService;
use Tests\TestCase;

/**
 * Bahan bakar mobil: wajib saat membuat mobil, hanya empat pilihan, tidak
 * bisa dikosongkan lewat edit, dan ikut tampil di data mobil. Mobil listrik
 * menyimpan kapasitas baterai dan jarak sekali isi daya, bukan cc.
 */
class CarFuelTypeTest extends TestCase
{
    public function run(): void
    {
        $this->fuelTypeIsRequiredWhenCreatingCar();
        $this->onlyKnownFuelTypesAreAccepted();
        $this->eachFuelTypeIsAccepted();
        $this->updateWithoutFuelTypeStillPasses();
        $this->updateCannotClearFuelType();
        $this->mapperExposesFuelType();
        $this->electricSpecsAreValidated();
        $this->savedSpecsFollowTheFuelType();
        $this->mapperExposesElectricSpecs();
    }

    private function electricSpecsAreValidated(): void
    {
        $payload = (new CreateCarRequest($this->carRequest($this->baseCar() + ['fuel_type' => 'listrik', 'battery_capacity_kwh' => 50.8, 'electric_range_km' => 400])))->validate();
        $this->assertSame(50.8, $payload['battery_capacity_kwh']);
        $this->assertSame(400, $payload['electric_range_km']);

        foreach ([['battery_capacity_kwh', -1], ['battery_capacity_kwh', 10000], ['battery_capacity_kwh', 'besar'], ['electric_range_km', -5], ['electric_range_km', 400.5]] as [$field, $value]) {
            $request = $this->carRequest($this->baseCar() + ['fuel_type' => 'listrik', $field => $value]);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new CreateCarRequest($request))->validate();
            }, $field);
        }
    }

    private function savedSpecsFollowTheFuelType(): void
    {
        // Mobil listrik tidak menyimpan cc; mobil lain tidak menyimpan baterai.
        $service = (new \ReflectionClass(CarService::class))->newInstanceWithoutConstructor();
        $normalize = new \ReflectionMethod($service, 'normalizePayload');
        $specs = ['engine_capacity_cc' => 1500, 'battery_capacity_kwh' => '50.84', 'electric_range_km' => '400'];

        $electric = $normalize->invoke($service, $this->baseCar() + ['fuel_type' => 'listrik'] + $specs);
        $this->assertSame(null, $electric['engine_capacity_cc']);
        $this->assertSame(50.8, $electric['battery_capacity_kwh']);
        $this->assertSame(400, $electric['electric_range_km']);

        foreach (['bensin', 'solar', 'hybrid', null] as $fuel) {
            $other = $normalize->invoke($service, $this->baseCar() + ['fuel_type' => $fuel] + $specs);
            $this->assertSame(1500, $other['engine_capacity_cc']);
            $this->assertSame(null, $other['battery_capacity_kwh']);
            $this->assertSame(null, $other['electric_range_km']);
        }

        $empty = $normalize->invoke($service, $this->baseCar() + ['fuel_type' => 'listrik', 'battery_capacity_kwh' => '', 'electric_range_km' => null]);
        $this->assertSame(null, $empty['battery_capacity_kwh']);
        $this->assertSame(null, $empty['electric_range_km']);
    }

    private function mapperExposesElectricSpecs(): void
    {
        $mapped = CarMapper::toArray($this->mapperRow() + ['fuel_type' => 'listrik', 'battery_capacity_kwh' => '50.8', 'electric_range_km' => '400']);
        $this->assertSame(50.8, $mapped['battery_capacity_kwh']);
        $this->assertSame(400, $mapped['electric_range_km']);

        // Baris tanpa kolom baru (mis. kueri lama) tetap terbaca.
        $old = CarMapper::toArray($this->mapperRow() + ['fuel_type' => 'bensin']);
        $this->assertSame(null, $old['battery_capacity_kwh']);
        $this->assertSame(null, $old['electric_range_km']);
    }

    private function fuelTypeIsRequiredWhenCreatingCar(): void
    {
        $request = $this->carRequest($this->baseCar());

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new CreateCarRequest($request))->validate();
        }, 'fuel_type');
    }

    private function onlyKnownFuelTypesAreAccepted(): void
    {
        $request = $this->carRequest($this->baseCar() + ['fuel_type' => 'pertalite']);

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new CreateCarRequest($request))->validate();
        }, 'fuel_type');
    }

    private function eachFuelTypeIsAccepted(): void
    {
        foreach (['bensin', 'solar', 'hybrid', 'listrik'] as $fuel) {
            $payload = (new CreateCarRequest($this->carRequest($this->baseCar() + ['fuel_type' => $fuel])))->validate();
            $this->assertSame($fuel, $payload['fuel_type']);
        }
    }

    private function updateWithoutFuelTypeStillPasses(): void
    {
        // Edit sebagian (mis. lokasi) pada mobil lama tidak dipaksa mengisi
        // bahan bakar lewat API; form seller yang mewajibkannya.
        $payload = (new UpdateCarRequest($this->carRequest(['location_name' => 'Surabaya'], 'PATCH')))->validate();
        $this->assertSame('Surabaya', $payload['location_name']);
    }

    private function updateCannotClearFuelType(): void
    {
        $request = $this->carRequest(['fuel_type' => ''], 'PATCH');

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new UpdateCarRequest($request))->validate();
        }, 'fuel_type');
    }

    private function mapperExposesFuelType(): void
    {
        $mapped = CarMapper::toArray(['fuel_type' => 'solar'] + $this->mapperRow());
        $this->assertSame('solar', $mapped['fuel_type']);
    }

    private function mapperRow(): array
    {
        return [
            'id' => 1, 'seller_user_id' => 2, 'showroom_id' => 3, 'listing_status' => 'published', 'stock' => 1,
            'license_plate_number' => null, 'brand_name' => 'Toyota', 'model_name' => 'Avanza', 'sub_model_name' => 'G',
            'primary_color' => null, 'secondary_color' => null, 'color_variation' => null, 'document_type' => null,
            'registration_date' => null, 'transmission' => 'automatic', 'engine_number' => null,
            'chassis_number' => null, 'location_name' => null, 'engine_capacity_cc' => null, 'mileage_km' => null,
            'seat_count' => null, 'previous_owner_count' => null, 'has_service_book' => 0, 'key_count' => 1,
            'description' => null, 'youtube_url' => null, 'price_cash' => 100, 'price_discount' => null,
            'price_credit' => null, 'dp_amount' => 10, 'inspection_summary_status' => 'not_checked',
            'published_at' => null, 'external_sale_note' => null, 'external_sale_marked_at' => null,
            'external_sale_marked_by' => null, 'created_at' => null, 'updated_at' => null, 'car_cover_image' => null,
        ];
    }

    private function baseCar(): array
    {
        return [
            'brand_name' => 'Toyota',
            'model_name' => 'Avanza',
            'price_cash' => 200000000,
            'dp_amount' => 5000000,
        ];
    }

    private function carRequest(array $body, string $method = 'POST'): Request
    {
        return new Request($method, '/api/seller/cars', '/api/seller/cars', [], $body);
    }
}
