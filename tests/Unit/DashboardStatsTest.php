<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Transactions\Repositories\TransactionRepository;
use PDO;
use Tests\TestCase;

/**
 * Data grafik Dashboard showroom: hanya data milik seller, baris terhapus
 * tidak dihitung, dan stok merek tidak memasukkan mobil terjual/arsip.
 */
class DashboardStatsTest extends TestCase
{
    public function run(): void
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, seller_user_id INTEGER, buyer_user_id INTEGER, car_id INTEGER, car_price INTEGER,
            transaction_status TEXT, paid_at TEXT NULL, completion_paid_at TEXT NULL, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL,
            affiliate_id INTEGER NULL
        )');
        $insert = $pdo->prepare('INSERT INTO transactions (seller_user_id, buyer_user_id, car_id, car_price, transaction_status, paid_at, created_at, updated_at, deleted_at)
            VALUES (?, 1, 1, ?, ?, ?, ?, NULL, ?)');
        foreach ([
            [7, 100, 'pending_payment', null, '2026-12-05 10:00:00', null],
            [7, 200, 'dp_paid', '2026-12-06 11:00:00', '2026-11-28 10:00:00', null],
            [7, 300, 'expired', null, '2026-03-01 10:00:00', null],
            [7, 400, 'paid', '2026-12-09 10:00:00', '2026-12-09 10:00:00', '2026-12-09 12:00:00'],
            [8, 500, 'completed', '2026-12-06 11:00:00', '2026-12-06 10:00:00', null],
        ] as $row) {
            $insert->execute($row);
        }

        $stats = (new TransactionRepository($pdo))->dashboardStats(['seller_user_id' => 7], '2026-07-01 00:00:00');
        $this->assertSame(['dp_paid' => 1, 'expired' => 1, 'pending_payment' => 1], $this->sorted($stats['status_counts']));
        // Transaksi Maret di luar rentang grafik; transaksi terhapus dan milik seller lain tidak ikut.
        $this->assertSame(2, count($stats['rows']));
        $this->assertSame(true, array_key_exists('affiliate_id', $stats['rows'][0]));

        $pdo->exec('CREATE TABLE cars (
            id INTEGER PRIMARY KEY, seller_user_id INTEGER, showroom_id INTEGER, brand_name TEXT,
            listing_status TEXT, deleted_at TEXT NULL
        )');
        $insertCar = $pdo->prepare('INSERT INTO cars (seller_user_id, showroom_id, brand_name, listing_status, deleted_at) VALUES (?, 1, ?, ?, ?)');
        foreach ([
            [7, 'Toyota', 'published', null],
            [7, 'Toyota ', 'draft', null],
            [7, 'Honda', 'published', null],
            [7, 'Honda', 'sold', null],
            [7, 'Honda', 'sold', null],
            [7, 'Suzuki', 'published', '2026-12-01 00:00:00'],
            [9, 'Daihatsu', 'published', null],
        ] as $row) {
            $insertCar->execute($row);
        }

        $cars = (new CarRepository($pdo))->sellerStats(['seller_user_id' => 7], 5);
        $this->assertSame(['draft' => 1, 'published' => 2, 'sold' => 2], $this->sorted($cars['status_counts']));
        $this->assertSame([
            ['brand' => 'Toyota', 'total' => 2],
            ['brand' => 'Honda', 'total' => 1],
        ], $cars['top_brands']);
    }

    private function sorted(array $values): array
    {
        ksort($values);

        return $values;
    }
}
