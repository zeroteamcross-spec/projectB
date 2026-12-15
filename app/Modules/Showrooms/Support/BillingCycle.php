<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Siklus tagihan paket showroom, dibaca dari teks periode yang di-snapshot
 * dari Master Harga (selected_plan_billing_period: "/bulan", "/3 bulan",
 * "/6 bulan", "/tahun", "/2 tahun"). Teks yang sama tampil di belakang harga,
 * jadi jumlah bulannya tidak disimpan di kolom terpisah. Aturan bacanya harus
 * sama persis dengan public/assets/js/utils/billingCycle.js (Master Harga dan
 * kartu "Paket aktif" di halaman Langganan).
 */
final class BillingCycle
{
    /**
     * Jumlah bulan dalam satu siklus. Angka di depan "bulan"/"tahun" dipakai
     * kalau ada; teks lama tanpa angka dibaca seperti sebelumnya: memuat kata
     * "tahun" = 12 bulan, selain itu ("/bulan", "sekali bayar", kosong)
     * 1 bulan, supaya tetap ada tanggal jatuh tempo daripada gagal diam-diam.
     */
    public static function months(?string $billingPeriod): int
    {
        $text = strtolower(trim((string) $billingPeriod));

        if (preg_match('/(\d+)\s*(bulan|tahun)/', $text, $match) === 1) {
            $count = (int) $match[1];

            if ($count > 0) {
                return $match[2] === 'tahun' ? $count * 12 : $count;
            }
        }

        // VPS yang menjalankan aplikasi ini masih dapat memakai PHP 7.4,
        // jadi strpos(), bukan str_contains().
        return strpos($text, 'tahun') !== false ? 12 : 1;
    }

    /** $anchor + satu siklus, dalam format kolom DATETIME. */
    public static function nextDueAt(string $anchor, ?string $billingPeriod): string
    {
        $date = new \DateTimeImmutable($anchor);

        return $date->add(new \DateInterval('P' . self::months($billingPeriod) . 'M'))->format('Y-m-d H:i:s');
    }
}
