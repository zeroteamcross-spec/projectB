<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailMessage;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\EmailDispatchService;
use Tests\TestCase;

/**
 * Akun dummy/tester memakai domain yang tidak bisa menerima email. Email ke
 * domain seperti itu tidak boleh dikirim ke SMTP (bounce merusak reputasi
 * pengirim), tetapi tetap tercatat di email_logs.
 */
class EmailReservedAddressTest extends TestCase
{
    public function run(): void
    {
        foreach (['buyer@uji.local', 'a@projectb.LOCAL', 'x@contoh.test', 'y@example.com', 'z@sub.example.org', 'q@domain.invalid', 'r@foo.example'] as $address) {
            $this->assertTrue(EmailDispatchService::isReservedAddress($address), $address . ' is a reserved address.');
        }
        foreach (['pemilik@gmail.com', 'a@carlynk.id', 'b@localmail.co.id', 'c@testing.id', 'd@myexample.com'] as $address) {
            $this->assertTrue(! EmailDispatchService::isReservedAddress($address), $address . ' is a normal address.');
        }

        $pdo = $this->sqlite();
        $pdo->exec("CREATE TABLE email_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NULL, recipient_email TEXT NOT NULL,
            template_key TEXT NOT NULL, subject TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
            attempt_count INTEGER NOT NULL DEFAULT 0, error_message TEXT NULL, source_type TEXT NULL,
            source_id TEXT NULL, last_attempt_at TEXT NULL, sent_at TEXT NULL, created_at TEXT NOT NULL,
            updated_at TEXT NULL, deleted_at TEXT NULL
        )");
        $mailer = new class implements MailerInterface {
            public int $sent = 0;

            public function isConfigured(): bool
            {
                return true;
            }

            public function send(MailMessage $message): void
            {
                $this->sent++;
            }
        };
        $dispatcher = new EmailDispatchService($mailer, new EmailLogRepository($pdo));

        $skipped = $dispatcher->dispatch(new MailMessage('seller@uji.local', 'Seller', 'Subjek', 'Isi'), ['template_key' => 'contoh']);
        $sent = $dispatcher->dispatch(new MailMessage('pemilik@contoh.id', 'Pemilik', 'Subjek', 'Isi'), ['template_key' => 'contoh']);

        $this->assertSame('skipped', $skipped['status']);
        $this->assertSame('sent', $sent['status']);
        $this->assertSame(1, $mailer->sent, 'Only the deliverable address reaches the mailer.');

        $log = $pdo->query("SELECT status, error_message FROM email_logs WHERE recipient_email = 'seller@uji.local'")->fetch();
        $this->assertSame('failed', $log['status']);
        $this->assertSame(EmailDispatchService::RESERVED_ADDRESS_ERROR, $log['error_message']);
    }
}
