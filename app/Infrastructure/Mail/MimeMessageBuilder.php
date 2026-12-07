<?php

declare(strict_types=1);

namespace App\Infrastructure\Mail;

/**
 * Menyusun isi DATA SMTP (header + body MIME) dari satu MailMessage.
 * Dipisah dari SmtpMailer supaya bisa diuji tanpa server SMTP.
 */
final class MimeMessageBuilder
{
    public function build(MailMessage $message, string $fromAddress, string $fromName, ?string $boundary = null, ?int $timestamp = null): string
    {
        $timestamp = $timestamp ?? time();
        $boundary = $boundary ?? ('=_part_' . bin2hex(random_bytes(12)));
        $fromDomain = (string) (substr((string) strrchr($fromAddress, '@'), 1) ?: 'localhost');

        $headers = [
            'Date: ' . date('r', $timestamp),
            'From: ' . $this->formatAddress($fromAddress, $fromName),
            'To: ' . $this->formatAddress($message->toAddress(), $message->toName()),
            'Subject: ' . $this->encodeHeader($message->subject()),
            'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . $fromDomain . '>',
            'MIME-Version: 1.0',
        ];

        $text = $this->encodeBody($message->textBody());

        if ($message->htmlBody() === '') {
            $headers[] = 'Content-Type: text/plain; charset=UTF-8';
            $headers[] = 'Content-Transfer-Encoding: base64';

            return implode("\r\n", $headers) . "\r\n\r\n" . $text;
        }

        $headers[] = 'Content-Type: multipart/alternative; boundary="' . $boundary . '"';

        $parts = [
            '--' . $boundary,
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            '',
            $text,
            '--' . $boundary,
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            '',
            $this->encodeBody($message->htmlBody()),
            '--' . $boundary . '--',
            '',
        ];

        return implode("\r\n", $headers) . "\r\n\r\n" . implode("\r\n", $parts);
    }

    public function formatAddress(string $address, string $name): string
    {
        $address = (string) preg_replace('/[\r\n<>]+/', '', trim($address));
        $name = trim((string) preg_replace('/[\r\n\t]+/', ' ', $name));

        if ($name === '') {
            return '<' . $address . '>';
        }

        return $this->encodeHeader($name) . ' <' . $address . '>';
    }

    public function encodeHeader(string $value): string
    {
        if (preg_match('/^[\x20-\x7E]*$/', $value) === 1 && strpbrk($value, '"\\,;:<>()[]@') === false) {
            return $value;
        }

        return '=?UTF-8?B?' . base64_encode($value) . '?=';
    }

    private function encodeBody(string $body): string
    {
        $normalized = (string) preg_replace('/\r\n|\r|\n/', "\r\n", $body);

        return rtrim(chunk_split(base64_encode($normalized), 76, "\r\n"));
    }
}
