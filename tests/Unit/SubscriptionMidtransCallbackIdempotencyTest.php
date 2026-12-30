<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use ReflectionClass;
use Tests\TestCase;

/**
 * Midtrans mengulang notifikasi pembayaran. Callback lunas yang sama untuk
 * paket showroom tidak boleh memperpanjang masa aktif atau menulis riwayat
 * lebih dari sekali.
 */
class SubscriptionMidtransCallbackIdempotencyTest extends TestCase
{
    public function run(): void
    {
        $this->repeatedSettlementExtendsOnce();
        $this->newVirtualAccountForRenewalIsProcessed();
        $this->legacyRowWithStalePaidMarkIsProcessedOnce();
        $this->proofOpensOnlyForTheOwnerAndAdmins();
        $this->sixMonthPlanActivatesAndRenewsEverySixMonths();
        $this->firstPaymentPromoMovesToTheOriginalPriceOnce();
    }

    private function proofOpensOnlyForTheOwnerAndAdmins(): void
    {
        [$pdo, $service, $repository] = $this->fixture();
        $this->insertShowroom($pdo, '', null, null);
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_proof_path) VALUES (2, 8, 'lain', 'Lain', 1, NULL)");
        $owner = ['id' => 7, 'role' => 'seller'];
        $admin = ['id' => 99, 'role' => 'admin'];

        $this->assertSame(null, $service->mine($owner)['subscription_proof_path']);
        $this->expectException(NotFoundException::class, static function () use ($service, $owner): void {
            $service->subscriptionProof($owner, 1);
        });

        $pdo->exec("UPDATE showrooms SET subscription_proof_path = '/storage/uploads/showrooms/1/subscription/baru.png' WHERE id = 1");
        $pdo->exec("INSERT INTO showroom_subscription_payments (id, showroom_id, payment_method, proof_path, status) VALUES
            (5, 1, 'manual', '/storage/uploads/showrooms/1/subscription/lama.png', 'rejected'),
            (6, 1, 'midtrans', NULL, 'paid')");

        $this->assertSame('/api/showrooms/1/subscription/proof', $service->mine($owner)['subscription_proof_path']);
        $this->assertSame(
            [5 => '/api/showrooms/1/subscription/history/5/proof', 6 => null],
            array_column($service->subscriptionHistoryForAdmin($admin, 1), 'proof_path', 'id')
        );

        foreach ([$owner, $admin, ['id' => 98, 'role' => 'super_admin']] as $user) {
            $this->assertSame('bukti-langganan-1.png', $service->subscriptionProof($user, 1)['filename']);
            $this->assertSame('bukti-langganan-1-5.png', $service->subscriptionProof($user, 1, 5)['filename']);
        }

        foreach ([
            ['id' => 8, 'role' => 'seller'],
            ['id' => 9, 'role' => 'seller_staff', 'staff_showroom_id' => 1],
            ['id' => 10, 'role' => 'affiliate_admin'],
            ['id' => 11, 'role' => 'buyer'],
        ] as $user) {
            foreach ([null, 5] as $paymentId) {
                $this->expectException(ForbiddenException::class, static function () use ($service, $user, $paymentId): void {
                    $service->subscriptionProof($user, 1, $paymentId);
                });
            }
        }

        // Baris riwayat showroom lain tidak bisa diambil lewat showroom sendiri.
        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->subscriptionProof(['id' => 8, 'role' => 'seller'], 2, 5);
        });
    }

    private function repeatedSettlementExtendsOnce(): void
    {
        [$pdo, $service] = $this->fixture();
        $orderId = $this->orderId(time() - 60);
        $this->insertShowroom($pdo, $orderId, null, null);

        $first = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        $dueAfterFirst = $this->column($pdo, 'subscription_next_due_at');
        $second = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        $third = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));

        $this->assertSame(true, $first['processed']);
        $this->assertSame(false, $second['processed']);
        $this->assertSame(true, $second['already_processed'] ?? false);
        $this->assertSame(false, $third['processed']);
        $this->assertSame($dueAfterFirst, $this->column($pdo, 'subscription_next_due_at'), 'A repeated callback must not extend the plan again.');
        $this->assertSame(1, $this->historyCount($pdo), 'A repeated callback must not add payment history.');
        $this->assertSame('paid', $this->column($pdo, 'subscription_payment_status'));
    }

    private function newVirtualAccountForRenewalIsProcessed(): void
    {
        [$pdo, $service, $repository] = $this->fixture();
        $firstOrder = $this->orderId(time() - 120);
        $this->insertShowroom($pdo, $firstOrder, null, null);
        $service->handleSubscriptionMidtransCallback($this->settlement($firstOrder));
        $dueAfterFirst = $this->column($pdo, 'subscription_next_due_at');

        // Siklus berikutnya: VA baru dibuat.
        $renewalOrder = $this->orderId(time() - 30);
        $repository->updateSubscriptionMidtransCharge(1, [
            'subscription_midtrans_order_id' => $renewalOrder,
            'subscription_midtrans_transaction_id' => null,
            'subscription_midtrans_payment_data' => '{"bank":"bca","va_number":"123"}',
            'subscription_midtrans_expires_at' => date('Y-m-d H:i:s', strtotime('+1 day')),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
        $this->assertTrue($this->column($pdo, 'subscription_midtrans_paid_at') === null, 'A new VA starts unpaid.');

        $renewal = $service->handleSubscriptionMidtransCallback($this->settlement($renewalOrder));
        $service->handleSubscriptionMidtransCallback($this->settlement($renewalOrder));

        $this->assertSame(true, $renewal['processed'], 'Paying a renewal VA must still be processed.');
        $this->assertSame(2, $this->historyCount($pdo));
        $this->assertTrue($this->column($pdo, 'subscription_next_due_at') > $dueAfterFirst, 'The renewal extends the plan once more.');
    }

    /**
     * Paket dari Master Harga dengan periode "/6 bulan": pembayaran pertama
     * memberi masa aktif 6 bulan, dan perpanjangan berikutnya menambah 6 bulan
     * lagi dari jatuh tempo sebelumnya (bukan 1 bulan seperti paket bulanan).
     */
    private function sixMonthPlanActivatesAndRenewsEverySixMonths(): void
    {
        [$pdo, $service, $repository] = $this->fixture();
        $firstOrder = $this->orderId(time() - 120);
        $this->insertShowroom($pdo, $firstOrder, null, null);
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Promo 6 Bulan', selected_plan_price = 600000,
            selected_plan_billing_period = '/6 bulan' WHERE id = 1");

        $service->handleSubscriptionMidtransCallback($this->settlement($firstOrder));
        $confirmedAt = (string) $this->column($pdo, 'subscription_confirmed_at');
        $firstDue = (string) $this->column($pdo, 'subscription_next_due_at');
        $this->assertSame($this->plusMonths($confirmedAt, 6), $firstDue, 'The first payment of a 6-month plan gives 6 months.');

        $renewalOrder = $this->orderId(time() - 30);
        $repository->updateSubscriptionMidtransCharge(1, [
            'subscription_midtrans_order_id' => $renewalOrder,
            'subscription_midtrans_transaction_id' => null,
            'subscription_midtrans_payment_data' => '{"bank":"bca","va_number":"123"}',
            'subscription_midtrans_expires_at' => date('Y-m-d H:i:s', strtotime('+1 day')),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
        $service->handleSubscriptionMidtransCallback($this->settlement($renewalOrder));

        $this->assertSame($this->plusMonths($firstDue, 6), (string) $this->column($pdo, 'subscription_next_due_at'), 'A renewal adds another 6 months.');
        $this->assertSame('/6 bulan', $pdo->query('SELECT plan_billing_period FROM showroom_subscription_payments ORDER BY id DESC LIMIT 1')->fetchColumn());
    }

    /**
     * Promo "Pembayaran pertama" dibayar lewat VA: riwayat mencatat harga
     * promo, lalu harga paket pindah ke harga asli. Callback yang datang dua
     * kali tidak mengubah apa pun lagi.
     */
    private function firstPaymentPromoMovesToTheOriginalPriceOnce(): void
    {
        [$pdo, $service] = $this->fixture();
        $orderId = $this->orderId(time() - 60);
        $this->insertShowroom($pdo, $orderId, null, null);
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Promo Pertama', selected_plan_price = 600000,
            selected_plan_renewal_price = 1000000, selected_plan_billing_period = '/6 bulan' WHERE id = 1");

        $first = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        $second = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));

        $this->assertSame(true, $first['processed']);
        $this->assertSame(false, $second['processed']);
        $this->assertSame(1, $this->historyCount($pdo));
        $this->assertSame(600000, (int) $pdo->query('SELECT plan_price FROM showroom_subscription_payments')->fetchColumn(), 'History keeps the promo price that was paid.');
        $this->assertSame(1000000, (int) $this->column($pdo, 'selected_plan_price'), 'Renewals are billed at the original price.');
        $this->assertSame(null, $this->column($pdo, 'selected_plan_renewal_price'));
    }

    private function plusMonths(string $dateTime, int $months): string
    {
        return (new \DateTimeImmutable($dateTime))->add(new \DateInterval('P' . $months . 'M'))->format('Y-m-d H:i:s');
    }

    private function legacyRowWithStalePaidMarkIsProcessedOnce(): void
    {
        [$pdo, $service] = $this->fixture();
        // VA dibuat sebelum perbaikan ini: paid_at masih milik order lama.
        $orderId = $this->orderId(time() - 60);
        $stalePaidAt = date('Y-m-d H:i:s', strtotime('-40 days'));
        $this->insertShowroom($pdo, $orderId, $stalePaidAt, date('Y-m-d H:i:s', strtotime('-10 days')));

        $first = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));
        $second = $service->handleSubscriptionMidtransCallback($this->settlement($orderId));

        $this->assertSame(true, $first['processed'], 'An unpaid order must not be blocked by an old paid mark.');
        $this->assertSame(false, $second['processed']);
        $this->assertSame(1, $this->historyCount($pdo));
    }

    /**
     * @return array{0: PDO, 1: ShowroomService, 2: ShowroomRepository}
     */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (7, 'seller', 'Pemilik', 'p@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, custom_domain TEXT NULL, custom_domain_status TEXT NULL,
            custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL, custom_domain_activated_at TEXT NULL,
            name TEXT, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL,
            bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL, header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price INTEGER NULL, selected_plan_renewal_price INTEGER NULL, selected_plan_renewal_base_price INTEGER NULL, selected_plan_billing_period TEXT NULL,
            selected_plan_listing_limit INTEGER NULL, selected_plan_allows_multi_branch INTEGER NULL,
            selected_plan_staff_limit INTEGER NULL, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL, selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NULL, subscription_proof_path TEXT NULL, subscription_proof_note TEXT NULL,
            subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL, subscription_confirmed_by INTEGER NULL,
            subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL, subscription_next_due_at TEXT NULL,
            subscription_payment_method TEXT NULL, subscription_midtrans_order_id TEXT NULL,
            subscription_midtrans_transaction_id TEXT NULL, subscription_midtrans_payment_data TEXT NULL,
            subscription_midtrans_expires_at TEXT NULL, subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price INTEGER NULL,
            plan_billing_period TEXT NULL, payment_method TEXT NULL, proof_path TEXT NULL, proof_note TEXT NULL,
            proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL, midtrans_transaction_id TEXT NULL,
            midtrans_payment_data TEXT NULL, midtrans_paid_at TEXT NULL, status TEXT, decided_at TEXT NULL,
            decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NULL
        )');

        $repository = new ShowroomRepository($pdo);
        $service = new ShowroomService(
            $repository,
            (new ReflectionClass(MasterDataService::class))->newInstanceWithoutConstructor(),
            new FakeManualTransferStorageService(),
            (new ReflectionClass(MidtransHttpClient::class))->newInstanceWithoutConstructor(),
            new AuthUserRepository($pdo)
        );

        return [$pdo, $service, $repository];
    }

    private function insertShowroom(PDO $pdo, string $orderId, ?string $paidAt, ?string $nextDueAt): void
    {
        $stmt = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, selected_plan_name, selected_plan_price,
                selected_plan_billing_period, subscription_payment_status, subscription_payment_method,
                subscription_midtrans_order_id, subscription_midtrans_payment_data, subscription_midtrans_paid_at,
                subscription_next_due_at, subscription_confirmed_at, is_active)
            VALUES (1, 7, 'jaya', 'Jaya Motor', 'Pro', 1500000, 'per bulan', :status, 'midtrans', :order_id,
                '{\"bank\":\"bca\",\"va_number\":\"123\"}', :paid_at, :next_due_at, :confirmed_at, 1)");
        $stmt->execute([
            'status' => $nextDueAt === null ? 'unpaid' : 'paid',
            'order_id' => $orderId,
            'paid_at' => $paidAt,
            'next_due_at' => $nextDueAt,
            'confirmed_at' => $paidAt,
        ]);
    }

    private function settlement(string $orderId): array
    {
        return [
            'order_id' => $orderId,
            'transaction_status' => 'settlement',
            'fraud_status' => 'accept',
            'transaction_id' => 'trx-' . $orderId,
        ];
    }

    private function orderId(int $createdAt): string
    {
        return 'SUBSCR-1-' . $createdAt . '-' . strtoupper(bin2hex(random_bytes(2)));
    }

    private function column(PDO $pdo, string $column)
    {
        return $pdo->query('SELECT ' . $column . ' FROM showrooms WHERE id = 1')->fetchColumn();
    }

    private function historyCount(PDO $pdo): int
    {
        return (int) $pdo->query('SELECT COUNT(*) FROM showroom_subscription_payments')->fetchColumn();
    }
}
