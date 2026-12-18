<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailMessage;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\SubscriptionPaymentEmailService;
use App\Modules\Email\Services\TransactionPaymentEmailService;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Transactions\Repositories\PaymentLogRepository;
use App\Modules\Transactions\Repositories\TransactionRepository;
use App\Modules\Transactions\Services\PaymentLogService;
use App\Modules\Transactions\Services\TransactionService;
use PDO;
use ReflectionMethod;
use Tests\TestCase;

class PaymentEmailTest extends TestCase
{
    public function run(): void
    {
        $this->manualTransferBookingSendsEmailForEachStep();
        $this->emailsWaitUntilRequestEndsAndSkipUncommittedData();
        $this->repeatedPaidEventSendsOneEmailPerRecipient();
        $this->paidEmailIsDroppedWhenStatusNoLongerMatches();
        $this->buyerWithoutEmailIsSkipped();
        $this->expiredGoesToBuyerOnlyAndCancelledToBoth();
        $this->subscriptionEmailsReachOwnerAndAdmins();
        $this->repeatedMidtransCallbackSendsOneSubscriptionEmail();
        $this->paidEmailShowsAmountPaidAndRenewalPrice();
        $this->userInputIsEscapedInHtml();
    }

    private function manualTransferBookingSendsEmailForEachStep(): void
    {
        [$pdo, $service, $queue, $mailer] = $this->bookingFixture();
        $buyer = ['id' => 1, 'role' => 'buyer', 'session_showroom_id' => 1];
        $seller = ['id' => 2, 'role' => 'seller'];

        $created = $service->create($buyer, ['car_id' => 10, 'payment_type' => 'dp', 'payment_method' => 'manual_transfer']);
        $id = (int) $created['id'];
        $queue->flush();
        $this->assertSame(1, count($mailer->sent), 'Creating a booking sends one awaiting-payment email.');
        $awaiting = $mailer->sent[0];
        $this->assertSame('buyer@contoh.id', $awaiting->toAddress());
        $this->assertSame('Selesaikan pembayaran Booking Fee Toyota Avanza', $awaiting->subject());
        $this->assertTrue(strpos($awaiting->textBody(), 'BCA 1234567890 a.n. Showroom Uji') !== false, 'Manual transfer email must show the showroom account.');
        $this->assertTrue(strpos($awaiting->textBody(), 'Rp 5.000.000') !== false);
        $this->assertTrue(strpos($awaiting->textBody(), '/buyer/transactions/' . $id) !== false);

        $proof = ['tmp_name' => 'fake', 'name' => 'bukti.jpg', 'size' => 10, 'error' => 0];
        $service->submitManualTransferProof($buyer, $id, ['proof' => $proof, 'note' => 'Dari BCA']);
        $queue->flush();
        $this->assertSame(2, count($mailer->sent));
        $this->assertSame('seller@contoh.id', $mailer->sent[1]->toAddress(), 'The seller checks the proof.');
        $this->assertTrue(strpos($mailer->sent[1]->textBody(), 'Catatan pembeli: Dari BCA') !== false);

        $service->rejectManualTransfer($seller, $id, ['reason' => 'Nominal kurang Rp 1.000']);
        $queue->flush();
        $this->assertSame(3, count($mailer->sent));
        $this->assertSame('buyer@contoh.id', $mailer->sent[2]->toAddress());
        $this->assertTrue(strpos($mailer->sent[2]->textBody(), 'Alasan penolakan: Nominal kurang Rp 1.000') !== false);

        // Di dunia nyata unggahan ulang terjadi di detik yang berbeda dari
        // unggahan pertama. Tes ini berjalan dalam detik yang sama, jadi log
        // unggahan pertama dipindah ke waktu lampau.
        $pdo->exec("UPDATE email_logs SET source_id = '" . $id . ":2000-01-01 00:00:00' WHERE template_key = 'transaction_proof_submitted'");
        $service->submitManualTransferProof($buyer, $id, ['proof' => $proof, 'note' => '']);
        $queue->flush();
        $service->confirmManualTransfer($seller, $id);
        $queue->flush();

        $paid = array_slice($mailer->sent, 3);
        $recipients = array_map(static function (MailMessage $message): string {
            return $message->toAddress() . '|' . $message->subject();
        }, $paid);
        sort($recipients);
        $this->assertSame([
            'buyer@contoh.id|Pembayaran Booking Fee Toyota Avanza berhasil',
            'seller@contoh.id|Booking Fee Toyota Avanza sudah dibayar',
            'seller@contoh.id|Bukti transfer Booking Fee Toyota Avanza menunggu pemeriksaan',
        ], $recipients);

        $logs = (int) $pdo->query("SELECT COUNT(*) FROM email_logs WHERE status = 'sent' AND source_type = 'transaction'")->fetchColumn();
        $this->assertSame(6, $logs, 'Every email is logged.');
    }

    private function emailsWaitUntilRequestEndsAndSkipUncommittedData(): void
    {
        [$pdo, , $queue, $mailer, $emails] = $this->bookingFixture();
        $id = $this->insertTransaction($pdo, 'dp_paid');

        $pdo->beginTransaction();
        $emails->queueStatusChanged($id, 'dp_paid');
        $this->assertSame(0, count($mailer->sent), 'Nothing is sent while the payment is being saved.');
        $this->assertSame(0, $this->quietly(static function () use ($queue): int {
            return $queue->flush();
        }), 'An open database transaction means the data is not final.');
        $pdo->rollBack();

        $this->assertSame(0, count($mailer->sent));
        $this->assertSame(0, $queue->pendingCount(), 'Jobs from a failed request are dropped, not kept for later.');
    }

    private function repeatedPaidEventSendsOneEmailPerRecipient(): void
    {
        [$pdo, , $queue, $mailer, $emails] = $this->bookingFixture();
        $id = $this->insertTransaction($pdo, 'dp_paid');

        $emails->queueStatusChanged($id, 'dp_paid');
        $emails->queueStatusChanged($id, 'dp_paid');
        $queue->flush();
        $emails->queueStatusChanged($id, 'dp_paid');
        $queue->flush();

        $this->assertSame(2, count($mailer->sent), 'Buyer and seller each get exactly one paid email.');
    }

    private function paidEmailIsDroppedWhenStatusNoLongerMatches(): void
    {
        [$pdo, , $queue, $mailer, $emails] = $this->bookingFixture();
        $id = $this->insertTransaction($pdo, 'pending_payment');

        $emails->queueStatusChanged($id, 'dp_paid');
        $queue->flush();

        $this->assertSame(0, count($mailer->sent), 'A payment that was not saved must never be announced.');
    }

    private function buyerWithoutEmailIsSkipped(): void
    {
        [$pdo, , $queue, $mailer, $emails] = $this->bookingFixture();
        $pdo->exec('UPDATE users SET email = NULL WHERE id = 1');
        $id = $this->insertTransaction($pdo, 'dp_paid');

        $emails->queueStatusChanged($id, 'dp_paid');
        $queue->flush();

        $this->assertSame(1, count($mailer->sent));
        $this->assertSame('seller@contoh.id', $mailer->sent[0]->toAddress());
    }

    private function expiredGoesToBuyerOnlyAndCancelledToBoth(): void
    {
        [$pdo, , $queue, $mailer, $emails] = $this->bookingFixture();
        $expired = $this->insertTransaction($pdo, 'expired');
        $cancelled = $this->insertTransaction($pdo, 'cancelled');

        $emails->queueStatusChanged($expired, 'expired');
        $queue->flush();
        $this->assertSame(1, count($mailer->sent));
        $this->assertSame('buyer@contoh.id', $mailer->sent[0]->toAddress());
        $this->assertSame('Pesanan Booking Fee Toyota Avanza kedaluwarsa', $mailer->sent[0]->subject());

        $emails->queueStatusChanged($cancelled, 'cancelled');
        $queue->flush();
        $this->assertSame(3, count($mailer->sent));
        $this->assertSame('seller@contoh.id', $mailer->sent[2]->toAddress());
    }

    private function subscriptionEmailsReachOwnerAndAdmins(): void
    {
        [$showrooms, $service, $queue, $mailer] = $this->subscriptionFixture();

        $showrooms->rows[5]['subscription_payment_status'] = 'unpaid';
        $service->queuePlanSelected(5);
        $queue->flush();
        $this->assertSame(1, count($mailer->sent));
        $this->assertSame('pemilik@contoh.id', $mailer->sent[0]->toAddress());
        $this->assertSame('Tagihan paket Pro untuk Jaya Motor', $mailer->sent[0]->subject());
        $this->assertTrue(strpos($mailer->sent[0]->textBody(), 'Harga: Rp 1.500.000') !== false);

        $showrooms->rows[5]['subscription_midtrans_order_id'] = 'SUBSCR-5-1';
        $showrooms->rows[5]['subscription_midtrans_payment_data'] = '{"bank":"bca","va_number":"1234500099"}';
        $showrooms->rows[5]['subscription_midtrans_expires_at'] = '2026-12-08 10:00:00';
        $service->queueVirtualAccountCreated(5);
        $queue->flush();
        $this->assertSame(2, count($mailer->sent));
        $this->assertTrue(strpos($mailer->sent[1]->textBody(), 'Nomor Virtual Account: 1234500099') !== false);

        $showrooms->rows[5]['subscription_payment_status'] = 'pending_verification';
        $showrooms->rows[5]['subscription_proof_path'] = '/storage/bukti.jpg';
        $showrooms->rows[5]['subscription_proof_submitted_at'] = '2026-12-07 10:00:00';
        $service->queueProofSubmitted(5);
        $queue->flush();
        $admins = array_map(static function (MailMessage $message): string {
            return $message->toAddress();
        }, array_slice($mailer->sent, 2));
        $this->assertSame(['admin1@contoh.id', 'admin2@contoh.id'], $admins, 'Every active admin, and only them, is told.');

        $showrooms->rows[5]['subscription_payment_status'] = 'rejected';
        $showrooms->rows[5]['subscription_rejected_at'] = '2026-12-07 11:00:00';
        $showrooms->rows[5]['subscription_rejected_reason'] = 'Bukti buram';
        $service->queueRejected(5);
        $queue->flush();
        $this->assertSame(5, count($mailer->sent));
        $this->assertTrue(strpos($mailer->sent[4]->textBody(), 'Alasan penolakan: Bukti buram') !== false);
    }

    private function repeatedMidtransCallbackSendsOneSubscriptionEmail(): void
    {
        [$showrooms, $service, $queue, $mailer] = $this->subscriptionFixture();
        $showrooms->rows[5]['subscription_payment_status'] = 'paid';
        $showrooms->rows[5]['subscription_confirmed_at'] = '2026-12-07 12:00:00';

        $service->queuePaid(5, 'midtrans:SUBSCR-5-1');
        $queue->flush();
        $service->queuePaid(5, 'midtrans:SUBSCR-5-1');
        $queue->flush();
        $this->assertSame(1, count($mailer->sent), 'Midtrans may call back twice; the owner gets one email.');

        $service->queuePaid(5, 'midtrans:SUBSCR-5-2');
        $queue->flush();
        $this->assertSame(2, count($mailer->sent), 'A later renewal is a new payment and gets its own email.');
    }

    /**
     * Paket promo "Pembayaran pertama": saat email bukti bayar dibuat, harga
     * paket sudah pindah ke harga asli. Email tetap menyebut jumlah yang
     * dibayar, plus harga perpanjangannya.
     */
    private function paidEmailShowsAmountPaidAndRenewalPrice(): void
    {
        [$showrooms, $service, $queue, $mailer] = $this->subscriptionFixture();
        $showrooms->rows[5]['selected_plan_price'] = 1000000;
        $showrooms->rows[5]['subscription_payment_status'] = 'paid';
        $showrooms->rows[5]['subscription_confirmed_at'] = '2026-12-15 12:00:00';
        $showrooms->paid[5] = ['plan_price' => 600000];

        $service->queuePaid(5, 'midtrans:SUBSCR-5-9');
        $queue->flush();

        $this->assertSame(1, count($mailer->sent));
        $body = $mailer->sent[0]->textBody();
        $this->assertTrue(strpos($body, 'Rp 600.000') !== false, 'The receipt shows the amount paid.');
        $this->assertTrue(strpos($body, 'Harga perpanjangan') !== false && strpos($body, 'Rp 1.000.000') !== false, 'The receipt shows the renewal price.');

        // Paket biasa: tidak ada baris harga perpanjangan.
        [$showrooms, $service, $queue, $mailer] = $this->subscriptionFixture();
        $showrooms->rows[5]['subscription_payment_status'] = 'paid';
        $showrooms->rows[5]['subscription_confirmed_at'] = '2026-12-15 12:00:00';
        $showrooms->paid[5] = ['plan_price' => 1500000];
        $service->queuePaid(5, 'midtrans:SUBSCR-5-10');
        $queue->flush();
        $this->assertTrue(strpos($mailer->sent[0]->textBody(), 'Harga perpanjangan') === false);
    }

    private function userInputIsEscapedInHtml(): void
    {
        [, $html] = (new EmailLayout('Carlynk'))->render([
            'greeting_name' => '<b>Budi</b>',
            'rows' => ['Alasan' => '<script>alert(1)</script>'],
            'action' => ['label' => 'Buka', 'url' => 'https://carlynk.test/a?x="><img>'],
        ]);

        $this->assertTrue(strpos($html, '<script>') === false);
        $this->assertTrue(strpos($html, '&lt;script&gt;') !== false);
        $this->assertTrue(strpos($html, '&lt;b&gt;Budi&lt;/b&gt;') !== false);
        $this->assertTrue(strpos($html, '"><img>') === false, 'Link URLs must be escaped too.');
        $this->assertSame('Rp 1.500.000', EmailLayout::rupiah(1500000));
    }

    /**
     * @return array{0: PDO, 1: TransactionService, 2: DeferredEmailQueue, 3: object, 4: TransactionPaymentEmailService}
     */
    private function bookingFixture(): array
    {
        $pdo = $this->sqlite();
        $createTables = new ReflectionMethod(ManualTransferPaymentTest::class, 'createTables');
        $createTables->setAccessible(true);
        $createTables->invoke(new ManualTransferPaymentTest(), $pdo);
        $this->createEmailLogs($pdo);

        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved, deleted_at) VALUES
            (1, 'buyer', 'Buyer Uji', 'buyer@contoh.id', 'active', 1, NULL),
            (2, 'seller', 'Seller Uji', 'seller@contoh.id', 'active', 1, NULL)");
        $pdo->exec("INSERT INTO showrooms (id, name, bank_account_number, bank_type, bank_account_name) VALUES
            (1, 'Showroom Uji', '1234567890', 'BCA', 'Showroom Uji')");
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status, brand_name, model_name, price_cash, dp_amount, deleted_at) VALUES
            (10, 2, 1, 'published', 'Toyota', 'Avanza', 200000000, 5000000, NULL)");

        $mailer = $this->fakeMailer();
        $queue = new DeferredEmailQueue($pdo, false);
        $emails = new TransactionPaymentEmailService(
            new TransactionRepository($pdo),
            new EmailDispatchService($mailer, new EmailLogRepository($pdo)),
            $queue
        );
        $service = new TransactionService(
            $pdo,
            new TransactionRepository($pdo),
            new PaymentLogService(new PaymentLogRepository($pdo)),
            new FakeManualTransferPaymentProvider(),
            new FakeManualTransferAffiliateService(),
            new FakeManualTransferStorageService(),
            null,
            null,
            null,
            $emails
        );

        return [$pdo, $service, $queue, $mailer, $emails];
    }

    private function insertTransaction(PDO $pdo, string $status): int
    {
        $code = 'TRX-' . bin2hex(random_bytes(3));
        $pdo->exec("INSERT INTO transactions (transaction_code, buyer_user_id, seller_user_id, car_id, car_price, payment_type,
                payment_method, dp_amount, remaining_amount, transaction_status, paid_at, created_at)
            VALUES ('" . $code . "', 1, 2, 10, 200000000, 'dp', 'bca_va', 5000000, 195000000, '" . $status . "', '2026-12-07 10:00:00', '2026-12-07 09:00:00')");

        return (int) $pdo->lastInsertId();
    }

    /**
     * @return array{0: object, 1: SubscriptionPaymentEmailService, 2: DeferredEmailQueue, 3: object}
     */
    private function subscriptionFixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL,
            account_status TEXT, is_approved INTEGER, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (7, 'seller', 'Pemilik', 'pemilik@contoh.id', 'active', 1),
            (8, 'admin', 'Admin Satu', 'admin1@contoh.id', 'active', 1),
            (9, 'admin', 'Admin Dua', 'admin2@contoh.id', 'active', 1),
            (10, 'admin', 'Admin Nonaktif', 'admin3@contoh.id', 'suspended', 1),
            (11, 'buyer', 'Pembeli', 'pembeli@contoh.id', 'active', 1)");
        $this->createEmailLogs($pdo);

        $showrooms = new class($pdo) extends ShowroomRepository {
            /** @var array<int, array> */
            public array $rows = [];

            public function findById(int $id): ?array
            {
                return $this->rows[$id] ?? null;
            }

            /** @var array<int, array> */
            public array $paid = [];

            public function findLatestPaidSubscriptionPayment(int $showroomId): ?array
            {
                return $this->paid[$showroomId] ?? null;
            }
        };
        $showrooms->rows[5] = [
            'id' => 5,
            'user_id' => 7,
            'name' => 'Jaya Motor',
            'selected_plan_name' => 'Pro',
            'selected_plan_price' => 1500000,
            'selected_plan_billing_period' => 'per bulan',
            'selected_plan_selected_at' => '2026-12-07 09:00:00',
            'subscription_payment_status' => 'unpaid',
        ];

        $mailer = $this->fakeMailer();
        $queue = new DeferredEmailQueue($pdo, false);
        $service = new SubscriptionPaymentEmailService(
            $showrooms,
            new AuthUserRepository($pdo),
            new NotificationRepository($pdo),
            new EmailDispatchService($mailer, new EmailLogRepository($pdo)),
            $queue
        );

        return [$showrooms, $service, $queue, $mailer];
    }

    private function createEmailLogs(PDO $pdo): void
    {
        $pdo->exec("CREATE TABLE email_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NULL,
            recipient_email TEXT NOT NULL,
            template_key TEXT NOT NULL,
            subject TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            attempt_count INTEGER NOT NULL DEFAULT 0,
            error_message TEXT NULL,
            source_type TEXT NULL,
            source_id TEXT NULL,
            last_attempt_at TEXT NULL,
            sent_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )");
    }

    private function quietly(callable $callback)
    {
        $previous = ini_set('error_log', DIRECTORY_SEPARATOR === '\\' ? 'NUL' : '/dev/null');

        try {
            return $callback();
        } finally {
            ini_set('error_log', (string) $previous);
        }
    }

    private function fakeMailer(): MailerInterface
    {
        return new class implements MailerInterface {
            /** @var MailMessage[] */
            public array $sent = [];

            public function isConfigured(): bool
            {
                return true;
            }

            public function send(MailMessage $message): void
            {
                $this->sent[] = $message;
            }
        };
    }
}
