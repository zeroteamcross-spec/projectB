<?php

declare(strict_types=1);

namespace App\Infrastructure\Mail;

use InvalidArgumentException;

final class MailMessage
{
    private string $toAddress;

    private string $toName;

    private string $subject;

    private string $textBody;

    private string $htmlBody;

    public function __construct(string $toAddress, string $toName, string $subject, string $textBody, string $htmlBody = '')
    {
        $toAddress = trim($toAddress);

        if (filter_var($toAddress, FILTER_VALIDATE_EMAIL) === false) {
            throw new InvalidArgumentException('Alamat email penerima tidak valid.');
        }

        $this->toAddress = $toAddress;
        $this->toName = self::singleLine($toName);
        $this->subject = self::singleLine($subject);
        $this->textBody = $textBody;
        $this->htmlBody = $htmlBody;
    }

    public function toAddress(): string
    {
        return $this->toAddress;
    }

    public function toName(): string
    {
        return $this->toName;
    }

    public function subject(): string
    {
        return $this->subject;
    }

    public function textBody(): string
    {
        return $this->textBody;
    }

    public function htmlBody(): string
    {
        return $this->htmlBody;
    }

    /**
     * Nilai yang masuk ke header tidak boleh membawa baris baru, kalau tidak
     * isi form (nama, nama showroom) bisa menyisipkan header sendiri.
     */
    private static function singleLine(string $value): string
    {
        return trim((string) preg_replace('/[\r\n\t]+/', ' ', $value));
    }
}
