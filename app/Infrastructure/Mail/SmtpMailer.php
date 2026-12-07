<?php

declare(strict_types=1);

namespace App\Infrastructure\Mail;

/**
 * Klien SMTP native (tanpa library) untuk satu email per koneksi.
 * Mendukung STARTTLS (encryption=tls), TLS langsung (ssl), atau polos (none),
 * dengan AUTH LOGIN bila username diisi.
 */
final class SmtpMailer implements MailerInterface
{
    private MailConfig $config;

    private MimeMessageBuilder $builder;

    /** @var resource|null */
    private $socket;

    public function __construct(MailConfig $config, MimeMessageBuilder $builder)
    {
        $this->config = $config;
        $this->builder = $builder;
    }

    public function isConfigured(): bool
    {
        return $this->config->isConfigured();
    }

    public function send(MailMessage $message): void
    {
        if (! $this->config->isConfigured()) {
            throw new MailException('Pengiriman email belum dikonfigurasi (MAIL_HOST / MAIL_FROM_ADDRESS kosong).');
        }

        $this->connect();

        try {
            $this->expect([220]);
            $capabilities = $this->ehlo();

            if ($this->config->encryption() === 'tls') {
                if (stripos($capabilities, 'STARTTLS') === false) {
                    throw new MailException('Server SMTP tidak mendukung STARTTLS.');
                }

                $this->command('STARTTLS', [220]);

                if (@stream_socket_enable_crypto($this->socket, true, $this->tlsCryptoMethod()) !== true) {
                    throw new MailException('Gagal memulai TLS dengan server SMTP.');
                }

                $this->ehlo();
            }

            if ($this->config->username() !== '') {
                $this->command('AUTH LOGIN', [334]);
                $this->command(base64_encode($this->config->username()), [334], 'AUTH username');
                $this->command(base64_encode($this->config->password()), [235], 'AUTH password');
            }

            $this->command('MAIL FROM:<' . $this->config->fromAddress() . '>', [250]);
            $this->command('RCPT TO:<' . $message->toAddress() . '>', [250, 251]);
            $this->command('DATA', [354]);

            $data = $this->builder->build($message, $this->config->fromAddress(), $this->config->fromName());
            // Dot-stuffing: baris yang diawali titik digandakan agar tidak dibaca
            // sebagai akhir DATA.
            $data = (string) preg_replace('/^\./m', '..', $data);
            $this->write($data . "\r\n.\r\n");
            $this->expect([250], 'DATA body');

            $this->command('QUIT', [221]);
        } finally {
            $this->disconnect();
        }
    }

    private function connect(): void
    {
        $scheme = $this->config->encryption() === 'ssl' ? 'ssl' : 'tcp';
        $address = sprintf('%s://%s:%d', $scheme, $this->config->host(), $this->config->port());
        $context = stream_context_create([
            'ssl' => [
                'peer_name' => $this->config->host(),
                'verify_peer' => true,
                'verify_peer_name' => true,
            ],
        ]);

        $errorNumber = 0;
        $errorMessage = '';
        $socket = @stream_socket_client(
            $address,
            $errorNumber,
            $errorMessage,
            (float) $this->config->timeout(),
            STREAM_CLIENT_CONNECT,
            $context
        );

        if (! is_resource($socket)) {
            throw new MailException(sprintf(
                'Tidak dapat terhubung ke server SMTP %s:%d (%s).',
                $this->config->host(),
                $this->config->port(),
                $errorMessage !== '' ? $errorMessage : 'error ' . $errorNumber
            ));
        }

        stream_set_timeout($socket, $this->config->timeout());
        $this->socket = $socket;
    }

    private function disconnect(): void
    {
        if (is_resource($this->socket)) {
            fclose($this->socket);
        }

        $this->socket = null;
    }

    private function ehlo(): string
    {
        return $this->command('EHLO ' . $this->config->ehloDomain(), [250]);
    }

    /**
     * @param int[] $expectedCodes
     */
    private function command(string $line, array $expectedCodes, ?string $label = null): string
    {
        $this->write($line . "\r\n");

        return $this->expect($expectedCodes, $label ?? strtok($line, ' '));
    }

    /**
     * @param int[] $expectedCodes
     */
    private function expect(array $expectedCodes, string $label = 'greeting'): string
    {
        $response = '';

        while (true) {
            $line = fgets($this->socket, 1024);

            if ($line === false) {
                $meta = stream_get_meta_data($this->socket);
                throw new MailException(sprintf(
                    'Server SMTP tidak merespons pada langkah %s%s.',
                    $label,
                    ! empty($meta['timed_out']) ? ' (timeout)' : ''
                ));
            }

            $response .= $line;

            // Baris "250-..." berarti masih ada lanjutan; "250 ..." baris terakhir.
            if (strlen($line) < 4 || $line[3] !== '-') {
                break;
            }
        }

        $code = (int) substr($response, 0, 3);

        if (! in_array($code, $expectedCodes, true)) {
            throw new MailException(sprintf(
                'Server SMTP menolak langkah %s: %s',
                $label,
                trim(substr($response, 0, 300))
            ));
        }

        return $response;
    }

    private function write(string $data): void
    {
        $length = strlen($data);
        $written = 0;

        while ($written < $length) {
            $result = fwrite($this->socket, substr($data, $written));

            if ($result === false || $result === 0) {
                throw new MailException('Gagal mengirim data ke server SMTP.');
            }

            $written += $result;
        }
    }

    private function tlsCryptoMethod(): int
    {
        $method = STREAM_CRYPTO_METHOD_TLS_CLIENT;

        if (defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT')) {
            $method |= STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
        }

        if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) {
            $method |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
        }

        return $method;
    }
}
