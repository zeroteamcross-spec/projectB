<?php

declare(strict_types=1);

namespace App\Modules\Email\Support;

use App\Infrastructure\Database\SchemaBootstrapper;

class EmailLogsSchema
{
    private SchemaBootstrapper $bootstrapper;

    public function __construct(SchemaBootstrapper $bootstrapper)
    {
        $this->bootstrapper = $bootstrapper;
    }

    /**
     * Hanya berlaku saat AUTO_SCHEMA_BOOTSTRAP_ENABLED aktif. Di produksi tabel
     * dibuat lewat Migration Manager (scripts/sql/20261207_email_logs.sql).
     * Pemanggil menangani kegagalannya sendiri: email tidak boleh
     * menggagalkan alur bisnis.
     */
    public function ensure(): void
    {
        $this->bootstrapper->ensureTable('email_logs', self::createTableSql());
    }

    public static function createTableSql(): string
    {
        return <<<'SQL'
CREATE TABLE IF NOT EXISTS email_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NULL,
  recipient_email VARCHAR(100) NOT NULL,
  template_key VARCHAR(80) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  status ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
  attempt_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  error_message VARCHAR(500) NULL,
  source_type VARCHAR(80) NULL,
  source_id VARCHAR(120) NULL,
  last_attempt_at DATETIME NULL,
  sent_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  deleted_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_email_logs_status_created (status, created_at, id),
  KEY idx_email_logs_user (user_id),
  KEY idx_email_logs_template (template_key),
  KEY idx_email_logs_source (source_type, source_id),
  CONSTRAINT fk_email_logs_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL;
    }
}
