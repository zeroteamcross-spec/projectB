<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Showrooms\Support\PublicShowroomVisibility;
use Tests\TestCase;

/**
 * Halaman publik showroom tayang hanya bila showroom aktif dan pemiliknya
 * sudah disetujui Admin; selain itu pengunjung melihat halaman maintenance.
 */
class PublicShowroomVisibilityTest extends TestCase
{
    public function run(): void
    {
        $this->assertSame(true, PublicShowroomVisibility::isLive(1, 1));
        $this->assertSame(true, PublicShowroomVisibility::isLive('1', '1'));
        $this->assertSame(false, PublicShowroomVisibility::isLive(1, 0), 'pemilik belum disetujui');
        $this->assertSame(false, PublicShowroomVisibility::isLive(0, 1), 'dinonaktifkan Admin');
        $this->assertSame(false, PublicShowroomVisibility::isLive(0, 0));
        $this->assertSame(false, PublicShowroomVisibility::isLive(1, null), 'status persetujuan tidak terbaca');
    }
}
