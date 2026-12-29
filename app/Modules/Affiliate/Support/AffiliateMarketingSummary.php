<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Support;

/**
 * Rincian grafik di bawah kartu Ringkasan Marketing Dashboard (tugas 087),
 * tanpa database. Angkanya sama dengan kartu dan report:
 * - Leads = pengunjung unik per hari dari link (Report Klik).
 * - Visit = pelanggan dibawa Marketing yang datang ke dealer (Visit Dealer),
 *   per tanggal datang (sama dengan tab Alur).
 * - Booking per tanggal Booking Fee dibayar; Pelunasan dan Komisi per
 *   tanggal pelunasan (Report Penjualan).
 * Titik grafik per hari sampai 62 hari, lebih panjang per bulan.
 */
final class AffiliateMarketingSummary
{
    public const METRICS = ['leads', 'visits', 'booking_count', 'paid_off_value', 'paid_off_count', 'commission_amount'];

    /**
     * @param array $sales  hasil AffiliateSalesReport::build untuk periode yang sama
     * @param array $clicks hasil AffiliateClickReport::daily untuk periode yang sama
     * @param list<array> $visits kunjungan dealer di periode (DealerVisitRepository::visitedForSeller)
     */
    public static function details(array $period, array $affiliates, array $sales, array $clicks, int $now, array $visits = []): array
    {
        $empty = array_fill_keys(self::METRICS, 0);
        $days = [];
        $add = static function (string $date, string $metric, int $value) use (&$days, $empty): void {
            if ($date === '') {
                return;
            }
            $days[$date] ??= $empty;
            $days[$date][$metric] += $value;
        };
        foreach ($clicks['days'] ?? [] as $date => $row) {
            $add((string) $date, 'leads', (int) $row['visitors']);
        }
        foreach ($visits as $row) {
            $add(substr((string) ($row['visited_at'] ?? ''), 0, 10), 'visits', 1);
        }
        foreach ($sales['transactions'] ?? [] as $row) {
            if (! empty($row['booked_in_period'])) {
                $add(substr((string) ($row['booked_at'] ?? ''), 0, 10), 'booking_count', 1);
            }
            if (! empty($row['sold_in_period'])) {
                $date = substr((string) ($row['sold_at'] ?? ''), 0, 10);
                $add($date, 'paid_off_value', (int) $row['car_price']);
                $add($date, 'paid_off_count', 1);
                $add($date, 'commission_amount', (int) $row['commission_amount']);
            }
        }

        // Tanggal dan satuan sama dengan grafik Report Klik.
        $shape = AffiliateClickReport::series($period, array_map(static fn (): int => 1, $days), $now);
        $points = [];
        foreach ($shape['points'] as $point) {
            $points[(string) $point['key']] = ['key' => (string) $point['key']] + $empty;
        }
        foreach ($days as $date => $values) {
            $key = $shape['unit'] === 'day' ? (string) $date : substr((string) $date, 0, 7);
            if (! isset($points[$key])) {
                continue;
            }
            foreach (self::METRICS as $metric) {
                $points[$key][$metric] += $values[$metric];
            }
        }

        return [
            'series' => ['unit' => $shape['unit'], 'points' => array_values($points)],
            'affiliates' => self::affiliates($affiliates, $sales['affiliates'] ?? [], $clicks['affiliates'] ?? [], $visits, $empty),
        ];
    }

    /** Angka per Marketing; Marketing nonaktif hanya tampil bila ada angka di periode ini. */
    private static function affiliates(array $affiliates, array $salesRows, array $clickRows, array $visits, array $empty): array
    {
        $list = [];
        foreach (AffiliateSalesReport::affiliateOptions($affiliates) as $option) {
            $list[$option['id']] = $option + $empty;
        }
        foreach ($salesRows as $row) {
            $id = (int) $row['id'];
            $list[$id] ??= ['id' => $id, 'name' => (string) $row['name'], 'status' => (string) $row['status']] + $empty;
            $list[$id]['booking_count'] = (int) $row['booking_count'];
            $list[$id]['paid_off_value'] = (int) $row['sales_value'];
            $list[$id]['paid_off_count'] = (int) $row['sold_count'];
            $list[$id]['commission_amount'] = (int) $row['commission_amount'];
        }
        foreach ($clickRows as $id => $row) {
            $id = (int) $id;
            $list[$id] ??= ['id' => $id, 'name' => 'Marketing #' . $id, 'status' => 'inactive'] + $empty;
            $list[$id]['leads'] = (int) $row['visitors'];
        }
        foreach ($visits as $row) {
            $id = (int) ($row['affiliate_id'] ?? 0);
            if ($id <= 0) {
                continue;
            }
            $list[$id] ??= ['id' => $id, 'name' => 'Marketing #' . $id, 'status' => 'inactive'] + $empty;
            $list[$id]['visits']++;
        }

        $list = array_values(array_filter($list, static function (array $row): bool {
            if ($row['status'] === 'active') {
                return true;
            }
            foreach (self::METRICS as $metric) {
                if ($row[$metric] > 0) {
                    return true;
                }
            }

            return false;
        }));
        usort($list, static fn (array $a, array $b): int => [$b['paid_off_value'], $b['booking_count'], $b['leads'], $a['name']]
            <=> [$a['paid_off_value'], $a['booking_count'], $a['leads'], $b['name']]);

        return $list;
    }
}
