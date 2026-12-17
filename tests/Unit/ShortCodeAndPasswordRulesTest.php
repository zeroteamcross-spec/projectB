<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Admin\Requests\CreateAccountRequest;
use App\Modules\Affiliate\Requests\CreateAffiliateRequest;
use App\Modules\Affiliate\Requests\RecordClickRequest;
use App\Modules\Affiliate\Requests\UpsertSellerAffiliateRequest;
use App\Modules\Auth\Requests\RegisterRequest;
use App\Modules\Users\Requests\ChangePasswordRequest;
use Tests\TestCase;

/**
 * URL marketing boleh 1 karakter (seperti URL showroom), dan password
 * minimal 6 karakter di semua formulir.
 */
class ShortCodeAndPasswordRulesTest extends TestCase
{
    public function run(): void
    {
        $this->marketingCodeMayBeOneCharacter();
        $this->passwordNeedsSixCharacters();
    }

    private function marketingCodeMayBeOneCharacter(): void
    {
        $marketing = ['name' => 'Uji', 'email' => 'a@b.test', 'phone_number' => '081234567890', 'referral_code' => 'a', 'status' => 'active', 'password' => 'abc123', 'password_confirmation' => 'abc123'];
        (new UpsertSellerAffiliateRequest(new Request('POST', '/api/seller/affiliates', '/api/seller/affiliates', [], $marketing)))->validate();
        (new RecordClickRequest(new Request('POST', '/api/affiliates/clicks', '/api/affiliates/clicks', [], ['referral_code' => 'a'])))->validate();
        $this->assertTrue(true, 'A one-character marketing code is accepted.');

        $this->expectException(ValidationException::class, static function () use ($marketing): void {
            (new UpsertSellerAffiliateRequest(new Request('POST', '/api/seller/affiliates', '/api/seller/affiliates', [], ['referral_code' => ''] + $marketing)))->validate();
        }, 'referral_code');
    }

    private function passwordNeedsSixCharacters(): void
    {
        $register = ['role' => 'seller', 'name' => 'Uji', 'email' => 'a@b.test', 'phone_number' => '081234567890', 'showroom' => ['name' => 'Uji', 'slug' => 'u', 'city_name' => 'Kota Bekasi', 'phone_number' => '081234567890']];
        (new RegisterRequest(new Request('POST', '/api/auth/register', '/api/auth/register', [], ['password' => 'abc123'] + $register)))->validate();
        $this->expectException(ValidationException::class, static function () use ($register): void {
            (new RegisterRequest(new Request('POST', '/api/auth/register', '/api/auth/register', [], ['password' => 'abc12'] + $register)))->validate();
        }, 'password');

        (new ChangePasswordRequest(new Request('POST', '/api/me/password', '/api/me/password', [], ['current_password' => 'lama', 'new_password' => 'abc123', 'new_password_confirmation' => 'abc123'])))->validate();
        $this->expectException(ValidationException::class, static function (): void {
            (new ChangePasswordRequest(new Request('POST', '/api/me/password', '/api/me/password', [], ['current_password' => 'lama', 'new_password' => 'abc12', 'new_password_confirmation' => 'abc12'])))->validate();
        }, 'new_password');

        $this->expectException(ValidationException::class, static function (): void {
            (new CreateAccountRequest(new Request('POST', '/api/admin/accounts', '/api/admin/accounts', [], ['name' => 'Uji', 'email' => 'a@b.test', 'role' => 'admin', 'password' => 'abc12'])))->validate();
        }, 'password');
        $this->assertTrue(class_exists(CreateAffiliateRequest::class), 'Affiliate request still loads.');
    }
}
