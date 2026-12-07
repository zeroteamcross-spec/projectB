<?php

declare(strict_types=1);

namespace App\Infrastructure\Mail;

interface MailerInterface
{
    public function isConfigured(): bool;

    /**
     * @throws MailException jika server menolak atau tidak dapat dihubungi.
     */
    public function send(MailMessage $message): void;
}
