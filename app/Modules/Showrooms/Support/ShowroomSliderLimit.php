<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Batas Slider Showroom (keputusan pemilik produk 2026-12-23): setiap
 * showroom boleh punya 1 slider tanpa melihat paketnya; slider tambahan
 * dibeli lewat Add-on Slider (AddonCatalog::TYPE_SLIDER) yang bisa dibeli
 * semua paket.
 *
 * Yang dihitung: semua slider showroom yang belum diarsipkan (tayang,
 * nonaktif, atau terjadwal). Slider arsip tidak dihitung, dan hanya bisa
 * dipulihkan selama masih ada sisa batas.
 */
final class ShowroomSliderLimit
{
    /** Slider gratis untuk setiap showroom. */
    public const FREE = 1;

    /** Batas yang berlaku: slider gratis + tambahan dari Add-on Slider aktif. */
    public static function total(int $addonQuantity): int
    {
        return self::FREE + max(0, $addonQuantity);
    }

    public static function reachedMessage(int $limit): string
    {
        return sprintf(
            'Batas slider Anda %d slider dan sudah terpakai semua. Arsipkan slider lain dulu, atau tambah batasnya dengan Add-on Slider di halaman Langganan.',
            $limit
        );
    }
}
