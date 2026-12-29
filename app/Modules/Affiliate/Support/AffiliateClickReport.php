<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Support;

/**
 * Hitungan Report Klik Marketing (tanpa database):
 * - Klik = pengunjung unik per hari per Marketing. Satu pengunjung (IP +
 *   perangkat yang sama) dihitung sekali per hari walau membuka banyak
 *   halaman. Halaman dibuka = setiap halaman yang tercatat.
 * - Booking = Booking Fee dibayar di periode (sama dengan Report Penjualan).
 * - Konversi = Booking / Klik, dalam persen, paling tinggi 100%.
 * - Mobil: pengunjung unik per hari yang membuka detail atau form booking
 *   mobil itu; hanya mobil milik showroom ini.
 */
final class AffiliateClickReport
{
    public const RECENT_LIMIT = 100;
    public const CAR_LIMIT = 50;
    /** Periode sampai 62 hari digambar per hari, lebih panjang per bulan. */
    private const DAILY_MAX_DAYS = 62;

    /**
     * Jenis halaman dari landing_url: car (detail mobil), booking (form
     * booking), catalog (katalog showroom/Marketing), login, other.
     *
     * @return array{kind: string, car_id: ?int}
     */
    public static function page(mixed $url): array
    {
        $parts = parse_url(trim((string) ($url ?? '')));
        if (! is_array($parts)) {
            return ['kind' => 'other', 'car_id' => null];
        }
        $path = rtrim((string) ($parts['path'] ?? ''), '/');

        if (preg_match('#/cars/(\d+)$#', $path, $match)) {
            return ['kind' => 'car', 'car_id' => (int) $match[1] ?: null];
        }
        if (preg_match('#/transactions/new$#', $path)) {
            parse_str((string) ($parts['query'] ?? ''), $query);
            $carId = isset($query['car_id']) && is_string($query['car_id']) && ctype_digit($query['car_id']) ? (int) $query['car_id'] : 0;

            return ['kind' => 'booking', 'car_id' => $carId > 0 ? $carId : null];
        }
        if (preg_match('#/login$#', $path)) {
            return ['kind' => 'login', 'car_id' => null];
        }
        $segments = array_values(array_filter(explode('/', $path), static fn (string $part): bool => $part !== ''));
        if ($segments !== [] && count($segments) <= 2) {
            return ['kind' => 'catalog', 'car_id' => null];
        }

        return ['kind' => 'other', 'car_id' => null];
    }

    /**
     * Angka ringkas untuk Dashboard: klik (pengunjung unik per hari per
     * Marketing) dan semua halaman yang dibuka.
     *
     * @return array{visitors: int, page_views: int}
     */
    public static function totals(array $clicks): array
    {
        $seen = [];
        foreach ($clicks as $index => $row) {
            $seen[(int) ($row['affiliate_id'] ?? 0) . '|' . substr((string) ($row['clicked_at'] ?? ''), 0, 10) . '|' . self::visitorKey($row, (int) $index)] = true;
        }

        return ['visitors' => count($seen), 'page_views' => count($clicks)];
    }

    /**
     * Pengunjung unik dan halaman dibuka per tanggal dan per Marketing,
     * aturan sama dengan totals().
     *
     * @return array{days: array<string, array{visitors: int, page_views: int}>, affiliates: array<int, array{visitors: int, page_views: int}>}
     */
    public static function daily(array $clicks): array
    {
        $seen = [];
        $days = [];
        $affiliates = [];
        foreach ($clicks as $index => $row) {
            $id = (int) ($row['affiliate_id'] ?? 0);
            $day = substr((string) ($row['clicked_at'] ?? ''), 0, 10);
            $days[$day] ??= ['visitors' => 0, 'page_views' => 0];
            $affiliates[$id] ??= ['visitors' => 0, 'page_views' => 0];
            $days[$day]['page_views']++;
            $affiliates[$id]['page_views']++;
            $key = $id . '|' . $day . '|' . self::visitorKey($row, (int) $index);
            if (! isset($seen[$key])) {
                $seen[$key] = true;
                $days[$day]['visitors']++;
                $affiliates[$id]['visitors']++;
            }
        }

        return ['days' => $days, 'affiliates' => $affiliates];
    }

    /** Id mobil yang dibuka di daftar klik. */
    public static function carIds(array $clicks): array
    {
        $ids = [];
        foreach ($clicks as $row) {
            $carId = self::page($row['landing_url'] ?? null)['car_id'];
            if ($carId !== null) {
                $ids[$carId] = $carId;
            }
        }

        return array_values($ids);
    }

    /**
     * @param array{key: string, label: string, from: ?string, to: ?string} $period
     * @param list<array<string, mixed>> $affiliates Marketing showroom (id, name, status)
     * @param list<array<string, mixed>> $clicks klik terbaru dulu (AffiliateClickReportRepository::clicks)
     * @param array{total: int, per_affiliate: array<int, int>} $bookings Booking Fee dibayar di periode
     * @param list<array<string, mixed>> $cars mobil showroom ini (AffiliateClickReportRepository::cars)
     */
    public static function build(array $period, array $affiliates, array $clicks, array $bookings, array $cars, ?int $affiliateId, int $now, bool $truncated = false): array
    {
        $perAffiliate = [];
        foreach ($affiliates as $affiliate) {
            $id = (int) $affiliate['id'];
            if ($affiliateId !== null && $id !== $affiliateId) {
                continue;
            }
            $perAffiliate[$id] = self::affiliateRow($id, $affiliate['name'] ?? null, (string) ($affiliate['status'] ?? 'active'));
        }

        $carLabels = [];
        foreach ($cars as $car) {
            $carLabels[(int) $car['id']] = [
                'label' => trim(((string) ($car['brand_name'] ?? '')) . ' ' . ((string) ($car['model_name'] ?? ''))) ?: 'Mobil #' . (int) $car['id'],
                'listing_status' => (string) ($car['listing_status'] ?? ''),
                'deleted' => ! empty($car['deleted_at']),
            ];
        }

        $summary = ['visitors' => 0, 'page_views' => 0];
        $seen = [];
        $carSeen = [];
        $formSeen = [];
        $days = [];
        $carStats = [];
        $recent = [];
        foreach ($clicks as $index => $row) {
            $id = (int) ($row['affiliate_id'] ?? 0);
            $perAffiliate[$id] ??= self::affiliateRow($id, null, 'inactive');
            $clickedAt = (string) ($row['clicked_at'] ?? '');
            $day = substr($clickedAt, 0, 10);
            $visitorDay = $id . '|' . $day . '|' . self::visitorKey($row, (int) $index);

            $summary['page_views']++;
            $perAffiliate[$id]['page_views']++;
            if ($perAffiliate[$id]['last_clicked_at'] === null || $clickedAt > $perAffiliate[$id]['last_clicked_at']) {
                $perAffiliate[$id]['last_clicked_at'] = $clickedAt;
            }
            if (! isset($seen[$visitorDay])) {
                $seen[$visitorDay] = true;
                $summary['visitors']++;
                $perAffiliate[$id]['visitors']++;
                $days[$day] = ($days[$day] ?? 0) + 1;
            }

            $page = self::page($row['landing_url'] ?? null);
            $car = $page['car_id'] !== null ? ($carLabels[$page['car_id']] ?? null) : null;
            if ($car !== null) {
                $carId = (int) $page['car_id'];
                $carStats[$carId] ??= [
                    'car_id' => $carId,
                    'car_label' => $car['label'],
                    'listing_status' => $car['listing_status'],
                    'deleted' => $car['deleted'],
                    'visitors' => 0,
                    'form_visitors' => 0,
                ];
                $carKey = $visitorDay . '|' . $carId;
                if (! isset($carSeen[$carKey])) {
                    $carSeen[$carKey] = true;
                    $carStats[$carId]['visitors']++;
                }
                if ($page['kind'] === 'booking' && ! isset($formSeen[$carKey])) {
                    $formSeen[$carKey] = true;
                    $carStats[$carId]['form_visitors']++;
                }
            }

            if (count($recent) < self::RECENT_LIMIT) {
                $recent[] = [
                    'id' => (int) ($row['id'] ?? 0),
                    'clicked_at' => $clickedAt,
                    'affiliate_id' => $id,
                    'affiliate_name' => $perAffiliate[$id]['name'],
                    'page_kind' => $page['kind'],
                    'car_id' => $car !== null ? $page['car_id'] : null,
                    'car_label' => $car['label'] ?? null,
                ];
            }
        }

        foreach ($perAffiliate as $id => $row) {
            $perAffiliate[$id]['booking_count'] = (int) ($bookings['per_affiliate'][$id] ?? 0);
            $perAffiliate[$id]['conversion_rate'] = self::rate($perAffiliate[$id]['booking_count'], $row['visitors']);
        }
        // Marketing nonaktif hanya tampil bila ada klik/booking di periode ini.
        $list = array_values(array_filter(
            $perAffiliate,
            static fn (array $row): bool => $row['status'] === 'active' || $row['visitors'] > 0 || $row['booking_count'] > 0
        ));
        usort($list, static fn (array $a, array $b): int => [$b['visitors'], $b['booking_count'], $b['page_views'], $a['name']]
            <=> [$a['visitors'], $a['booking_count'], $a['page_views'], $b['name']]);

        $carList = array_values($carStats);
        usort($carList, static fn (array $a, array $b): int => [$b['visitors'], $b['form_visitors'], $a['car_id']]
            <=> [$a['visitors'], $a['form_visitors'], $b['car_id']]);

        $bookingTotal = (int) ($bookings['total'] ?? 0);

        return [
            'period' => $period,
            'affiliate_id' => $affiliateId,
            'summary' => $summary + [
                'booking_count' => $bookingTotal,
                'conversion_rate' => self::rate($bookingTotal, $summary['visitors']),
            ],
            'series' => self::series($period, $days, $now),
            'affiliates' => $list,
            'cars' => array_slice($carList, 0, self::CAR_LIMIT),
            'recent' => $recent,
            'truncated' => $truncated,
        ];
    }

    /**
     * Klik per hari (periode sampai 62 hari) atau per bulan, tanpa hari
     * yang belum lewat. "Semua" dimulai dari klik pertama.
     *
     * @param array<string, int> $days tanggal => klik
     */
    public static function series(array $period, array $days, int $now): array
    {
        $today = date('Y-m-d', $now);
        $tomorrow = date('Y-m-d', strtotime($today . ' +1 day'));
        if ($period['from'] !== null && $period['to'] !== null) {
            $start = substr((string) $period['from'], 0, 10);
            $end = min(substr((string) $period['to'], 0, 10), $tomorrow);
        } else {
            $start = $days !== [] ? min(array_map('strval', array_keys($days))) : $today;
            $end = $tomorrow;
        }

        $dates = [];
        for ($cursor = $start; $cursor < $end && count($dates) <= 4000; $cursor = date('Y-m-d', strtotime($cursor . ' +1 day'))) {
            $dates[] = $cursor;
        }

        if (count($dates) <= self::DAILY_MAX_DAYS) {
            return [
                'unit' => 'day',
                'points' => array_map(static fn (string $date): array => ['key' => $date, 'visitors' => (int) ($days[$date] ?? 0)], $dates),
            ];
        }

        $months = [];
        foreach ($dates as $date) {
            $month = substr($date, 0, 7);
            $months[$month] = ($months[$month] ?? 0) + (int) ($days[$date] ?? 0);
        }

        return [
            'unit' => 'month',
            'points' => array_map(static fn (string $month, int $total): array => ['key' => $month, 'visitors' => $total], array_keys($months), array_values($months)),
        ];
    }

    private static function affiliateRow(int $id, mixed $name, string $status): array
    {
        $text = trim((string) ($name ?? ''));

        return [
            'id' => $id,
            'name' => $text !== '' ? $text : 'Marketing #' . $id,
            'status' => $status,
            'visitors' => 0,
            'page_views' => 0,
            'booking_count' => 0,
            'conversion_rate' => null,
            'last_clicked_at' => null,
        ];
    }

    /**
     * Pengunjung = IP + perangkat; tanpa keduanya setiap klik dianggap
     * pengunjung sendiri. Dipakai juga oleh AffiliateFlowReport (tab Dibagikan).
     */
    public static function visitorKey(array $row, int $index): string
    {
        $ip = trim((string) ($row['ip_address'] ?? ''));
        $agent = trim((string) ($row['user_agent'] ?? ''));
        if ($ip === '' && $agent === '') {
            return 'row:' . ((int) ($row['id'] ?? 0) ?: $index);
        }

        return sha1($ip . '|' . $agent);
    }

    /**
     * Persen dengan satu angka di belakang koma; null bila belum ada klik.
     * Paling tinggi 100%: booking bisa lebih banyak dari klik (satu pengunjung
     * booking berkali-kali, klik di periode lain, atau transaksi yang dicatat
     * showroom), dan angka di atas 100% membingungkan (permintaan 29 Des 2026).
     */
    private static function rate(int $bookings, int $visitors): ?float
    {
        return $visitors > 0 ? min(100.0, round($bookings / $visitors * 100, 1)) : null;
    }
}
