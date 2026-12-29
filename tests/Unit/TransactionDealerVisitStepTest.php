<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\DealerVisits\Repositories\DealerVisitRepository;
use App\Modules\DealerVisits\Support\DealerVisitMatch;
use App\Modules\Transactions\Repositories\PaymentLogRepository;
use App\Modules\Transactions\Repositories\TransactionRepository;
use App\Modules\Transactions\Services\PaymentLogService;
use App\Modules\Transactions\Services\TransactionService;

/**
 * Langkah Visit di detail transaksi (garis waktu pembeli dan showroom):
 * aturan kunjungan sama dengan tab Alur Komisi Marketing.
 */
class TransactionDealerVisitStepTest extends TransactionStatusTransitionTest
{
    private const BUYER = ['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1, 'name' => 'Buyer'];

    private const SELLER = ['id' => 2, 'role' => 'seller'];

    public function run(): void
    {
        $this->noVisitHidesTheStep();
        $this->visitedVisitIsShownToBuyerAndShowroom();
        $this->visitMatchesByPhoneAndPrefersTheSameCar();
        $this->visitAfterHandoverOrOtherOwnerIsIgnored();
        $this->scheduledVisitIsShownWhileOpen();
        $this->serviceWithoutVisitRepositoryStillShowsDetail();
        $this->matchRuleHelpers();
    }

    private function noVisitHidesTheStep(): void
    {
        [, $service] = $this->visitService();

        $this->assertSame(null, $service->detail(self::BUYER, 1)['dealer_visit'], 'Belum ada kunjungan: langkah Visit disembunyikan.');
    }

    private function visitedVisitIsShownToBuyerAndShowroom(): void
    {
        [$pdo, $service] = $this->visitService();
        $this->insertVisit($pdo, ['buyer_user_id' => 1, 'car_id' => 10, 'visited_at' => '2026-01-01 08:00:00']);

        $expected = ['status' => 'visited', 'visited_at' => '2026-01-01 08:00:00', 'scheduled_at' => null];
        $this->assertSame($expected, $service->detail(self::BUYER, 1)['dealer_visit']);
        $this->assertSame($expected, $service->detail(self::SELLER, 1)['dealer_visit']);
    }

    private function visitMatchesByPhoneAndPrefersTheSameCar(): void
    {
        [$pdo, $service] = $this->visitService();
        $pdo->exec("UPDATE users SET phone_number = '0812-3456-7890' WHERE id = 1");
        // Datang tanpa akun (walk-in) dengan nomor WA yang sama, mobil lain lebih dulu.
        $this->insertVisit($pdo, ['buyer_user_id' => null, 'customer_phone' => '6281234567890', 'car_id' => 11, 'source' => 'walk_in', 'visited_at' => '2025-12-30 09:00:00']);
        $this->insertVisit($pdo, ['buyer_user_id' => null, 'customer_phone' => '6281234567890', 'car_id' => 10, 'source' => 'walk_in', 'visited_at' => '2025-12-31 09:00:00']);

        $this->assertSame('2025-12-31 09:00:00', $service->detail(self::BUYER, 1)['dealer_visit']['visited_at'] ?? null, 'Mobil yang sama didahulukan.');
    }

    private function visitAfterHandoverOrOtherOwnerIsIgnored(): void
    {
        [$pdo, $service] = $this->visitService();
        $pdo->exec("UPDATE transactions SET transaction_status = 'completed', delivered_at = '2026-01-05 00:00:00' WHERE id = 1");
        $this->insertVisit($pdo, ['buyer_user_id' => 1, 'car_id' => 10, 'visited_at' => '2026-01-06 10:00:00']);
        $this->insertVisit($pdo, ['buyer_user_id' => 1, 'car_id' => 10, 'showroom_id' => 2, 'visited_at' => '2026-01-01 10:00:00']);
        $this->insertVisit($pdo, ['buyer_user_id' => 1, 'car_id' => 10, 'visit_status' => 'no_show', 'visited_at' => null]);

        $this->assertSame(null, $service->detail(self::BUYER, 1)['dealer_visit'], 'Setelah serah terima, showroom pemilik lain, dan tidak datang tidak dihitung.');
    }

    private function scheduledVisitIsShownWhileOpen(): void
    {
        [$pdo, $service] = $this->visitService();
        $this->insertVisit($pdo, ['buyer_user_id' => 1, 'car_id' => 10, 'visit_status' => 'scheduled', 'scheduled_at' => '2026-01-03 13:00:00', 'visited_at' => null]);

        $this->assertSame(
            ['status' => 'scheduled', 'visited_at' => null, 'scheduled_at' => '2026-01-03 13:00:00'],
            $service->detail(self::SELLER, 1)['dealer_visit']
        );

        $pdo->exec("UPDATE transactions SET transaction_status = 'completed', delivered_at = '2026-01-05 10:00:00' WHERE id = 1");
        $this->assertSame(null, $service->detail(self::BUYER, 1)['dealer_visit'], 'Transaksi selesai: jadwal yang tidak jadi datang tidak ditampilkan.');
    }

    private function serviceWithoutVisitRepositoryStillShowsDetail(): void
    {
        [$pdo] = $this->serviceWithSeedData('dp', 'dp_paid', 5000000, 145000000);
        $service = $this->makeService($pdo, null);

        $this->assertSame(null, $service->detail(self::BUYER, 1)['dealer_visit']);
    }

    private function matchRuleHelpers(): void
    {
        $this->assertSame('6281234567890', DealerVisitMatch::phone('0812 3456 7890'));
        $this->assertSame('6281234567890', DealerVisitMatch::phone('81234567890'));
        $this->assertSame('', DealerVisitMatch::phone(null));
        $pick = DealerVisitMatch::pick(['car_id' => 10, 'delivered_at' => null, 'returned_at' => '2026-01-02 00:00:00'], [
            ['id' => 2, 'car_id' => 11, 'visited_at' => '2026-01-01 08:00:00'],
            ['id' => 1, 'car_id' => 11, 'visited_at' => '2026-01-01 08:00:00'],
            ['id' => 3, 'car_id' => 10, 'visited_at' => '2026-01-03 08:00:00'],
        ]);
        $this->assertSame(1, $pick['id'] ?? null, 'Sesudah diretur tidak dihitung; sama-sama mobil lain: paling awal, lalu id terkecil.');

        // Serah terima tersimpan jam 00.00: kunjungan di hari itu tetap dihitung, besoknya tidak.
        $delivered = ['car_id' => 10, 'delivered_at' => '2026-12-29 00:00:00', 'returned_at' => null];
        $this->assertSame(4, DealerVisitMatch::pick($delivered, [['id' => 4, 'car_id' => 10, 'visited_at' => '2026-12-29 10:30:00']])['id'] ?? null);
        $this->assertSame(null, DealerVisitMatch::pick($delivered, [['id' => 5, 'car_id' => 10, 'visited_at' => '2026-12-30 08:00:00']]));
        $returned = ['car_id' => 10, 'delivered_at' => null, 'returned_at' => '2026-12-29 09:00:00'];
        $this->assertSame(null, DealerVisitMatch::pick($returned, [['id' => 6, 'car_id' => 10, 'visited_at' => '2026-12-29 10:30:00']]), 'Retur memakai jamnya.');
    }

    /** @return array{0: \PDO, 1: TransactionService} */
    private function visitService(): array
    {
        [$pdo] = $this->serviceWithSeedData('dp', 'dp_paid', 5000000, 145000000);
        $pdo->exec('ALTER TABLE users ADD COLUMN phone_number TEXT NULL');
        $pdo->exec('ALTER TABLE showrooms ADD COLUMN user_id INTEGER NULL');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (3, 'seller', 'Lain', 'lain@example.test', 'active', 1)");
        $pdo->exec("INSERT INTO showrooms (id, name, user_id) VALUES (1, 'Sinar Jaya', 2), (2, 'Showroom Lain', 3)");
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status, brand_name, model_name) VALUES (11, 2, 1, 'published', 'Honda', 'Jazz')");
        $pdo->exec('CREATE TABLE dealer_visits (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, car_id INTEGER NULL, affiliate_id INTEGER NULL,
            buyer_user_id INTEGER NULL, source TEXT NOT NULL, visit_status TEXT NOT NULL, customer_name TEXT NOT NULL,
            customer_phone TEXT NULL, scheduled_at TEXT NULL, visited_at TEXT NULL, proof_photo_path TEXT NULL, note TEXT NULL,
            check_in_code TEXT NULL,
            recorded_by_user_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL)');

        return [$pdo, $this->makeService($pdo, new DealerVisitRepository($pdo))];
    }

    private function makeService(\PDO $pdo, ?DealerVisitRepository $visits): TransactionService
    {
        return new TransactionService(
            $pdo,
            new TransactionRepository($pdo),
            new PaymentLogService(new PaymentLogRepository($pdo)),
            new FakeTransactionPaymentProvider(),
            new FakeTransactionAffiliateService(),
            new FakeTransactionStorageService(),
            null,
            null,
            null,
            null,
            $visits
        );
    }

    private function insertVisit(\PDO $pdo, array $fields): void
    {
        $row = $fields + [
            'showroom_id' => 1,
            'car_id' => null,
            'buyer_user_id' => null,
            'source' => 'buyer',
            'visit_status' => 'visited',
            'customer_name' => 'Pelanggan',
            'customer_phone' => null,
            'scheduled_at' => null,
            'visited_at' => null,
            'created_at' => '2025-12-29 00:00:00',
        ];
        $stmt = $pdo->prepare('INSERT INTO dealer_visits (' . implode(', ', array_keys($row)) . ') VALUES (:' . implode(', :', array_keys($row)) . ')');
        $stmt->execute($row);
    }
}
