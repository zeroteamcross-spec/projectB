<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Pilihan durasi langganan satu paket Master Harga (mis. Bulanan dan
 * Tahunan dengan harga berbeda).
 *
 * Durasi utama tetap dibaca dari kolom paket yang sudah ada (`price`,
 * `original_price`, `discount_first_payment_only`, `billing_period`), jadi
 * paket lama dan bagian aplikasi yang hanya mengenal satu harga tetap
 * memakai durasi itu. Durasi tambahan ada di `additional_billing_options`,
 * masing-masing dengan keempat kolom yang sama. Batas listing, marketing,
 * dan isi paket berlaku sama untuk semua durasi.
 *
 * Satu durasi dikenali dari jumlah bulannya (BillingCycle::months()), jadi
 * dua durasi dengan jumlah bulan yang sama tidak bisa ada di satu paket:
 * yang pertama dipakai. Aturan ini harus sama persis dengan
 * public/assets/js/utils/planBillingOptions.js.
 */
final class PlanBillingOptions
{
    /**
     * Semua durasi paket, durasi utama lebih dulu.
     *
     * @return list<array{price: float, original_price: float|null, discount_first_payment_only: bool, billing_period: string|null, months: int}>
     */
    public static function all(array $plan): array
    {
        $options = [];
        $seenMonths = [];
        $candidates = array_merge(
            [$plan],
            is_array($plan['additional_billing_options'] ?? null) ? $plan['additional_billing_options'] : []
        );

        foreach ($candidates as $index => $candidate) {
            if (! is_array($candidate)) {
                continue;
            }

            $option = self::normalize($candidate);

            // Durasi tambahan tanpa periode tidak bisa dibedakan dari durasi
            // utama, jadi dilewati. Durasi utama tetap dipakai apa adanya
            // (paket lama boleh tanpa periode: dibaca 1 bulan).
            if ($index > 0 && $option['billing_period'] === null) {
                continue;
            }

            if (isset($seenMonths[$option['months']])) {
                continue;
            }

            $seenMonths[$option['months']] = true;
            $options[] = $option;
        }

        return $options;
    }

    /**
     * Durasi dengan jumlah bulan yang sama seperti $billingPeriod, atau null
     * kalau paket ini tidak menjual durasi itu.
     */
    public static function find(array $plan, ?string $billingPeriod): ?array
    {
        if ($billingPeriod === null || trim($billingPeriod) === '') {
            return null;
        }

        $months = BillingCycle::months($billingPeriod);

        foreach (self::all($plan) as $option) {
            if ($option['months'] === $months) {
                return $option;
            }
        }

        return null;
    }

    /**
     * @return array{price: float, original_price: float|null, discount_first_payment_only: bool, billing_period: string|null, months: int}
     */
    private static function normalize(array $option): array
    {
        $price = max(0.0, (float) ($option['price'] ?? 0));
        // Harga asli hanya berlaku kalau lebih besar dari harga yang dibayar
        // (sama seperti sebelumnya di ShowroomService::resolveSelectedPlan()).
        $originalPrice = $option['original_price'] ?? null;
        $originalPrice = is_numeric($originalPrice) && (float) $originalPrice > $price ? (float) $originalPrice : null;
        $billingPeriod = is_string($option['billing_period'] ?? null) ? trim($option['billing_period']) : '';

        return [
            'price' => $price,
            'original_price' => $originalPrice,
            'discount_first_payment_only' => $originalPrice !== null && (bool) ($option['discount_first_payment_only'] ?? false),
            'billing_period' => $billingPeriod !== '' ? $billingPeriod : null,
            'months' => BillingCycle::months($billingPeriod),
        ];
    }
}
