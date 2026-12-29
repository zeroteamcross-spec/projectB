<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Support;

/**
 * Menyusun data grafik Dashboard marketing dari hasil query mentah.
 *
 * - monthly: N bulan terakhir (termasuk bulan berjalan): klik, transaksi
 *   (transaksi berbeda yang menghasilkan komisi) dan nilai komisi. Komisi
 *   yang dibatalkan (voided) tidak dihitung.
 * - daily_clicks: klik per hari, M hari terakhir (termasuk hari ini).
 * - commission_statuses: jumlah & nilai komisi per status, semua waktu.
 * - customers: slide Data pelanggan: total pelanggan dan total chat semua
 *   waktu, chat terakhir, dan pelanggan baru per hari, M hari terakhir
 *   (sama dengan daily_clicks).
 * - totals: total semua waktu (sama dengan angka di halaman lain).
 * - journey: tahap pembeli semua waktu, untuk slide Status (posisi saat ini)
 *   dan kartu Perjalanan pembeli (tugas 090/091).
 * - generated_at: waktu data dihitung (ditampilkan "Diperbarui pukul").
 */
final class AffiliateDashboardStats
{
    public const STATUSES = ['pending', 'accrued', 'paid_out', 'voided'];

    /** Tanggal mulai (00:00:00) untuk query: awal bulan pertama di grafik. */
    public static function since(string $today, int $months): string
    {
        return date('Y-m-01 00:00:00', self::firstMonth($today, $months));
    }

    /** Tanggal mulai (00:00:00) untuk grafik harian M hari terakhir (termasuk hari ini). */
    public static function dailySince(string $today, int $days): string
    {
        $days = max(1, min($days, 31));

        return date('Y-m-d 00:00:00', strtotime('-' . ($days - 1) . ' days', strtotime(date('Y-m-d', strtotime($today)))));
    }

    /**
     * @param array<string, int> $dailyClicks tanggal (Y-m-d) => jumlah klik
     * @param array<int, array<string, mixed>> $ledgerRows baris accrual: transaction_id, amount, ledger_status, earned_at
     * @param array<string, array{count: int, amount: float}> $statusTotals
     * @param array{total?: int, chats?: int, last_contacted_at?: string|null, daily?: array<string, int>} $customers AffiliateRepository::customerCountsByAffiliate
     * @param array{clicks: int, today_clicks: int, transactions: int, commission: float} $totals
     * @param array<string, int> $journey hasil AffiliateRepository::journeyCountsByAffiliate
     */
    public static function build(
        array $dailyClicks,
        array $ledgerRows,
        array $statusTotals,
        array $customers,
        array $totals,
        string $today,
        int $months = 6,
        int $days = 14,
        array $journey = []
    ): array {
        $months = max(1, min($months, 12));
        $days = max(1, min($days, 31));
        $firstMonth = self::firstMonth($today, $months);

        $monthly = [];
        for ($i = 0; $i < $months; $i++) {
            $key = date('Y-m', strtotime(date('Y-m-01', $firstMonth) . ' +' . $i . ' months'));
            $monthly[$key] = ['month' => $key, 'clicks' => 0, 'transactions' => 0, 'commission' => 0.0];
        }

        foreach ($dailyClicks as $day => $count) {
            $key = substr((string) $day, 0, 7);
            if (isset($monthly[$key])) {
                $monthly[$key]['clicks'] += (int) $count;
            }
        }

        $transactionsByMonth = [];
        foreach ($ledgerRows as $row) {
            if ((string) ($row['ledger_status'] ?? '') === 'voided') {
                continue;
            }
            $key = substr((string) ($row['earned_at'] ?? ''), 0, 7);
            if (! isset($monthly[$key])) {
                continue;
            }
            $monthly[$key]['commission'] += (float) ($row['amount'] ?? 0);
            if (isset($row['transaction_id']) && $row['transaction_id'] !== null) {
                $transactionsByMonth[$key][(int) $row['transaction_id']] = true;
            }
        }
        foreach ($transactionsByMonth as $key => $ids) {
            $monthly[$key]['transactions'] = count($ids);
        }

        $daily = [];
        $dailyCustomers = [];
        $customerDays = is_array($customers['daily'] ?? null) ? $customers['daily'] : [];
        $todayStart = strtotime(date('Y-m-d', strtotime($today)));
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = date('Y-m-d', strtotime('-' . $i . ' days', $todayStart));
            $daily[] = ['date' => $date, 'clicks' => (int) ($dailyClicks[$date] ?? 0)];
            $dailyCustomers[] = ['date' => $date, 'count' => (int) ($customerDays[$date] ?? 0)];
        }

        return [
            'monthly' => array_values($monthly),
            'daily_clicks' => $daily,
            'commission_statuses' => self::statuses($statusTotals),
            'customers' => [
                'total' => (int) ($customers['total'] ?? 0),
                'chats' => (int) ($customers['chats'] ?? 0),
                'last_contacted_at' => isset($customers['last_contacted_at']) ? (string) $customers['last_contacted_at'] : null,
                'daily' => $dailyCustomers,
            ],
            'totals' => [
                'clicks' => (int) ($totals['clicks'] ?? 0),
                'today_clicks' => (int) ($totals['today_clicks'] ?? 0),
                'transactions' => (int) ($totals['transactions'] ?? 0),
                'commission' => (float) ($totals['commission'] ?? 0),
            ],
            'journey' => self::journey($journey, $totals, $statusTotals),
            'generated_at' => $today,
        ];
    }

    /**
     * Visit = pelanggan dari link ini yang datang ke dealer (Visit Dealer,
     * dicatat showroom), bukan klik link; Pencairan fee = komisi yang sudah
     * dibayar; sisanya dari tabel transaksi.
     *
     * @param array<string, int> $counts
     * @param array<string, mixed> $totals
     * @param array<string, array{count: int, amount: float}> $statusTotals
     * @return array<string, int>
     */
    public static function journey(array $counts, array $totals, array $statusTotals): array
    {
        $count = static fn (string $key): int => max(0, (int) ($counts[$key] ?? 0));

        return [
            'visits' => $count('visits'),
            'today_visits' => $count('today_visits'),
            'booking_fee' => $count('booking_fee'),
            'booking_fee_waiting' => $count('booking_fee_waiting'),
            'paid_off' => $count('paid_off'),
            'paid_off_cash' => $count('paid_off_cash'),
            'paid_off_credit' => $count('paid_off_credit'),
            'awaiting_delivery' => $count('awaiting_delivery'),
            'delivered' => $count('delivered'),
            'fee_paid' => (int) ($statusTotals['paid_out']['count'] ?? 0),
        ];
    }

    /**
     * Keempat status selalu ada; status tanpa data bernilai nol.
     *
     * @param array<string, array{count: int, amount: float}> $statusTotals
     * @return array<string, array{count: int, amount: float}>
     */
    public static function statuses(array $statusTotals): array
    {
        $statuses = [];
        foreach (self::STATUSES as $status) {
            $statuses[$status] = [
                'count' => (int) ($statusTotals[$status]['count'] ?? 0),
                'amount' => (float) ($statusTotals[$status]['amount'] ?? 0),
            ];
        }

        return $statuses;
    }

    private static function firstMonth(string $today, int $months): int
    {
        $months = max(1, min($months, 12));

        return strtotime(date('Y-m-01', strtotime($today)) . ' -' . ($months - 1) . ' months');
    }
}
