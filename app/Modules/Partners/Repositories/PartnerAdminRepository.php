<?php

declare(strict_types=1);

namespace App\Modules\Partners\Repositories;

use PDO;

/**
 * Data menu admin "Mitra Carlynk": daftar Mitra, semua komisi, dan
 * pencairan (partner_payouts). Halaman akun Mitra memakai PartnerRepository.
 */
class PartnerAdminRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function pdo(): PDO
    {
        return $this->pdo;
    }

    /**
     * Mitra beserta email akunnya dan angka ringkasnya, terbaru dulu.
     *
     * @return list<array<string, mixed>>
     */
    public function listPartners(string $search, string $status, int $limit): array
    {
        $where = ['p.deleted_at IS NULL'];
        $params = [];
        if ($status !== '') {
            $where[] = 'p.status = :status';
            $params['status'] = $status;
        }
        if ($search !== '') {
            $where[] = '(LOWER(p.full_name) LIKE :search1 OR LOWER(p.referral_code) LIKE :search2 OR LOWER(u.email) LIKE :search3 OR p.phone_number LIKE :search4)';
            $like = '%' . strtolower($search) . '%';
            $params += ['search1' => $like, 'search2' => $like, 'search3' => $like, 'search4' => $like];
        }

        $stmt = $this->pdo->prepare(
            "SELECT p.*, u.email,
                    (SELECT COUNT(*) FROM showrooms AS s WHERE s.partner_id = p.id AND s.deleted_at IS NULL) AS showrooms_registered,
                    (SELECT COUNT(*) FROM showrooms AS s WHERE s.partner_id = p.id AND s.deleted_at IS NULL
                        AND EXISTS (SELECT 1 FROM showroom_subscription_payments AS sp WHERE sp.showroom_id = s.id AND sp.status = 'paid')) AS showrooms_paid,
                    (SELECT COALESCE(SUM(l.commission_amount), 0) FROM partner_commission_ledgers AS l WHERE l.partner_id = p.id) AS commission_total,
                    (SELECT COALESCE(SUM(l.commission_amount), 0) FROM partner_commission_ledgers AS l WHERE l.partner_id = p.id AND l.ledger_status = 'accrued') AS commission_ready,
                    (SELECT COALESCE(SUM(l.commission_amount), 0) FROM partner_commission_ledgers AS l WHERE l.partner_id = p.id AND l.ledger_status = 'paid_out') AS commission_paid_out
             FROM partners AS p
             LEFT JOIN users AS u ON u.id = p.user_id
             WHERE " . implode(' AND ', $where) . '
             ORDER BY p.created_at DESC, p.id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findPartner(int $partnerId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT p.*, u.email
             FROM partners AS p
             LEFT JOIN users AS u ON u.id = p.user_id
             WHERE p.id = :id AND p.deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['id' => $partnerId]);
        $partner = $stmt->fetch(PDO::FETCH_ASSOC);

        return $partner ?: null;
    }

    public function setStatus(int $partnerId, string $status, string $now): void
    {
        $stmt = $this->pdo->prepare('UPDATE partners SET status = :status, updated_at = :updated_at WHERE id = :id AND deleted_at IS NULL');
        $stmt->execute(['id' => $partnerId, 'status' => $status, 'updated_at' => $now]);
    }

    /**
     * Showroom bawaan satu Mitra untuk detail admin, terbaru dulu.
     *
     * @return list<array<string, mixed>>
     */
    public function partnerShowrooms(int $partnerId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT s.id, s.user_id, s.name, s.slug, s.city_name, s.created_at,
                    (SELECT MIN(sp.decided_at) FROM showroom_subscription_payments AS sp WHERE sp.showroom_id = s.id AND sp.status = 'paid') AS first_paid_at,
                    (SELECT SUM(l.commission_amount) FROM partner_commission_ledgers AS l WHERE l.showroom_id = s.id AND l.partner_id = s.partner_id) AS commission_amount
             FROM showrooms AS s
             WHERE s.partner_id = :partner_id AND s.deleted_at IS NULL
             ORDER BY s.created_at DESC, s.id DESC
             LIMIT " . max(1, $limit)
        );
        $stmt->execute(['partner_id' => $partnerId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Semua komisi Mitra untuk menu Komisi, terbaru dulu.
     *
     * @return list<array<string, mixed>>
     */
    public function listLedgers(string $status, int $partnerId, string $search, int $limit): array
    {
        $where = ['1 = 1'];
        $params = [];
        if ($status !== '') {
            $where[] = 'l.ledger_status = :status';
            $params['status'] = $status;
        }
        if ($partnerId > 0) {
            $where[] = 'l.partner_id = :partner_id';
            $params['partner_id'] = $partnerId;
        }
        if ($search !== '') {
            $where[] = '(LOWER(p.full_name) LIKE :search1 OR LOWER(p.referral_code) LIKE :search2 OR LOWER(s.name) LIKE :search3)';
            $like = '%' . strtolower($search) . '%';
            $params += ['search1' => $like, 'search2' => $like, 'search3' => $like];
        }

        $stmt = $this->pdo->prepare(
            'SELECT l.*, p.full_name AS partner_name, p.referral_code AS partner_referral_code,
                    s.name AS showroom_name, s.user_id AS showroom_user_id
             FROM partner_commission_ledgers AS l
             JOIN partners AS p ON p.id = l.partner_id
             LEFT JOIN showrooms AS s ON s.id = l.showroom_id
             WHERE ' . implode(' AND ', $where) . '
             ORDER BY l.accrued_at DESC, l.id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Mitra yang punya komisi belum ditransfer dari sebelum $cutoff, dengan
     * jumlahnya dan rekeningnya, jumlah terbesar dulu.
     *
     * @return list<array<string, mixed>>
     */
    public function payoutCandidates(string $cutoff): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT p.id, p.full_name, p.referral_code, p.status, p.phone_number, p.bank_type,
                    p.bank_account_number, p.bank_account_name, u.email,
                    COUNT(l.id) AS ledger_count, SUM(l.commission_amount) AS amount,
                    MIN(l.accrued_at) AS oldest_accrued_at
             FROM partner_commission_ledgers AS l
             JOIN partners AS p ON p.id = l.partner_id
             LEFT JOIN users AS u ON u.id = p.user_id
             WHERE l.ledger_status = 'accrued' AND l.accrued_at < :cutoff
             GROUP BY p.id, p.full_name, p.referral_code, p.status, p.phone_number, p.bank_type,
                      p.bank_account_number, p.bank_account_name, u.email
             ORDER BY amount DESC, p.id ASC"
        );
        $stmt->execute(['cutoff' => $cutoff]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Komisi Mitra yang ikut transfer ini, dikunci sampai transaksinya
     * selesai (MySQL), supaya dua admin tidak mentransfer komisi yang sama.
     *
     * @return list<array{id: int, commission_amount: float}>
     */
    public function lockPayableLedgers(int $partnerId, string $cutoff): array
    {
        $suffix = $this->pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql' ? ' FOR UPDATE' : '';
        $stmt = $this->pdo->prepare(
            "SELECT id, commission_amount
             FROM partner_commission_ledgers
             WHERE partner_id = :partner_id AND ledger_status = 'accrued' AND accrued_at < :cutoff
             ORDER BY id" . $suffix
        );
        $stmt->execute(['partner_id' => $partnerId, 'cutoff' => $cutoff]);

        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'commission_amount' => (float) $row['commission_amount'],
        ], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function createPayout(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO partner_payouts
                (partner_id, amount, ledger_count, cutoff_at, bank_type, bank_name, bank_account_number, bank_account_name,
                 proof_path, note, transferred_at, transferred_by, created_at, updated_at)
             VALUES
                (:partner_id, :amount, :ledger_count, :cutoff_at, :bank_type, :bank_name, :bank_account_number, :bank_account_name,
                 :proof_path, :note, :transferred_at, :transferred_by, :created_at, :updated_at)'
        );
        $stmt->execute([
            'partner_id' => $data['partner_id'],
            'amount' => $data['amount'],
            'ledger_count' => $data['ledger_count'],
            'cutoff_at' => $data['cutoff_at'],
            'bank_type' => $data['bank_type'],
            'bank_name' => $data['bank_name'],
            'bank_account_number' => $data['bank_account_number'],
            'bank_account_name' => $data['bank_account_name'],
            'proof_path' => $data['proof_path'],
            'note' => $data['note'],
            'transferred_at' => $data['transferred_at'],
            'transferred_by' => $data['transferred_by'],
            'created_at' => $data['transferred_at'],
            'updated_at' => $data['transferred_at'],
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /** @param list<int> $ledgerIds */
    public function markLedgersPaidOut(array $ledgerIds, int $payoutId, string $now): int
    {
        if ($ledgerIds === []) {
            return 0;
        }
        $placeholders = [];
        $params = ['payout_id' => $payoutId, 'updated_at' => $now];
        foreach (array_values($ledgerIds) as $index => $ledgerId) {
            $placeholders[] = ':ledger_' . $index;
            $params['ledger_' . $index] = $ledgerId;
        }
        $stmt = $this->pdo->prepare(
            "UPDATE partner_commission_ledgers
             SET ledger_status = 'paid_out', payout_id = :payout_id, updated_at = :updated_at
             WHERE ledger_status = 'accrued' AND id IN (" . implode(', ', $placeholders) . ')'
        );
        $stmt->execute($params);

        return $stmt->rowCount();
    }

    /**
     * Riwayat transfer, terbaru dulu; $partnerId 0 = semua Mitra.
     *
     * @return list<array<string, mixed>>
     */
    public function listPayouts(int $partnerId, int $limit): array
    {
        $where = $partnerId > 0 ? 'WHERE po.partner_id = :partner_id' : '';
        $stmt = $this->pdo->prepare(
            'SELECT po.*, p.full_name AS partner_name, p.referral_code AS partner_referral_code, u.name AS transferred_by_name
             FROM partner_payouts AS po
             JOIN partners AS p ON p.id = po.partner_id
             LEFT JOIN users AS u ON u.id = po.transferred_by
             ' . $where . '
             ORDER BY po.transferred_at DESC, po.id DESC
             LIMIT ' . max(1, $limit)
        );
        $stmt->execute($partnerId > 0 ? ['partner_id' => $partnerId] : []);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findPayout(int $payoutId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT po.*, p.user_id AS partner_user_id, p.full_name AS partner_name
             FROM partner_payouts AS po
             JOIN partners AS p ON p.id = po.partner_id
             WHERE po.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $payoutId]);
        $payout = $stmt->fetch(PDO::FETCH_ASSOC);

        return $payout ?: null;
    }

    /** Mitra yang membawa sebuah showroom, untuk detail showroom di admin. */
    public function partnerForShowroom(int $showroomId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT p.id, p.full_name, p.referral_code, p.status, s.partner_referral_code_snapshot
             FROM showrooms AS s
             JOIN partners AS p ON p.id = s.partner_id
             WHERE s.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $showroomId]);
        $partner = $stmt->fetch(PDO::FETCH_ASSOC);

        return $partner ?: null;
    }
}
