<?php

declare(strict_types=1);

namespace App\Infrastructure\Mail;

final class MailConfig
{
    private string $host;

    private int $port;

    private string $encryption;

    private string $username;

    private string $password;

    private string $fromAddress;

    private string $fromName;

    private int $timeout;

    private string $ehloDomain;

    public function __construct(
        string $host,
        int $port,
        string $encryption,
        string $username,
        string $password,
        string $fromAddress,
        string $fromName,
        int $timeout,
        string $ehloDomain
    ) {
        $this->host = trim($host);
        $this->port = $port > 0 ? $port : 587;
        $this->encryption = in_array($encryption, ['tls', 'ssl', 'none'], true) ? $encryption : 'tls';
        $this->username = $username;
        $this->password = $password;
        $this->fromAddress = trim($fromAddress);
        $this->fromName = trim($fromName);
        $this->timeout = $timeout > 0 ? $timeout : 10;
        $this->ehloDomain = trim($ehloDomain);
    }

    public static function fromConfig(): self
    {
        $ehloDomain = (string) config('mail.ehlo_domain', '');

        if ($ehloDomain === '') {
            $ehloDomain = (string) (parse_url((string) config('app.url', ''), PHP_URL_HOST) ?: 'localhost');
        }

        return new self(
            (string) config('mail.host', ''),
            (int) config('mail.port', 587),
            (string) config('mail.encryption', 'tls'),
            (string) config('mail.username', ''),
            (string) config('mail.password', ''),
            (string) config('mail.from_address', ''),
            (string) config('mail.from_name', ''),
            (int) config('mail.timeout', 10),
            $ehloDomain
        );
    }

    public function isConfigured(): bool
    {
        return $this->host !== '' && $this->fromAddress !== '';
    }

    public function host(): string
    {
        return $this->host;
    }

    public function port(): int
    {
        return $this->port;
    }

    public function encryption(): string
    {
        return $this->encryption;
    }

    public function username(): string
    {
        return $this->username;
    }

    public function password(): string
    {
        return $this->password;
    }

    public function fromAddress(): string
    {
        return $this->fromAddress;
    }

    public function fromName(): string
    {
        return $this->fromName;
    }

    public function timeout(): int
    {
        return $this->timeout;
    }

    public function ehloDomain(): string
    {
        return $this->ehloDomain;
    }
}
