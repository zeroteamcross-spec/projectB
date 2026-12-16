<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Showrooms\Requests\UpsertShowroomRequest;
use Tests\TestCase;

/**
 * Warna header showroom: hanya kode #RRGGBB, boleh dikosongkan (kembali ke
 * warna bawaan).
 */
class ShowroomHeaderColorTest extends TestCase
{
    public function run(): void
    {
        $this->validHexColorIsAccepted();
        $this->emptyColorResetsToDefault();
        $this->invalidColorIsRejected();
        $this->blankNameIsRejected();
        $this->omittedNameIsAllowed();
    }

    private function blankNameIsRejected(): void
    {
        foreach (['', '   ', null] as $name) {
            $request = $this->request(['name' => $name, 'tab_title' => 'Tab']);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new UpsertShowroomRequest($request))->validate();
            }, 'name');
        }
    }

    private function omittedNameIsAllowed(): void
    {
        $payload = (new UpsertShowroomRequest($this->request(['tab_title' => 'Tab'])))->validate();
        $this->assertSame(false, array_key_exists('name', $payload));
    }

    private function validHexColorIsAccepted(): void
    {
        $payload = (new UpsertShowroomRequest($this->request(['header_color' => '#1F5B60'])))->validate();
        $this->assertSame('#1F5B60', $payload['header_color']);
    }

    private function emptyColorResetsToDefault(): void
    {
        $payload = (new UpsertShowroomRequest($this->request(['header_color' => ''])))->validate();
        $this->assertSame('', $payload['header_color']);
    }

    private function invalidColorIsRejected(): void
    {
        foreach (['red', '#12345', '#zzzzzz', 'url(x)'] as $color) {
            $request = $this->request(['header_color' => $color]);
            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new UpsertShowroomRequest($request))->validate();
            }, 'header_color');
        }
    }

    private function request(array $body): Request
    {
        return new Request('PATCH', '/api/seller/showroom', '/api/seller/showroom', [], $body);
    }
}
