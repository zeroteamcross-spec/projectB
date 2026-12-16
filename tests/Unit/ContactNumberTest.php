<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Core\Validation\ContactNumber;
use App\Modules\Affiliate\Requests\UpsertSellerAffiliateRequest;
use App\Modules\Auth\Requests\RegisterRequest;
use App\Modules\Showrooms\Requests\UpsertShowroomRequest;
use Tests\TestCase;

/**
 * Nomor telepon/WA: hanya angka (boleh +, spasi, tanda minus, titik,
 * kurung), 9-15 angka. Nomor rekening: hanya angka, 5-20 angka.
 */
class ContactNumberTest extends TestCase
{
    public function run(): void
    {
        $this->phoneShapes();
        $this->accountShapes();
        $this->showroomEditUsesTheRules();
        $this->marketingPhoneUsesTheRule();
        $this->registrationUsesTheRules();
    }

    private function phoneShapes(): void
    {
        foreach (['081234567890', '0812-3456-7890', '+62 812 3456 7890', '(021) 555-1234', '6280000000201', ''] as $ok) {
            $this->assertSame(null, ContactNumber::phoneError('Nomor', $ok));
        }
        foreach (['12', 'abc-12', '0812abc4567', '1234567890123456'] as $bad) {
            $this->assertSame(true, ContactNumber::phoneError('Nomor', $bad) !== null);
        }
    }

    private function accountShapes(): void
    {
        foreach (['1234567890', '123-456-7890', '000000000001', ''] as $ok) {
            $this->assertSame(null, ContactNumber::accountNumberError('Rekening', $ok));
        }
        foreach (['12ab34', '1234', '123456789012345678901', 'BCA 123456'] as $bad) {
            $this->assertSame(true, ContactNumber::accountNumberError('Rekening', $bad) !== null);
        }
    }

    private function showroomEditUsesTheRules(): void
    {
        foreach ([['phone_number', 'abc-12'], ['bank_account_number', '12ab34']] as [$field, $value]) {
            $request = new Request('PATCH', '/api/showrooms/1/mine', '/api/showrooms/1/mine', [], [$field => $value]);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new UpsertShowroomRequest($request))->validate();
            }, $field);
        }
        $ok = new Request('PATCH', '/api/showrooms/1/mine', '/api/showrooms/1/mine', [], ['phone_number' => '0812 3456 7890', 'bank_account_number' => '1234567890']);
        (new UpsertShowroomRequest($ok))->validate();
    }

    private function marketingPhoneUsesTheRule(): void
    {
        $body = ['name' => 'Uji', 'email' => 'a@b.test', 'phone_number' => '12', 'referral_code' => 'uji-alur', 'status' => 'active', 'password' => 'abc12345', 'password_confirmation' => 'abc12345'];
        $request = new Request('POST', '/api/seller/affiliates', '/api/seller/affiliates', [], $body);
        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new UpsertSellerAffiliateRequest($request))->validate();
        }, 'phone_number');
    }

    private function registrationUsesTheRules(): void
    {
        $base = ['role' => 'seller', 'name' => 'Uji', 'email' => 'a@b.test', 'password' => 'abc12345', 'showroom' => ['name' => 'Uji', 'slug' => 'uji-alur', 'city_name' => 'Kota Bekasi']];
        foreach ([['phone_number', 'abc-12'], ['bank_account_number', '12ab34']] as [$field, $value]) {
            $body = $base;
            $body['showroom'][$field] = $value;
            $request = new Request('POST', '/api/auth/register', '/api/auth/register', [], $body);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new RegisterRequest($request))->validate();
            }, 'showroom.' . $field);
        }
        $body = $base;
        $body['showroom']['phone_number'] = '0812-3456-7890';
        $body['showroom']['bank_account_number'] = '1234567890';
        (new RegisterRequest(new Request('POST', '/api/auth/register', '/api/auth/register', [], $body)))->validate();
    }
}
