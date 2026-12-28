<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Tagihan perpanjangan showroom.
 *
 * Harga opsi (yang sudah didiskon) hanya untuk pembayaran pertama showroom
 * yang belum pernah berlangganan. Setiap tagihan setelahnya mengikuti Master
 * Harga saat tagihan itu dibuat: harga normal x durasi, dikurangi diskon
 * perpanjangan hanya kalau opsinya sedang dicentang "Promo perpanjangan
 * paket" (PlanBillingOptions `renewal_price`). Jadi Admin bisa mengubah harga
 * normal, diskon, atau mencabut centangnya kapan pun, dan perubahan itu
 * berlaku untuk tagihan perpanjangan berikutnya. Tagihan yang sudah mulai
 * dibayar (diperiksa Admin, atau Virtual Account/QRIS yang masih bisa
 * dibayar) tidak berubah.
 *
 * Kolom showroom:
 * - `selected_plan_price`: jumlah tagihan siklus berjalan, jadi semua bagian
 *   yang menagih (Midtrans, transfer manual, email, add-on, riwayat) membaca
 *   kolom yang sama;
 * - `selected_plan_renewal_price`: terisi selama pembayaran pertama (harga
 *   opsi) belum lunas;
 * - `selected_plan_renewal_base_price`: harga normal x durasi saat paket
 *   dipilih, hanya dipakai kalau paket atau durasinya sudah dihapus dari
 *   Master Harga.
 *
 * selected_plan_price diisi ulang:
 * - saat pembayaran dikonfirmasi (nextPlanPrice(), siklus berikutnya);
 * - saat Admin menyimpan Master Harga (PricingPlanService);
 * - tepat sebelum showroom mulai membayar (ShowroomService).
 */
final class PromoRenewalPricing
{
    /**
     * Harga perpanjangan paket dan durasi ini di Master Harga sekarang (opsi
     * harga perpanjangan, PlanBillingOptions::findRenewal()), atau null kalau
     * paketnya atau durasinya sudah tidak ada (atau harga normalnya Rp 0
     * tanpa harga nominal). Paket dan opsi nonaktif tetap dibaca: showroom
     * yang sudah memakainya tetap berjalan.
     */
    public static function currentPrice(array $plans, ?string $planName, ?string $billingPeriod): ?float
    {
        $planName = is_string($planName) ? $planName : '';

        foreach ($plans as $plan) {
            if (! is_array($plan) || ($plan['name'] ?? null) !== $planName) {
                continue;
            }

            $renewal = PlanBillingOptions::findRenewal($plan, $billingPeriod, true);

            return $renewal !== null && ($renewal['renewal_base_price'] !== null || $renewal['nominal_price'] !== null)
                ? (float) $renewal['renewal_price']
                : null;
        }

        return null;
    }

    /**
     * Tagihan siklus berikutnya: harga perpanjangan terbaru di Master Harga.
     * Paket atau durasinya sudah dihapus: harga normal yang disalin saat
     * paket dipilih, atau null (tagihan tersimpan dipakai apa adanya).
     */
    public static function nextPlanPrice(array $showroom, array $plans): ?float
    {
        $current = self::currentPrice($plans, $showroom['selected_plan_name'] ?? null, $showroom['selected_plan_billing_period'] ?? null);

        if ($current !== null) {
            return $current;
        }

        $base = $showroom['selected_plan_renewal_base_price'] ?? null;

        return is_numeric($base) ? (float) $base : null;
    }

    /**
     * Tagihan yang seharusnya untuk showroom yang sudah melewati pembayaran
     * pertamanya, atau null: pembayaran pertamanya (harga opsi) belum lunas,
     * atau harganya tidak bisa dibaca.
     *
     * Sudah melewati pembayaran pertama: siklus paket ini pernah
     * dikonfirmasi, atau paketnya dipilih setelah showroom pernah membayar
     * (renewal_base_price terisi tanpa renewal_price, ShowroomService::
     * planPricesFor()). $paidBefore: showroom ini punya riwayat pembayaran
     * lunas; untuk data lama yang memilih paket lain sebelum aturan ini.
     */
    public static function awaitingBillPrice(array $showroom, array $plans, bool $paidBefore = false): ?float
    {
        if (($showroom['selected_plan_renewal_price'] ?? null) !== null) {
            return null;
        }

        if (! $paidBefore
            && ! is_numeric($showroom['selected_plan_renewal_base_price'] ?? null)
            && empty($showroom['subscription_confirmed_at'])) {
            return null;
        }

        return self::nextPlanPrice($showroom, $plans);
    }

    /**
     * Harga perpanjangan yang ditampilkan selama pembayaran pertama (harga
     * opsi) belum lunas, menurut Master Harga sekarang. Null kalau tidak
     * ada pembayaran pertama yang menunggu.
     */
    public static function upcomingRenewalPrice(array $showroom, array $plans): ?float
    {
        $renewal = $showroom['selected_plan_renewal_price'] ?? null;

        if (! is_numeric($renewal)) {
            return null;
        }

        return self::nextPlanPrice($showroom, $plans) ?? (float) $renewal;
    }
}
