<?php

declare(strict_types=1);

namespace App\Modules\Email\Repositories;

use PDO;

class EmailLogRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function createPending(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO email_logs
                (user_id, recipient_email, template_key, subject, status, attempt_count,
                 source_type, source_id, created_at)
             VALUES
                (:user_id, :recipient_email, :template_key, :subject, :status, 0,
                 :source_type, :source_id, :created_at)'
        );
        $stmt->execute([
            'user_id' => $data['user_id'] ?? null,
            'recipient_email' => substr((string) $data['recipient_email'], 0, 100),
            'template_key' => substr((string) $data['template_key'], 0, 80),
            'subject' => self::truncate((string) $data['subject'], 200),
            'status' => 'pending',
            'source_type' => $data['source_type'] ?? null,
            'source_id' => isset($data['source_id']) ? (string) $data['source_id'] : null,
            'created_at' => $data['created_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /**
     * Sudah ada email yang terkirim atau sedang dikirim untuk kejadian yang
     * sama ke penerima yang sama? Baris `failed` tidak dihitung supaya
     * kejadian yang sama boleh dicoba kirim ulang.
     */
    public function hasActiveForSource(string $templateKey, string $sourceType, string $sourceId, string $recipientEmail): bool
    {
        $stmt = $this->pdo->prepare(
            "SELECT 1 FROM email_logs
             WHERE template_key = :template_key
             AND source_type = :source_type
             AND source_id = :source_id
             AND recipient_email = :recipient_email
             AND status IN ('pending', 'sent')
             AND deleted_at IS NULL
             LIMIT 1"
        );
        $stmt->execute([
            'template_key' => substr($templateKey, 0, 80),
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'recipient_email' => substr($recipientEmail, 0, 100),
        ]);

        return $stmt->fetchColumn() !== false;
    }

    public function markSent(int $id, string $now): void
    {
        $stmt = $this->pdo->prepare(
            "UPDATE email_logs
             SET status = 'sent', attempt_count = attempt_count + 1, error_message = NULL,
                 last_attempt_at = :attempted_at, sent_at = :sent_at, updated_at = :updated_at
             WHERE id = :id"
        );
        $stmt->execute([
            'attempted_at' => $now,
            'sent_at' => $now,
            'updated_at' => $now,
            'id' => $id,
        ]);
    }

    public function markFailed(int $id, string $errorMessage, string $now): void
    {
        $stmt = $this->pdo->prepare(
            "UPDATE email_logs
             SET status = 'failed', attempt_count = attempt_count + 1, error_message = :error_message,
                 last_attempt_at = :attempted_at, updated_at = :updated_at
             WHERE id = :id"
        );
        $stmt->execute([
            'error_message' => self::truncate($errorMessage, 500),
            'attempted_at' => $now,
            'updated_at' => $now,
            'id' => $id,
        ]);
    }

    private static function truncate(string $value, int $length): string
    {
        return function_exists('mb_substr') ? mb_substr($value, 0, $length, 'UTF-8') : substr($value, 0, $length);
    }
}
