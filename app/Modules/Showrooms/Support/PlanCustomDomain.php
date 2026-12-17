<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Fitur "Domain Custom" sebagai bagian paket Master Harga.
 *
 * - Di Master Harga: `data_json.plans[].allows_custom_domain`. Paket yang
 *   belum punya kolom ini (semua paket sebelum fitur ini ada) dianggap
 *   termasuk Domain Custom, supaya tidak ada showroom yang terkunci saat
 *   fitur ini dipasang. Admin melepas centangnya sendiri.
 * - Di showroom: `showrooms.selected_plan_allows_custom_domain`, disalin
 *   (snapshot) saat showroom memilih atau mengganti paket, persis seperti
 *   batas listing. Mengubah centang di Master Harga hanya berlaku untuk
 *   showroom yang memilih paket setelahnya. NULL (belum pernah memilih paket
 *   sejak kolom ini ada) = termasuk.
 *
 * Paket tanpa fitur ini tidak bisa mendaftarkan atau memverifikasi domain,
 * admin tidak bisa mengaktifkannya, dan domain yang sudah aktif berhenti
 * melayani pengunjung (ShowroomRepository::findByCustomDomain()). Domainnya
 * jalan lagi begitu showroom pindah ke paket yang termasuk fitur ini.
 */
final class PlanCustomDomain
{
    public const LOCKED_MESSAGE = 'Paket showroom Anda tidak termasuk fitur Domain Custom. Ganti ke paket yang termasuk Domain Custom di halaman Langganan.';

    public const ADMIN_LOCKED_MESSAGE = 'Paket showroom ini tidak termasuk fitur Domain Custom, jadi domainnya tidak bisa diaktifkan.';

    /** Nilai `allows_custom_domain` sebuah paket Master Harga. */
    public static function planAllows(array $plan): bool
    {
        if (! array_key_exists('allows_custom_domain', $plan) || $plan['allows_custom_domain'] === null) {
            return true;
        }

        return filter_var($plan['allows_custom_domain'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? true;
    }

    /** Apakah showroom ini (dari baris tabel showrooms) boleh memakai domain custom. */
    public static function showroomAllows(array $showroom): bool
    {
        $value = $showroom['selected_plan_allows_custom_domain'] ?? null;

        return $value === null || $value === '' || (bool) (int) $value;
    }
}
