<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\MailMessage;
use App\Modules\Email\Repositories\EmailLogRepository;
use App\Modules\Email\Support\EmailLogsSchema;
use Throwable;

/**
 * Mengirim satu email dan mencatat hasilnya di email_logs.
 *
 * Tidak pernah melempar exception: email adalah efek samping, jadi kegagalan
 * SMTP maupun kegagalan mencatat log tidak boleh membatalkan alur bisnis yang
 * memanggilnya. Kegagalan yang tidak bisa dicatat ke tabel tetap masuk
 * error_log.
 */
class EmailDispatchService
{
    public const RESERVED_ADDRESS_ERROR = 'Tidak dikirim: domain penerima khusus pengujian/internal dan tidak bisa menerima email.';

    /**
     * Akhiran domain yang tidak pernah bisa menerima email dari internet
     * (RFC 2606, RFC 6761, mDNS .local). Akun dummy/tester memakai domain
     * seperti ini.
     */
    private const RESERVED_DOMAIN_SUFFIXES = ['.local', '.localhost', '.test', '.example', '.invalid'];

    private const RESERVED_DOMAINS = ['example.com', 'example.net', 'example.org'];

    private MailerInterface $mailer;

    private EmailLogRepository $logs;

    private ?EmailLogsSchema $schema;

    public function __construct(MailerInterface $mailer, EmailLogRepository $logs, ?EmailLogsSchema $schema = null)
    {
        $this->mailer = $mailer;
        $this->logs = $logs;
        $this->schema = $schema;
    }

    /**
     * @param array{template_key: string, user_id?: int|null, source_type?: string|null, source_id?: string|int|null} $context
     *
     * @return array{status: string, log_id: int|null, error: string|null}
     */
    public function dispatch(MailMessage $message, array $context): array
    {
        $logId = $this->createLog($message, $context);

        if (self::isReservedAddress($message->toAddress())) {
            // Tidak dikirim ke SMTP: bounce dari alamat seperti ini merusak
            // reputasi pengirim. Kolom status hanya mengenal pending/sent/
            // failed, jadi dicatat sebagai failed dengan alasan yang jelas.
            $this->recordFailure($logId, self::RESERVED_ADDRESS_ERROR, $context);

            return ['status' => 'skipped', 'log_id' => $logId, 'error' => self::RESERVED_ADDRESS_ERROR];
        }

        try {
            $this->mailer->send($message);
        } catch (Throwable $exception) {
            $error = $exception->getMessage() !== '' ? $exception->getMessage() : get_class($exception);
            $this->recordFailure($logId, $error, $context);

            return ['status' => 'failed', 'log_id' => $logId, 'error' => $error];
        }

        if ($logId !== null) {
            try {
                $this->logs->markSent($logId, $this->now());
            } catch (Throwable $exception) {
                error_log(sprintf('[email] terkirim tetapi log #%d gagal diperbarui: %s', $logId, $exception->getMessage()));
            }
        }

        return ['status' => 'sent', 'log_id' => $logId, 'error' => null];
    }

    /**
     * Seperti dispatch(), tetapi dilewati kalau email untuk kejadian yang sama
     * (template + sumber + penerima) sudah terkirim atau sedang dikirim.
     * Callback pembayaran bisa datang lebih dari sekali; penerima cukup
     * menerima satu email per kejadian.
     *
     * @param array{template_key: string, source_type: string, source_id: string|int, user_id?: int|null} $context
     *
     * @return array{status: string, log_id: int|null, error: string|null}
     */
    public function dispatchOnce(MailMessage $message, array $context): array
    {
        try {
            if ($this->schema !== null) {
                $this->schema->ensure();
            }

            if ($this->logs->hasActiveForSource(
                (string) $context['template_key'],
                (string) $context['source_type'],
                (string) $context['source_id'],
                $message->toAddress()
            )) {
                return ['status' => 'duplicate', 'log_id' => null, 'error' => null];
            }
        } catch (Throwable $exception) {
            // Tanpa tabel log, pencegah duplikat tidak bisa dipakai. Email
            // tetap dikirim; dispatch() mencatat masalah tabelnya.
        }

        return $this->dispatch($message, $context);
    }

    public static function isReservedAddress(string $address): bool
    {
        $at = strrpos($address, '@');
        if ($at === false) {
            return false;
        }

        $domain = strtolower(rtrim(substr($address, $at + 1), '.'));
        $suffixes = self::RESERVED_DOMAIN_SUFFIXES;
        foreach (self::RESERVED_DOMAINS as $reserved) {
            $suffixes[] = '.' . $reserved;
        }

        foreach ($suffixes as $suffix) {
            if (substr('.' . $domain, -strlen($suffix)) === $suffix) {
                return true;
            }
        }

        return false;
    }

    private function createLog(MailMessage $message, array $context): ?int
    {
        try {
            if ($this->schema !== null) {
                $this->schema->ensure();
            }

            return $this->logs->createPending([
                'user_id' => $context['user_id'] ?? null,
                'recipient_email' => $message->toAddress(),
                'template_key' => $context['template_key'],
                'subject' => $message->subject(),
                'source_type' => $context['source_type'] ?? null,
                'source_id' => $context['source_id'] ?? null,
                'created_at' => $this->now(),
            ]);
        } catch (Throwable $exception) {
            error_log(sprintf(
                '[email] log %s untuk %s tidak dapat dibuat: %s',
                $context['template_key'],
                $message->toAddress(),
                $exception->getMessage()
            ));

            return null;
        }
    }

    private function recordFailure(?int $logId, string $error, array $context): void
    {
        if ($logId !== null) {
            try {
                $this->logs->markFailed($logId, $error, $this->now());

                return;
            } catch (Throwable $exception) {
                // Jatuh ke error_log di bawah.
            }
        }

        error_log(sprintf('[email] %s gagal dikirim: %s', $context['template_key'], $error));
    }

    private function now(): string
    {
        return date('Y-m-d H:i:s');
    }
}
