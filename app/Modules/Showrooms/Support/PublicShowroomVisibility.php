<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Apakah halaman publik showroom (katalog, detail mobil, transaksi) tayang.
 *
 * Tayang hanya bila showroom tidak dinonaktifkan Admin DAN pemiliknya sudah
 * disetujui Admin (persetujuan baru bisa diberikan sesudah paket dibayar).
 * Selain itu pengunjung melihat halaman maintenance. Nilainya dikirim sebagai
 * `showroom.is_active` oleh halaman showroom (ShowroomService::validateSlug)
 * dan link marketing (AffiliateService), yang dibaca
 * publicContextService.inactiveShowroomContext() di frontend.
 */
final class PublicShowroomVisibility
{
    public static function isLive($isActive, $ownerIsApproved): bool
    {
        return (int) $isActive === 1 && (int) $ownerIsApproved === 1;
    }
}
