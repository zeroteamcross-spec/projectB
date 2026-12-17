<?php

declare(strict_types=1);

namespace App\Modules\Auth\Repositories;

use PDO;

/**
 * Baris registration_email_codes: satu per kode verifikasi email yang dikirim
 * dari formulir Daftar Showroom, sebelum akunnya ada. Kode dan token mentah
 * tidak pernah disimpan, hanya hash-nya. Email disimpan dalam huruf kecil.
 */
class RegistrationEmailCodeRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(string $email, string $codeHash, string $expiresAt, string $now): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO registration_email_codes
                (email, code_hash, attempt_count, expires_at, created_at, updated_at)
             VALUES
                (:email, :code_hash, 0, :expires_at, :created_at, :updated_at)'
        );
        $stmt->execute([
            'email' => $email,
            'code_hash' => $codeHash,
            'expires_at' => $expiresAt,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        return (int) $this->pdo->lastInsertId();
    }

    /**
     * Kode terakhir untuk email ini yang belum cocok dan belum dicabut. Masa
     * berlakunya diperiksa pemanggil.
     */
    public function latestOpen(string $email): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM registration_email_codes
             WHERE email = :email
             AND verified_at IS NULL
             AND revoked_at IS NULL
             ORDER BY id DESC
             LIMIT 1'
        );
        $stmt->execute(['email' => $email]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /** Kode terakhir untuk email ini, apa pun keadaannya (jeda kirim ulang). */
    public function latest(string $email): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM registration_email_codes
             WHERE email = :email
             ORDER BY id DESC
             LIMIT 1'
        );
        $stmt->execute(['email' => $email]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /** Jumlah kode untuk email ini yang dibuat sejak $since. */
    public function countSince(string $email, string $since): int
    {
        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) FROM registration_email_codes
             WHERE email = :email
             AND created_at >= :since'
        );
        $stmt->execute(['email' => $email, 'since' => $since]);

        return (int) $stmt->fetchColumn();
    }

    /** Kode yang belum cocok dicabut. Token yang sudah terbit tidak disentuh. */
    public function revokeOpen(string $email, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE registration_email_codes
             SET revoked_at = :revoked_at, updated_at = :updated_at
             WHERE email = :email
             AND verified_at IS NULL
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'revoked_at' => $now,
            'updated_at' => $now,
            'email' => $email,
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
            'UPDATE registration_email_codes
             SET attempt_count = attempt_count + 1, updated_at = :updated_at
             WHERE id = :id
             AND attempt_count < :max_attempts
             AND verified_at IS NULL
             AND revoked_at IS NULL'
        );
        $stmt->bindValue('updated_at', $now);
        $stmt->bindValue('id', $codeId, PDO::PARAM_INT);
        $stmt->bindValue('max_attempts', $maxAttempts, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->rowCount() === 1;
    }

    /**
     * Kode cocok: kodenya habis dipakai dan token verifikasi terbit. true
     * hanya untuk permintaan yang benar-benar memakai kode ini.
     */
    public function markVerified(int $codeId, string $tokenHash, string $tokenExpiresAt, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE registration_email_codes
             SET verified_at = :verified_at, token_hash = :token_hash,
                 token_expires_at = :token_expires_at, updated_at = :updated_at
             WHERE id = :id
             AND verified_at IS NULL
             AND revoked_at IS NULL'
        );
        $stmt->execute([
            'verified_at' => $now,
            'token_hash' => $tokenHash,
            'token_expires_at' => $tokenExpiresAt,
            'updated_at' => $now,
            'id' => $codeId,
        ]);

        return $stmt->rowCount() === 1;
    }

    public function findByTokenHash(string $tokenHash): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM registration_email_codes
             WHERE token_hash = :token_hash
             LIMIT 1'
        );
        $stmt->execute(['token_hash' => $tokenHash]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /**
     * Token dipakai untuk satu pendaftaran. Dipanggil di dalam transaksi
     * pendaftaran: dua pendaftaran dengan token yang sama, hanya satu yang
     * mendapat true.
     */
    public function markUsed(int $codeId, string $now): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE registration_email_codes
             SET used_at = :used_at, updated_at = :updated_at
             WHERE id = :id
             AND used_at IS NULL'
        );
        $stmt->execute([
            'used_at' => $now,
            'updated_at' => $now,
            'id' => $codeId,
        ]);

        return $stmt->rowCount() === 1;
    }

    /** Membersihkan baris lama (email orang yang tidak jadi mendaftar). */
    public function deleteCreatedBefore(string $cutoff): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM registration_email_codes WHERE created_at < :cutoff');
        $stmt->execute(['cutoff' => $cutoff]);
    }
}
