<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Request;
use App\Core\Response;
use App\Modules\Auth\Middleware\AuthenticatedUserMiddleware;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Auth\Services\AuthSessionService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\SellerRegistration;
use PDO;
use Tests\TestCase;

/**
 * Pemilik showroom yang belum pernah membayar paket hanya boleh
 * menyelesaikan pendaftaran: server menolak dasbor dan data showroom lain.
 */
class SellerRegistrationGateTest extends TestCase
{
    public function run(): void
    {
        $this->onlyRegistrationRequestsAreAllowed();
        $this->registrationCompleteFollowsApprovalAndFirstPayment();
        $this->middlewareRefusesDashboardRequestsUntilPaid();
    }

    private function onlyRegistrationRequestsAreAllowed(): void
    {
        foreach ([
            ['GET', '/api/showrooms/me'], ['PATCH', '/api/showrooms/me'],
            ['POST', '/api/showrooms/me/subscription/proof'], ['POST', '/api/showrooms/me/subscription/midtrans/charge'],
            ['GET', '/api/showrooms/me/subscription/history'], ['GET', '/api/showrooms/mine'],
            ['GET', '/api/showrooms/12/mine'], ['PATCH', '/api/showrooms/12/mine'],
            ['POST', '/api/showrooms/12/mine/subscription/proof'], ['GET', '/api/showrooms/12/subscription/proof'],
            ['GET', '/api/showrooms/me?fresh=1'], ['GET', '/api/users/me'], ['POST', '/api/profile/logout'],
        ] as [$method, $path]) {
            $this->assertTrue(SellerRegistration::allowsIncompleteRequest($method, $path), "$method $path is needed to finish registering.");
        }

        foreach ([
            ['GET', '/api/seller/cars'], ['POST', '/api/seller/cars'], ['GET', '/api/transactions'],
            ['GET', '/api/seller/affiliates'], ['GET', '/api/notifications/snapshot'],
            ['POST', '/api/showrooms/12/mine/custom-domain'], ['POST', '/api/showrooms/me/branding-logo'],
            ['POST', '/api/showrooms'], ['DELETE', '/api/showrooms/me'], ['GET', '/api/showrooms/12'],
            ['PATCH', '/api/users/me'], ['GET', '/api/profile'],
        ] as [$method, $path]) {
            $this->assertTrue(! SellerRegistration::allowsIncompleteRequest($method, $path), "$method $path stays closed.");
        }
    }

    private function registrationCompleteFollowsApprovalAndFirstPayment(): void
    {
        [$pdo, $auth] = $this->services();

        $this->assertSame(false, $auth->serializeUser($this->user($pdo, 1, 0))['registration_complete'], 'Not approved.');

        $approved = $this->user($pdo, 2, 1);
        $this->assertSame(false, $auth->serializeUser($approved)['registration_complete'], 'Approved, never paid.');

        $this->showroom($pdo, 20, 2, 'rejected');
        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, status) VALUES (20, 'rejected')");
        $this->assertSame(false, $auth->serializeUser($approved)['registration_complete'], 'A rejected proof is not a payment.');

        $pdo->exec("INSERT INTO showroom_subscription_payments (showroom_id, status) VALUES (20, 'paid')");
        $this->assertSame(true, $auth->serializeUser($approved)['registration_complete'], 'Paid once, then changed plan: still complete.');

        $paidNow = $this->user($pdo, 3, 1);
        $this->showroom($pdo, 30, 3, 'paid');
        $this->assertSame(true, $auth->serializeUser($paidNow)['registration_complete']);

        $buyer = ['id' => 9, 'role' => 'buyer', 'is_approved' => 1];
        $this->assertTrue(! array_key_exists('registration_complete', $auth->serializeUser($buyer)), 'Only showroom owners carry the flag.');
    }

    private function middlewareRefusesDashboardRequestsUntilPaid(): void
    {
        $incomplete = ['id' => 5, 'role' => 'seller', 'registration_complete' => false];
        $complete = ['id' => 6, 'role' => 'seller', 'registration_complete' => true];

        $this->expectException(ForbiddenException::class, function () use ($incomplete): void {
            $this->handle($incomplete, 'GET', '/api/seller/cars');
        });
        $this->assertSame(200, $this->handle($incomplete, 'GET', '/api/showrooms/me')->statusCode());
        $this->assertSame(200, $this->handle($complete, 'GET', '/api/seller/cars')->statusCode());
        $this->assertSame(200, $this->handle(['id' => 7, 'role' => 'buyer'], 'GET', '/api/transactions')->statusCode());
    }

    private function handle(array $user, string $method, string $path): Response
    {
        $sessions = new class ($user) extends AuthSessionService {
            private array $sessionUser;

            public function __construct(array $user)
            {
                $this->sessionUser = $user;
            }

            public function authenticate(?string $rememberToken, ?string $impersonationToken = null): array
            {
                return ['user' => $this->sessionUser, 'actor' => $this->sessionUser, 'impersonation' => null];
            }
        };
        $request = new Request($method, $path, $path, [], [], [], [], ['remember_me' => 'sel:val']);

        return (new AuthenticatedUserMiddleware($sessions))->handle($request, static fn (): Response => new Response("ok", 200));
    }

    private function user(PDO $pdo, int $id, int $approved): array
    {
        $pdo->prepare("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (:id, 'seller', 'Uji', :email, 'active', :approved)")
            ->execute(['id' => $id, 'email' => "pemilik{$id}@uji.test", 'approved' => $approved]);

        return ['id' => $id, 'role' => 'seller', 'is_approved' => $approved];
    }

    private function showroom(PDO $pdo, int $id, int $userId, string $status): void
    {
        $pdo->prepare('INSERT INTO showrooms (id, user_id, subscription_payment_status) VALUES (:id, :user_id, :status)')
            ->execute(['id' => $id, 'user_id' => $userId, 'status' => $status]);
    }

    /**
     * @return array{0: PDO, 1: AuthService}
     */
    private function services(): array
    {
        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, role TEXT, name TEXT, phone_number TEXT, email TEXT, buyer_username TEXT, password_hash TEXT, address TEXT, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, subscription_payment_status TEXT, subscription_confirmed_at TEXT, deleted_at TEXT)');
        $pdo->exec('CREATE TABLE showroom_subscription_payments (id INTEGER PRIMARY KEY, showroom_id INTEGER, status TEXT)');

        return [$pdo, new AuthService($pdo, new AuthUserRepository($pdo), new AuthTokenRepository($pdo), new ShowroomRepository($pdo))];
    }
}
