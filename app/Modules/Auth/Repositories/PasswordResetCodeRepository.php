<?php

declare(strict_types=1);

namespace App\Modules\Auth\Repositories;

use PDO;

/**
 * Baris password_reset_codes: satu per kode lupa password yang dikirim.
 * Kode mentah tidak pernah disimpan, hanya hash-nya.
 */
class PasswordResetCodeRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(int $userId, string $email, string $codeHash, string $expiresAt, string $now): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO password_reset_codes
                (user_id, email, code_hash, attempt_count, expires_at, created_at, updated_at)
             VALUES
                (:user_id, :email, :code_hash, 0, :expires_at, :created_at, :updated_at)'
        );
        $stmt->execute([
            'user_id' => $userId,
            'email' => $email,
            'code_hash' => $codeHash,
            'expires_at' => $expiresAt,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /**
     * Kode terakhir yang belum dipakai dan belum dicabut. Masa berlakunya
     * diperiksa pemanggil.
     */
    public function latestOpen(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM password_reset_codes
             WHERE user_id = :user_id
             AND consumed_at IS NULL
             AND revoked_at IS NULL
             ORDER BY id DESC
             LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /**
     * Kode terakhir yang dibuat, apa pun keadaannya. Dipakai untuk jeda kirim
     * ulang.
     */
    public function latest(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM password_reset_codes
             WHERE user_id = :user_id
             ORDER BY id DESC
             LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /** Jumlah kode untuk akun ini yang dibuat sejak $since. */
    public function countSince(int $userId, string $since): int
    {
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) FROM password_reset_codes
             WHERE user_id = :user_id
             AND created_at >= :since'
        );
        $stmt->execute(['user_id' => $userId, 'since' => $since]);

        return (int) $stmt->fetchColumn();
    }

    public function revokeOpen(int $userId, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE password_reset_codes
             SET revoked_at = :revoked_at, updated_at = :updated_at
             WHERE user_id = :user_id
             AND consumed_at IS NULL
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'revoked_at' => $now,
            'updated_at' => $now,
            'user_id' => $userId,
        ]);
    }

    /**
     * Memesan satu percobaan sebelum kode dibandingkan. Penambahan dan
     * pemeriksaan batas terjadi dalam satu UPDATE, jadi permintaan yang datang
     * bersamaan tidak bisa melewati batas percobaan.
     */
    public function reserveAttempt(int $codeId, int $maxAttempts, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE password_reset_codes
             SET attempt_count = attempt_count + 1, updated_at = :updated_at
             WHERE id = :id
             AND attempt_count < :max_attempts
             AND consumed_at IS NULL
             AND revoked_at IS NULL'
        );
        $stmt->bindValue('updated_at', $now);
        $stmt->bindValue('id', $codeId, PDO::PARAM_INT);
        $stmt->bindValue('max_attempts', $maxAttempts, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->rowCount() === 1;
    }

    /**
     * true hanya untuk permintaan yang benar-benar memakai kode ini. Dua
     * permintaan dengan kode benar yang datang bersamaan: hanya satu yang
     * mendapat true.
     */
    public function consume(int $codeId, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE password_reset_codes
             SET consumed_at = :consumed_at, updated_at = :updated_at
             WHERE id = :id
             AND consumed_at IS NULL
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'consumed_at' => $now,
            'updated_at' => $now,
            'id' => $codeId,
        ]);

        return $stmt->rowCount() === 1;
    }
}
