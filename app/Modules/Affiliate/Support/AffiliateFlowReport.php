<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Support;

/**
 * Hitungan tab Booking Fee, Dibagikan, Pelunasan, dan Alur di Komisi
 * Marketing (tanpa database). Setiap tahap dihitung pada tanggalnya sendiri
 * di periode yang dipilih:
 * - Visit = pelanggan dibawa Marketing yang datang ke dealer (Visit Dealer,
 *   dicatat pemilik showroom), pada tanggal datangnya. Sama dengan kartu
 *   Total Visit di Dashboard. Klik link ada di Report Klik.
 * - Booking Fee = Booking Fee dibayar (termasuk yang kemudian diretur atau
 *   dibatalkan), sama dengan Booking di Report Penjualan.
 * - Lunas = transaksi lunas pada tanggal pelunasan, sama dengan Terjual.
 * - Unit diserahkan = tanggal serah terima unit.
 * - Komisi cair = komisi yang dibayarkan lewat settlement admin.
 * - Dibagikan = mobil showroom ini yang dibuka pembeli dari link Marketing,
 *   per mobil per Marketing.
 */
final class AffiliateFlowReport
{
    private const SOLD = ['paid', 'completed'];
    private const CANCELLED = ['returned', 'cancelled', 'expired'];

    /**
     * @param array{key: string, label: string, from: ?string, to: ?string} $period
     * @param list<array<string, mixed>> $affiliates Marketing showroom (id, name, status)
     * @param list<array<string, mixed>> $transactions AffiliateFlowReportRepository::transactions
     * @param list<array<string, mixed>> $clicks AffiliateClickReportRepository::clicks
     * @param list<array<string, mixed>> $cars mobil showroom ini (AffiliateClickReportRepository::cars)
     * @param list<array<string, mixed>> $visits kunjungan dealer di periode (DealerVisitRepository::visitedForSeller)
     * @param list<array<string, mixed>> $customerVisits kunjungan para pembeli transaksi ini, kapan pun
     *        (DealerVisitRepository::visitedForPeople), untuk tahap Visit per transaksi
     */
    public static function build(array $period, array $affiliates, array $transactions, array $clicks, array $cars, ?int $affiliateId, bool $truncated = false, array $visits = [], array $customerVisits = []): array
    {
        $inPeriod = static function (mixed $value) use ($period): bool {
            $value = (string) ($value ?? '');
            if ($value === '') {
                return false;
            }
            if ($period['from'] === null) {
                return true;
            }

            return $value >= $period['from'] && $value < $period['to'];
        };

        $names = [];
        $perAffiliate = [];
        foreach ($affiliates as $affiliate) {
            $id = (int) $affiliate['id'];
            $names[$id] = self::name($affiliate['name'] ?? null, $id);
            if ($affiliateId !== null && $id !== $affiliateId) {
                continue;
            }
            $perAffiliate[$id] = self::flowRow($id, $names[$id], (string) ($affiliate['status'] ?? 'active'));
        }

        $summary = [
            'visits' => 0,
            'booking_count' => 0,
            'paid_off_count' => 0,
            'delivered_count' => 0,
            'commission_paid_count' => 0,
            'commission_paid_amount' => 0,
        ];
        foreach ($visits as $row) {
            $id = (int) ($row['affiliate_id'] ?? 0);
            if ($id <= 0 || ($affiliateId !== null && $id !== $affiliateId)) {
                continue;
            }
            $perAffiliate[$id] ??= self::flowRow($id, $names[$id] ?? self::name(null, $id), 'inactive');
            $perAffiliate[$id]['visits']++;
            $summary['visits']++;
        }
        $visitOf = self::customerVisitFinder($customerVisits);

        $bookings = [];
        $payoffs = [];
        $flow = [];
        $bookedCars = [];
        foreach ($transactions as $row) {
            $item = self::item($row);
            $item['visited_at'] = $visitOf($row);
            $stages = [
                'booking' => $item['booked_at'] !== null && $inPeriod($item['booked_at']),
                'paid_off' => $item['paid_off_at'] !== null && $inPeriod($item['paid_off_at']),
                'delivered' => $item['delivered_at'] !== null && $inPeriod($item['delivered_at']),
                'commission_paid' => $item['commission_paid_at'] !== null && $inPeriod($item['commission_paid_at']),
            ];
            if (! in_array(true, $stages, true)) {
                continue;
            }

            $id = $item['affiliate_id'];
            $perAffiliate[$id] ??= self::flowRow($id, $item['affiliate_name'], 'inactive');
            if ($stages['booking']) {
                $bookings[] = $item;
                $perAffiliate[$id]['booking_count']++;
                $summary['booking_count']++;
                $carKey = $item['car_id'] . '|' . $id;
                $bookedCars[$carKey] = ($bookedCars[$carKey] ?? 0) + 1;
            }
            if ($stages['paid_off']) {
                $payoffs[] = $item;
                $perAffiliate[$id]['paid_off_count']++;
                $summary['paid_off_count']++;
            }
            if ($stages['delivered']) {
                $perAffiliate[$id]['delivered_count']++;
                $summary['delivered_count']++;
            }
            if ($stages['commission_paid']) {
                $perAffiliate[$id]['commission_paid_count']++;
                $perAffiliate[$id]['commission_paid_amount'] += $item['commission_paid_amount'];
                $summary['commission_paid_count']++;
                $summary['commission_paid_amount'] += $item['commission_paid_amount'];
            }
            $flow[] = $item + [
                'stages_in_period' => ['visit' => $item['visited_at'] !== null && $inPeriod($item['visited_at'])] + $stages,
                'last_stage_at' => self::lastStageAt($item),
            ];
        }

        self::sortByDate($bookings, 'booked_at');
        self::sortByDate($payoffs, 'paid_off_at');
        self::sortByDate($flow, 'last_stage_at');

        // Marketing nonaktif hanya tampil bila ada kegiatan di periode ini.
        $list = array_values(array_filter(
            $perAffiliate,
            static fn (array $row): bool => $row['status'] === 'active'
                || $row['visits'] > 0 || $row['booking_count'] > 0 || $row['paid_off_count'] > 0
                || $row['delivered_count'] > 0 || $row['commission_paid_count'] > 0
        ));
        usort($list, static fn (array $a, array $b): int => [$b['paid_off_count'], $b['booking_count'], $b['visits'], $a['name']]
            <=> [$a['paid_off_count'], $a['booking_count'], $a['visits'], $b['name']]);

        return [
            'period' => $period,
            'affiliate_id' => $affiliateId,
            'bookings' => [
                'summary' => [
                    'count' => count($bookings),
                    'booking_fee_total' => array_sum(array_map(static fn (array $item): int => (int) ($item['booking_fee'] ?? 0), $bookings)),
                    'paid_off_count' => count(array_filter($bookings, static fn (array $item): bool => in_array($item['transaction_status'], self::SOLD, true))),
                    'cancelled_count' => count(array_filter($bookings, static fn (array $item): bool => in_array($item['transaction_status'], self::CANCELLED, true))),
                ],
                'items' => $bookings,
            ],
            'payoffs' => [
                'summary' => [
                    'count' => count($payoffs),
                    'value' => array_sum(array_column($payoffs, 'car_price')),
                    'delivered_count' => count(array_filter($payoffs, static fn (array $item): bool => $item['transaction_status'] === 'completed')),
                    'commission_amount' => array_sum(array_column($payoffs, 'commission_amount')),
                ],
                'items' => $payoffs,
            ],
            'shared_cars' => self::sharedCars($clicks, $cars, $bookedCars, $names),
            'flow' => [
                'summary' => $summary,
                'affiliates' => $list,
                'transactions' => $flow,
            ],
            'truncated' => $truncated,
        ];
    }

    /**
     * Mobil showroom ini yang dibuka pembeli dari link Marketing, per mobil
     * per Marketing: pengunjung unik per hari, halaman dibuka, pengunjung
     * yang membuka form booking, dan Booking Fee dibayar di periode.
     *
     * @param array<string, int> $bookedCars "car_id|affiliate_id" => jumlah Booking Fee di periode
     * @param array<int, string> $names nama Marketing
     */
    public static function sharedCars(array $clicks, array $cars, array $bookedCars = [], array $names = []): array
    {
        $labels = [];
        foreach ($cars as $car) {
            $labels[(int) $car['id']] = [
                'label' => trim(((string) ($car['brand_name'] ?? '')) . ' ' . ((string) ($car['model_name'] ?? ''))) ?: 'Mobil #' . (int) $car['id'],
                'listing_status' => (string) ($car['listing_status'] ?? ''),
                'deleted' => ! empty($car['deleted_at']),
            ];
        }

        $stats = [];
        $seen = [];
        $formSeen = [];
        foreach ($clicks as $index => $row) {
            $page = AffiliateClickReport::page($row['landing_url'] ?? null);
            $carId = $page['car_id'];
            if ($carId === null || ! isset($labels[$carId])) {
                continue;
            }
            $id = (int) ($row['affiliate_id'] ?? 0);
            $clickedAt = (string) ($row['clicked_at'] ?? '');
            $key = $carId . '|' . $id;
            $stats[$key] ??= [
                'car_id' => $carId,
                'car_label' => $labels[$carId]['label'],
                'listing_status' => $labels[$carId]['listing_status'],
                'deleted' => $labels[$carId]['deleted'],
                'affiliate_id' => $id,
                'affiliate_name' => $names[$id] ?? self::name(null, $id),
                'visitors' => 0,
                'page_views' => 0,
                'form_visitors' => 0,
                'booking_count' => 0,
                'last_opened_at' => null,
            ];
            $stats[$key]['page_views']++;
            if ($stats[$key]['last_opened_at'] === null || $clickedAt > $stats[$key]['last_opened_at']) {
                $stats[$key]['last_opened_at'] = $clickedAt;
            }
            $visitorDay = $key . '|' . substr($clickedAt, 0, 10) . '|' . AffiliateClickReport::visitorKey($row, (int) $index);
            if (! isset($seen[$visitorDay])) {
                $seen[$visitorDay] = true;
                $stats[$key]['visitors']++;
            }
            if ($page['kind'] === 'booking' && ! isset($formSeen[$visitorDay])) {
                $formSeen[$visitorDay] = true;
                $stats[$key]['form_visitors']++;
            }
        }

        foreach ($stats as $key => $row) {
            $stats[$key]['booking_count'] = (int) ($bookedCars[$key] ?? 0);
        }
        $items = array_values($stats);
        usort($items, static fn (array $a, array $b): int => [$b['visitors'], $b['form_visitors'], $b['page_views'], $a['car_id'], $a['affiliate_name']]
            <=> [$a['visitors'], $a['form_visitors'], $a['page_views'], $b['car_id'], $b['affiliate_name']]);

        return [
            'summary' => [
                'car_count' => count(array_unique(array_column($items, 'car_id'))),
                'visitors' => array_sum(array_column($items, 'visitors')),
                'page_views' => array_sum(array_column($items, 'page_views')),
                'form_visitors' => array_sum(array_column($items, 'form_visitors')),
                'booking_count' => array_sum(array_column($items, 'booking_count')),
            ],
            'items' => $items,
        ];
    }

    /** Satu transaksi dengan tanggal setiap tahap (null = belum sampai tahap itu). */
    private static function item(array $row): array
    {
        $id = (int) ($row['affiliate_id'] ?? 0);
        $status = (string) ($row['transaction_status'] ?? '');
        $sold = in_array($status, self::SOLD, true);
        $isBooking = ($row['payment_type'] ?? null) === 'dp' && ! empty($row['paid_at']);
        $buyer = trim((string) ($row['buyer_name'] ?? ''));

        return [
            'id' => (int) $row['id'],
            'transaction_code' => $row['transaction_code'] ?? null,
            'affiliate_id' => $id,
            'affiliate_name' => self::name($row['affiliate_name'] ?? null, $id),
            'buyer_name' => $buyer !== '' ? $buyer : null,
            'car_id' => (int) ($row['car_id'] ?? 0),
            'car_label' => trim(((string) ($row['brand_name'] ?? '')) . ' ' . ((string) ($row['model_name'] ?? ''))),
            'car_price' => (int) round((float) ($row['car_price'] ?? 0)),
            'booking_fee' => $isBooking ? (int) round((float) ($row['dp_amount'] ?? 0)) : null,
            'transaction_status' => $status,
            'booked_at' => $isBooking ? (string) $row['paid_at'] : null,
            'paid_off_at' => $sold && ! empty($row['deal_at']) ? (string) $row['deal_at'] : null,
            'delivered_at' => $status === 'completed' && ! empty($row['delivered_at']) ? (string) $row['delivered_at'] : null,
            'returned_at' => $status === 'returned' && ! empty($row['returned_at']) ? (string) $row['returned_at'] : null,
            'commission_amount' => (int) round((float) ($row['commission_amount'] ?? 0)),
            'commission_paid_at' => ! empty($row['commission_paid_at']) ? (string) $row['commission_paid_at'] : null,
            'commission_paid_amount' => (int) round((float) ($row['commission_paid_amount'] ?? 0)),
        ];
    }

    private static function lastStageAt(array $item): ?string
    {
        $dates = array_filter([$item['booked_at'], $item['paid_off_at'], $item['delivered_at'], $item['commission_paid_at']]);

        return $dates === [] ? null : max($dates);
    }

    /** Terbaru dulu, lalu id terbesar dulu. */
    private static function sortByDate(array &$items, string $field): void
    {
        usort($items, static fn (array $a, array $b): int => [(string) ($b[$field] ?? ''), $b['id']] <=> [(string) ($a[$field] ?? ''), $a['id']]);
    }

    private static function flowRow(int $id, string $name, string $status): array
    {
        return [
            'id' => $id,
            'name' => $name,
            'status' => $status,
            'visits' => 0,
            'booking_count' => 0,
            'paid_off_count' => 0,
            'delivered_count' => 0,
            'commission_paid_count' => 0,
            'commission_paid_amount' => 0,
        ];
    }

    /**
     * Tahap Visit satu transaksi: kunjungan dealer pembelinya (akun yang sama
     * saat menjadwalkan, atau nomor WA yang sama saat dicatat showroom) yang
     * terjadi sebelum unit diserahkan / diretur. Kunjungan untuk mobil yang
     * sama didahulukan; yang paling awal dipakai.
     *
     * @return callable(array): ?string
     */
    private static function customerVisitFinder(array $customerVisits): callable
    {
        $byBuyer = [];
        $byPhone = [];
        usort($customerVisits, static fn (array $a, array $b): int => [(string) $a['visited_at'], (int) $a['id']] <=> [(string) $b['visited_at'], (int) $b['id']]);
        foreach ($customerVisits as $visit) {
            if ((int) ($visit['buyer_user_id'] ?? 0) > 0) {
                $byBuyer[(int) $visit['buyer_user_id']][] = $visit;
            }
            $phone = self::phone($visit['customer_phone'] ?? null);
            if ($phone !== '') {
                $byPhone[$phone][] = $visit;
            }
        }

        return static function (array $transaction) use ($byBuyer, $byPhone): ?string {
            $phone = self::phone($transaction['buyer_phone'] ?? null);
            $candidates = array_merge($byBuyer[(int) ($transaction['buyer_user_id'] ?? 0)] ?? [], $phone !== '' ? ($byPhone[$phone] ?? []) : []);
            $end = (string) ($transaction['delivered_at'] ?? '') ?: (string) ($transaction['returned_at'] ?? '');
            if ($end !== '') {
                $candidates = array_values(array_filter($candidates, static fn (array $visit): bool => (string) $visit['visited_at'] <= $end));
            }
            if ($candidates === []) {
                return null;
            }
            $carId = (int) ($transaction['car_id'] ?? 0);
            $sameCar = array_values(array_filter($candidates, static fn (array $visit): bool => (int) ($visit['car_id'] ?? 0) === $carId));
            $pick = $sameCar !== [] ? $sameCar : $candidates;
            usort($pick, static fn (array $a, array $b): int => (string) $a['visited_at'] <=> (string) $b['visited_at']);

            return (string) $pick[0]['visited_at'];
        };
    }

    /** Nomor WA format 62... (sama dengan Data Pelanggan); '' bila kosong. */
    private static function phone(mixed $value): string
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

    private static function name(mixed $name, int $id): string
    {
        $text = trim((string) ($name ?? ''));

        return $text !== '' ? $text : 'Marketing #' . $id;
    }
}
