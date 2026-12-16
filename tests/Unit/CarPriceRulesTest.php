<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Cars\Requests\CreateCarRequest;
use App\Modules\Cars\Requests\UpdateCarRequest;
use Tests\TestCase;

/**
 * Harga diskon adalah harga promo pengganti harga cash, jadi harus lebih
 * kecil dari harga cash. Tanpa harga diskon, atau tanpa harga cash di
 * payload, aturan ini tidak berlaku.
 */
class CarPriceRulesTest extends TestCase
{
    public function run(): void
    {
        $this->promoBelowCashIsAccepted();
        $this->promoNotBelowCashIsRejected();
        $this->noPromoIsAccepted();
        $this->updateWithoutCashSkipsTheRule();
        $this->registrationYearMustBeRealistic();
        $this->plateMustLookLikeAnIndonesianPlate();
    }

    private function registrationYearMustBeRealistic(): void
    {
        $thisYear = (int) date('Y');
        foreach (['1950-01-01', $thisYear . '-01-01'] as $date) {
            $payload = (new CreateCarRequest($this->carRequest($this->baseCar() + ['registration_date' => $date])))->validate();
            $this->assertSame($date, $payload['registration_date']);
        }
        foreach (['1890-01-01', ($thisYear + 1) . '-01-01', '2035-01-01'] as $date) {
            $request = $this->carRequest(['registration_date' => $date], 'PATCH');
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new UpdateCarRequest($request))->validate();
            }, 'registration_date');
        }
    }

    private function plateMustLookLikeAnIndonesianPlate(): void
    {
        foreach (['B 9911 UJI', 'D 12 A', 'AB 1', 'b1234abc', '  B   1234  XY '] as $plate) {
            (new CreateCarRequest($this->carRequest($this->baseCar() + ['license_plate_number' => $plate])))->validate();
        }
        foreach (['123', 'QA-MASTER-397714', 'B 73547 YY', 'UJI 0001', 'B 1234 ABCD'] as $plate) {
            $request = $this->carRequest(['license_plate_number' => $plate], 'PATCH');
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new UpdateCarRequest($request))->validate();
            }, 'license_plate_number');
        }
        $this->assertSame(true, true);
    }

    private function promoBelowCashIsAccepted(): void
    {
        $payload = (new CreateCarRequest($this->carRequest($this->baseCar() + ['price_discount' => 145000000])))->validate();
        $this->assertSame(145000000, $payload['price_discount']);
    }

    private function promoNotBelowCashIsRejected(): void
    {
        foreach ([150000000, 200000000] as $promo) {
            $request = $this->carRequest($this->baseCar() + ['price_discount' => $promo]);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new CreateCarRequest($request))->validate();
            }, 'price_discount');

            $update = $this->carRequest(['price_cash' => 150000000, 'price_discount' => $promo], 'PATCH');
            $this->expectException(ValidationException::class, static function () use ($update): void {
                (new UpdateCarRequest($update))->validate();
            }, 'price_discount');
        }
    }

    private function noPromoIsAccepted(): void
    {
        foreach ([null, 0, ''] as $promo) {
            (new CreateCarRequest($this->carRequest($this->baseCar() + ['price_discount' => $promo])))->validate();
        }
        $this->assertSame(true, true);
    }

    private function updateWithoutCashSkipsTheRule(): void
    {
        $payload = (new UpdateCarRequest($this->carRequest(['price_discount' => 145000000], 'PATCH')))->validate();
        $this->assertSame(145000000, $payload['price_discount']);
    }

    private function baseCar(): array
    {
        return [
            'brand_name' => 'Toyota',
            'model_name' => 'Avanza',
            'fuel_type' => 'bensin',
            'price_cash' => 150000000,
            'dp_amount' => 5000000,
        ];
    }

    private function carRequest(array $body, string $method = 'POST'): Request
    {
        return new Request($method, '/api/seller/cars', '/api/seller/cars', [], $body);
    }
}
