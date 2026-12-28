<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Fitur "WA Gateway" sebagai bagian paket Master Harga
 * (`data_json.plans[].allows_wa_gateway`, keputusan pemilik produk
 * 2026-12-28).
 *
 * - Paket tanpa kolom ini TIDAK termasuk WA Gateway (fitur baru; admin
 *   mencentang paket yang mendapatkannya).
 * - Berbeda dengan Domain Custom, centang ini berlaku langsung: tidak ada
 *   salinan di tabel showrooms. Showroom dicocokkan ke paketnya lewat
 *   `showrooms.selected_plan_name` setiap kali dibutuhkan, jadi semua
 *   showroom di paket itu, termasuk yang sudah berlangganan, langsung ikut
 *   dibuka atau ditutup.
 */
final class PlanWaGateway
{
    public static function planAllows(?array $plan): bool
    {
        if ($plan === null || ! array_key_exists('allows_wa_gateway', $plan)) {
            return false;
        }

        return filter_var($plan['allows_wa_gateway'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false;
    }
}
