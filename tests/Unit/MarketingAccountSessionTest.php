<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\UnauthorizedException;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Services\AffiliateService;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use Tests\TestCase;

/**
 * Akun marketing: ganti password memutus sesi lain, reset password oleh
 * showroom memutus semua sesi, dan pesan login saat dinonaktifkan showroom.
 */
class MarketingAccountSessionTest extends TestCase
{
    public function run(): void
    {
        $this->passwordChangeEndsOnlyTheOtherSessions();
        $this->showroomPasswordResetEndsEveryMarketingSession();
        $this->statusChangeWithoutPasswordKeepsSessions();
        $this->deactivatedMarketingIsToldTheShowroomDidIt();
    }

    private function passwordChangeEndsOnlyTheOtherSessions(): void
    {
        [$pdo, $auth] = $this->auth();
        $this->insertUser($pdo, 2, 'affiliate_admin', 'marketing@example.test', 'active');
        $current = $this->login($auth, 'marketing@example.test');
        $otherDevice = $this->login($auth, 'marketing@example.test');

        $auth->endOtherSessions(2, $current);

        $this->assertSame(2, (int) $auth->authenticateRememberToken($current)['user']['id'], 'The session that changed the password stays signed in.');
        $this->expectException(UnauthorizedException::class, static function () use ($auth, $otherDevice): void {
            $auth->authenticateRememberToken($otherDevice);
        });
    }

    private function showroomPasswordResetEndsEveryMarketingSession(): void
    {
        [$pdo, $auth] = $this->auth();
        $this->insertUser($pdo, 2, 'affiliate_admin', 'marketing@example.test', 'active');
        $phone = $this->login($auth, 'marketing@example.test');
        $laptop = $this->login($auth, 'marketing@example.test');

        $this->affiliates($pdo)->updateManaged(['id' => 1, 'role' => 'seller'], 10, $this->payload([
            'password' => 'sandi-baru-123',
            'password_confirmation' => 'sandi-baru-123',
        ]));

        foreach ([$phone, $laptop] as $session) {
            $this->expectException(UnauthorizedException::class, static function () use ($auth, $session): void {
                $auth->authenticateRememberToken($session);
            });
        }
    }

    private function statusChangeWithoutPasswordKeepsSessions(): void
    {
        [$pdo, $auth] = $this->auth();
        $this->insertUser($pdo, 2, 'affiliate_admin', 'marketing@example.test', 'active');
        $session = $this->login($auth, 'marketing@example.test');

        $this->affiliates($pdo)->updateManaged(['id' => 1, 'role' => 'seller'], 10, $this->payload(['phone_number' => '0800 0000 0311']));

        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM user_auth_tokens WHERE revoked_at IS NOT NULL')->fetchColumn(), 'An edit without a new password must not sign the marketing out.');
        $this->assertSame(2, (int) $auth->authenticateRememberToken($session)['user']['id']);
    }

    private function deactivatedMarketingIsToldTheShowroomDidIt(): void
    {
        [$pdo, $auth] = $this->auth();
        $this->insertUser($pdo, 2, 'affiliate_admin', 'marketing@example.test', 'suspended');
        $this->insertUser($pdo, 3, 'buyer', 'pembeli@example.test', 'suspended');

        $this->assertSame('Akun marketing Anda dinonaktifkan oleh showroom. Hubungi pemilik showroom.', $this->loginRefusal($auth, 'marketing@example.test'));
        $this->assertSame('Akun Anda sedang disuspended.', $this->loginRefusal($auth, 'pembeli@example.test'), 'Other roles keep their message.');
    }

    private function loginRefusal(AuthService $auth, string $email): string
    {
        try {
            $auth->login(['email' => $email, 'password' => 'sandi-lama']);
        } catch (ForbiddenException $exception) {
            return $exception->getMessage();
        }

        return '(login was not refused)';
    }

    private function login(AuthService $auth, string $email): string
    {
        return (string) $auth->login(['email' => $email, 'password' => 'sandi-lama'])['remember_token']['value'];
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Marketing Uji',
            'email' => 'marketing@example.test',
            'phone_number' => '0800 0000 0301',
            'referral_code' => 'uji-kode',
            'status' => 'active',
        ], $overrides);
    }

    private function insertUser(PDO $pdo, int $id, string $role, string $email, string $status): void
    {
        $stmt = $pdo->prepare(
            "INSERT INTO users (id, role, name, email, password_hash, account_status, is_approved)
             VALUES (:id, :role, 'Uji', :email, :password_hash, :status, 1)"
        );
        $stmt->execute([
            'id' => $id,
            'role' => $role,
            'email' => $email,
            'password_hash' => password_hash('sandi-lama', PASSWORD_BCRYPT, ['cost' => 4]),
            'status' => $status,
        ]);
    }

    private function auth(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, role TEXT, name TEXT, phone_number TEXT, email TEXT, buyer_username TEXT, password_hash TEXT, address TEXT, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, provider_user_id TEXT, provider_email TEXT, provider_name TEXT, avatar_url TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE user_auth_tokens (id INTEGER PRIMARY KEY, user_id INTEGER, showroom_id INTEGER NULL, selector TEXT, hashed_validator TEXT, expires_at TEXT, last_used_at TEXT, revoked_at TEXT, created_at TEXT, updated_at TEXT)');

        return [$pdo, new AuthService($pdo, new AuthUserRepository($pdo), new AuthTokenRepository($pdo), new ShowroomRepository($pdo))];
    }

    /** Marketing #10 (user #2) milik seller #1; repositori palsu, token asli. */
    private function affiliates(PDO $pdo): AffiliateService
    {
        $repository = new class($pdo) extends AffiliateRepository {
            public function findById(int $id): ?array
            {
                return [
                    'id' => 10,
                    'user_id' => 2,
                    'seller_user_id' => 1,
                    'referral_code' => 'uji-kode',
                    'commission_type' => 'flat',
                    'commission_percent' => 0,
                    'commission_flat' => 0,
                    'total_clicks' => 0,
                    'total_transactions' => 0,
                    'total_commission' => 0,
                    'status' => 'active',
                    'created_at' => '2026-12-15 10:00:00',
                    'updated_at' => null,
                    'user_name' => 'Marketing Uji',
                    'user_email' => 'marketing@example.test',
                    'user_role' => 'affiliate_admin',
                    'user_phone_number' => '0800 0000 0301',
                ];
            }

            public function referralCodeExists(string $referralCode, ?int $ignoreAffiliateId = null): bool
            {
                return false;
            }

            public function referralCodeTakenInShowroom(int $sellerUserId, string $referralCode, ?int $ignoreAffiliateId = null): bool
            {
                return false;
            }

            public function emailExists(string $email, ?int $ignoreUserId = null): bool
            {
                return false;
            }

            public function updateAffiliateUser(int $userId, array $data): void
            {
            }

            public function updateSettings(int $affiliateId, array $data): void
            {
            }
        };

        return new AffiliateService(
            $pdo,
            $repository,
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo),
            null,
            null,
            new AuthTokenRepository($pdo)
        );
    }
}
