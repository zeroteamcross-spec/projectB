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
 * memakai durasi itu. Durasi utama adalah "harga normal" paket: selalu
 * dijual, harganya nominal, dan harga per bulannya menjadi acuan diskon %
 * dan harga coret otomatis durasi lain. Label dan badge durasi utama ada di
 * `billing_label` dan `billing_badge` (karena `badge` milik paket).
 *
 * Durasi tambahan ada di `additional_billing_options`, masing-masing dengan:
 * - `billing_period`, `price`, `original_price` (harga coret manual),
 *   `discount_first_payment_only` (promo masa pertama);
 * - `label`, `badge`, `status` (active|inactive: durasi nonaktif tidak bisa
 *   dipilih lagi, showroom yang sudah memakainya tetap berjalan);
 * - `price_mode`: `nominal` (harga tetap untuk durasinya) atau `percent`
 *   (`discount_percent` dari harga per bulan durasi utama x jumlah bulan;
 *   `price` dihitung ulang di sini, nilai tersimpan tidak dipercaya).
 *
 * Harga coret: isian manual kalau lebih mahal dari harga bayar; kosong =
 * harga per bulan durasi utama x jumlah bulan (hanya durasi tambahan, dan
 * hanya kalau lebih mahal). Promo masa pertama: harga durasi hanya untuk
 * pembayaran pertama, perpanjangan = harga coret dikurangi
 * `renewal_discount_percent`. Diskon perpanjangan dibaca saat tagihan
 * perpanjangan dibuat (PromoRenewalPricing), jadi bisa diganti kapan pun.
 *
 * `featured_billing_period` di paket: durasi aktif yang harganya tampil
 * paling besar di kartu paket; kosong atau tidak cocok = durasi utama.
 *
 * Batas listing, marketing, dan isi paket berlaku sama untuk semua durasi.
 * Satu durasi dikenali dari jumlah bulannya (BillingCycle::months()), jadi
 * dua durasi dengan jumlah bulan yang sama tidak bisa ada di satu paket:
 * yang pertama dipakai. Aturan ini harus sama persis dengan
 * public/assets/js/utils/planBillingOptions.js.
 */
final class PlanBillingOptions
{
    /** Semua durasi satu paket, termasuk durasi utama. */
    public const MAX_OPTIONS = 12;

    public const MAX_LABEL_LENGTH = 50;

    public const MAX_BADGE_LENGTH = 30;

    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    public const PRICE_MODE_NOMINAL = 'nominal';

    public const PRICE_MODE_PERCENT = 'percent';

    /**
     * Durasi paket, durasi utama lebih dulu. Tanpa $includeInactive hanya
     * durasi yang masih dijual (aktif).
     *
     * @return list<array{price: float, original_price: float|null, discount_first_payment_only: bool, renewal_discount_percent: float, renewal_price: float, billing_period: string|null, months: int, label: string|null, badge: string|null, status: string, price_mode: string, discount_percent: float, is_main: bool, is_featured: bool}>
     */
    public static function all(array $plan, bool $includeInactive = false): array
    {
        $options = self::everyOption($plan);

        if ($includeInactive) {
            return $options;
        }

        return array_values(array_filter($options, static function (array $option): bool {
            return $option['status'] === self::STATUS_ACTIVE;
        }));
    }

    /**
     * Durasi dengan jumlah bulan yang sama seperti $billingPeriod, atau null
     * kalau paket ini tidak menjual durasi itu.
     */
    public static function find(array $plan, ?string $billingPeriod, bool $includeInactive = false): ?array
    {
        if ($billingPeriod === null || trim($billingPeriod) === '') {
            return null;
        }

        $months = BillingCycle::months($billingPeriod);

        foreach (self::all($plan, $includeInactive) as $option) {
            if ($option['months'] === $months) {
                return $option;
            }
        }

        return null;
    }

    /** Durasi yang tampil sebagai harga utama di kartu paket. */
    public static function featured(array $plan): array
    {
        foreach (self::all($plan) as $option) {
            if ($option['is_featured']) {
                return $option;
            }
        }

        return self::all($plan)[0];
    }

    /**
     * Harga normal per bulan durasi utama, acuan diskon % dan harga coret
     * otomatis. Durasi utama dengan promo masa pertama: harga perpanjangannya
     * (harga asli), bukan harga promonya.
     */
    public static function mainMonthlyPrice(array $plan): float
    {
        $main = self::all($plan, true)[0];

        return self::mainRegularPrice($main) / max(1, $main['months']);
    }

    /** $base dikurangi $discountPercent persen, dibulatkan ke rupiah. */
    public static function discounted(float $base, float $discountPercent): float
    {
        $basis = (int) round(self::percent($discountPercent) * 100);

        return (float) round($base * (10000 - $basis) / 10000);
    }

    /** @return list<array> */
    private static function everyOption(array $plan): array
    {
        $options = [];
        $seenMonths = [];
        $candidates = array_merge(
            [$plan],
            is_array($plan['additional_billing_options'] ?? null) ? $plan['additional_billing_options'] : []
        );
        $main = null;

        foreach ($candidates as $index => $candidate) {
            if (! is_array($candidate)) {
                continue;
            }

            $option = $index === 0 ? self::normalizeMain($candidate) : self::normalizeExtra($candidate, $main);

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

            if ($index === 0) {
                $main = $option;
            }

            if (count($options) >= self::MAX_OPTIONS) {
                break;
            }
        }

        $featuredMonths = self::featuredMonths($plan, $options);

        foreach ($options as $index => $option) {
            $options[$index]['is_featured'] = $option['months'] === $featuredMonths;
        }

        return $options;
    }

    private static function featuredMonths(array $plan, array $options): int
    {
        $period = is_string($plan['featured_billing_period'] ?? null) ? trim($plan['featured_billing_period']) : '';

        if ($period !== '') {
            $months = BillingCycle::months($period);

            foreach ($options as $option) {
                if ($option['months'] === $months && $option['status'] === self::STATUS_ACTIVE) {
                    return $months;
                }
            }
        }

        return $options[0]['months'];
    }

    private static function normalizeMain(array $plan): array
    {
        $price = max(0.0, (float) ($plan['price'] ?? 0));
        $originalPrice = self::manualOriginalPrice($plan['original_price'] ?? null, $price);
        $billingPeriod = self::billingPeriod($plan['billing_period'] ?? null);

        return self::finish([
            'price' => $price,
            'original_price' => $originalPrice,
            'promo' => (bool) ($plan['discount_first_payment_only'] ?? false),
            'renewal_discount_percent' => $plan['renewal_discount_percent'] ?? 0,
            'billing_period' => $billingPeriod,
            'months' => BillingCycle::months($billingPeriod),
            'label' => $plan['billing_label'] ?? null,
            'badge' => $plan['billing_badge'] ?? null,
            'status' => self::STATUS_ACTIVE,
            'price_mode' => self::PRICE_MODE_NOMINAL,
            'discount_percent' => 0.0,
            'is_main' => true,
        ]);
    }

    private static function normalizeExtra(array $option, ?array $main): array
    {
        $billingPeriod = self::billingPeriod($option['billing_period'] ?? null);
        $months = BillingCycle::months($billingPeriod);
        $mainMonths = max(1, (int) ($main['months'] ?? 1));
        $mainRegular = $main !== null ? self::mainRegularPrice($main) : 0.0;
        // Harga durasi utama untuk jumlah bulan yang sama.
        $normal = (float) round($mainRegular * $months / $mainMonths);
        $percentMode = ($option['price_mode'] ?? null) === self::PRICE_MODE_PERCENT;
        $discountPercent = $percentMode ? self::percent($option['discount_percent'] ?? 0) : 0.0;
        $price = $percentMode
            ? (float) round($mainRegular * $months * (10000 - (int) round($discountPercent * 100)) / (10000 * $mainMonths))
            : max(0.0, (float) ($option['price'] ?? 0));
        $originalPrice = self::manualOriginalPrice($option['original_price'] ?? null, $price);

        if ($originalPrice === null && $normal > $price) {
            $originalPrice = $normal;
        }

        return self::finish([
            'price' => $price,
            'original_price' => $originalPrice,
            'promo' => (bool) ($option['discount_first_payment_only'] ?? false),
            'renewal_discount_percent' => $option['renewal_discount_percent'] ?? 0,
            'billing_period' => $billingPeriod,
            'months' => $months,
            'label' => $option['label'] ?? null,
            'badge' => $option['badge'] ?? null,
            'status' => ($option['status'] ?? null) === self::STATUS_INACTIVE ? self::STATUS_INACTIVE : self::STATUS_ACTIVE,
            'price_mode' => $percentMode ? self::PRICE_MODE_PERCENT : self::PRICE_MODE_NOMINAL,
            'discount_percent' => $discountPercent,
            'is_main' => false,
        ]);
    }

    private static function finish(array $option): array
    {
        $promo = $option['original_price'] !== null && $option['promo'];
        $renewalDiscount = $promo ? self::percent($option['renewal_discount_percent']) : 0.0;

        return [
            'price' => $option['price'],
            'original_price' => $option['original_price'],
            'discount_first_payment_only' => $promo,
            'renewal_discount_percent' => $renewalDiscount,
            // Harga perpanjangan setelah masa pertama.
            'renewal_price' => $promo ? self::discounted((float) $option['original_price'], $renewalDiscount) : $option['price'],
            'billing_period' => $option['billing_period'],
            'months' => $option['months'],
            'label' => self::text($option['label'], self::MAX_LABEL_LENGTH),
            'badge' => self::text($option['badge'], self::MAX_BADGE_LENGTH),
            'status' => $option['status'],
            'price_mode' => $option['price_mode'],
            'discount_percent' => $option['discount_percent'],
            'is_main' => $option['is_main'],
            'is_featured' => false,
        ];
    }

    /** Harga yang biasa dibayar showroom untuk durasi utama. */
    private static function mainRegularPrice(array $main): float
    {
        return $main['discount_first_payment_only'] && $main['original_price'] !== null
            ? (float) $main['original_price']
            : (float) $main['price'];
    }

    /** Harga coret isian hanya berlaku kalau lebih besar dari harga bayar. */
    private static function manualOriginalPrice($value, float $price): ?float
    {
        return is_numeric($value) && (float) $value > $price ? (float) $value : null;
    }

    private static function billingPeriod($value): ?string
    {
        $text = is_string($value) ? trim($value) : '';

        return $text !== '' ? $text : null;
    }

    /** 0-100, dua angka desimal. */
    private static function percent($value): float
    {
        $number = is_numeric($value) ? (float) $value : 0.0;

        return round(min(100.0, max(0.0, $number)), 2);
    }

    private static function text($value, int $maxLength): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $text = trim(strip_tags($value));

        if ($text === '') {
            return null;
        }

        return function_exists('mb_substr') ? mb_substr($text, 0, $maxLength) : substr($text, 0, $maxLength);
    }
}
