<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Support;

/**
 * Kunjungan dealer mana yang menjadi tahap Visit sebuah transaksi. Satu aturan
 * untuk tab Alur Komisi Marketing (AffiliateFlowReport) dan garis waktu
 * transaksi pembeli/showroom (TransactionService::detail()):
 * kunjungan `visited` di showroom pemilik yang sama, dengan akun pembeli yang
 * sama atau nomor WA pembeli yang sama, paling lambat di hari unit diserahkan
 * (serah terima hanya dicatat tanggalnya, tersimpan jam 00.00) atau saat
 * diretur; mobil yang sama didahulukan, lalu yang paling awal.
 */
final class DealerVisitMatch
{
    /**
     * @param array<string, mixed> $transaction butuh car_id, delivered_at, returned_at
     * @param list<array<string, mixed>> $candidates kunjungan `visited` milik pembeli ini
     *        (akun atau nomor WA yang sama), dengan id, car_id, visited_at
     */
    public static function pick(array $transaction, array $candidates): ?array
    {
        $deliveredOn = substr((string) ($transaction['delivered_at'] ?? ''), 0, 10);
        $end = $deliveredOn !== '' ? $deliveredOn . ' 23:59:59' : (string) ($transaction['returned_at'] ?? '');
        if ($end !== '') {
            $candidates = array_values(array_filter(
                $candidates,
                static fn (array $visit): bool => (string) ($visit['visited_at'] ?? '') <= $end
            ));
        }
        if ($candidates === []) {
            return null;
        }

        $carId = (int) ($transaction['car_id'] ?? 0);
        $sameCar = array_values(array_filter($candidates, static fn (array $visit): bool => (int) ($visit['car_id'] ?? 0) === $carId));
        $pick = $sameCar !== [] ? $sameCar : $candidates;
        usort($pick, static fn (array $a, array $b): int => [(string) $a['visited_at'], (int) ($a['id'] ?? 0)] <=> [(string) $b['visited_at'], (int) ($b['id'] ?? 0)]);

        return $pick[0];
    }

    /** Nomor WA format 62... (sama dengan Data Pelanggan); '' bila kosong. */
    public static function phone(mixed $value): string
    {
        $digits = preg_replace('/\D+/', '', (string) ($value ?? '')) ?? '';
        if ($digits === '') {
            return '';
        }
        if (str_starts_with($digits, '0')) {
            return '62' . substr($digits, 1);
        }

        return str_starts_with($digits, '8') ? '62' . $digits : $digits;
    }
}
