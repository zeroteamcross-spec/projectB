<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Tagihan perpanjangan showroom yang memilih opsi "Promo perpanjangan paket".
 *
 * Saat showroom memilih opsi itu, harga normal perpanjangannya (harga normal
 * per bulan x durasi opsi, PlanBillingOptions) disalin ke
 * `showrooms.selected_plan_renewal_base_price`.
 * Diskon perpanjangan TIDAK disalin: dibaca dari Master Harga setiap kali
 * tagihan perpanjangan dibuat, jadi Admin bisa menggantinya kapan pun dan
 * berlaku untuk tagihan perpanjangan berikutnya. Tagihan yang sudah mulai
 * dibayar (diperiksa Admin, atau Virtual Account/QRIS yang masih bisa
 * dibayar) tidak berubah.
 *
 * selected_plan_price tetap berisi jumlah tagihan siklus berjalan, jadi
 * semua bagian yang menagih (Midtrans, transfer manual, email, add-on,
 * riwayat) membaca kolom yang sama seperti sebelumnya. Kolom itu diisi ulang:
 * - saat pembayaran dikonfirmasi (nextPlanPrice(), siklus berikutnya);
 * - saat Admin menyimpan Master Harga (PricingPlanService);
 * - tepat sebelum showroom mulai membayar (ShowroomService).
 */
final class PromoRenewalPricing
{
    /**
     * Diskon perpanjangan terbaru untuk paket dan periode ini, 0 kalau
     * paketnya, durasinya, atau promonya sudah tidak ada. Paket dan durasi
     * nonaktif tetap dibaca: showroom yang sudah memakainya tetap berjalan.
     */
    public static function discountPercent(array $plans, ?string $planName, ?string $billingPeriod): float
    {
        $planName = is_string($planName) ? $planName : '';

        foreach ($plans as $plan) {
            if (! is_array($plan) || ($plan['name'] ?? null) !== $planName) {
                continue;
            }

            $option = PlanBillingOptions::find($plan, $billingPeriod, true);

            return $option !== null ? (float) $option['renewal_discount_percent'] : 0.0;
        }

        return 0.0;
    }

    /**
     * Tagihan siklus berikutnya untuk showroom promo, atau null untuk
     * showroom lain (aturan lama: harga perpanjangan apa adanya).
     */
    public static function nextPlanPrice(array $showroom, array $plans): ?float
    {
        $base = $showroom['selected_plan_renewal_base_price'] ?? null;

        if (! is_numeric($base)) {
            return null;
        }

        return PlanBillingOptions::discounted(
            (float) $base,
            self::discountPercent($plans, $showroom['selected_plan_name'] ?? null, $showroom['selected_plan_billing_period'] ?? null)
        );
    }

    /**
     * Tagihan perpanjangan yang seharusnya untuk showroom promo yang sudah
     * melewati pembayaran pertamanya, atau null (bukan promo, atau
     * pembayaran pertamanya belum lunas).
     */
    public static function awaitingBillPrice(array $showroom, array $plans): ?float
    {
        if (($showroom['selected_plan_renewal_price'] ?? null) !== null) {
            return null;
        }

        return self::nextPlanPrice($showroom, $plans);
    }

    /**
     * Harga perpanjangan yang ditampilkan untuk showroom yang pembayaran
     * pertamanya (harga promo) belum lunas: harga normal dikurangi diskon
     * perpanjangan terbaru. Null kalau tidak ada harga perpanjangan.
     */
    public static function upcomingRenewalPrice(array $showroom, array $plans): ?float
    {
        $renewal = $showroom['selected_plan_renewal_price'] ?? null;

        if (! is_numeric($renewal)) {
            return null;
        }

        $base = $showroom['selected_plan_renewal_base_price'] ?? null;

        return is_numeric($base) ? self::nextPlanPrice($showroom, $plans) : (float) $renewal;
    }
}
