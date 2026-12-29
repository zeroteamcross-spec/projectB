<?php

declare(strict_types=1);

namespace App\Modules\CustomerContacts\Repositories;

use PDO;

class CustomerContactRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Baris untuk satu nomor pelanggan yang chat ke satu nomor tujuan di
     * satu showroom (lihat unique key di 20261215_customer_contacts.sql).
     */
    public function findByKey(int $showroomId, string $customerPhone, string $whatsappTarget): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, affiliate_id, contact_count
             FROM customer_contacts
             WHERE showroom_id = :showroom_id
             AND customer_phone = :customer_phone
             AND whatsapp_target = :whatsapp_target
             LIMIT 1'
        );
        $stmt->execute([
            'showroom_id' => $showroomId,
            'customer_phone' => $customerPhone,
            'whatsapp_target' => $whatsappTarget,
        ]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO customer_contacts
                (showroom_id, affiliate_id, customer_name, customer_phone, whatsapp_target,
                 contact_count, last_contacted_at, ip_address, created_at, updated_at)
             VALUES
                (:showroom_id, :affiliate_id, :customer_name, :customer_phone, :whatsapp_target,
                 1, :last_contacted_at, :ip_address, :created_at, :updated_at)'
        );
        $stmt->execute([
            'showroom_id' => $data['showroom_id'],
            'affiliate_id' => $data['affiliate_id'],
            'customer_name' => $data['customer_name'],
            'customer_phone' => $data['customer_phone'],
            'whatsapp_target' => $data['whatsapp_target'],
            'last_contacted_at' => $data['contacted_at'],
            'ip_address' => $data['ip_address'],
            'created_at' => $data['contacted_at'],
            'updated_at' => $data['contacted_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /** Chat ulang: nama terbaru, waktu chat terakhir, jumlah chat bertambah. */
    public function recordRepeat(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE customer_contacts
             SET customer_name = :customer_name,
                 affiliate_id = :affiliate_id,
                 contact_count = contact_count + 1,
                 last_contacted_at = :last_contacted_at,
                 updated_at = :updated_at
             WHERE id = :id'
        );
        $stmt->execute([
            'id' => $id,
            'customer_name' => $data['customer_name'],
            'affiliate_id' => $data['affiliate_id'],
            'last_contacted_at' => $data['contacted_at'],
            'updated_at' => $data['contacted_at'],
        ]);
    }

    public function countCreatedFromIpSince(int $showroomId, string $ipAddress, string $since): int
    {
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*)
             FROM customer_contacts
             WHERE ip_address = :ip_address
             AND showroom_id = :showroom_id
             AND created_at >= :since'
        );
        $stmt->execute([
            'ip_address' => $ipAddress,
            'showroom_id' => $showroomId,
            'since' => $since,
        ]);

        return (int) $stmt->fetchColumn();
    }

    public function listForShowroom(int $showroomId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT cc.id, cc.affiliate_id, cc.customer_name, cc.customer_phone, cc.whatsapp_target,
                    cc.contact_count, cc.last_contacted_at, cc.created_at,
                    a.referral_code AS affiliate_referral_code,
                    au.name AS affiliate_name, au.phone_number AS affiliate_phone_number
             FROM customer_contacts AS cc
             LEFT JOIN affiliates AS a ON a.id = cc.affiliate_id
             LEFT JOIN users AS au ON au.id = a.user_id
             WHERE cc.showroom_id = :showroom_id
             ORDER BY cc.last_contacted_at DESC, cc.id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /** Data Pelanggan satu Marketing (semua cabang pemiliknya), terbaru dulu. */
    public function listForAffiliate(int $affiliateId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT cc.id, cc.showroom_id, cc.customer_name, cc.customer_phone, cc.whatsapp_target,
                    cc.contact_count, cc.last_contacted_at, cc.created_at,
                    s.name AS showroom_name, s.phone_number AS showroom_phone_number,
                    o.phone_number AS owner_phone_number
             FROM customer_contacts AS cc
             LEFT JOIN showrooms AS s ON s.id = cc.showroom_id
             LEFT JOIN users AS o ON o.id = s.user_id
             WHERE cc.affiliate_id = :affiliate_id
             ORDER BY cc.last_contacted_at DESC, cc.id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute(['affiliate_id' => $affiliateId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    public function countForAffiliate(int $affiliateId): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM customer_contacts WHERE affiliate_id = :affiliate_id');
        $stmt->execute(['affiliate_id' => $affiliateId]);

        return (int) $stmt->fetchColumn();
    }

    public function countForShowroom(int $showroomId): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM customer_contacts WHERE showroom_id = :showroom_id');
        $stmt->execute(['showroom_id' => $showroomId]);

        return (int) $stmt->fetchColumn();
    }
}
