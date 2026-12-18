<?php

declare(strict_types=1);

namespace App\Modules\Notifications\Repositories;

use PDO;

class NotificationRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO notifications
                (user_id, role, showroom_id, type, title, body, data_json, link_url, icon_key, priority,
                 source_type, source_id, actor_user_id, is_read, read_at, expires_at,
                 created_at, updated_at, deleted_at)
             VALUES
                (:user_id, :role, :showroom_id, :type, :title, :body, :data_json, :link_url, :icon_key, :priority,
                 :source_type, :source_id, :actor_user_id, :is_read, :read_at, :expires_at,
                 :created_at, :updated_at, :deleted_at)'
        );
        $stmt->execute($data);

        return (int) $this->pdo->lastInsertId();
    }

    public function findBySourceForUser(
        int $userId,
        string $role,
        string $type,
        string $sourceType,
        string $sourceId
    ): ?array {
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, role, type, title, body, data_json, link_url, icon_key, priority,
                    source_type, source_id, actor_user_id, is_read, read_at, expires_at,
                    created_at, updated_at
             FROM notifications
             WHERE user_id = :user_id
             AND role = :role
             AND type = :type
             AND source_type = :source_type
             AND source_id = :source_id
             AND deleted_at IS NULL
             ORDER BY id DESC
             LIMIT 1'
        );
        $stmt->execute([
            'user_id' => $userId,
            'role' => $role,
            'type' => $type,
            'source_type' => $sourceType,
            'source_id' => $sourceId,
        ]);
        $notification = $stmt->fetch();

        return $notification ?: null;
    }

    public function findUserById(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, role, name, email
             FROM users
             WHERE id = :id
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch();

        return $user ?: null;
    }

    public function listActiveAdmins(): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, role, name, email
             FROM users
             WHERE role = \'admin\'
             AND account_status = \'active\'
             AND is_approved = 1
             AND deleted_at IS NULL
             ORDER BY id ASC'
        );
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * Staf cabang yang bersangkutan -- dipakai supaya notifikasi
     * transaksi/inspeksi juga sampai ke staf, bukan cuma pemilik showroom
     * (lihat NotificationService::createTransactionPaidNotifications() dan
     * createInspectionNeededNotification()).
     */
    public function listActiveStaffByShowroomId(int $showroomId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, role, name, email
             FROM users
             WHERE role = \'seller_staff\'
             AND staff_showroom_id = :showroom_id
             AND account_status = \'active\'
             AND deleted_at IS NULL
             ORDER BY id ASC'
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll() ?: [];
    }

    /**
     * Showroom transaksi sebuah notifikasi pembeli (lihat
     * NotificationService::notificationShowroomId()).
     */
    public function findTransactionShowroomId(int $transactionId): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT cars.showroom_id
             FROM transactions AS t
             INNER JOIN cars ON cars.id = t.car_id
             WHERE t.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $transactionId]);
        $showroomId = $stmt->fetchColumn();

        return $showroomId !== false && $showroomId !== null ? (int) $showroomId : null;
    }

    /**
     * $showroomId: notifikasi pembeli hanya untuk showroom tempat ia login
     * (App\Modules\Auth\Support\BuyerSessionShowroom). null untuk peran lain:
     * tanpa batas showroom.
     */
    public function findForUser(int $notificationId, int $userId, string $role, ?int $showroomId = null): ?array
    {
        $params = [
            'id' => $notificationId,
            'user_id' => $userId,
            'role' => $role,
        ];
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, role, type, title, body, data_json, link_url, icon_key, priority,
                    source_type, source_id, actor_user_id, is_read, read_at, expires_at,
                    created_at, updated_at
             FROM notifications
             WHERE id = :id
             AND user_id = :user_id
             AND role = :role
             AND deleted_at IS NULL' . $this->showroomCondition($showroomId, $params) . '
             LIMIT 1'
        );
        $stmt->execute($params);
        $notification = $stmt->fetch();

        return $notification ?: null;
    }

    public function latestForUser(int $userId, string $role, int $limit, ?int $showroomId = null): array
    {
        $params = [];
        $stmt = $this->pdo->prepare(
            'SELECT id, user_id, role, type, title, body, data_json, link_url, icon_key, priority,
                    source_type, source_id, actor_user_id, is_read, read_at, expires_at,
                    created_at, updated_at
             FROM notifications
             WHERE user_id = :user_id
             AND role = :role
             AND deleted_at IS NULL
             AND (expires_at IS NULL OR expires_at > :now)' . $this->showroomCondition($showroomId, $params) . '
             ORDER BY created_at DESC, id DESC
             LIMIT :limit'
        );
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':role', $role);
        $stmt->bindValue(':now', date('Y-m-d H:i:s'));
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value, PDO::PARAM_INT);
        }
        $stmt->execute();

        return $stmt->fetchAll() ?: [];
    }

    public function listForUser(int $userId, string $role, array $filters, int $limit, ?int $cursor, ?int $showroomId = null): array
    {
        $conditions = [
            'user_id = :user_id',
            'role = :role',
            'deleted_at IS NULL',
            '(expires_at IS NULL OR expires_at > :now)',
        ];
        $params = [
            'user_id' => $userId,
            'role' => $role,
            'now' => date('Y-m-d H:i:s'),
        ];

        if (($filters['status'] ?? 'all') === 'unread') {
            $conditions[] = 'is_read = 0';
        }

        if (($filters['status'] ?? 'all') === 'read') {
            $conditions[] = 'is_read = 1';
        }

        if ($cursor !== null && $cursor > 0) {
            $conditions[] = 'id < :cursor';
            $params['cursor'] = $cursor;
        }

        if ($showroomId !== null) {
            $conditions[] = 'showroom_id = :showroom_id';
            $params['showroom_id'] = $showroomId;
        }

        $sql = 'SELECT id, user_id, role, type, title, body, data_json, link_url, icon_key, priority,
                       source_type, source_id, actor_user_id, is_read, read_at, expires_at,
                       created_at, updated_at
                FROM notifications
                WHERE ' . implode(' AND ', $conditions) . '
                ORDER BY created_at DESC, id DESC
                LIMIT :limit';

        $stmt = $this->pdo->prepare($sql);
        foreach ($params as $key => $value) {
            $paramType = is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR;
            $stmt->bindValue(':' . $key, $value, $paramType);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll() ?: [];
    }

    public function unreadCountForUser(int $userId, string $role, ?int $showroomId = null): int
    {
        $params = [
            'user_id' => $userId,
            'role' => $role,
            'now' => date('Y-m-d H:i:s'),
        ];
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) AS total
             FROM notifications
             WHERE user_id = :user_id
             AND role = :role
             AND is_read = 0
             AND deleted_at IS NULL
             AND (expires_at IS NULL OR expires_at > :now)' . $this->showroomCondition($showroomId, $params)
        );
        $stmt->execute($params);

        return (int) ($stmt->fetch()['total'] ?? 0);
    }

    public function markRead(int $notificationId, int $userId, string $role, string $readAt, ?int $showroomId = null): void
    {
        $params = [
            'id' => $notificationId,
            'user_id' => $userId,
            'role' => $role,
            'read_at' => $readAt,
            'updated_at' => $readAt,
        ];
        $stmt = $this->pdo->prepare(
            'UPDATE notifications
             SET is_read = 1,
                 read_at = COALESCE(read_at, :read_at),
                 updated_at = :updated_at
             WHERE id = :id
             AND user_id = :user_id
             AND role = :role
             AND deleted_at IS NULL' . $this->showroomCondition($showroomId, $params)
        );
        $stmt->execute($params);
    }

    public function markAllRead(int $userId, string $role, string $readAt, ?int $showroomId = null): int
    {
        $params = [
            'user_id' => $userId,
            'role' => $role,
            'read_at' => $readAt,
            'updated_at' => $readAt,
        ];
        $stmt = $this->pdo->prepare(
            'UPDATE notifications
             SET is_read = 1,
                 read_at = COALESCE(read_at, :read_at),
                 updated_at = :updated_at
             WHERE user_id = :user_id
             AND role = :role
             AND is_read = 0
             AND deleted_at IS NULL' . $this->showroomCondition($showroomId, $params)
        );
        $stmt->execute($params);

        return $stmt->rowCount();
    }

    private function showroomCondition(?int $showroomId, array &$params): string
    {
        if ($showroomId === null) {
            return '';
        }

        $params['showroom_id'] = $showroomId;

        return ' AND showroom_id = :showroom_id';
    }
}
