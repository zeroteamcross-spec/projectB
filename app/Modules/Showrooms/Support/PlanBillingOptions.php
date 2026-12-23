<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Opsi harga satu paket Master Harga, seperti Master Paket appdigital.
 *
 * Kolom paket `price` + `billing_period` adalah HARGA NORMAL: acuan dasar,
 * tidak tampil dan tidak dijual selama paket punya opsi harga aktif. Harga
 * normal per bulannya menjadi acuan diskon %, harga coret otomatis, dan
 * harga perpanjangan promo opsi harga. Paket tanpa opsi harga aktif (juga
 * paket lama) menjual harga normal itu apa adanya, dengan kolom lamanya
 * (`original_price`, `discount_first_payment_only`, `billing_label`,
 * `billing_badge`).
 *
 * Opsi harga ada di `additional_billing_options` (paling banyak
 * MAX_OPTIONS), masing-masing dengan:
 * - `billing_period` (durasi), `label`, `badge`;
 * - `status` (active|inactive: opsi nonaktif tidak bisa dipilih lagi,
 *   showroom yang sudah memakainya tetap berjalan);
 * - `price_mode`: `percent` (`discount_percent` dari harga normal per
 *   bulan x durasi; `price` dihitung ulang di sini) atau `nominal`
 *   (`price` tetap untuk durasinya);
 * - `original_price`: harga coret manual; kosong = harga normal x durasi,
 *   kalau lebih mahal dari harga opsi;
 * - harga perpanjangannya (bagian "Opsi harga perpanjangan" di Master
 *   Harga): `discount_first_payment_only` dicentang = harga perpanjangan
 *   khusus, berupa diskon % (`renewal_price_mode` `percent` +
 *   `renewal_discount_percent`) atau nominal total untuk durasinya
 *   (`nominal` + `renewal_nominal_price`, lebih dari Rp 0). Tidak
 *   dicentang = harga normal x durasi.
 *
 * Harga opsi (yang sudah didiskon) hanya untuk pembayaran pertama showroom
 * yang belum pernah berlangganan. Setiap tagihan setelahnya (perpanjangan,
 * juga ganti paket oleh showroom yang sudah pernah membayar) = harga
 * perpanjangan opsi itu (`renewal_price`; tanpa harga khusus: harga normal
 * x durasi, `renewal_base_price`). Keduanya dibaca dari Master Harga saat
 * tagihan dibuat (PromoRenewalPricing), jadi perubahan harga normal atau
 * harga perpanjangan berlaku untuk tagihan berikutnya.
 *
 * Showroom yang memakai durasi harga normal tetap berjalan setelah paketnya
 * diberi opsi harga: harga normal ikut sebagai opsi nonaktif selama tidak
 * ada opsi harga dengan durasi yang sama.
 *
 * `featured_billing_period` di paket: opsi utama, yang harganya tampil di
 * kartu paket; kosong atau tidak cocok = opsi aktif pertama.
 *
 * Batas listing, marketing, dan isi paket berlaku sama untuk semua durasi.
 * Satu durasi dikenali dari jumlah bulannya (BillingCycle::months()), jadi
 * dua durasi dengan jumlah bulan yang sama tidak bisa ada di satu paket:
 * yang pertama dipakai. Aturan ini harus sama persis dengan
 * public/assets/js/utils/planBillingOptions.js.
 */
final class PlanBillingOptions
{
    /** Opsi harga satu paket (harga normal tidak dihitung). */
    public const MAX_OPTIONS = 12;

    public const MAX_LABEL_LENGTH = 50;

    public const MAX_BADGE_LENGTH = 30;

    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    public const PRICE_MODE_NOMINAL = 'nominal';

    public const PRICE_MODE_PERCENT = 'percent';

    /**
     * Durasi yang dijual paket: opsi harga, atau harga normal kalau tidak ada
     * opsi harga aktif. Dengan $includeInactive juga opsi nonaktif (dan
     * harga normal untuk showroom yang sudah memakainya). is_main = baris
     * harga normal.
     *
     * @return list<array{price: float, original_price: float|null, discount_first_payment_only: bool, renewal_price_mode: string, renewal_discount_percent: float, renewal_nominal_price: float|null, renewal_base_price: float|null, renewal_price: float, billing_period: string|null, months: int, label: string|null, badge: string|null, status: string, price_mode: string, discount_percent: float, is_main: bool, is_featured: bool}>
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

    /** Opsi utama: harganya tampil di kartu paket. */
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
     * Harga normal per bulan, acuan diskon %, harga coret otomatis, dan
     * perpanjangan promo. Harga normal lama dengan promo masa pertama: harga
     * perpanjangannya (harga asli), bukan harga promonya.
     */
    public static function mainMonthlyPrice(array $plan): float
    {
        $main = self::normalizeMain($plan);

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
        $main = self::normalizeMain($plan);
        $extras = [];
        $seenMonths = [];

        foreach (is_array($plan['additional_billing_options'] ?? null) ? $plan['additional_billing_options'] : [] as $candidate) {
            if (! is_array($candidate)) {
                continue;
            }

            $option = self::normalizeExtra($candidate, $main);

            // Opsi tanpa durasi dilewati; durasi kembar: yang pertama dipakai.
            if ($option['billing_period'] === null || isset($seenMonths[$option['months']])) {
                continue;
            }

            $seenMonths[$option['months']] = true;
            $extras[] = $option;

            if (count($extras) >= self::MAX_OPTIONS) {
                break;
            }
        }

        $hasActive = (bool) array_filter($extras, static function (array $option): bool {
            return $option['status'] === self::STATUS_ACTIVE;
        });

        if (! $hasActive) {
            // Tanpa opsi harga aktif: harga normal yang dijual.
            $options = array_merge([$main], array_values(array_filter($extras, static function (array $option) use ($main): bool {
                return $option['months'] !== $main['months'];
            })));
        } else {
            $options = $extras;

            if (! isset($seenMonths[$main['months']])) {
                $main['status'] = self::STATUS_INACTIVE;
                $options[] = $main;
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

        foreach ($options as $option) {
            if ($option['status'] === self::STATUS_ACTIVE) {
                return $option['months'];
            }
        }

        return $options[0]['months'];
    }

    private static function normalizeMain(array $plan): array
    {
        $price = max(0.0, (float) ($plan['price'] ?? 0));
        $originalPrice = self::manualOriginalPrice($plan['original_price'] ?? null, $price);
        $billingPeriod = self::billingPeriod($plan['billing_period'] ?? null);
        $promo = $originalPrice !== null && (bool) ($plan['discount_first_payment_only'] ?? false);
        // Harga normal satu periode. Aturan lama harga normal: promo masa
        // pertama diperpanjang dengan harga aslinya.
        $regular = $promo ? (float) $originalPrice : $price;

        return self::finish([
            'price' => $price,
            'original_price' => $originalPrice,
            'promo' => $promo,
            'renewal_base_price' => $regular > 0 ? $regular : null,
            'renewal_discount_percent' => $plan['renewal_discount_percent'] ?? 0,
            // Harga normal lama hanya mengenal diskon perpanjangan %.
            'renewal_price_mode' => self::PRICE_MODE_PERCENT,
            'renewal_nominal_price' => null,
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

        $promo = (bool) ($option['discount_first_payment_only'] ?? false) && $normal > 0;

        return self::finish([
            'price' => $price,
            'original_price' => $originalPrice,
            'promo' => $promo,
            // Perpanjangan = harga normal x durasi, atau harga perpanjangan khusus.
            'renewal_base_price' => $normal > 0 ? $normal : null,
            'renewal_discount_percent' => $option['renewal_discount_percent'] ?? 0,
            'renewal_price_mode' => $option['renewal_price_mode'] ?? null,
            'renewal_nominal_price' => $option['renewal_nominal_price'] ?? null,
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
        $base = $option['renewal_base_price'];
        $promo = $option['promo'] && $base !== null;
        // Harga perpanjangan nominal: total untuk durasinya, lebih dari Rp 0.
        $nominal = $promo && $option['renewal_price_mode'] === self::PRICE_MODE_NOMINAL
            ? self::positiveRupiah($option['renewal_nominal_price'])
            : null;
        $renewalDiscount = $promo && $nominal === null ? self::percent($option['renewal_discount_percent']) : 0.0;

        return [
            'price' => $option['price'],
            'original_price' => $option['original_price'],
            // Harga perpanjangan khusus dicentang (nama kolom lama: "Promo
            // perpanjangan paket").
            'discount_first_payment_only' => $promo,
            'renewal_price_mode' => $nominal !== null ? self::PRICE_MODE_NOMINAL : self::PRICE_MODE_PERCENT,
            'renewal_discount_percent' => $renewalDiscount,
            'renewal_nominal_price' => $nominal,
            // Harga normal perpanjangan (harga normal x durasi); null hanya
            // kalau harga normalnya Rp 0.
            'renewal_base_price' => $base,
            // Harga setiap tagihan setelah pembayaran pertama.
            'renewal_price' => $nominal ?? ($base !== null ? self::discounted((float) $base, $renewalDiscount) : $option['price']),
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

    /** Harga normal untuk satu periode harga normal. */
    private static function mainRegularPrice(array $main): float
    {
        return $main['renewal_base_price'] !== null
            ? (float) $main['renewal_base_price']
            : (float) $main['price'];
    }

    /** Rupiah bulat lebih dari 0, atau null. */
    private static function positiveRupiah($value): ?float
    {
        if (! is_numeric($value)) {
            return null;
        }

        $rupiah = (float) round((float) $value);

        return $rupiah > 0 ? $rupiah : null;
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
