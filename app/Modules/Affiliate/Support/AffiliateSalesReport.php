<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Support;

/**
 * Hitungan Report Penjualan Marketing (tanpa database):
 * - Terjual / Nilai penjualan: transaksi lewat link Marketing yang lunas
 *   (paid/completed) dengan tanggal pelunasan di dalam periode.
 * - Booking: Booking Fee dibayar di dalam periode.
 * - Komisi: komisi Marketing (accrual) dari transaksi yang terjual di periode.
 */
final class AffiliateSalesReport
{
    public const PERIODS = ['this_month', 'last_month', 'last_30_days', 'this_year', 'all'];

    private const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    private const PERIOD_LABELS = [
        'this_month' => 'Bulan ini',
        'last_month' => 'Bulan lalu',
        'last_30_days' => '30 hari terakhir',
        'this_year' => 'Tahun ini',
        'all' => 'Semua',
    ];

    /** Periode [from, to) dalam waktu server; from/to null untuk "Semua". */
    public static function period(string $key, ?int $now = null): array
    {
        $now ??= time();
        $key = in_array($key, self::PERIODS, true) ? $key : 'this_month';
        $monthStart = strtotime(date('Y-m-01 00:00:00', $now));
        [$from, $to] = match ($key) {
            'this_month' => [$monthStart, strtotime('+1 month', $monthStart)],
            'last_month' => [strtotime('-1 month', $monthStart), $monthStart],
            'last_30_days' => [strtotime(date('Y-m-d 00:00:00', $now) . ' -29 days'), strtotime(date('Y-m-d 00:00:00', $now) . ' +1 day')],
            'this_year' => [strtotime(date('Y-01-01 00:00:00', $now)), strtotime(date('Y-01-01 00:00:00', $now) . ' +1 year')],
            default => [null, null],
        };

        return [
            'key' => $key,
            'label' => self::PERIOD_LABELS[$key],
            'from' => $from === null ? null : date('Y-m-d H:i:s', $from),
            'to' => $to === null ? null : date('Y-m-d H:i:s', $to),
        ];
    }

    /**
     * Periode pembanding untuk naik/turun di Dashboard: bulan sebelumnya,
     * 30 hari sebelumnya, atau tahun lalu. "Semua" tidak punya pembanding.
     */
    public static function previousPeriod(string $key, ?int $now = null): ?array
    {
        $now ??= time();
        $current = self::period($key, $now);
        if ($current['from'] === null) {
            return null;
        }
        $from = strtotime((string) $current['from']);
        [$start, $end, $label] = match ($current['key']) {
            'this_month', 'last_month' => [strtotime('-1 month', $from), $from, self::MONTHS[(int) date('n', strtotime('-1 month', $from)) - 1]],
            'last_30_days' => [strtotime('-30 days', $from), $from, '30 hari sebelumnya'],
            default => [strtotime('-1 year', $from), $from, date('Y', strtotime('-1 year', $from))],
        };

        return [
            'key' => 'previous_' . $current['key'],
            'label' => $label,
            'from' => date('Y-m-d H:i:s', $start),
            'to' => date('Y-m-d H:i:s', $end),
        ];
    }

    /**
     * @param list<array<string, mixed>> $affiliates Marketing showroom (id, name, status)
     * @param list<array<string, mixed>> $rows transaksi dari AffiliateSalesReportRepository::transactions()
     */
    public static function build(array $period, array $affiliates, array $rows, ?int $affiliateId = null): array
    {
        $inPeriod = static function (?string $value) use ($period): bool {
            if ($value === null || $value === '') {
                return false;
            }
            if ($period['from'] === null) {
                return true;
            }

            return $value >= $period['from'] && $value < $period['to'];
        };

        $perAffiliate = [];
        foreach ($affiliates as $affiliate) {
            $id = (int) $affiliate['id'];
            if ($affiliateId !== null && $id !== $affiliateId) {
                continue;
            }
            $perAffiliate[$id] = [
                'id' => $id,
                'name' => self::name($affiliate['name'] ?? null, $id),
                'status' => (string) ($affiliate['status'] ?? 'active'),
                'sold_count' => 0,
                'sales_value' => 0,
                'booking_count' => 0,
                'commission_amount' => 0,
            ];
        }

        $summary = ['sales_value' => 0, 'sold_count' => 0, 'booking_count' => 0, 'commission_amount' => 0];
        $transactions = [];
        foreach ($rows as $row) {
            $id = (int) ($row['affiliate_id'] ?? 0);
            $sold = in_array((string) ($row['transaction_status'] ?? ''), ['paid', 'completed'], true)
                && $inPeriod($row['deal_at'] ?? null);
            $booked = ($row['payment_type'] ?? null) === 'dp' && $inPeriod($row['paid_at'] ?? null);
            if (! $sold && ! $booked) {
                continue;
            }

            $price = (int) round((float) ($row['car_price'] ?? 0));
            $commission = $sold ? (int) round((float) ($row['commission_amount'] ?? 0)) : 0;
            $perAffiliate[$id] ??= [
                'id' => $id,
                'name' => self::name($row['affiliate_name'] ?? null, $id),
                'status' => 'inactive',
                'sold_count' => 0,
                'sales_value' => 0,
                'booking_count' => 0,
                'commission_amount' => 0,
            ];
            if ($sold) {
                $perAffiliate[$id]['sold_count']++;
                $perAffiliate[$id]['sales_value'] += $price;
                $perAffiliate[$id]['commission_amount'] += $commission;
                $summary['sold_count']++;
                $summary['sales_value'] += $price;
                $summary['commission_amount'] += $commission;
            }
            if ($booked) {
                $perAffiliate[$id]['booking_count']++;
                $summary['booking_count']++;
            }

            $transactions[] = [
                'id' => (int) $row['id'],
                'transaction_code' => $row['transaction_code'] ?? null,
                'affiliate_id' => $id,
                'affiliate_name' => self::name($row['affiliate_name'] ?? null, $id),
                'car_label' => trim(((string) ($row['brand_name'] ?? '')) . ' ' . ((string) ($row['model_name'] ?? ''))),
                'car_price' => $price,
                'transaction_status' => $row['transaction_status'] ?? null,
                'booked_at' => $row['payment_type'] === 'dp' ? ($row['paid_at'] ?? null) : null,
                'sold_at' => in_array((string) ($row['transaction_status'] ?? ''), ['paid', 'completed'], true) ? ($row['deal_at'] ?? null) : null,
                'sold_in_period' => $sold,
                'booked_in_period' => $booked,
                'commission_amount' => $sold ? $commission : (int) round((float) ($row['commission_amount'] ?? 0)),
            ];
        }

        // Marketing nonaktif hanya tampil bila ada penjualan/booking di periode ini.
        $list = array_values(array_filter(
            $perAffiliate,
            static fn (array $row): bool => $row['status'] === 'active' || $row['sold_count'] > 0 || $row['booking_count'] > 0
        ));
        usort($list, static fn (array $a, array $b): int => [$b['sales_value'], $b['sold_count'], $b['booking_count'], $a['name']]
            <=> [$a['sales_value'], $a['sold_count'], $a['booking_count'], $b['name']]);

        return [
            'period' => $period,
            'affiliate_id' => $affiliateId,
            'summary' => $summary,
            'affiliates' => $list,
            'transactions' => $transactions,
        ];
    }

    /** Pilihan saringan Marketing: semua Marketing showroom, termasuk yang nonaktif. */
    public static function affiliateOptions(array $affiliates): array
    {
        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => self::name($row['name'] ?? null, (int) $row['id']),
            'status' => (string) ($row['status'] ?? 'active'),
        ], $affiliates);
    }

    private static function name(mixed $name, int $id): string
    {
        $text = trim((string) ($name ?? ''));

        return $text !== '' ? $text : 'Marketing #' . $id;
    }
}
