<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Services\AffiliateSalesReportService;
use App\Modules\Affiliate\Support\AffiliateSalesReport;
use PDO;
use Tests\TestCase;

/**
 * Report Penjualan Marketing: terjual dihitung saat pelunasan, booking saat
 * Booking Fee dibayar, komisi dari accrual yang tidak dibatalkan, hanya
 * transaksi showroom sendiri lewat link Marketing.
 */
class AffiliateSalesReportTest extends TestCase
{
    public function run(): void
    {
        $this->periods();

        $service = new AffiliateSalesReportService(new AffiliateSalesReportRepository($this->seed()));
        $seller = ['id' => 7, 'role' => 'seller'];
        $now = strtotime('2026-12-28 12:00:00');

        $month = $service->sellerReport($seller, ['period' => 'this_month'], $now);
        $this->assertSame([
            'sales_value' => 430000000,
            'sold_count' => 4,
            'booking_count' => 4,
            'commission_amount' => 3800000,
        ], $month['summary']);
        // Urut nilai penjualan; Marketing nonaktif tanpa penjualan tidak tampil,
        // yang nonaktif tapi ada penjualan tetap tampil, yang aktif selalu tampil.
        $this->assertSame(['Ani', 'Budi', 'Dodi', 'Eka'], array_column($month['affiliates'], 'name'));
        $this->assertSame([2, 280000000, 0, 2800000], $this->stats($month['affiliates'][0]));
        $this->assertSame([1, 100000000, 3, 1000000], $this->stats($month['affiliates'][1]));
        $this->assertSame('inactive', $month['affiliates'][2]['status']);
        $this->assertSame([1, 50000000, 1, 0], $this->stats($month['affiliates'][2]));
        $this->assertSame([0, 0, 0, 0], $this->stats($month['affiliates'][3]));
        $this->assertSame([10, 2, 4, 1, 3, 5], array_column($month['transactions'], 'id'));
        $byId = array_column($month['transactions'], null, 'id');
        // Dibooking bulan ini lalu diretur: booking ya, terjual tidak.
        $this->assertSame([false, true], [$byId[5]['sold_in_period'], $byId[5]['booked_in_period']]);
        // Dibooking bulan lalu, lunas bulan ini.
        $this->assertSame([true, false], [$byId[3]['sold_in_period'], $byId[3]['booked_in_period']]);
        // Bayar penuh tanpa Booking Fee: tanggal terjual = paid_at.
        $this->assertSame(['2026-12-15 10:00:00', null], [$byId[4]['sold_at'], $byId[4]['booked_at']]);
        $this->assertSame('Toyota Avanza', $byId[1]['car_label']);
        // Pilihan saringan memuat semua Marketing showroom, termasuk nonaktif.
        $this->assertSame([2, 1, 3, 4, 6], array_column($month['affiliate_options'], 'id'));

        $last = $service->sellerReport($seller, ['period' => 'last_month'], $now);
        $this->assertSame(['sales_value' => 70000000, 'sold_count' => 1, 'booking_count' => 2, 'commission_amount' => 700000], $last['summary']);

        $all = $service->sellerReport($seller, ['period' => 'all'], $now);
        $this->assertSame([5, 6], [$all['summary']['sold_count'], $all['summary']['booking_count']]);
        $this->assertSame(null, $all['period']['from']);

        $one = $service->sellerReport($seller, ['period' => 'this_month', 'affiliate_id' => '2'], $now);
        $this->assertSame(['Ani'], array_column($one['affiliates'], 'name'));
        $this->assertSame([280000000, 2, 0], [$one['summary']['sales_value'], $one['summary']['sold_count'], $one['summary']['booking_count']]);
        $this->assertSame(2, $one['affiliate_id']);

        // Marketing showroom lain tidak boleh dipilih.
        $this->expectException(ValidationException::class, fn () => $service->sellerReport($seller, ['affiliate_id' => '5'], $now), 'affiliate_id');
        $this->expectException(ForbiddenException::class, fn () => $service->sellerReport(['id' => 7, 'role' => 'buyer'], [], $now));
        $this->expectException(ForbiddenException::class, fn () => $service->sellerReport(['id' => 7, 'role' => 'seller_staff'], [], $now));
    }

    private function periods(): void
    {
        $now = strtotime('2026-12-28 12:00:00');
        $this->assertSame(['2026-12-01 00:00:00', '2027-01-01 00:00:00'], $this->range(AffiliateSalesReport::period('this_month', $now)));
        $this->assertSame(['2026-11-01 00:00:00', '2026-12-01 00:00:00'], $this->range(AffiliateSalesReport::period('last_month', $now)));
        $this->assertSame(['2026-11-29 00:00:00', '2026-12-29 00:00:00'], $this->range(AffiliateSalesReport::period('last_30_days', $now)));
        $this->assertSame(['2026-01-01 00:00:00', '2027-01-01 00:00:00'], $this->range(AffiliateSalesReport::period('this_year', $now)));
        $this->assertSame([null, null], $this->range(AffiliateSalesReport::period('all', $now)));
        // Akhir bulan tidak meloncat dua bulan.
        $this->assertSame(['2026-02-01 00:00:00', '2026-03-01 00:00:00'], $this->range(AffiliateSalesReport::period('last_month', strtotime('2026-03-31 09:00:00'))));
        $this->assertSame('this_month', AffiliateSalesReport::period('kemarin', $now)['key']);
        $this->assertSame('Bulan lalu', AffiliateSalesReport::period('last_month', $now)['label']);
    }

    private function range(array $period): array
    {
        return [$period['from'], $period['to']];
    }

    private function stats(array $row): array
    {
        return [$row['sold_count'], $row['sales_value'], $row['booking_count'], $row['commission_amount']];
    }

    private function seed(): PDO
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)');
        $pdo->exec('CREATE TABLE affiliates (id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT, status TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE cars (id INTEGER PRIMARY KEY, brand_name TEXT, model_name TEXT)');
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, transaction_code TEXT, seller_user_id INTEGER, affiliate_id INTEGER NULL, car_id INTEGER,
            car_price INTEGER, payment_type TEXT, transaction_status TEXT, paid_at TEXT NULL, completion_paid_at TEXT NULL,
            created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, transaction_id INTEGER, entry_type TEXT, commission_amount INTEGER, ledger_status TEXT NULL, deleted_at TEXT NULL
        )');

        foreach ([[11, 'Budi'], [12, 'Ani'], [13, 'Cici'], [14, 'Dodi'], [15, 'Lain'], [16, 'Eka']] as $user) {
            $pdo->prepare('INSERT INTO users (id, name) VALUES (?, ?)')->execute($user);
        }
        foreach ([
            [1, 11, 7, 'budi', 'active'],
            [2, 12, 7, 'ani', 'active'],
            [3, 13, 7, 'cici', 'inactive'],
            [4, 14, 7, 'dodi', 'inactive'],
            [5, 15, 8, 'lain', 'active'],
            [6, 16, 7, 'eka', 'active'],
        ] as $affiliate) {
            $pdo->prepare('INSERT INTO affiliates (id, user_id, seller_user_id, referral_code, status) VALUES (?, ?, ?, ?, ?)')->execute($affiliate);
        }
        $pdo->exec("INSERT INTO cars (id, brand_name, model_name) VALUES (1, 'Toyota', 'Avanza')");

        $insert = $pdo->prepare('INSERT INTO transactions
            (id, transaction_code, seller_user_id, affiliate_id, car_id, car_price, payment_type, transaction_status, paid_at, completion_paid_at, created_at, updated_at, deleted_at)
            VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, NULL, ?)');
        foreach ([
            [1, 'TRX-1', 7, 1, 100000000, 'dp', 'completed', '2026-12-02 10:00:00', '2026-12-10 10:00:00', '2026-12-02 09:00:00', null],
            [2, 'TRX-2', 7, 1, 150000000, 'dp', 'dp_paid', '2026-12-20 10:00:00', null, '2026-12-20 09:00:00', null],
            [3, 'TRX-3', 7, 2, 200000000, 'dp', 'paid', '2026-11-25 10:00:00', '2026-12-05 10:00:00', '2026-11-25 09:00:00', null],
            [4, 'TRX-4', 7, 2, 80000000, 'full', 'paid', '2026-12-15 10:00:00', null, '2026-12-15 09:00:00', null],
            [5, 'TRX-5', 7, 1, 90000000, 'dp', 'returned', '2026-12-03 10:00:00', null, '2026-12-03 09:00:00', null],
            [6, 'TRX-6', 7, null, 120000000, 'dp', 'completed', '2026-12-04 10:00:00', '2026-12-06 10:00:00', '2026-12-04 09:00:00', null],
            [7, 'TRX-7', 7, 1, 70000000, 'dp', 'completed', '2026-11-01 10:00:00', '2026-11-10 10:00:00', '2026-11-01 09:00:00', null],
            [8, 'TRX-8', 7, 1, 60000000, 'dp', 'completed', '2026-12-01 10:00:00', '2026-12-08 10:00:00', '2026-12-01 09:00:00', '2026-12-09 10:00:00'],
            [9, 'TRX-9', 8, 5, 55000000, 'dp', 'completed', '2026-12-01 10:00:00', '2026-12-08 10:00:00', '2026-12-01 09:00:00', null],
            [10, 'TRX-10', 7, 4, 50000000, 'dp', 'completed', '2026-12-11 10:00:00', '2026-12-26 10:00:00', '2026-12-11 09:00:00', null],
            [11, 'TRX-11', 7, 1, 40000000, 'dp', 'pending_payment', null, null, '2026-12-21 09:00:00', null],
        ] as $row) {
            $insert->execute($row);
        }

        $ledger = $pdo->prepare('INSERT INTO affiliate_commission_ledgers (transaction_id, entry_type, commission_amount, ledger_status, deleted_at) VALUES (?, ?, ?, ?, ?)');
        foreach ([
            [1, 'accrual', 1000000, 'accrued', null],
            [1, 'accrual', 500000, 'voided', null],
            [1, 'payout', -1000000, 'paid_out', null],
            [1, 'accrual', 300000, 'accrued', '2026-12-11 00:00:00'],
            [3, 'accrual', 2000000, 'paid_out', null],
            [4, 'accrual', 800000, 'pending', null],
            [7, 'accrual', 700000, 'accrued', null],
            [9, 'accrual', 550000, 'accrued', null],
        ] as $row) {
            $ledger->execute($row);
        }

        return $pdo;
    }
}
