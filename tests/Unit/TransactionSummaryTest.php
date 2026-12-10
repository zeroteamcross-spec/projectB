<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Transactions\Repositories\TransactionRepository;
use PDO;
use Tests\TestCase;

/**
 * Ringkasan Dashboard showroom: dihitung dari SEMUA transaksi milik seller,
 * dipisah per kelompok status, dan "deal bulan ini" hanya yang lunas/selesai
 * dibayar pada bulan berjalan.
 */
class TransactionSummaryTest extends TestCase
{
    public function run(): void
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, seller_user_id INTEGER, buyer_user_id INTEGER, car_id INTEGER,
            transaction_status TEXT, paid_at TEXT NULL, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');

        $rows = [
            [7, 'pending_payment', null, '2026-12-05 10:00:00', null],
            [7, 'pending_payment', null, '2026-12-06 10:00:00', null],
            [7, 'dp_paid', '2026-12-06 11:00:00', '2026-12-06 10:00:00', null],
            [7, 'paid', '2026-12-08 10:00:00', '2026-12-01 10:00:00', null],
            [7, 'completed', '2026-11-20 10:00:00', '2026-11-19 10:00:00', null],
            [7, 'completed', null, '2026-12-02 10:00:00', null],
            [7, 'cancelled', null, '2026-12-03 10:00:00', null],
            [7, 'paid', '2026-12-09 10:00:00', '2026-12-09 10:00:00', '2026-12-09 12:00:00'],
            [8, 'dp_paid', '2026-12-06 11:00:00', '2026-12-06 10:00:00', null],
        ];
        $stmt = $pdo->prepare('INSERT INTO transactions (seller_user_id, buyer_user_id, car_id, transaction_status, paid_at, created_at, updated_at, deleted_at)
            VALUES (?, 1, 1, ?, ?, ?, NULL, ?)');
        foreach ($rows as $row) {
            $stmt->execute($row);
        }

        $summary = (new TransactionRepository($pdo))->statusSummary(
            ['seller_user_id' => 7],
            '2026-12-01 00:00:00',
            '2027-01-01 00:00:00'
        );

        $this->assertSame(2, $summary['waiting_dp']);
        $this->assertSame(1, $summary['needs_follow_up']);
        // paid 8 Des + completed tanpa paid_at (pakai created_at 2 Des); completed November dan baris terhapus tidak dihitung.
        $this->assertSame(2, $summary['deal_this_month']);
        $this->assertSame(7, $summary['total']);
    }
}
