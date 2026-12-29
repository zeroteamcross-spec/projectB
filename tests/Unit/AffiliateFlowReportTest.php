<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateFlowReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Services\AffiliateFlowReportService;
use App\Modules\DealerVisits\Repositories\DealerVisitRepository;
use PDO;
use Tests\TestCase;

/**
 * Tab Booking Fee, Dibagikan, Pelunasan, dan Alur (tugas 080-083): setiap
 * tahap dihitung pada tanggalnya sendiri, hanya transaksi showroom sendiri
 * lewat link Marketing.
 */
class AffiliateFlowReportTest extends TestCase
{
    public function run(): void
    {
        $pdo = $this->seed();
        $service = new AffiliateFlowReportService(
            new AffiliateFlowReportRepository($pdo),
            new AffiliateClickReportRepository($pdo),
            new AffiliateSalesReportRepository($pdo),
            new DealerVisitRepository($pdo)
        );
        $seller = ['id' => 7, 'role' => 'seller'];
        $now = strtotime('2026-12-28 12:00:00');

        $month = $service->sellerReport($seller, ['period' => 'this_month'], $now);

        // 080 Booking Fee: dibayar bulan ini, termasuk yang kemudian diretur.
        $this->assertSame([2, 4, 1], array_column($month['bookings']['items'], 'id'));
        $this->assertSame(['count' => 3, 'booking_fee_total' => 10000000, 'paid_off_count' => 1, 'cancelled_count' => 1], $month['bookings']['summary']);
        $bookings = array_column($month['bookings']['items'], null, 'id');
        $this->assertSame('Pembeli Dua', $bookings[2]['buyer_name']);
        $this->assertSame(['returned', '2026-12-04 10:00:00', null], [$bookings[4]['transaction_status'], $bookings[4]['returned_at'], $bookings[4]['paid_off_at']]);
        $this->assertSame('Honda Jazz', $bookings[2]['car_label']);

        // 082 Pelunasan: lunas bulan ini (booking bulan lalu tetap masuk; bayar penuh = tanggal bayar).
        $this->assertSame([7, 1, 3], array_column($month['payoffs']['items'], 'id'));
        $this->assertSame(['count' => 3, 'value' => 380000000, 'delivered_count' => 1, 'commission_amount' => 3000000], $month['payoffs']['summary']);
        $payoffs = array_column($month['payoffs']['items'], null, 'id');
        $this->assertSame(['2026-12-15 10:00:00', null], [$payoffs[7]['paid_off_at'], $payoffs[7]['booked_at']]);
        $this->assertSame('2026-12-12 10:00:00', $payoffs[1]['delivered_at']);

        // 081 Dibagikan: mobil showroom ini yang dibuka dari link, per mobil per Marketing.
        $shared = $month['shared_cars'];
        $this->assertSame(['1|1', '1|2', '2|2'], array_map(static fn (array $row): string => $row['car_id'] . '|' . $row['affiliate_id'], $shared['items']));
        $this->assertSame(['visitors' => 2, 'page_views' => 3, 'form_visitors' => 1, 'booking_count' => 1, 'last_opened_at' => '2026-12-06 10:00:00'], array_intersect_key($shared['items'][0], array_flip(['visitors', 'page_views', 'form_visitors', 'booking_count', 'last_opened_at'])));
        $this->assertSame(['Budi', 'Toyota Avanza'], [$shared['items'][0]['affiliate_name'], $shared['items'][0]['car_label']]);
        $this->assertSame(1, $shared['items'][1]['booking_count']);
        $this->assertSame(['car_count' => 2, 'visitors' => 4, 'page_views' => 5, 'form_visitors' => 1, 'booking_count' => 2], $shared['summary']);

        // 083 Alur: Visit dealer -> Booking Fee -> Lunas -> Unit diserahkan -> Komisi cair.
        // Visit = pelanggan dibawa Marketing yang datang ke dealer bulan ini.
        $this->assertSame([
            'visits' => 3,
            'booking_count' => 3,
            'paid_off_count' => 3,
            'delivered_count' => 1,
            'commission_paid_count' => 2,
            'commission_paid_amount' => 1500000,
        ], $month['flow']['summary']);
        $this->assertSame(['Budi', 'Ani', 'Cici', 'Eka'], array_column($month['flow']['affiliates'], 'name'));
        $this->assertSame([2, 2, 1, 1, 2, 1500000], $this->flowStats($month['flow']['affiliates'][0]));
        $this->assertSame([1, 1, 1, 0, 0, 0], $this->flowStats($month['flow']['affiliates'][1]));
        $this->assertSame('inactive', $month['flow']['affiliates'][2]['status']);
        $this->assertSame([0, 0, 1, 0, 0, 0], $this->flowStats($month['flow']['affiliates'][2]));
        $this->assertSame([1, 2, 7, 5, 3, 4], array_column($month['flow']['transactions'], 'id'));
        $flow = array_column($month['flow']['transactions'], null, 'id');
        // Hanya komisinya yang cair bulan ini; tahap lain bulan-bulan sebelumnya.
        $this->assertSame(['visit' => false, 'booking' => false, 'paid_off' => false, 'delivered' => false, 'commission_paid' => true], $flow[5]['stages_in_period']);
        $this->assertSame('2026-12-15 09:00:00', $flow[5]['commission_paid_at']);
        $this->assertSame(['visit' => true, 'booking' => true, 'paid_off' => true, 'delivered' => true, 'commission_paid' => true], $flow[1]['stages_in_period']);
        // Tahap Visit per transaksi: akun pembeli yang sama, atau nomor WA yang
        // sama (dicatat showroom); mobil yang sama didahulukan; kunjungan
        // sesudah serah terima / retur tidak dihitung.
        $this->assertSame([
            1 => '2026-12-01 09:00:00',
            2 => '2026-12-19 10:00:00',
            7 => '2026-12-19 10:00:00',
            5 => null,
            3 => '2026-12-01 09:00:00',
            4 => null,
        ], array_map(static fn (array $row): ?string => $row['visited_at'], $flow));
        $this->assertSame(false, $month['truncated']);
        $this->assertSame([2, 1, 3, 6], array_column($month['affiliate_options'], 'id'));

        $one = $service->sellerReport($seller, ['period' => 'this_month', 'affiliate_id' => '2'], $now);
        $this->assertSame([4], array_column($one['bookings']['items'], 'id'));
        $this->assertSame([3], array_column($one['payoffs']['items'], 'id'));
        $this->assertSame(['Ani'], array_column($one['flow']['affiliates'], 'name'));
        $this->assertSame(1, $one['flow']['summary']['visits']);
        $this->assertSame(['1|2', '2|2'], array_map(static fn (array $row): string => $row['car_id'] . '|' . $row['affiliate_id'], $one['shared_cars']['items']));
        $this->assertSame(2, $one['affiliate_id']);

        // Semua waktu: transaksi bulan lalu ikut, yang belum bayar Booking Fee tidak.
        $all = $service->sellerReport($seller, ['period' => 'all'], $now);
        $this->assertSame([1, 2, 7, 5, 3, 4, 10], array_column($all['flow']['transactions'], 'id'));
        $this->assertSame([6, 5, 3, 3], [
            $all['bookings']['summary']['count'],
            $all['payoffs']['summary']['count'],
            $all['flow']['summary']['delivered_count'],
            $all['flow']['summary']['commission_paid_count'],
        ]);

        $this->expectException(ValidationException::class, fn () => $service->sellerReport($seller, ['affiliate_id' => '5'], $now), 'affiliate_id');
        $this->expectException(ForbiddenException::class, fn () => $service->sellerReport(['id' => 7, 'role' => 'buyer'], [], $now));
        $this->expectException(ForbiddenException::class, fn () => $service->sellerReport(['id' => 7, 'role' => 'seller_staff'], [], $now));
    }

    /** [visit dealer, booking, lunas, diserahkan, komisi cair, nominal komisi cair] */
    private function flowStats(array $row): array
    {
        return [
            $row['visits'],
            $row['booking_count'],
            $row['paid_off_count'],
            $row['delivered_count'],
            $row['commission_paid_count'],
            $row['commission_paid_amount'],
        ];
    }

    private function seed(): PDO
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, phone_number TEXT NULL)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE dealer_visits (
            id INTEGER PRIMARY KEY, showroom_id INTEGER, car_id INTEGER NULL, affiliate_id INTEGER NULL, buyer_user_id INTEGER NULL,
            visit_status TEXT, customer_phone TEXT NULL, visited_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliates (id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT, status TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE cars (id INTEGER PRIMARY KEY, seller_user_id INTEGER, brand_name TEXT, model_name TEXT, listing_status TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, transaction_code TEXT, buyer_user_id INTEGER NULL, seller_user_id INTEGER, affiliate_id INTEGER NULL, car_id INTEGER,
            car_price INTEGER, payment_type TEXT, dp_amount INTEGER NULL, transaction_status TEXT, paid_at TEXT NULL, completion_paid_at TEXT NULL,
            delivered_at TEXT NULL, returned_at TEXT NULL, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, transaction_id INTEGER, entry_type TEXT, commission_amount INTEGER, ledger_status TEXT NULL,
            paid_out_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliate_click_logs (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER, clicked_at TEXT, ip_address TEXT NULL, user_agent TEXT NULL, landing_url TEXT NULL, created_at TEXT
        )');

        foreach ([[11, 'Budi'], [12, 'Ani'], [13, 'Cici'], [15, 'Lain'], [16, 'Eka'], [21, 'Pembeli Satu'], [22, 'Pembeli Dua']] as $user) {
            $pdo->prepare('INSERT INTO users (id, name) VALUES (?, ?)')->execute($user);
        }
        $pdo->exec("UPDATE users SET phone_number = '0812 2222 3333' WHERE id = 22");
        $pdo->exec("INSERT INTO showrooms (id, user_id, name) VALUES (70, 7, 'Sinar Jaya'), (80, 8, 'Showroom Lain')");
        $visit = $pdo->prepare('INSERT INTO dealer_visits (id, showroom_id, car_id, affiliate_id, buyer_user_id, visit_status, customer_phone, visited_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ([
            // id, showroom, mobil, Marketing, pembeli (akun), status, nomor WA, datang, dihapus
            [1, 70, 1, 1, 21, 'visited', '6281211110000', '2026-12-01 09:00:00', null],
            [2, 70, 2, 1, null, 'visited', '6281222223333', '2026-12-19 10:00:00', null], // dicatat showroom, nomor = Pembeli Dua
            [3, 70, null, 2, null, 'visited', null, '2026-12-10 10:00:00', null],
            [4, 70, 1, 3, 22, 'scheduled', '6281222223333', null, null],
            [5, 70, 2, 1, 21, 'visited', '6281211110000', '2026-11-20 10:00:00', null],
            [6, 80, 9, 5, 21, 'visited', '6281211110000', '2026-12-05 10:00:00', null],
            [7, 70, 1, 1, 21, 'visited', '6281211110000', '2026-12-08 10:00:00', '2026-12-09 00:00:00'],
            [8, 70, 1, null, null, 'visited', '6281299990000', '2026-12-08 10:00:00', null],
        ] as $row) {
            $visit->execute($row);
        }
        foreach ([
            [1, 11, 7, 'budi', 'active'],
            [2, 12, 7, 'ani', 'active'],
            [3, 13, 7, 'cici', 'inactive'],
            [5, 15, 8, 'lain', 'active'],
            [6, 16, 7, 'eka', 'active'],
        ] as $affiliate) {
            $pdo->prepare('INSERT INTO affiliates (id, user_id, seller_user_id, referral_code, status) VALUES (?, ?, ?, ?, ?)')->execute($affiliate);
        }
        foreach ([
            [1, 7, 'Toyota', 'Avanza', 'sold', null],
            [2, 7, 'Honda', 'Jazz', 'reserved', null],
            [9, 8, 'Lain', 'Mobil', 'published', null],
        ] as $car) {
            $pdo->prepare('INSERT INTO cars (id, seller_user_id, brand_name, model_name, listing_status, deleted_at) VALUES (?, ?, ?, ?, ?, ?)')->execute($car);
        }

        $insert = $pdo->prepare('INSERT INTO transactions
            (id, transaction_code, buyer_user_id, seller_user_id, affiliate_id, car_id, car_price, payment_type, dp_amount, transaction_status,
             paid_at, completion_paid_at, delivered_at, returned_at, created_at, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ([
            // id, kode, pembeli, showroom, Marketing, mobil, harga, jenis, Booking Fee, status, bayar, lunas, diserahkan, retur, dibuat, dihapus
            [1, 'TRX-1', 21, 7, 1, 1, 100000000, 'dp', 5000000, 'completed', '2026-12-02 10:00:00', '2026-12-10 10:00:00', '2026-12-12 10:00:00', null, '2026-12-02 09:00:00', null],
            [2, 'TRX-2', 22, 7, 1, 2, 150000000, 'dp', 3000000, 'dp_paid', '2026-12-20 10:00:00', null, null, null, '2026-12-20 09:00:00', null],
            [3, 'TRX-3', 21, 7, 2, 1, 200000000, 'dp', 4000000, 'paid', '2026-11-25 10:00:00', '2026-12-05 10:00:00', null, null, '2026-11-25 09:00:00', null],
            [4, 'TRX-4', 22, 7, 2, 1, 90000000, 'dp', 2000000, 'returned', '2026-12-03 10:00:00', null, null, '2026-12-04 10:00:00', '2026-12-03 09:00:00', null],
            [5, 'TRX-5', 21, 7, 1, 1, 60000000, 'dp', 1000000, 'completed', '2026-10-01 10:00:00', '2026-10-10 10:00:00', '2026-11-01 10:00:00', null, '2026-10-01 09:00:00', null],
            [6, 'TRX-6', 21, 8, 5, 9, 55000000, 'dp', 1000000, 'completed', '2026-12-01 10:00:00', '2026-12-08 10:00:00', '2026-12-09 10:00:00', null, '2026-12-01 09:00:00', null],
            [7, 'TRX-7', 22, 7, 3, 2, 80000000, 'full', null, 'paid', '2026-12-15 10:00:00', null, null, null, '2026-12-15 09:00:00', null],
            [8, 'TRX-8', 22, 7, 1, 1, 40000000, 'dp', 1000000, 'pending_payment', null, null, null, null, '2026-12-21 09:00:00', null],
            [9, 'TRX-9', 21, 7, null, 1, 120000000, 'dp', 1000000, 'completed', '2026-12-04 10:00:00', '2026-12-06 10:00:00', '2026-12-07 10:00:00', null, '2026-12-04 09:00:00', null],
            [10, 'TRX-10', 21, 7, 2, 1, 70000000, 'dp', 1000000, 'completed', '2026-11-01 10:00:00', '2026-11-10 10:00:00', '2026-11-20 10:00:00', null, '2026-11-01 09:00:00', null],
            [11, 'TRX-11', 21, 7, 1, 1, 50000000, 'dp', 1000000, 'dp_paid', '2026-12-09 10:00:00', null, null, null, '2026-12-09 09:00:00', '2026-12-10 00:00:00'],
        ] as $row) {
            $insert->execute($row);
        }

        $ledger = $pdo->prepare('INSERT INTO affiliate_commission_ledgers (transaction_id, entry_type, commission_amount, ledger_status, paid_out_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?)');
        foreach ([
            [1, 'accrual', 1000000, 'paid_out', '2026-12-20 15:00:00', null],
            [1, 'accrual', 400000, 'voided', null, null],
            [1, 'payout', -1000000, 'paid_out', '2026-12-20 15:00:00', null],
            [3, 'accrual', 2000000, 'accrued', null, null],
            [5, 'accrual', 500000, 'paid_out', '2026-12-15 09:00:00', null],
            [6, 'accrual', 550000, 'paid_out', '2026-12-20 15:00:00', null],
            [10, 'accrual', 700000, 'paid_out', '2026-11-30 10:00:00', null],
            [10, 'accrual', 300000, 'paid_out', '2026-12-02 10:00:00', '2026-12-03 00:00:00'],
        ] as $row) {
            $ledger->execute($row);
        }

        $base = 'https://carlynk.id/sinar-jaya';
        $click = $pdo->prepare('INSERT INTO affiliate_click_logs (id, affiliate_id, clicked_at, ip_address, user_agent, landing_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
        foreach ([
            [1, 1, '2026-12-05 09:00:00', '10.0.0.1', 'HP-A', "{$base}/budi"],
            [2, 1, '2026-12-05 09:05:00', '10.0.0.1', 'HP-A', "{$base}/budi/cars/1"],
            [3, 1, '2026-12-05 09:10:00', '10.0.0.1', 'HP-A', "{$base}/budi/transactions/new?car_id=1"],
            [4, 1, '2026-12-06 10:00:00', '10.0.0.1', 'HP-A', "{$base}/budi/cars/1"],
            [5, 1, '2026-12-05 11:00:00', '10.0.0.2', 'HP-A', "{$base}/budi/cars/9"],
            [6, 2, '2026-12-05 08:00:00', '10.0.0.1', 'HP-A', "{$base}/ani/cars/2"],
            [7, 2, '2026-12-20 08:00:00', '10.0.0.3', 'HP-C', "{$base}/ani/cars/1"],
            [8, 1, '2026-11-30 23:59:00', '10.0.0.1', 'HP-A', "{$base}/budi/cars/1"],
            [9, 5, '2026-12-05 08:00:00', '10.0.0.5', 'HP-E', 'https://carlynk.id/lain/lain/cars/9'],
        ] as $row) {
            $click->execute([...$row, $row[2]]);
        }

        return $pdo;
    }
}
