<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Fitur "Slider Showroom" sebagai bagian paket Master Harga: pemilik showroom
 * membuat slidernya sendiri untuk Beranda pembeli showroomnya (keputusan
 * 2026-12-23, lihat scripts/sql/20261223_showroom_sliders.sql).
 *
 * - Di Master Harga: `data_json.plans[].allows_custom_slider`. Fitur baru:
 *   paket yang belum punya kolom ini TIDAK termasuk, admin yang mencentang.
 * - Di showroom: `showrooms.selected_plan_allows_custom_slider`, disalin
 *   (snapshot) saat showroom memilih atau mengganti paket, persis seperti
 *   Domain Custom. Mengubah centang di Master Harga hanya berlaku untuk
 *   showroom yang memilih paket setelahnya. NULL (belum memilih paket sejak
 *   kolom ini ada) = tidak termasuk.
 *
 * Showroom tanpa fitur ini tidak bisa menambah, mengubah, atau mengaktifkan
 * slider, dan slider yang sudah ada berhenti tampil di Beranda pembeli
 * (Beranda kembali memakai slider admin). Slidernya tidak dihapus dan tampil
 * lagi begitu showroom pindah ke paket yang termasuk fitur ini.
 */
final class PlanCustomSlider
{
    public const LOCKED_MESSAGE = 'Paket showroom Anda belum termasuk Slider Showroom. Ganti ke paket yang termasuk Slider Showroom di halaman Langganan.';

    /** Nilai `allows_custom_slider` sebuah paket Master Harga. */
    public static function planAllows(array $plan): bool
    {
        if (! array_key_exists('allows_custom_slider', $plan) || $plan['allows_custom_slider'] === null) {
            return false;
        }

        return filter_var($plan['allows_custom_slider'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false;
    }

    /** Apakah showroom ini (dari baris tabel showrooms) boleh memakai slider sendiri. */
    public static function showroomAllows(array $showroom): bool
    {
        $value = $showroom['selected_plan_allows_custom_slider'] ?? null;

        return $value !== null && $value !== '' && (bool) (int) $value;
    }
}
