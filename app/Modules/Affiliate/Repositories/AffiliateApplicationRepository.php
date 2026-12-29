<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Repositories;

use PDO;

/**
 * Formulir Daftar Marketing (tabel affiliate_applications). Lihat
 * AffiliateApplicationService untuk aturannya.
 */
class AffiliateApplicationRepository
{
    private const COLUMNS = 'id, seller_user_id, showroom_id, name, address, phone_number, email,
        bank_type, bank_account_number, bank_account_name, password_hash, ktp_path, ktp_deleted_at, email_verified_at, consented_at, status,
        rejection_reason, decided_by_user_id, decided_at, user_id, affiliate_id,
        created_at, updated_at';

    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * Showroom utama sebuah slug, dengan data yang dibutuhkan halaman daftar:
     * pemilik (email untuk pemberitahuan), status tayang, dan saklar
     * pendaftaran. Slug dicari tanpa membedakan huruf besar/kecil.
     */
    public function findShowroomBySlug(string $slug): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, sh.slug, sh.name, sh.header_logo_url, sh.header_color,
                    sh.is_active, sh.is_affiliate_application_open,
                    u.name AS owner_name, u.email AS owner_email, u.is_approved AS owner_is_approved,
                    u.account_status AS owner_account_status
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id AND u.deleted_at IS NULL
             WHERE LOWER(sh.slug) = LOWER(:slug)
             AND sh.deleted_at IS NULL
             ORDER BY sh.created_at ASC, sh.id ASC
             LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Showroom pertama milik pemilik showroom (sama dengan showroom utama di modul Marketing). */
    public function findMainShowroomForSeller(int $sellerUserId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, sh.slug, sh.name, sh.header_logo_url, sh.header_color,
                    sh.is_active, sh.is_affiliate_application_open,
                    u.name AS owner_name, u.email AS owner_email, u.is_approved AS owner_is_approved,
                    u.account_status AS owner_account_status
             FROM showrooms AS sh
             INNER JOIN users AS u ON u.id = sh.user_id AND u.deleted_at IS NULL
             WHERE sh.user_id = :seller_user_id
             AND sh.deleted_at IS NULL
             ORDER BY sh.created_at ASC, sh.id ASC
             LIMIT 1'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function setApplicationOpen(int $showroomId, bool $open): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE showrooms SET is_affiliate_application_open = :open, updated_at = :updated_at WHERE id = :id'
        );
        $stmt->execute(['open' => $open ? 1 : 0, 'updated_at' => date('Y-m-d H:i:s'), 'id' => $showroomId]);
    }

    public function create(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO affiliate_applications
                (seller_user_id, showroom_id, name, address, phone_number, email,
                 bank_type, bank_account_number, bank_account_name, password_hash,
                 ktp_path, email_verified_at, consented_at, status, created_at)
             VALUES
                (:seller_user_id, :showroom_id, :name, :address, :phone_number, :email,
                 :bank_type, :bank_account_number, :bank_account_name, :password_hash,
                 :ktp_path, :email_verified_at, :consented_at, \'pending\', :created_at)'
        );
        $stmt->execute($data);

        return (int) $this->pdo->lastInsertId();
    }

    public function setKtpPath(int $id, string $path): void
    {
        $stmt = $this->pdo->prepare('UPDATE affiliate_applications SET ktp_path = :path WHERE id = :id');
        $stmt->execute(['path' => $path, 'id' => $id]);
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT ' . self::COLUMNS . ' FROM affiliate_applications WHERE id = :id AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function pendingExistsForEmail(string $email): bool
    {
        $stmt = $this->pdo->prepare(
            "SELECT id FROM affiliate_applications
             WHERE email = :email AND status = 'pending' AND deleted_at IS NULL
             LIMIT 1"
        );
        $stmt->execute(['email' => $email]);

        return $stmt->fetchColumn() !== false;
    }

    /**
     * @return list<array>
     */
    public function listForSeller(int $sellerUserId, ?string $status, int $limit, int $offset): array
    {
        $sql = 'SELECT ' . self::COLUMNS . ' FROM affiliate_applications
                WHERE seller_user_id = :seller_user_id AND deleted_at IS NULL';
        $params = ['seller_user_id' => $sellerUserId];
        if ($status !== null) {
            $sql .= ' AND status = :status';
            $params['status'] = $status;
        }
        // Yang menunggu: paling lama di atas (dilayani lebih dulu). Yang sudah
        // diputuskan: keputusan terbaru di atas.
        $sql .= $status === 'pending'
            ? ' ORDER BY created_at ASC, id ASC'
            : ' ORDER BY COALESCE(decided_at, created_at) DESC, id DESC';
        $sql .= ' LIMIT ' . max(1, $limit) . ' OFFSET ' . max(0, $offset);

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * @return array{pending: int, approved: int, rejected: int}
     */
    public function countsForSeller(int $sellerUserId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT status, COUNT(*) AS total FROM affiliate_applications
             WHERE seller_user_id = :seller_user_id AND deleted_at IS NULL
             GROUP BY status'
        );
        $stmt->execute(['seller_user_id' => $sellerUserId]);
        $counts = ['pending' => 0, 'approved' => 0, 'rejected' => 0];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            if (isset($counts[$row['status']])) {
                $counts[$row['status']] = (int) $row['total'];
            }
        }

        return $counts;
    }

    public function markApproved(int $id, int $decidedBy, int $userId, int $affiliateId, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            "UPDATE affiliate_applications
             SET status = 'approved', password_hash = NULL, decided_by_user_id = :decided_by,
                 decided_at = :decided_at, user_id = :user_id, affiliate_id = :affiliate_id, updated_at = :updated_at
             WHERE id = :id AND status = 'pending'"
        );
        $stmt->execute([
            'decided_by' => $decidedBy,
            'decided_at' => $now,
            'user_id' => $userId,
            'affiliate_id' => $affiliateId,
            'updated_at' => $now,
            'id' => $id,
        ]);

        return $stmt->rowCount() === 1;
    }

    public function markRejected(int $id, int $decidedBy, ?string $reason, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            "UPDATE affiliate_applications
             SET status = 'rejected', password_hash = NULL, rejection_reason = :reason,
                 decided_by_user_id = :decided_by, decided_at = :decided_at, updated_at = :updated_at
             WHERE id = :id AND status = 'pending'"
        );
        $stmt->execute([
            'reason' => $reason,
            'decided_by' => $decidedBy,
            'decided_at' => $now,
            'updated_at' => $now,
            'id' => $id,
        ]);

        return $stmt->rowCount() === 1;
    }

    /**
     * Pendaftaran ditolak yang foto KTP-nya sudah waktunya dihapus.
     *
     * @return list<array{id: int|string, ktp_path: string}>
     */
    public function rejectedWithKtpDecidedBefore(string $before, int $limit = 50): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT id, ktp_path FROM affiliate_applications
             WHERE status = 'rejected' AND ktp_path IS NOT NULL AND decided_at < :before
             ORDER BY decided_at ASC
             LIMIT " . max(1, $limit)
        );
        $stmt->execute(['before' => $before]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function clearKtp(int $id, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE affiliate_applications SET ktp_path = NULL, ktp_deleted_at = :now, updated_at = :now2 WHERE id = :id'
        );
        $stmt->execute(['now' => $now, 'now2' => $now, 'id' => $id]);
    }
}
