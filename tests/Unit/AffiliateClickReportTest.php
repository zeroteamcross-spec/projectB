<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Repositories\AffiliateClickReportRepository;
use App\Modules\Affiliate\Repositories\AffiliateSalesReportRepository;
use App\Modules\Affiliate\Services\AffiliateClickReportService;
use App\Modules\Affiliate\Support\AffiliateClickReport;
use PDO;
use Tests\TestCase;

/**
 * Report Klik Marketing: klik = pengunjung unik per hari per Marketing,
 * booking sama dengan Report Penjualan, mobil hanya milik showroom sendiri,
 * IP dan perangkat tidak ikut dikirim.
 */
class AffiliateClickReportTest extends TestCase
{
    public function run(): void
    {
        $this->pages();

        $pdo = self::seed();
        $service = new AffiliateClickReportService(new AffiliateClickReportRepository($pdo), new AffiliateSalesReportRepository($pdo));
        $seller = ['id' => 7, 'role' => 'seller'];
        $now = strtotime('2026-12-28 12:00:00');

        $month = $service->sellerReport($seller, ['period' => 'this_month'], $now);
        $this->assertSame(['visitors' => 8, 'page_views' => 10, 'booking_count' => 3, 'conversion_rate' => 37.5], $month['summary']);
        // Urut klik; Marketing nonaktif tanpa klik tidak tampil, yang aktif selalu tampil.
        $this->assertSame(['Budi', 'Ani', 'Cici', 'Eka'], array_column($month['affiliates'], 'name'));
        $this->assertSame([5, 7, 1, 20.0], $this->stats($month['affiliates'][0]));
        $this->assertSame([2, 2, 2, 100.0], $this->stats($month['affiliates'][1]));
        $this->assertSame([1, 1, 0, 0.0], $this->stats($month['affiliates'][2]));
        $this->assertSame([0, 0, 0, null], $this->stats($month['affiliates'][3]));
        $this->assertSame('2026-12-07 08:05:00', $month['affiliates'][0]['last_clicked_at']);

        // Grafik per hari sampai hari ini; jumlahnya sama dengan total klik.
        $this->assertSame('day', $month['series']['unit']);
        $this->assertSame(28, count($month['series']['points']));
        $this->assertSame(['key' => '2026-12-05', 'visitors' => 3], $month['series']['points'][4]);
        $this->assertSame(8, array_sum(array_column($month['series']['points'], 'visitors')));

        // Mobil: pengunjung unik per hari; mobil showroom lain tidak dihitung.
        $this->assertSame([1, 2], array_column($month['cars'], 'car_id'));
        $this->assertSame(['Toyota Avanza', 3, 1, false], [$month['cars'][0]['car_label'], $month['cars'][0]['visitors'], $month['cars'][0]['form_visitors'], $month['cars'][0]['deleted']]);
        $this->assertSame([1, true], [$month['cars'][1]['visitors'], $month['cars'][1]['deleted']]);

        // Klik terbaru dulu, tanpa IP/perangkat.
        $recent = $month['recent'];
        $this->assertSame(10, count($recent));
        $this->assertSame(['id', 'clicked_at', 'affiliate_id', 'affiliate_name', 'page_kind', 'car_id', 'car_label'], array_keys($recent[0]));
        $this->assertSame(['Ani', 'car', 1, 'Toyota Avanza'], [$recent[0]['affiliate_name'], $recent[0]['page_kind'], $recent[0]['car_id'], $recent[0]['car_label']]);
        $this->assertSame('login', $recent[1]['page_kind']);
        $byId = array_column($recent, null, 'id');
        $this->assertSame(['car', null, null], [$byId[5]['page_kind'], $byId[5]['car_id'], $byId[5]['car_label']]);
        $this->assertSame(['booking', 1], [$byId[3]['page_kind'], $byId[3]['car_id']]);
        $this->assertSame('catalog', $byId[1]['page_kind']);
        $this->assertSame(false, $month['truncated']);
        $this->assertSame([2, 1, 3, 4, 6], array_column($month['affiliate_options'], 'id'));

        $last = $service->sellerReport($seller, ['period' => 'last_month'], $now);
        $this->assertSame([1, 1, 0], [$last['summary']['visitors'], $last['summary']['page_views'], $last['summary']['booking_count']]);
        $this->assertSame(30, count($last['series']['points']));

        // Periode panjang digambar per bulan.
        $year = $service->sellerReport($seller, ['period' => 'this_year'], $now);
        $this->assertSame('month', $year['series']['unit']);
        $this->assertSame(12, count($year['series']['points']));
        $this->assertSame([['key' => '2026-11', 'visitors' => 1], ['key' => '2026-12', 'visitors' => 8]], array_slice($year['series']['points'], 10));

        // Semua: mulai dari klik pertama.
        $all = $service->sellerReport($seller, ['period' => 'all'], $now);
        $this->assertSame(['day', '2026-11-30', 29], [$all['series']['unit'], $all['series']['points'][0]['key'], count($all['series']['points'])]);
        $this->assertSame(9, $all['summary']['visitors']);

        $one = $service->sellerReport($seller, ['period' => 'this_month', 'affiliate_id' => '2'], $now);
        $this->assertSame(['Ani'], array_column($one['affiliates'], 'name'));
        $this->assertSame(['visitors' => 2, 'page_views' => 2, 'booking_count' => 2, 'conversion_rate' => 100.0], $one['summary']);
        $this->assertSame(2, $one['affiliate_id']);

        // Booking lebih banyak dari klik (3 booking, 1 klik): Konversi tampil 100%, bukan 300%.
        $capped = AffiliateClickReport::build(
            ['key' => 'this_month', 'label' => 'Bulan ini', 'from' => '2026-12-01 00:00:00', 'to' => '2027-01-01 00:00:00'],
            [['id' => 1, 'name' => 'Budi', 'status' => 'active']],
            [['id' => 1, 'affiliate_id' => 1, 'clicked_at' => '2026-12-05 09:00:00', 'ip_address' => '10.0.0.1', 'user_agent' => 'HP-A', 'landing_url' => '']],
            ['total' => 3, 'per_affiliate' => [1 => 3]],
            [],
            null,
            $now
        );
        $this->assertSame([1, 3, 100.0], [$capped['summary']['visitors'], $capped['summary']['booking_count'], $capped['summary']['conversion_rate']]);
        $this->assertSame([3, 100.0], [$capped['affiliates'][0]['booking_count'], $capped['affiliates'][0]['conversion_rate']]);

        $this->expectException(ValidationException::class, fn () => $service->sellerReport($seller, ['affiliate_id' => '5'], $now), 'affiliate_id');
        $this->expectException(ForbiddenException::class, fn () => $service->sellerReport(['id' => 7, 'role' => 'buyer'], [], $now));
        $this->expectException(ForbiddenException::class, fn () => $service->sellerReport(['id' => 7, 'role' => 'seller_staff'], [], $now));
    }

    private function pages(): void
    {
        $this->assertSame(['kind' => 'car', 'car_id' => 12], AffiliateClickReport::page('https://carlynk.id/s/sinar/cars/12/'));
        $this->assertSame(['kind' => 'booking', 'car_id' => 3], AffiliateClickReport::page('https://carlynk.id/sinar/budi/transactions/new?car_id=3'));
        $this->assertSame(['kind' => 'booking', 'car_id' => null], AffiliateClickReport::page('https://carlynk.id/af/kode/transactions/new?car_id=abc'));
        $this->assertSame(['kind' => 'catalog', 'car_id' => null], AffiliateClickReport::page('https://carlynk.id/sinar/budi?sub=x#top'));
        $this->assertSame(['kind' => 'login', 'car_id' => null], AffiliateClickReport::page('https://carlynk.id/sinar/login'));
        $this->assertSame('other', AffiliateClickReport::page('https://carlynk.id/')['kind']);
        $this->assertSame('other', AffiliateClickReport::page('https://carlynk.id/a/b/c/d')['kind']);
        $this->assertSame('other', AffiliateClickReport::page('http:///x')['kind']);
        $this->assertSame('other', AffiliateClickReport::page(null)['kind']);
    }

    private function stats(array $row): array
    {
        return [$row['visitors'], $row['page_views'], $row['booking_count'], $row['conversion_rate']];
    }

    /** Data uji bersama (juga dipakai AffiliateMarketingSummaryTest). */
    public static function seed(): PDO
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)');
        $pdo->exec('CREATE TABLE affiliates (id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT, status TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE cars (id INTEGER PRIMARY KEY, seller_user_id INTEGER, brand_name TEXT, model_name TEXT, listing_status TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, transaction_code TEXT, seller_user_id INTEGER, affiliate_id INTEGER NULL, car_id INTEGER,
            car_price INTEGER, payment_type TEXT, transaction_status TEXT, paid_at TEXT NULL, completion_paid_at TEXT NULL,
            created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, transaction_id INTEGER, entry_type TEXT, commission_amount INTEGER, ledger_status TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE affiliate_click_logs (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER, clicked_at TEXT, ip_address TEXT NULL, user_agent TEXT NULL, landing_url TEXT NULL, created_at TEXT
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
        foreach ([
            [1, 7, 'Toyota', 'Avanza', 'published', null],
            [2, 7, 'Honda', 'Jazz', 'archived', '2026-12-15 00:00:00'],
            [9, 8, 'Lain', 'Mobil', 'published', null],
        ] as $car) {
            $pdo->prepare('INSERT INTO cars (id, seller_user_id, brand_name, model_name, listing_status, deleted_at) VALUES (?, ?, ?, ?, ?, ?)')->execute($car);
        }

        $insert = $pdo->prepare('INSERT INTO transactions
            (id, transaction_code, seller_user_id, affiliate_id, car_id, car_price, payment_type, transaction_status, paid_at, completion_paid_at, created_at)
            VALUES (?, ?, ?, ?, 1, 100000000, ?, ?, ?, NULL, ?)');
        foreach ([
            [1, 'TRX-1', 7, 1, 'dp', 'dp_paid', '2026-12-06 10:00:00', '2026-12-06 09:00:00'],
            [2, 'TRX-2', 7, 2, 'dp', 'dp_paid', '2026-12-21 10:00:00', '2026-12-21 09:00:00'],
            [3, 'TRX-3', 7, 2, 'dp', 'returned', '2026-12-22 10:00:00', '2026-12-22 09:00:00'],
            [4, 'TRX-4', 8, 5, 'dp', 'dp_paid', '2026-12-06 10:00:00', '2026-12-06 09:00:00'],
            [5, 'TRX-5', 7, 1, 'full', 'paid', '2026-12-15 10:00:00', '2026-12-15 09:00:00'],
        ] as $row) {
            $insert->execute($row);
        }

        $pdo->exec("INSERT INTO affiliate_commission_ledgers (transaction_id, entry_type, commission_amount, ledger_status) VALUES (5, 'accrual', 1000000, 'accrued')");

        $base = 'https://carlynk.id/sinar-jaya';
        $click = $pdo->prepare('INSERT INTO affiliate_click_logs (id, affiliate_id, clicked_at, ip_address, user_agent, landing_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
        foreach ([
            [1, 1, '2026-12-05 09:00:00', '10.0.0.1', 'HP-A', "{$base}/budi"],
            [2, 1, '2026-12-05 09:05:00', '10.0.0.1', 'HP-A', "{$base}/budi/cars/1"],
            [3, 1, '2026-12-05 09:10:00', '10.0.0.1', 'HP-A', "{$base}/budi/transactions/new?car_id=1"],
            [4, 1, '2026-12-06 10:00:00', '10.0.0.1', 'HP-A', "{$base}/budi/cars/1"],
            [5, 1, '2026-12-05 11:00:00', '10.0.0.2', 'HP-A', "{$base}/budi/cars/9"],
            [6, 2, '2026-12-05 08:00:00', '10.0.0.1', 'HP-A', "{$base}/ani/cars/2"],
            [7, 2, '2026-12-20 08:00:00', '10.0.0.3', 'HP-C', 'https://carlynk.id/showrooms/sinar-jaya/cars/1?x=1'],
            [8, 3, '2026-12-10 08:00:00', '10.0.0.4', 'HP-D', "{$base}/login"],
            [9, 1, '2026-11-30 23:59:00', '10.0.0.1', 'HP-A', "{$base}/budi"],
            [10, 5, '2026-12-05 08:00:00', '10.0.0.5', 'HP-E', 'https://carlynk.id/lain/lain'],
            [11, 1, '2026-12-07 08:00:00', null, null, ''],
            [12, 1, '2026-12-07 08:05:00', null, null, ''],
        ] as $row) {
            $click->execute([...$row, $row[2]]);
        }

        return $pdo;
    }
}
