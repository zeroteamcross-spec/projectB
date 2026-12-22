<?php

declare(strict_types=1);

namespace App\Modules\Auth\Repositories;

use App\Core\Exceptions\ValidationException;
use PDO;
use PDOException;

class AuthUserRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function emailExists(string $email): bool
    {
        $stmt = $this->pdo->prepare('SELECT id FROM users WHERE email = :email AND deleted_at IS NULL LIMIT 1');
        $stmt->execute(['email' => $email]);

        return (bool) $stmt->fetch();
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE email = :email AND deleted_at IS NULL LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        return $user ?: null;
    }

    public function findBuyerByUsername(string $username): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users
             WHERE buyer_username = :buyer_username
             AND role = :role
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute([
            'buyer_username' => $username,
            'role' => 'buyer',
        ]);

        return $stmt->fetch() ?: null;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1');
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();

        return $user ?: null;
    }

    public function hasGoogleIdentity(int $userId): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT 1 FROM user_oauth_identities
             WHERE user_id = :user_id
             AND provider = :provider
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId, 'provider' => 'google']);

        return (bool) $stmt->fetchColumn();
    }

    public function findByPhoneAndOtp(string $phoneNumber, string $otpCode): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users
             WHERE phone_number = :phone_number
             AND otp_code = :otp_code
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute([
            'phone_number' => $phoneNumber,
            'otp_code' => $otpCode,
        ]);
        $user = $stmt->fetch();

        return $user ?: null;
    }

    /**
     * email_verified_at hanya ikut ditulis bila pemanggil menyebutnya. Tanpa
     * itu kolom memakai DEFAULT-nya (waktu pembuatan = sudah terkonfirmasi);
     * pendaftaran showroom mandiri mengirim NULL supaya wajib konfirmasi email.
     */
    public function createUser(array $data): int
    {
        $withVerification = array_key_exists('email_verified_at', $data);
        $stmt = $this->pdo->prepare(
            'INSERT INTO users
                (role, name, phone_number, email, password_hash, address, account_status,
                 otp_code, otp_expires_at, security_key, is_approved, created_at, updated_at'
                . ($withVerification ? ', email_verified_at' : '') . ')
             VALUES
                (:role, :name, :phone_number, :email, :password_hash, :address, :account_status,
                 :otp_code, :otp_expires_at, :security_key, :is_approved, :created_at, :updated_at'
                . ($withVerification ? ', :email_verified_at' : '') . ')'
        );

        $values = [
            'role' => $data['role'],
            'name' => $data['name'],
            'phone_number' => $data['phone_number'] ?? null,
            'email' => $data['email'],
            'password_hash' => $data['password_hash'],
            'address' => $data['address'] ?? null,
            'account_status' => $data['account_status'],
            'otp_code' => $data['otp_code'] ?? null,
            'otp_expires_at' => $data['otp_expires_at'] ?? null,
            'security_key' => $data['security_key'] ?? null,
            'is_approved' => $data['is_approved'],
            'created_at' => $data['created_at'],
            'updated_at' => $data['updated_at'] ?? null,
        ];

        if ($withVerification) {
            $values['email_verified_at'] = $data['email_verified_at'];
        }

        $stmt->execute($values);

        return (int) $this->pdo->lastInsertId();
    }

    public function markEmailVerified(int $userId, string $now): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE users
             SET email_verified_at = :verified_at, updated_at = :updated_at
             WHERE id = :id
             AND email_verified_at IS NULL'
        );
        $stmt->execute([
            'verified_at' => $now,
            'updated_at' => $now,
            'id' => $userId,
        ]);
    }

    public function updateEmail(int $userId, string $email, string $now): void
    {
        $stmt = $this->pdo->prepare('UPDATE users SET email = :email, updated_at = :updated_at WHERE id = :id');
        $stmt->execute([
            'email' => $email,
            'updated_at' => $now,
            'id' => $userId,
        ]);
    }

    public function findShowroomOwnerIdBySlug(string $slug): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT user_id FROM showrooms WHERE slug = :slug AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);
        $ownerId = $stmt->fetchColumn();

        return $ownerId !== false ? (int) $ownerId : null;
    }

    /**
     * Nama dan slug showroom pertama milik user ini, untuk email pendaftaran.
     */
    public function findShowroomSummaryByUserId(int $userId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT name, slug FROM showrooms WHERE user_id = :user_id AND deleted_at IS NULL ORDER BY id ASC LIMIT 1'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /**
     * Menghapus pendaftaran showroom yang emailnya tidak pernah dikonfirmasi:
     * akun seller, showroom-nya, kode konfirmasi, dan token sesinya.
     *
     * Syaratnya diperiksa ulang di dalam transaksi. Showroom yang sudah
     * memilih status bayar selain "unpaid" tidak disentuh, dan data lain yang
     * masih menunjuk ke akun ini (mobil, riwayat bayar, dan seterusnya)
     * membuat foreign key menolak penghapusan -- keduanya berakhir false,
     * bukan exception, sehingga pemanggil cukup memperlakukan email/slug itu
     * sebagai masih terpakai.
     */
    public function deleteUnverifiedRegistration(int $userId): bool
    {
        $ownsTransaction = ! $this->pdo->inTransaction();

        try {
            if ($ownsTransaction) {
                $this->pdo->beginTransaction();
            }

            $user = $this->pdo->prepare(
                "SELECT id FROM users
                 WHERE id = :id
                 AND role = 'seller'
                 AND email_verified_at IS NULL
                 AND deleted_at IS NULL"
            );
            $user->execute(['id' => $userId]);

            $paid = $this->pdo->prepare(
                "SELECT COUNT(*) FROM showrooms
                 WHERE user_id = :user_id
                 AND subscription_payment_status IS NOT NULL
                 AND subscription_payment_status <> 'unpaid'"
            );
            $paid->execute(['user_id' => $userId]);

            if ($user->fetchColumn() === false || (int) $paid->fetchColumn() > 0) {
                if ($ownsTransaction) {
                    $this->pdo->rollBack();
                }

                return false;
            }

            foreach ([
                'DELETE FROM email_verification_codes WHERE user_id = :id',
                'DELETE FROM user_auth_tokens WHERE user_id = :id',
                'DELETE FROM showrooms WHERE user_id = :id',
                'DELETE FROM users WHERE id = :id',
            ] as $sql) {
                $this->pdo->prepare($sql)->execute(['id' => $userId]);
            }

            if ($ownsTransaction) {
                $this->pdo->commit();
            }

            return true;
        } catch (PDOException $exception) {
            if ($ownsTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            error_log(sprintf('[auth] pendaftaran #%d yang kedaluwarsa tidak bisa dihapus: %s', $userId, $exception->getMessage()));

            return false;
        }
    }

    /**
     * Create an active Buyer without starting a transaction; the booking caller
     * must own the transaction so account and booking can commit together.
     */
    public function createBuyerWithCredentials(
        string $name,
        ?string $phoneNumber,
        ?string $buyerUsername,
        string $passwordHash,
        ?string $email = null,
        ?int $homeShowroomId = null
    ): int {
        $name = trim($name);
        $phoneNumber = $phoneNumber !== null ? trim($phoneNumber) : null;
        $phoneNumber = $phoneNumber !== '' ? $phoneNumber : null;
        $buyerUsername = $buyerUsername !== null ? strtolower(trim($buyerUsername)) : null;
        $buyerUsername = $buyerUsername !== '' ? $buyerUsername : null;
        $email = $email !== null ? strtolower(trim($email)) : null;
        $email = $email !== '' ? $email : null;

        $errors = [];
        if ($name === '' || strlen($name) > 200) {
            $errors['name'] = 'Nama Buyer wajib diisi dan maksimal 200 karakter.';
        }
        if ($phoneNumber !== null && strlen($phoneNumber) > 25) {
            $errors['phone_number'] = 'Nomor kontak Buyer maksimal 25 karakter.';
        }
        if ($email !== null && (strlen($email) > 100 || ! filter_var($email, FILTER_VALIDATE_EMAIL))) {
            $errors['email'] = 'Email Buyer tidak valid atau terlalu panjang.';
        }
        if ($buyerUsername !== null && ! preg_match('/^[a-z0-9][a-z0-9._-]{2,49}$/', $buyerUsername)) {
            $errors['buyer_username'] = 'Username Buyer harus 3-50 karakter: huruf kecil, angka, titik, garis bawah, atau dash.';
        }
        if ($email === null && $buyerUsername === null) {
            $errors['buyer_username'] = 'Username atau email Buyer wajib diisi.';
        }
        if ($phoneNumber === null && $email === null) {
            $errors['phone_number'] = 'Nomor kontak atau email Buyer wajib diisi.';
        }
        if (strlen($passwordHash) > 255 || (password_get_info($passwordHash)['algoName'] ?? 'unknown') === 'unknown') {
            $errors['password_hash'] = 'Password Buyer harus berupa hash yang valid.';
        }
        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        $this->ensureBuyerIdentifiersAvailable($email, $buyerUsername);

        $now = date('Y-m-d H:i:s');
        $stmt = $this->pdo->prepare(
            'INSERT INTO users
                (role, name, phone_number, email, buyer_username, password_hash,
                 home_showroom_id, account_status, is_approved, created_at)
             VALUES
                (:role, :name, :phone_number, :email, :buyer_username, :password_hash,
                 :home_showroom_id, :account_status, :is_approved, :created_at)'
        );

        try {
            $stmt->execute([
                'role' => 'buyer',
                'name' => $name,
                'phone_number' => $phoneNumber,
                'email' => $email,
                'buyer_username' => $buyerUsername,
                'password_hash' => $passwordHash,
                'home_showroom_id' => $homeShowroomId,
                'account_status' => 'active',
                'is_approved' => 1,
                'created_at' => $now,
            ]);
        } catch (PDOException $exception) {
            if (($exception->errorInfo[0] ?? $exception->getCode()) === '23000') {
                // A concurrent insert can win after our preflight check. The
                // losing transaction may still have an older read snapshot.
                $message = $exception->getMessage();
                if ($email !== null && (stripos($message, 'uq_users_email') !== false
                    || stripos($message, 'users.email') !== false)) {
                    throw new ValidationException(['email' => 'Email sudah digunakan.']);
                }
                if ($buyerUsername !== null && (stripos($message, 'uq_users_buyer_username') !== false
                    || stripos($message, 'users.buyer_username') !== false)) {
                    throw new ValidationException(['buyer_username' => 'Username Buyer sudah digunakan.']);
                }
                $this->ensureBuyerIdentifiersAvailable($email, $buyerUsername);
            }

            throw $exception;
        }

        return (int) $this->pdo->lastInsertId();
    }

    private function ensureBuyerIdentifiersAvailable(?string $email, ?string $buyerUsername): void
    {
        if ($email !== null) {
            $stmt = $this->pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
            $stmt->execute(['email' => $email]);
            if ($stmt->fetchColumn() !== false) {
                throw new ValidationException(['email' => 'Email sudah digunakan.']);
            }
        }

        if ($buyerUsername !== null) {
            $stmt = $this->pdo->prepare('SELECT id FROM users WHERE buyer_username = :buyer_username LIMIT 1');
            $stmt->execute(['buyer_username' => $buyerUsername]);
            if ($stmt->fetchColumn() !== false) {
                throw new ValidationException(['buyer_username' => 'Username Buyer sudah digunakan.']);
            }
        }
    }

    public function createShowroom(int $userId, array $data): int
    {
        // Kolom Mitra Carlynk hanya ikut bila showroom dibawa Mitra, jadi
        // pendaftaran biasa tidak bergantung pada kolom itu
        // (scripts/sql/20261222_partner_referrals.sql).
        $partnerId = isset($data['partner_id']) ? (int) $data['partner_id'] : 0;
        $partnerColumns = $partnerId > 0 ? ', partner_id, partner_referral_code_snapshot' : '';
        $partnerValues = $partnerId > 0 ? ', :partner_id, :partner_referral_code_snapshot' : '';

        $stmt = $this->pdo->prepare(
            'INSERT INTO showrooms
                (user_id, slug, name, address, city_name, phone_number, bank_account_number,
                 bank_type, bank_account_name, created_at, updated_at' . $partnerColumns . ')
             VALUES
                (:user_id, :slug, :name, :address, :city_name, :phone_number, :bank_account_number,
                 :bank_type, :bank_account_name, :created_at, :updated_at' . $partnerValues . ')'
        );

        $values = [
            'user_id' => $userId,
            'slug' => $data['slug'],
            'name' => $data['name'],
            'address' => $data['address'] ?? null,
            'city_name' => $data['city_name'] ?? null,
            'phone_number' => $data['phone_number'] ?? null,
            'bank_account_number' => $data['bank_account_number'] ?? null,
            'bank_type' => $data['bank_type'] ?? null,
            'bank_account_name' => $data['bank_account_name'] ?? null,
            'created_at' => $data['created_at'],
            'updated_at' => $data['updated_at'] ?? null,
        ];

        if ($partnerId > 0) {
            $values['partner_id'] = $partnerId;
            $values['partner_referral_code_snapshot'] = (string) ($data['partner_referral_code_snapshot'] ?? '');
        }

        $stmt->execute($values);

        return (int) $this->pdo->lastInsertId();
    }

    public function showroomSlugExists(string $slug): bool
    {
        $stmt = $this->pdo->prepare(
            'SELECT id FROM showrooms WHERE slug = :slug AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);

        return (bool) $stmt->fetch();
    }

    public function findShowroomIdBySlug(string $slug): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT id FROM showrooms WHERE slug = :slug AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);
        $id = $stmt->fetchColumn();

        return $id !== false ? (int) $id : null;
    }

    /** Showroom asal pembeli; ditimpa setiap kali masuk dari showroom lain. */
    public function setHomeShowroomId(int $userId, int $showroomId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE users
             SET home_showroom_id = :showroom_id,
                 updated_at = :updated_at
             WHERE id = :id
             AND deleted_at IS NULL'
        );
        $stmt->execute([
            'id' => $userId,
            'showroom_id' => $showroomId,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function findShowroomSlugById(int $showroomId): ?string
    {
        $stmt = $this->pdo->prepare(
            'SELECT slug FROM showrooms WHERE id = :id AND deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['id' => $showroomId]);
        $slug = $stmt->fetchColumn();

        return $slug !== false ? (string) $slug : null;
    }

    public function clearOtp(int $userId): void
    {
        $stmt = $this->pdo->prepare(
            'UPDATE users SET otp_code = NULL, otp_expires_at = NULL, updated_at = :updated_at WHERE id = :id'
        );
        $stmt->execute([
            'id' => $userId,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function pendingUsers(int $limit = 500): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, role, name, phone_number, email, account_status, is_approved, created_at, updated_at
             FROM users
             WHERE deleted_at IS NULL
             AND (account_status = :account_status OR is_approved = 0)
             ORDER BY id DESC
             LIMIT :limit'
        );
        $stmt->bindValue('account_status', 'pending');
        $stmt->bindValue('limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function approveUsers(array $userIds): int
    {
        if ($userIds === []) {
            return 0;
        }

        $placeholders = implode(',', array_fill(0, count($userIds), '?'));
        $stmt = $this->pdo->prepare(
            "UPDATE users
             SET account_status = 'active', is_approved = 1, updated_at = ?
             WHERE id IN ($placeholders)
             AND deleted_at IS NULL"
        );

        $stmt->execute(array_merge([date('Y-m-d H:i:s')], array_values($userIds)));

        return $stmt->rowCount();
    }
}
