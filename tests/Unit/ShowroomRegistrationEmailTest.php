<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Mail\MailConfig;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailException;
use App\Infrastructure\Mail\MailMessage;
use App\Infrastructure\Mail\MimeMessageBuilder;
use App\Infrastructure\Mail\SmtpMailer;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Services\EmailDispatchService;
use App\Modules\Email\Services\ShowroomRegistrationEmailService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use Tests\TestCase;

class ShowroomRegistrationEmailTest extends TestCase
{
    public function run(): void
    {
        $this->mimeMessageEncodesUtf8AndStripsHeaderInjection();
        $this->dispatchMarksLogSentOnSuccess();
        $this->dispatchMarksLogFailedWithoutThrowing();
        $this->dispatchStillSendsWhenLogTableIsMissing();
        $this->unconfiguredSmtpMailerRefusesToSend();
        $this->sellerRegistrationEmailsTheOwner();
        $this->sellerRegistrationSucceedsWhenEmailFails();
        $this->buyerRegistrationSendsNoEmail();
        $this->registrationEmailEscapesUserInputInHtml();
    }

    private function mimeMessageEncodesUtf8AndStripsHeaderInjection(): void
    {
        $message = new MailMessage(
            'pemilik@contoh.id',
            "Budi\r\nBcc: korban@contoh.id",
            "Pendaftaran Jaya Motor — diterima\r\nBcc: korban@contoh.id",
            "Baris satu\n.Baris diawali titik",
            '<p>Halo</p>'
        );
        $raw = (new MimeMessageBuilder())->build($message, 'noreply@carlynk.test', 'Carlynk', 'BOUNDARY', 0);
        [$headers, $body] = explode("\r\n\r\n", $raw, 2);

        $this->assertTrue(stripos($headers, "\r\nBcc:") === false, 'Header values must never start a new header line.');
        $this->assertTrue(strpos($headers, 'Subject: =?UTF-8?B?') !== false, 'Non-ASCII subject must be RFC 2047 encoded.');
        $this->assertTrue(strpos($headers, 'From: Carlynk <noreply@carlynk.test>') !== false, 'From must carry name and address.');
        $this->assertTrue(strpos($headers, 'multipart/alternative; boundary="BOUNDARY"') !== false);
        $this->assertTrue(strpos($body, "--BOUNDARY--") !== false, 'Multipart body must be closed.');

        preg_match('/text\/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n([A-Za-z0-9+\/=\r\n]+?)\r\n--BOUNDARY/', $body, $match);
        $this->assertSame("Baris satu\r\n.Baris diawali titik", base64_decode(str_replace("\r\n", '', $match[1] ?? '')));
    }

    private function dispatchMarksLogSentOnSuccess(): void
    {
        $pdo = $this->database();
        $mailer = $this->fakeMailer();
        $dispatcher = new EmailDispatchService($mailer, new EmailLogRepository($pdo));

        $result = $dispatcher->dispatch(
            new MailMessage('a@contoh.id', 'A', 'Subjek', 'Isi'),
            ['template_key' => 'uji', 'user_id' => 7, 'source_type' => 'user_registration', 'source_id' => 7]
        );

        $log = $pdo->query('SELECT * FROM email_logs')->fetch();
        $this->assertSame('sent', $result['status']);
        $this->assertSame(1, count($mailer->sent));
        $this->assertSame('sent', $log['status']);
        $this->assertSame(1, (int) $log['attempt_count']);
        $this->assertNotNull($log['sent_at'], 'sent_at must be filled once delivered.');
        $this->assertSame('a@contoh.id', $log['recipient_email']);
        $this->assertSame('7', (string) $log['source_id']);
    }

    private function dispatchMarksLogFailedWithoutThrowing(): void
    {
        $pdo = $this->database();
        $dispatcher = new EmailDispatchService($this->fakeMailer('SMTP mati'), new EmailLogRepository($pdo));

        $result = $dispatcher->dispatch(new MailMessage('a@contoh.id', 'A', 'Subjek', 'Isi'), ['template_key' => 'uji']);

        $log = $pdo->query('SELECT * FROM email_logs')->fetch();
        $this->assertSame('failed', $result['status']);
        $this->assertSame('failed', $log['status']);
        $this->assertSame('SMTP mati', $log['error_message']);
        $this->assertSame(1, (int) $log['attempt_count']);
        $this->assertTrue($log['sent_at'] === null, 'A failed email must not look delivered.');
    }

    private function dispatchStillSendsWhenLogTableIsMissing(): void
    {
        $pdo = $this->sqlite();
        $mailer = $this->fakeMailer();
        $previous = ini_set('error_log', $this->devNull());

        try {
            $result = (new EmailDispatchService($mailer, new EmailLogRepository($pdo)))
                ->dispatch(new MailMessage('a@contoh.id', 'A', 'Subjek', 'Isi'), ['template_key' => 'uji']);
        } finally {
            ini_set('error_log', (string) $previous);
        }

        $this->assertSame('sent', $result['status'], 'A missing email_logs table must not stop the email.');
        $this->assertTrue($result['log_id'] === null);
        $this->assertSame(1, count($mailer->sent));
    }

    private function unconfiguredSmtpMailerRefusesToSend(): void
    {
        $mailer = new SmtpMailer(new MailConfig('', 587, 'tls', '', '', '', '', 5, 'localhost'), new MimeMessageBuilder());

        $this->assertTrue(! $mailer->isConfigured());
        $this->expectException(MailException::class, static function () use ($mailer): void {
            $mailer->send(new MailMessage('a@contoh.id', 'A', 'Subjek', 'Isi'));
        });
    }

    private function sellerRegistrationEmailsTheOwner(): void
    {
        $pdo = $this->database();
        $mailer = $this->fakeMailer();
        // Pendaftaran mandiri mengirim email ini setelah emailnya dikonfirmasi
        // (EmailVerificationTest); akun buatan super admin langsung saat dibuat.
        $result = $this->authService($pdo, $mailer)->register($this->sellerPayload(), ['email_verified' => true]);

        $this->assertSame('pending', $result['user']['account_status'] ?? 'pending');
        $this->assertSame(1, count($mailer->sent), 'Seller registration must send exactly one email.');

        /** @var MailMessage $message */
        $message = $mailer->sent[0];
        $this->assertSame('pemilik@contoh.id', $message->toAddress());
        $this->assertSame('Pendaftaran showroom Toko Jaya Motor sudah kami terima', $message->subject());
        $this->assertTrue(strpos($message->textBody(), 'menunggu persetujuan admin') !== false);
        $this->assertTrue(strpos($message->textBody(), 'toko-jaya-motor') !== false, 'Email must show the normalized slug.');

        $log = $pdo->query('SELECT * FROM email_logs')->fetch();
        $user = $pdo->query('SELECT id FROM users LIMIT 1')->fetch();
        $this->assertSame(ShowroomRegistrationEmailService::TEMPLATE_KEY, $log['template_key']);
        $this->assertSame('sent', $log['status']);
        $this->assertSame((int) $user['id'], (int) $log['user_id']);
        $this->assertSame('user_registration', $log['source_type']);
    }

    private function sellerRegistrationSucceedsWhenEmailFails(): void
    {
        $pdo = $this->database();
        $result = $this->authService($pdo, $this->fakeMailer('Connection refused'))->register($this->sellerPayload(), ['email_verified' => true]);

        $this->assertNotNull($result['user'] ?? null, 'Registration must succeed even when SMTP fails.');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM showrooms')->fetchColumn());

        $log = $pdo->query('SELECT * FROM email_logs')->fetch();
        $this->assertSame('failed', $log['status']);
        $this->assertSame('Connection refused', $log['error_message']);
    }

    private function buyerRegistrationSendsNoEmail(): void
    {
        $pdo = $this->database();
        $mailer = $this->fakeMailer();
        $this->authService($pdo, $mailer)->register([
            'role' => 'buyer',
            'name' => 'Pembeli',
            'email' => 'pembeli@contoh.id',
            'password' => 'RahasiaKu123',
        ]);

        $this->assertSame(0, count($mailer->sent), 'Only showroom registration sends this email.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM email_logs')->fetchColumn());
    }

    private function registrationEmailEscapesUserInputInHtml(): void
    {
        $mailer = $this->fakeMailer();
        $service = new ShowroomRegistrationEmailService(new EmailDispatchService($mailer, new EmailLogRepository($this->database())));

        $service->sendRegistrationReceived(
            ['id' => 1, 'name' => '<b>Budi</b>', 'email' => 'budi@contoh.id'],
            ['name' => '<script>alert(1)</script>', 'slug' => 'jaya']
        );

        $html = $mailer->sent[0]->htmlBody();
        $this->assertTrue(strpos($html, '<script>') === false, 'Showroom name must be escaped in HTML.');
        $this->assertTrue(strpos($html, '&lt;script&gt;') !== false);
        $this->assertTrue(strpos($html, '&lt;b&gt;Budi&lt;/b&gt;') !== false);
    }

    private function sellerPayload(): array
    {
        return [
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => 'pemilik@contoh.id',
            'password' => 'RahasiaKu123',
            'showroom' => ['name' => 'Toko Jaya Motor', 'slug' => 'Toko Jaya Motor', 'city_name' => 'Surabaya'],
        ];
    }

    private function authService(PDO $pdo, MailerInterface $mailer): AuthService
    {
        return new AuthService(
            $pdo,
            new AuthUserRepository($pdo),
            new AuthTokenRepository($pdo),
            new ShowroomRepository($pdo),
            new ShowroomRegistrationEmailService(new EmailDispatchService($mailer, new EmailLogRepository($pdo)))
        );
    }

    private function fakeMailer(?string $failWith = null): MailerInterface
    {
        return new class($failWith) implements MailerInterface {
            /** @var MailMessage[] */
            public array $sent = [];

            private ?string $failWith;

            public function __construct(?string $failWith)
            {
                $this->failWith = $failWith;
            }

            public function isConfigured(): bool
            {
                return true;
            }

            public function send(MailMessage $message): void
            {
                if ($this->failWith !== null) {
                    throw new MailException($this->failWith);
                }

                $this->sent[] = $message;
            }
        };
    }

    private function devNull(): string
    {
        return DIRECTORY_SEPARATOR === '\\' ? 'NUL' : '/dev/null';
    }

    private function database(): PDO
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            name TEXT NOT NULL,
            phone_number TEXT NULL,
            email TEXT NULL,
            email_verified_at TEXT NULL DEFAULT CURRENT_TIMESTAMP,
            password_hash TEXT NULL,
            address TEXT NULL,
            account_status TEXT NOT NULL,
            is_approved INTEGER NOT NULL DEFAULT 0,
            otp_code TEXT NULL,
            otp_expires_at TEXT NULL,
            security_key TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            address TEXT NULL,
            city_name TEXT NULL,
            phone_number TEXT NULL,
            bank_account_number TEXT NULL,
            bank_type TEXT NULL,
            bank_account_name TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE user_auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL, showroom_id INTEGER NULL,
            selector TEXT NULL,
            hashed_validator TEXT NULL,
            expires_at TEXT NULL,
            last_used_at TEXT NULL,
            revoked_at TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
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

        return $pdo;
    }
}
