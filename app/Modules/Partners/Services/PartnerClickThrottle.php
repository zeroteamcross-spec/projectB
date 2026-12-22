<?php

declare(strict_types=1);

namespace App\Modules\Partners\Services;

use App\Modules\Auth\Services\LoginThrottle;

/**
 * Membatasi pencatatan klik link Mitra per alamat IP, supaya jumlah klik di
 * akun Mitra tidak bisa digelembungkan dengan mengirim permintaan berulang.
 * Browser sendiri tidak mengirim ulang kode yang sama dalam 5 menit, jadi
 * pengunjung biasa tidak pernah sampai ke batas ini.
 */
class PartnerClickThrottle extends LoginThrottle
{
    public function __construct()
    {
        // 30 klik per 10 menit per alamat IP.
        parent::__construct(base_path('storage/cache/partner-clicks'), 30, 600);
    }

    protected function limitMessage(int $waitSeconds): string
    {
        return 'Klik link Mitra belum bisa dicatat sekarang.';
    }
}
