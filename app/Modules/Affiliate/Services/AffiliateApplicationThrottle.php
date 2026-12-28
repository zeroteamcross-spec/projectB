<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Modules\Auth\Services\LoginThrottle;

/**
 * Membatasi kiriman formulir Daftar Marketing per alamat IP, supaya formulir
 * publik ini tidak dipakai membanjiri showroom dengan pendaftar palsu. Kode
 * verifikasi email sudah punya batasnya sendiri.
 */
class AffiliateApplicationThrottle extends LoginThrottle
{
    public function __construct()
    {
        // 10 kiriman per jam per alamat IP.
        parent::__construct(base_path('storage/cache/affiliate-applications'), 10, 3600);
    }

    protected function limitMessage(int $waitSeconds): string
    {
        $minutes = max(1, (int) ceil($waitSeconds / 60));

        return sprintf('Terlalu banyak pendaftaran dari jaringan ini. Coba lagi dalam %d menit.', $minutes);
    }
}
