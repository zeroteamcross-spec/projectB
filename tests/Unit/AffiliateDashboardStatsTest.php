<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Support\AffiliateDashboardStats;
use PDO;
use Tests\TestCase;

/**
 * Grafik Dashboard marketing: hanya data marketing itu sendiri, komisi batal
 * tidak dihitung ke grafik bulanan, dan bulan/hari tanpa data tetap muncul
 * dengan angka nol.
 */
class AffiliateDashboardStatsTest extends TestCase
{
    public function run(): void
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        $pdo->exec('CREATE TABLE affiliate_click_logs (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER, clicked_at TEXT, ip_address TEXT NULL,
            user_agent TEXT NULL, landing_url TEXT NULL, created_at TEXT
        )');
        $click = $pdo->prepare('INSERT INTO affiliate_click_logs (affiliate_id, clicked_at, landing_url, created_at) VALUES (?, ?, ?, ?)');
        foreach ([
            [5, '2026-12-21 09:00:00', 'https://carlynk.id/m/abc'],
            [5, '2026-12-21 18:30:00', 'https://carlynk.id/m/abc'],
            [5, '2026-12-20 10:00:00', 'https://carlynk.id/m/abc/mobil/7'],
            [5, '2026-11-02 10:00:00', 'https://carlynk.id/m/abc'],
            [5, '2026-05-30 10:00:00', 'https://carlynk.id/m/abc'],
            [5, '2026-12-19 10:00:00', ''],
            [6, '2026-12-21 09:00:00', 'https://carlynk.id/m/lain'],
        ] as [$affiliateId, $at, $url]) {
            $click->execute([$affiliateId, $at, $url, $at]);
        }

        $clicks = new AffiliateClickLogRepository($pdo);
        $since = AffiliateDashboardStats::since('2026-12-21 20:00:00', 6);
        $this->assertSame('2026-07-01 00:00:00', $since);
        $daily = $clicks->dailyCountsByAffiliate(5, $since);
        ksort($daily);
        // Klik Mei di luar rentang; klik marketing lain tidak ikut.
        $this->assertSame(['2026-11-02' => 1, '2026-12-19' => 1, '2026-12-20' => 1, '2026-12-21' => 2], $daily);

        // Slide Data pelanggan: total semua waktu + pelanggan baru per hari (tanggal chat pertama).
        $pdo->exec('CREATE TABLE customer_contacts (
            id INTEGER PRIMARY KEY, showroom_id INTEGER, affiliate_id INTEGER NULL, customer_name TEXT,
            customer_phone TEXT, contact_count INTEGER, last_contacted_at TEXT, created_at TEXT
        )');
        $contact = $pdo->prepare('INSERT INTO customer_contacts (showroom_id, affiliate_id, customer_name, customer_phone, contact_count, last_contacted_at, created_at) VALUES (1, ?, ?, ?, ?, ?, ?)');
        foreach ([
            [5, '6281100000001', 1, '2026-12-21 08:00:00', '2026-12-21 08:00:00'],
            [5, '6281100000002', 3, '2026-12-21 19:59:00', '2026-12-21 10:00:00'],
            [5, '6281100000003', 2, '2026-12-21 09:00:00', '2026-12-09 09:00:00'],
            [5, '6281100000004', 1, '2026-12-20 09:00:00', '2026-11-30 09:00:00'],
            [6, '6281100000005', 9, '2026-12-21 21:00:00', '2026-12-21 09:00:00'],
            [null, '6281100000006', 9, '2026-12-21 21:00:00', '2026-12-21 09:00:00'],
        ] as $index => [$affiliateId, $phone, $chats, $last, $created]) {
            $contact->execute([$affiliateId, 'Pelanggan ' . $index, $phone, $chats, $last, $created]);
        }
        $this->assertSame('2026-12-08 00:00:00', AffiliateDashboardStats::dailySince('2026-12-21 20:00:00', 14));
        $customers = (new AffiliateRepository($pdo))->customerCountsByAffiliate(5, AffiliateDashboardStats::dailySince('2026-12-21 20:00:00', 14));
        ksort($customers['daily']);
        // Pelanggan 30 Nov di luar 14 hari tapi tetap masuk total; Marketing lain dan tanpa Marketing tidak ikut.
        $this->assertSame(['total' => 4, 'chats' => 7, 'last_contacted_at' => '2026-12-21 19:59:00', 'daily' => ['2026-12-09' => 1, '2026-12-21' => 2]], $customers);
        $this->assertSame(['total' => 0, 'chats' => 0, 'last_contacted_at' => null, 'daily' => []], (new AffiliateRepository($pdo))->customerCountsByAffiliate(99, '2026-12-08 00:00:00'));

        $pdo->exec('CREATE TABLE affiliate_commission_ledgers (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER, transaction_id INTEGER NULL, entry_type TEXT,
            amount REAL, ledger_status TEXT NULL, accrued_at TEXT NULL, created_at TEXT, deleted_at TEXT NULL
        )');
        $ledger = $pdo->prepare('INSERT INTO affiliate_commission_ledgers (affiliate_id, transaction_id, entry_type, amount, ledger_status, accrued_at, created_at, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ([
            [5, 71, 'accrual', 500000, 'paid_out', '2026-12-03 10:00:00', '2026-12-01 10:00:00', null],
            [5, 72, 'accrual', 250000, 'accrued', null, '2026-12-10 10:00:00', null],
            [5, 73, 'accrual', 300000, 'voided', '2026-12-11 10:00:00', '2026-12-11 10:00:00', null],
            [5, 74, 'accrual', 100000, 'pending', '2026-11-20 10:00:00', '2026-11-20 10:00:00', null],
            [5, 75, 'accrual', 900000, 'accrued', '2026-04-01 10:00:00', '2026-04-01 10:00:00', null],
            [5, 76, 'accrual', 800000, 'accrued', '2026-12-12 10:00:00', '2026-12-12 10:00:00', '2026-12-13 10:00:00'],
            [5, null, 'payout', 500000, 'paid_out', null, '2026-12-15 10:00:00', null],
            [5, null, 'adjustment', 50000, 'accrued', null, '2026-12-16 10:00:00', null],
            [6, 77, 'accrual', 999000, 'accrued', '2026-12-05 10:00:00', '2026-12-05 10:00:00', null],
        ] as $row) {
            $ledger->execute($row);
        }

        $ledgers = new AffiliateCommissionLedgerRepository($pdo);
        $rows = $ledgers->dashboardRowsByAffiliate(5, $since);
        // April di luar rentang, baris terhapus, payout, dan marketing lain tidak ikut.
        $this->assertSame([71, 72, 73, 74], array_map(static fn (array $row): int => (int) $row['transaction_id'], $rows));
        $statusTotals = $ledgers->statusTotalsByAffiliate(5);
        ksort($statusTotals);
        $this->assertSame([
            'accrued' => ['count' => 2, 'amount' => 1150000.0],
            'paid_out' => ['count' => 1, 'amount' => 500000.0],
            'pending' => ['count' => 1, 'amount' => 100000.0],
            'voided' => ['count' => 1, 'amount' => 300000.0],
        ], $statusTotals);

        // Halaman Komisi: penyesuaian admin ikut dihitung, payout tidak.
        $ledgerPage = AffiliateDashboardStats::statuses($ledgers->statusTotalsByAffiliate(5, ['accrual', 'adjustment']));
        $this->assertSame(['pending', 'accrued', 'paid_out', 'voided'], array_keys($ledgerPage));
        $this->assertSame(['count' => 3, 'amount' => 1200000.0], $ledgerPage['accrued']);
        $this->assertSame(['count' => 1, 'amount' => 500000.0], $ledgerPage['paid_out']);
        $this->assertSame([], $ledgers->statusTotalsByAffiliate(5, ['bukan_jenis']));
        $this->assertSame(['count' => 0, 'amount' => 0.0], AffiliateDashboardStats::statuses([])['pending']);

        $stats = AffiliateDashboardStats::build(
            $daily,
            $rows,
            $statusTotals,
            $customers,
            ['clicks' => 6, 'today_clicks' => 2, 'transactions' => 4, 'commission' => 1250000],
            '2026-12-21 20:00:00',
            6,
            14
        );

        $this->assertSame(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], array_column($stats['monthly'], 'month'));
        $december = $stats['monthly'][5];
        $november = $stats['monthly'][4];
        // Desember: komisi #71 (accrued_at 3 Des) + #72 (created_at), #73 batal tidak dihitung.
        $this->assertSame(['month' => '2026-12', 'clicks' => 4, 'transactions' => 2, 'commission' => 750000.0], $december);
        $this->assertSame(['month' => '2026-11', 'clicks' => 1, 'transactions' => 1, 'commission' => 100000.0], $november);
        $this->assertSame(['month' => '2026-07', 'clicks' => 0, 'transactions' => 0, 'commission' => 0.0], $stats['monthly'][0]);

        $this->assertSame(14, count($stats['daily_clicks']));
        $this->assertSame(['date' => '2026-12-08', 'clicks' => 0], $stats['daily_clicks'][0]);
        $this->assertSame(['date' => '2026-12-21', 'clicks' => 2], $stats['daily_clicks'][13]);
        $this->assertSame(['date' => '2026-12-19', 'clicks' => 1], $stats['daily_clicks'][11]);

        $this->assertSame(['pending', 'accrued', 'paid_out', 'voided'], array_keys($stats['commission_statuses']));
        $this->assertSame(['count' => 2, 'amount' => 1150000.0], $stats['commission_statuses']['accrued']);
        $this->assertSame(false, array_key_exists('top_landings', $stats), 'Slide Link terpopuler sudah diganti Data pelanggan.');
        $this->assertSame([4, 7, '2026-12-21 19:59:00'], [$stats['customers']['total'], $stats['customers']['chats'], $stats['customers']['last_contacted_at']]);
        $this->assertSame(14, count($stats['customers']['daily']));
        $this->assertSame(['date' => '2026-12-08', 'count' => 0], $stats['customers']['daily'][0]);
        $this->assertSame(['date' => '2026-12-09', 'count' => 1], $stats['customers']['daily'][1]);
        $this->assertSame(['date' => '2026-12-21', 'count' => 2], $stats['customers']['daily'][13]);
        $this->assertSame(['clicks' => 6, 'today_clicks' => 2, 'transactions' => 4, 'commission' => 1250000.0], $stats['totals']);

        // Tahap pembeli (tugas 090/091): hanya transaksi Marketing ini yang tidak terhapus.
        $pdo->exec('CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, affiliate_id INTEGER NULL, payment_type TEXT, transaction_status TEXT,
            paid_at TEXT NULL, completion_method TEXT NULL, deleted_at TEXT NULL
        )');
        $trx = $pdo->prepare('INSERT INTO transactions (affiliate_id, payment_type, transaction_status, paid_at, completion_method, deleted_at) VALUES (?, ?, ?, ?, ?, ?)');
        foreach ([
            [5, 'dp', 'pending', null, null, null],                         // belum bayar Booking Fee
            [5, 'dp', 'dp_paid', '2026-12-20 10:00:00', null, null],        // masih di Booking Fee
            [5, 'dp', 'dp_paid', '2026-12-21 10:00:00', null, null],
            [5, 'dp', 'paid', '2026-12-10 10:00:00', 'credit', null],       // lunas, menunggu serah terima
            [5, 'dp', 'completed', '2026-12-01 10:00:00', 'cash', null],    // sudah diserahkan
            [5, 'dp', 'completed', '2026-11-01 10:00:00', null, null],      // data lama tanpa jenis pelunasan
            [5, 'dp', 'returned', '2026-11-05 10:00:00', null, null],       // diretur: tetap pernah Booking Fee
            [5, 'dp', 'expired', null, null, null],
            [5, 'dp', 'completed', '2026-11-01 10:00:00', 'cash', '2026-12-02 00:00:00'], // terhapus
            [6, 'dp', 'completed', '2026-11-01 10:00:00', 'cash', null],    // Marketing lain
            [null, 'dp', 'dp_paid', '2026-12-21 10:00:00', null, null],     // tanpa Marketing
        ] as $values) {
            $trx->execute($values);
        }
        // Visit = datang ke dealer (Visit Dealer), bukan klik link.
        $pdo->exec('CREATE TABLE dealer_visits (id INTEGER PRIMARY KEY, affiliate_id INTEGER NULL, visit_status TEXT, visited_at TEXT NULL, deleted_at TEXT NULL)');
        $visit = $pdo->prepare('INSERT INTO dealer_visits (affiliate_id, visit_status, visited_at, deleted_at) VALUES (?, ?, ?, ?)');
        foreach ([
            [5, 'visited', '2026-12-21 09:00:00', null],   // datang hari ini
            [5, 'visited', '2026-12-10 09:00:00', null],
            [5, 'visited', '2026-12-21 08:00:00', '2026-12-21 10:00:00'], // dihapus showroom
            [5, 'scheduled', null, null],                 // baru dijadwalkan
            [5, 'no_show', null, null],
            [6, 'visited', '2026-12-21 09:00:00', null],   // Marketing lain
        ] as $values) {
            $visit->execute($values);
        }
        $journeyCounts = (new AffiliateRepository($pdo))->journeyCountsByAffiliate(5, '2026-12-21');
        $this->assertSame([
            'visits' => 2, 'today_visits' => 1,
            'booking_fee' => 6, 'booking_fee_waiting' => 2, 'paid_off' => 3, 'paid_off_cash' => 1,
            'paid_off_credit' => 1, 'awaiting_delivery' => 1, 'delivered' => 2,
        ], $journeyCounts);
        $this->assertSame(array_fill_keys(array_keys($journeyCounts), 0), (new AffiliateRepository($pdo))->journeyCountsByAffiliate(99));

        $withJourney = AffiliateDashboardStats::build($daily, $rows, $statusTotals, [], ['clicks' => 6, 'today_clicks' => 2], '2026-12-21 20:00:00', 6, 14, $journeyCounts);
        $this->assertSame([
            'visits' => 2, 'today_visits' => 1, 'booking_fee' => 6, 'booking_fee_waiting' => 2, 'paid_off' => 3,
            'paid_off_cash' => 1, 'paid_off_credit' => 1, 'awaiting_delivery' => 1, 'delivered' => 2, 'fee_paid' => 1,
        ], $withJourney['journey']);
        $this->assertSame('2026-12-21 20:00:00', $withJourney['generated_at']);
        $this->assertSame(0, $stats['journey']['booking_fee'], 'Tanpa data tahap, semua tahap transaksi nol.');

        // Awal tahun: 6 bulan terakhir melewati pergantian tahun.
        $january = AffiliateDashboardStats::build([], [], [], [], [], '2027-01-05 08:00:00', 6, 3);
        $this->assertSame(['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01'], array_column($january['monthly'], 'month'));
        $this->assertSame(['2027-01-03', '2027-01-04', '2027-01-05'], array_column($january['daily_clicks'], 'date'));
        $this->assertSame(['total' => 0, 'chats' => 0, 'last_contacted_at' => null, 'daily' => [['date' => '2027-01-03', 'count' => 0], ['date' => '2027-01-04', 'count' => 0], ['date' => '2027-01-05', 'count' => 0]]], $january['customers']);
        $this->assertSame(['count' => 0, 'amount' => 0.0], $january['commission_statuses']['pending']);
    }
}
