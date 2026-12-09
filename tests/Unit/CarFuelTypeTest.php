<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Cars\Mappers\CarMapper;
use App\Modules\Cars\Requests\CreateCarRequest;
use App\Modules\Cars\Requests\UpdateCarRequest;
use Tests\TestCase;

/**
 * Bahan bakar mobil: wajib saat membuat mobil, hanya empat pilihan, tidak
 * bisa dikosongkan lewat edit, dan ikut tampil di data mobil.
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
        $row = [
            'id' => 1, 'seller_user_id' => 2, 'showroom_id' => 3, 'listing_status' => 'published', 'stock' => 1,
            'license_plate_number' => null, 'brand_name' => 'Toyota', 'model_name' => 'Avanza', 'sub_model_name' => 'G',
            'primary_color' => null, 'secondary_color' => null, 'color_variation' => null, 'document_type' => null,
            'registration_date' => null, 'transmission' => 'automatic', 'fuel_type' => 'solar', 'engine_number' => null,
            'chassis_number' => null, 'location_name' => null, 'engine_capacity_cc' => null, 'mileage_km' => null,
            'seat_count' => null, 'previous_owner_count' => null, 'has_service_book' => 0, 'key_count' => 1,
            'description' => null, 'youtube_url' => null, 'price_cash' => 100, 'price_discount' => null,
            'price_credit' => null, 'dp_amount' => 10, 'inspection_summary_status' => 'not_checked',
            'published_at' => null, 'external_sale_note' => null, 'external_sale_marked_at' => null,
            'external_sale_marked_by' => null, 'created_at' => null, 'updated_at' => null, 'car_cover_image' => null,
        ];

        $mapped = CarMapper::toArray($row);
        $this->assertSame('solar', $mapped['fuel_type']);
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
