<?php

declare(strict_types=1);

namespace App\Modules\Partners\Services;

use App\Modules\Auth\Services\LoginThrottle;

/**
 * Membatasi pembacaan data promosi Mitra (kotak "Direkomendasikan oleh" di
 * carlynk.id) per alamat IP, supaya nama dan nomor WhatsApp Mitra tidak bisa
 * dikumpulkan dengan menebak kode Mitra satu per satu. Pengunjung biasa
 * membacanya sekali per halaman yang dibuka.
 */
class PartnerPromoThrottle extends LoginThrottle
{
    public function __construct()
    {
        // 60 pembacaan per 10 menit per alamat IP.
        parent::__construct(base_path('storage/cache/partner-promo'), 60, 600);
    }

    protected function limitMessage(int $waitSeconds): string
    {
        return 'Data Mitra belum bisa dimuat sekarang.';
    }
}
