<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailMessage;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\AddonPaymentEmailService;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\SubscriptionPaymentEmailService;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Notifications\Repositories\NotificationRepository;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomAddonBilling;
use App\Modules\Showrooms\Services\ShowroomAddonService;
use App\Modules\Showrooms\Services\ShowroomService;
use PDO;
use Tests\TestCase;

/**
 * Arahan pembayaran dikirim ke email pemilik saat akan membayar paket atau
 * add-on: rekening tujuan + total begitu transfer manual dipilih (sekali per
 * tagihan), dan gambar kode QRIS begitu kodenya dibuat.
 */
class PaymentInstructionEmailTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller', 'name' => 'Pemilik', 'email' => 'pemilik@contoh.id'];
    private const QR_URL = 'https://api.sandbox.midtrans.com/v2/qris/abc-123/qr-code';

    public function run(): void
    {
        $this->manualPlanTransferEmailsTheAccountAndTotalOnce();
        $this->manualPlanTransferIncludesTheRenewalAddons();
        $this->manualPlanTransferIsSkippedWhenNothingIsToBeTransferred();
        $this->manualPlanTransferIsRefusedWhenAdminClosedIt();
        $this->planQrisCodeIsEmailedWithTheImage();
        $this->manualAddonTransferEmailsTheAmountOncePerOption();
        $this->addonQrisCodeIsEmailedWithTheImage();
        $this->emailImageMustBeHttps();
    }

    private function manualPlanTransferEmailsTheAccountAndTotalOnce(): void
    {
        $f = $this->fixture();
        $this->unpaid($f['pdo']);

        $this->assertSame(['queued' => true], $f['service']->sendSubscriptionManualInstructions(self::SELLER));
        $f['queue']->flush();
        $this->assertSame(1, count($f['mailer']->sent));
        $mail = $f['mailer']->sent[0];
        $this->assertSame('pemilik@contoh.id', $mail->toAddress());
        $this->assertSame('Arahan transfer untuk paket Basic', $mail->subject());
        foreach (['Bank tujuan: BCA', 'Nomor rekening: 1234567890', 'Atas nama: PT Carlynk Uji', 'Total tagihan: Rp 500.000', 'Transfer Rp 500.000', '/seller/billing'] as $expected) {
            $this->assertTrue(strpos($mail->textBody(), $expected) !== false, 'Manual transfer email must show: ' . $expected);
        }

        $f['service']->sendSubscriptionManualInstructions(self::SELLER);
        $f['service']->sendSubscriptionManualInstructionsFor(self::SELLER, 100);
        $f['queue']->flush();
        $this->assertSame(1, count($f['mailer']->sent), 'Switching back to manual transfer does not send the same bill again.');

        // Ditolak Admin: dibayar ulang, arahan dikirim sekali lagi.
        $f['pdo']->exec("UPDATE showrooms SET subscription_payment_status = 'rejected', subscription_rejected_at = '2026-12-18 08:00:00' WHERE id = 100");
        $f['service']->sendSubscriptionManualInstructions(self::SELLER);
        $f['queue']->flush();
        $this->assertSame(2, count($f['mailer']->sent), 'A rejected payment is paid again and gets fresh instructions.');
    }

    private function manualPlanTransferIncludesTheRenewalAddons(): void
    {
        $f = $this->fixture();
        // Jatuh tempo kemarin, add-on +20 listing ikut diperpanjang 1 bulan.
        $due = date('Y-m-d H:i:s', strtotime('-1 day'));
        $f['pdo']->exec("UPDATE showrooms SET subscription_next_due_at = '{$due}' WHERE id = 100");
        $f['pdo']->exec("INSERT INTO showroom_addons (showroom_id, addon_type, addon_option_id, quantity, monthly_price, status, period_ends_at, started_at, created_at)
            VALUES (100, 'listing', 'l20', 20, 100000, 'active', '{$due}', '2026-12-01 09:00:00', '2026-12-01 09:00:00')");

        $this->assertSame(['queued' => true], $f['service']->sendSubscriptionManualInstructions(self::SELLER));
        $f['queue']->flush();
        $text = $f['mailer']->sent[0]->textBody();
        $this->assertTrue(strpos($text, 'Add-on Listing +20 listing: Rp 100.000 (1 bulan)') !== false, 'The add-on billed with the renewal is listed.');
        $this->assertTrue(strpos($text, 'Total tagihan: Rp 600.000') !== false, 'Total = plan + add-on, the same as the bill on screen.');
    }

    private function manualPlanTransferIsSkippedWhenNothingIsToBeTransferred(): void
    {
        // Lunas dan belum jatuh tempo.
        $f = $this->fixture();
        $this->assertSame(['queued' => false], $f['service']->sendSubscriptionManualInstructions(self::SELLER));

        // Bukti transfer sedang diperiksa Admin.
        $this->unpaid($f['pdo']);
        $f['pdo']->exec("UPDATE showrooms SET subscription_payment_status = 'pending_verification' WHERE id = 100");
        $this->assertSame(['queued' => false], $f['service']->sendSubscriptionManualInstructions(self::SELLER));

        // Virtual Account tagihan ini masih bisa dibayar.
        $this->unpaid($f['pdo']);
        $expires = date('Y-m-d H:i:s', strtotime('+2 hours'));
        $f['pdo']->exec("UPDATE showrooms SET subscription_payment_method = 'midtrans', subscription_midtrans_order_id = 'SUBSCR-100-1',
            subscription_midtrans_expires_at = '{$expires}' WHERE id = 100");
        $this->assertSame(['queued' => false], $f['service']->sendSubscriptionManualInstructions(self::SELLER));

        // Rekening tujuan belum diatur Admin.
        $g = $this->fixture(['account_number' => '']);
        $this->unpaid($g['pdo']);
        $this->assertSame(['queued' => false], $g['service']->sendSubscriptionManualInstructions(self::SELLER));

        $f['queue']->flush();
        $g['queue']->flush();
        $this->assertSame(0, count($f['mailer']->sent) + count($g['mailer']->sent), 'Nothing to transfer, no email.');
    }

    private function manualPlanTransferIsRefusedWhenAdminClosedIt(): void
    {
        $f = $this->fixture(['payment_mode' => 'midtrans']);
        $this->unpaid($f['pdo']);
        $this->expectException(ValidationException::class, function () use ($f): void {
            $f['service']->sendSubscriptionManualInstructions(self::SELLER);
        });
    }

    private function planQrisCodeIsEmailedWithTheImage(): void
    {
        $f = $this->fixture();
        $this->unpaid($f['pdo']);
        $f['midtrans']->response = $this->qrisResponse();

        $f['service']->createSubscriptionMidtransPayment(self::SELLER, 'qris');
        $f['queue']->flush();

        $this->assertSame(1, count($f['mailer']->sent), 'One QRIS email, no Virtual Account email.');
        $mail = $f['mailer']->sent[0];
        $this->assertSame('Kode QRIS untuk paket Basic', $mail->subject());
        $this->assertTrue(strpos((string) $mail->htmlBody(), '<img src="' . self::QR_URL . '"') !== false, 'The QR code is shown as an image.');
        foreach (['Kode QRIS: ' . self::QR_URL, 'Metode pembayaran: QRIS', 'Total tagihan: Rp 500.000', 'Bayar sebelum: '] as $expected) {
            $this->assertTrue(strpos($mail->textBody(), $expected) !== false, 'QRIS email must show: ' . $expected);
        }
    }

    private function manualAddonTransferEmailsTheAmountOncePerOption(): void
    {
        $f = $this->fixture(['due' => '+7 months +10 days']);

        $this->assertSame(['queued' => true], $f['addons']->sendManualInstructions(self::SELLER, ['addon_option_id' => 'l20']));
        $f['addons']->sendManualInstructions(self::SELLER, ['addon_option_id' => 'l20']);
        $f['queue']->flush();
        $this->assertSame(1, count($f['mailer']->sent), 'The same option is sent once.');
        $mail = $f['mailer']->sent[0];
        $this->assertSame('Arahan transfer untuk Add-on Listing +20 listing', $mail->subject());
        foreach (['Jumlah bayar: Rp 700.000', 'Lama: 7 bulan', 'Nomor rekening: 1234567890', 'Atas nama: PT Carlynk Uji'] as $expected) {
            $this->assertTrue(strpos($mail->textBody(), $expected) !== false, 'Add-on transfer email must show: ' . $expected);
        }
        $this->assertSame(0, (int) $f['pdo']->query('SELECT COUNT(*) FROM showroom_addon_payments')->fetchColumn(), 'Choosing manual transfer creates no payment.');

        $f['addons']->sendManualInstructions(self::SELLER, ['addon_option_id' => 'l5']);
        $f['queue']->flush();
        $this->assertSame(2, count($f['mailer']->sent), 'Another option is another amount.');

        // Bukti sudah diunggah: tidak ada yang perlu ditransfer lagi.
        $f['addons']->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);
        $f['queue']->flush();
        $sentBefore = count($f['mailer']->sent);
        $this->assertSame(['queued' => false], $f['addons']->sendManualInstructions(self::SELLER, ['addon_option_id' => 'm2']));
        $f['queue']->flush();
        $this->assertSame($sentBefore, count($f['mailer']->sent));
    }

    private function addonQrisCodeIsEmailedWithTheImage(): void
    {
        $f = $this->fixture(['due' => '+7 months +10 days']);
        $f['midtrans']->response = $this->qrisResponse();

        $f['addons']->purchaseWithMidtrans(self::SELLER, ['addon_option_id' => 'l20', 'bank' => 'qris']);
        $f['queue']->flush();

        $this->assertSame(1, count($f['mailer']->sent));
        $mail = $f['mailer']->sent[0];
        $this->assertSame('Kode QRIS untuk Add-on Listing +20 listing', $mail->subject());
        $this->assertTrue(strpos((string) $mail->htmlBody(), '<img src="' . self::QR_URL . '"') !== false);
        $this->assertTrue(strpos($mail->textBody(), 'Jumlah bayar: Rp 700.000') !== false);
        $this->assertTrue(strpos($mail->textBody(), 'Metode pembayaran: QRIS') !== false);
    }

    private function emailImageMustBeHttps(): void
    {
        $layout = new EmailLayout('Carlynk');
        [$text, $html] = $layout->render(['paragraphs' => ['Halo'], 'image' => ['url' => 'http://contoh.id/qr.png', 'alt' => 'Kode']]);
        $this->assertTrue(strpos($html, '<img') === false && strpos($text, 'qr.png') === false, 'A non-https image is left out.');

        [, $html] = $layout->render(['paragraphs' => ['Halo'], 'image' => ['url' => 'https://contoh.id/qr.png?a=1&b=2', 'alt' => 'Kode "QR"']]);
        $this->assertTrue(strpos($html, 'src="https://contoh.id/qr.png?a=1&amp;b=2"') !== false, 'The address is escaped.');
        $this->assertTrue(strpos($html, 'alt="Kode &quot;QR&quot;"') !== false);
    }

    private function unpaid(PDO $pdo): void
    {
        $pdo->exec("UPDATE showrooms SET subscription_payment_status = 'unpaid', subscription_confirmed_at = NULL, subscription_next_due_at = NULL,
            subscription_payment_method = NULL, subscription_midtrans_order_id = NULL, subscription_midtrans_expires_at = NULL WHERE id = 100");
    }

    private function qrisResponse(): array
    {
        return [
            'transaction_id' => 'abc-123',
            'transaction_status' => 'pending',
            'qr_string' => '00020101021226620014COM.GO-JEK.WWW',
            'actions' => [
                ['name' => 'generate-qr-code', 'method' => 'GET', 'url' => self::QR_URL],
            ],
        ];
    }

    /**
     * Showroom #100 paket Basic (Rp 500.000/bulan), lunas sampai `due`.
     *
     * @return array{pdo: PDO, service: ShowroomService, addons: ShowroomAddonService, midtrans: object, queue: DeferredEmailQueue, mailer: object}
     */
    private function fixture(array $options = []): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (1, 'seller', 'Pemilik', 'pemilik@contoh.id', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, custom_domain TEXT NULL, custom_domain_status TEXT NULL,
            custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL, custom_domain_activated_at TEXT NULL,
            name TEXT, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL,
            bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL, header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price REAL NULL, selected_plan_renewal_price REAL NULL, selected_plan_renewal_base_price REAL NULL, selected_plan_billing_period TEXT NULL,
            selected_plan_listing_limit INTEGER NULL, selected_plan_allows_multi_branch INTEGER NULL,
            selected_plan_staff_limit INTEGER NULL, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL,
            selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NULL, subscription_proof_path TEXT NULL, subscription_proof_note TEXT NULL,
            subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL, subscription_confirmed_by INTEGER NULL,
            subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL, subscription_next_due_at TEXT NULL,
            subscription_payment_method TEXT NULL, subscription_midtrans_order_id TEXT NULL,
            subscription_midtrans_transaction_id TEXT NULL, subscription_midtrans_payment_data TEXT NULL,
            subscription_midtrans_expires_at TEXT NULL, subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $stmt = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, subscription_payment_method,
            selected_plan_name, selected_plan_price, selected_plan_billing_period, selected_plan_listing_limit, selected_plan_marketing_limit,
            selected_plan_selected_at, subscription_confirmed_at, subscription_next_due_at, created_at)
            VALUES (100, 1, 'jaya', 'Jaya Motor', 1, 'paid', 'manual', 'Basic', 500000, '/bulan', 10, 3,
            '2026-12-01 09:00:00', '2026-12-01 09:00:00', :due, '2026-12-01 09:00:00')");
        $stmt->execute(['due' => date('Y-m-d H:i:s', strtotime($options['due'] ?? '+20 days'))]);
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL, plan_billing_period TEXT NULL,
            addons_amount REAL NULL, addons_data TEXT NULL, payment_method TEXT NULL, proof_path TEXT NULL, proof_note TEXT NULL,
            proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL, midtrans_transaction_id TEXT NULL, midtrans_payment_data TEXT NULL,
            midtrans_paid_at TEXT NULL, status TEXT, decided_at TEXT NULL, decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_addons (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, monthly_price REAL NOT NULL, status TEXT NOT NULL DEFAULT \'active\', period_ends_at TEXT NULL,
            renewal_action TEXT NOT NULL DEFAULT \'keep\', renewal_option_id TEXT NULL, billed_option_id TEXT NULL, billed_quantity INTEGER NULL,
            billed_monthly_price REAL NULL, billed_months INTEGER NULL, billed_amount REAL NULL, billed_at TEXT NULL,
            started_at TEXT NOT NULL, stopped_at TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL,
            UNIQUE (showroom_id, addon_type)
        )');
        $pdo->exec('CREATE TABLE showroom_addon_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, monthly_price REAL NOT NULL, previous_quantity INTEGER NULL, previous_monthly_price REAL NULL,
            months INTEGER NOT NULL, amount REAL NOT NULL, period_ends_at TEXT NOT NULL, payment_method TEXT NOT NULL, status TEXT NOT NULL,
            proof_path TEXT NULL, proof_note TEXT NULL, proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL UNIQUE,
            midtrans_transaction_id TEXT NULL, midtrans_payment_data TEXT NULL, midtrans_expires_at TEXT NULL, midtrans_paid_at TEXT NULL,
            decided_at TEXT NULL, decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');
        $pdo->exec("CREATE TABLE email_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NULL, recipient_email TEXT NOT NULL, template_key TEXT NOT NULL,
            subject TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', attempt_count INTEGER NOT NULL DEFAULT 0, error_message TEXT NULL,
            source_type TEXT NULL, source_id TEXT NULL, last_attempt_at TEXT NULL, sent_at TEXT NULL, created_at TEXT NOT NULL,
            updated_at TEXT NULL, deleted_at TEXT NULL
        )");

        $destination = [
            'payment_mode' => $options['payment_mode'] ?? 'both',
            'bank_name' => 'BCA',
            'account_number' => $options['account_number'] ?? '1234567890',
            'account_holder' => 'PT Carlynk Uji',
        ];
        $master = new class ($destination) extends MasterDataService {
            private array $destination;

            public function __construct(array $destination)
            {
                $this->destination = $destination;
            }

            public function get(string $masterKey): array
            {
                if ($masterKey === 'payments.subscription_destination') {
                    return ['data' => $this->destination];
                }
                if ($masterKey === 'pricing.plans') {
                    return ['data' => ['plans' => [
                        ['name' => 'Basic', 'price' => 500000, 'billing_period' => '/bulan', 'status' => 'active', 'listing_limit' => 10,
                            'marketing_limit' => 3, 'allows_listing_addon' => true, 'allows_marketing_addon' => true],
                    ]]];
                }
                if ($masterKey === 'pricing.addons') {
                    return ['data' => ['addons' => [
                        ['id' => 'l5', 'type' => 'listing', 'quantity' => 5, 'monthly_price' => 50000, 'status' => 'active'],
                        ['id' => 'l20', 'type' => 'listing', 'quantity' => 20, 'monthly_price' => 100000, 'status' => 'active'],
                        ['id' => 'm2', 'type' => 'marketing', 'quantity' => 2, 'monthly_price' => 30000, 'status' => 'active'],
                    ]]];
                }

                throw new NotFoundException('Master data tidak ditemukan.');
            }
        };

        $midtrans = new class extends MidtransHttpClient {
            public array $response = [];

            public function __construct()
            {
            }

            public function post(string $path, array $payload, ?string $idempotencyKey = null): array
            {
                return $this->response;
            }
        };

        $mailer = new class implements MailerInterface {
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

        $queue = new DeferredEmailQueue($pdo, false);
        $dispatcher = new EmailDispatchService($mailer, new EmailLogRepository($pdo));
        $users = new AuthUserRepository($pdo);
        $showroomRepository = new ShowroomRepository($pdo);
        $addonRepository = new ShowroomAddonRepository($pdo);
        $planEmails = new SubscriptionPaymentEmailService($showroomRepository, $users, new NotificationRepository($pdo), $dispatcher, $queue, null, $addonRepository);
        $addonEmails = new AddonPaymentEmailService($addonRepository, $users, new NotificationRepository($pdo), $dispatcher, $queue);
        $storage = new FakeManualTransferStorageService();
        $billing = new ShowroomAddonBilling($addonRepository, $master);
        $addons = new ShowroomAddonService($showroomRepository, $addonRepository, $billing, $master, $storage, $midtrans, null, $addonEmails);
        $service = new ShowroomService($showroomRepository, $master, $storage, $midtrans, $users, null, null, $planEmails, $addons);

        return ['pdo' => $pdo, 'service' => $service, 'addons' => $addons, 'midtrans' => $midtrans, 'queue' => $queue, 'mailer' => $mailer];
    }
}
