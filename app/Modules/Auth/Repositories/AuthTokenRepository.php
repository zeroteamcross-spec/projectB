<?php

declare(strict_types=1);

namespace App\Modules\Auth\Repositories;

use PDO;

class AuthTokenRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * @param ?int $showroomId showroom sesi pembeli (lihat
     *   App\Modules\Auth\Support\BuyerSessionShowroom); null untuk peran lain.
     */
    public function create(int $userId, string $selector, string $hashedValidator, string $expiresAt, ?int $showroomId = null): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO user_auth_tokens
                (user_id, showroom_id, selector, hashed_validator, expires_at, created_at)
             VALUES
                (:user_id, :showroom_id, :selector, :hashed_validator, :expires_at, :created_at)'
        );

        $stmt->execute([
            'user_id' => $userId,
            'showroom_id' => $showroomId,
            'selector' => $selector,
            'hashed_validator' => $hashedValidator,
            'expires_at' => $expiresAt,
            'created_at' => date('Y-m-d H:i:s'),
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    public function findActiveBySelector(string $selector): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT *
             FROM user_auth_tokens
             WHERE selector = :selector
             AND revoked_at IS NULL
             AND expires_at > :now
             LIMIT 1'
        );
        $stmt->execute([
            'selector' => $selector,
            'now' => date('Y-m-d H:i:s'),
        ]);
        $token = $stmt->fetch();

        return $token ?: null;
    }

    /**
     * Sesi pembeli yang dibuat sebelum sesi terikat showroom diikat ke
     * showroom akunnya saat pertama dipakai lagi, supaya tetap di showroom
     * itu walau akunnya kemudian login di showroom lain.
     */
    public function setShowroomId(int $id, int $showroomId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE user_auth_tokens
             SET showroom_id = :showroom_id,
                 updated_at = :updated_at
             WHERE id = :id
             AND showroom_id IS NULL'
        );
        $stmt->execute([
            'id' => $id,
            'showroom_id' => $showroomId,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function markLastUsed(int $id): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE user_auth_tokens
             SET last_used_at = :last_used_at,
                 updated_at = :updated_at
             WHERE id = :id'
        );
        $stmt->execute([
            'id' => $id,
            'last_used_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function revokeBySelector(string $selector): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE user_auth_tokens
             SET revoked_at = :revoked_at,
                 updated_at = :updated_at
             WHERE selector = :selector
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'selector' => $selector,
            'revoked_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    /**
     * Akhiri semua sesi user kecuali sesi dengan selector ini (sesi yang
     * sedang dipakai). Dipakai setelah password diganti.
     */
    public function revokeByUserIdExceptSelector(int $userId, string $keepSelector): void
    {
        $now = date('Y-m-d H:i:s');
        $stmt = $this->pdo->prepare(
            'UPDATE user_auth_tokens
             SET revoked_at = :revoked_at,
                 updated_at = :updated_at
             WHERE user_id = :user_id
             AND selector <> :selector
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'user_id' => $userId,
            'selector' => $keepSelector,
            'revoked_at' => $now,
            'updated_at' => $now,
        ]);
    }

    public function revokeByUserId(int $userId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE user_auth_tokens
             SET revoked_at = :revoked_at,
                 updated_at = :updated_at
             WHERE user_id = :user_id
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'user_id' => $userId,
            'revoked_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }
}
