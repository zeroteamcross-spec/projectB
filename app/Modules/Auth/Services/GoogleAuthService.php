<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

use App\Core\Auth\AuthCookie;
use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\UnauthorizedException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\GoogleAuthRepository;
use App\Modules\Showrooms\Services\SystemRouteSlugRegistry;
use App\Modules\Auth\Repositories\GoogleOAuthSessionRepository;
use App\Modules\Auth\Support\BuyerOriginShowroom;
use App\Modules\Partners\Services\PartnerService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use DateInterval;
use DateTimeImmutable;
use PDO;
use PDOException;
use RuntimeException;
use Throwable;

class GoogleAuthService
{
    private const PROVIDER = 'google';

    /** Halaman formulir data diri Mitra Carlynk sesudah Google. */
    public const PARTNER_SIGNUP_PATH = '/mitra/daftar';

    private const PARTNER_SIGNUP_TOKEN = 'partner_signup';

    private PDO $pdo;

    private GoogleAuthRepository $repository;

    private AuthTokenRepository $tokens;

    private GoogleOAuthSessionRepository $oauthSessions;

    private ShowroomRepository $showrooms;

    private ?EmailVerificationService $emailVerification;

    private ?PartnerService $partners;

    public function __construct(
        PDO $pdo,
        GoogleAuthRepository $repository,
        AuthTokenRepository $tokens,
        GoogleOAuthSessionRepository $oauthSessions,
        ShowroomRepository $showrooms,
        ?EmailVerificationService $emailVerification = null,
        ?PartnerService $partners = null
    )
    {
        $this->pdo = $pdo;
        $this->repository = $repository;
        $this->tokens = $tokens;
        $this->oauthSessions = $oauthSessions;
        $this->showrooms = $showrooms;
        $this->emailVerification = $emailVerification;
        $this->partners = $partners;
    }

    public function status(?string $completionToken = null): array
    {
        return [
            'enabled' => $this->isEnabled(),
            'configured' => $this->isConfigured(),
            'missing_config' => $this->missingConfig(),
            'roles' => [
                'buyer' => ['enabled' => true, 'auto_register' => true],
                'admin' => [
                    'enabled' => false,
                    'auto_register' => false,
                    'message' => 'Admin tetap menggunakan login user/password untuk saat ini.',
                ],
                // Hanya untuk akun showroom yang sudah terdaftar; showroom baru
                // tetap mendaftar lewat Daftar Showroom (lihat resolveUser()).
                'seller' => ['enabled' => true, 'auto_register' => false],
                // Sama seperti showroom: hanya akun marketing yang sudah dibuat
                // showroom-nya. Email lain dijawab "Akun tidak aktif".
                'affiliate' => ['enabled' => true, 'auto_register' => false],
                // Mitra Carlynk mendaftar sendiri lewat Google di host Mitra,
                // tanpa persetujuan admin. Akunnya baru dibuat setelah formulir
                // data diri dikirim (completePartnerSignup()).
                'partner' => ['enabled' => true, 'auto_register' => true],
            ],
            'completion' => $this->completionContext($completionToken),
        ];
    }

    public function redirectForHost(string $host, ?string $next = null, ?string $showroomSlug = null): array
    {
        $context = $this->contextForHost($host);

        if (! (bool) ($context['google_enabled'] ?? false)) {
            throw new ForbiddenException('Google Login tidak tersedia untuk domain ini.');
        }

        // The role always comes from the host. It is returned so a page can
        // refuse to start a login for another role, e.g. the Mitra page
        // opened on carlynk.id would otherwise sign the visitor in as a buyer.
        if (($context['custom_domain'] ?? false) === true) {
            return ['role' => (string) $context['role']] + $this->brokerRedirect($context, $next);
        }

        return ['role' => (string) $context['role']] + $this->redirect(
            (string) $context['role'],
            $this->redirectUriForHost((string) $context['host']),
            (string) $context['host'],
            $next,
            $showroomSlug
        );
    }

    /**
     * Starts the central OAuth flow for an active custom showroom domain.
     * The browser receives an opaque ticket, while the database keeps only
     * its SHA-256 hash and the original showroom host.
     */
    private function brokerRedirect(array $context, ?string $next): array
    {
        if (! $this->brokerEnabled()) {
            throw new ForbiddenException('Google Login custom domain belum diaktifkan.');
        }

        $this->ensureEnabled();
        $state = bin2hex(random_bytes(32));
        $ttlMinutes = max(1, (int) config('google.auth.broker.state_ttl_minutes', 15));
        $expiresTimestamp = time() + ($ttlMinutes * 60);
        $expiresAt = date('Y-m-d H:i:s', $expiresTimestamp);
        $nextPath = $this->safeNextPath($next);

        $this->oauthSessions->create([
            'state_hash' => hash('sha256', $state),
            'source_host' => (string) $context['host'],
            'role' => (string) $context['role'],
            'showroom_id' => isset($context['showroom_id']) ? (int) $context['showroom_id'] : null,
            'next_path' => $nextPath,
            'redirect_uri' => $this->brokerCallbackUri(),
            'expires_at' => $expiresAt,
        ]);

        return [
            'auth_url' => $this->brokerStartUri() . '?' . http_build_query([
                'ticket' => $state,
            ]),
            'state' => $state,
            'state_expires_at' => date('c', $expiresTimestamp),
            'set_state_cookie' => false,
        ];
    }

    public function isBrokerHost(string $host): bool
    {
        return $this->normalizeHost($host) !== ''
            && hash_equals($this->brokerHost(), $this->normalizeHost($host));
    }

    /**
     * Custom showroom domains cannot use the shared .carlynk.id cookie
     * domain. Their browser must receive a host-only cookie instead.
     */
    public function usesHostOnlyAuthCookie(string $host): bool
    {
        try {
            return ($this->contextForHost($host)['custom_domain'] ?? false) === true;
        } catch (Throwable $exception) {
            return false;
        }
    }

    public function brokerStart(string $ticket, string $host): array
    {
        $this->ensureBrokerRequest($host);
        $this->ensureEnabled();

        $session = $this->oauthSessions->findPendingByState($ticket);

        if (! $session) {
            throw new UnauthorizedException('Sesi Google custom domain tidak valid atau sudah kedaluwarsa.');
        }

        return [
            'state' => $ticket,
            'auth_url' => $this->authorizationUrl(
                (string) $session['redirect_uri'],
                $ticket
            ),
            'state_expires_at' => date('c', strtotime((string) $session['expires_at'])),
        ];
    }

    public function redirect(string $role, ?string $redirectUri = null, ?string $host = null, ?string $next = null, ?string $showroomSlug = null): array
    {
        $role = $this->normalizeRole($role);
        $this->ensureEnabled();

        $statePayload = [
            'type' => 'google_oauth_state',
            'role' => $role,
            'host' => $host,
            'redirect_uri' => $redirectUri ?? $this->redirectUri(),
            'nonce' => bin2hex(random_bytes(16)),
            'iat' => time(),
            'exp' => time() + ((int) config('google.auth.state_cookie.ttl_minutes', 15) * 60),
        ];

        $nextPath = $this->safeNextPath($next);

        if ($nextPath !== null) {
            $statePayload['next'] = $nextPath;
        }

        // Only buyers are "customers of" a showroom. A bogus or unknown slug
        // is simply dropped here rather than failing the whole login attempt.
        if ($role === 'buyer' && $showroomSlug !== null && $showroomSlug !== '') {
            $showroomId = $this->repository->findShowroomIdBySlug($this->normalizeShowroomSlug($showroomSlug));

            if ($showroomId !== null) {
                $statePayload['showroom_id'] = $showroomId;
            }
        }

        $state = $this->signedToken($statePayload);

        return [
            'auth_url' => $this->authorizationUrl(
                $redirectUri ?? $this->redirectUri(),
                $state
            ),
            'state' => $state,
            'state_expires_at' => date('c', time() + ((int) config('google.auth.state_cookie.ttl_minutes', 15) * 60)),
            'set_state_cookie' => true,
        ];
    }

    /**
     * Completes the OAuth callback on auth.carlynk.id and creates the short
     * lived one-time handoff that will be consumed by the showroom host.
     */
    public function brokerCallback(string $code, string $state, ?string $cookieState, string $host): array
    {
        $this->ensureBrokerRequest($host);
        $this->ensureEnabled();

        if (! is_string($cookieState) || $cookieState === '' || ! hash_equals($cookieState, $state)) {
            throw new UnauthorizedException('State Google tidak valid.');
        }

        $session = $this->oauthSessions->findPendingByState($state);

        if (! $session) {
            throw new UnauthorizedException('Sesi Google custom domain tidak valid atau sudah kedaluwarsa.');
        }

        $role = $this->normalizeRole((string) $session['role']);
        $profile = $this->fetchProfile($code, (string) $session['redirect_uri']);
        $resolved = $this->resolveUser($role, $profile, ! empty($session['showroom_id']));
        $user = $resolved['user'];

        // Domain kustom hanya untuk pembeli; pendaftaran Mitra tidak lewat sini.
        if ($user === null) {
            throw new ForbiddenException('Pendaftaran Mitra Carlynk hanya lewat halaman Mitra.');
        }

        if ($role === 'buyer' && ! empty($session['showroom_id'])) {
            $this->repository->setHomeShowroomId((int) $user['id'], (int) $session['showroom_id']);
        }

        $completionCookie = null;
        if ($this->profileCompletionRequired($user)) {
            $redirectPath = '/google-login/complete?status=completion_required&role=' . $this->slugForRole($role);
            $completionCookie = $this->completionCookie((int) $user['id'], $role);
        } elseif (! $this->canAuthenticate($user)) {
            $redirectPath = '/google-login/complete?status=pending_approval&role=' . $this->slugForRole($role);
        } else {
            $redirectPath = $this->safeNextPath($session['next_path'] ?? null) ?? $this->homeForRole($role);
        }

        $handoff = bin2hex(random_bytes(32));
        $handoffTtl = max(15, (int) config('google.auth.broker.handoff_ttl_seconds', 90));
        $handoffExpiresAt = date('Y-m-d H:i:s', time() + $handoffTtl);

        if (! $this->oauthSessions->authorize(
            (int) $session['id'],
            hash('sha256', $handoff),
            (int) $user['id'],
            $completionCookie,
            $redirectPath,
            $handoffExpiresAt
        )) {
            throw new UnauthorizedException('Sesi Google sudah diproses. Silakan mulai login lagi.');
        }

        return [
            'consume_url' => $this->sourceUrl(
                (string) $session['source_host'],
                '/api/auth/google/consume?' . http_build_query(['token' => $handoff])
            ),
            'state' => $state,
        ];
    }

    public function consumeHandoff(string $handoff, string $host): array
    {
        $this->ensureEnabled();
        $session = $this->oauthSessions->findAuthorizedByHandoff($handoff);

        if (! $session) {
            throw new UnauthorizedException('Tautan login Google sudah digunakan atau kedaluwarsa.');
        }

        $actualHost = $this->normalizeHost($host);
        $sourceHost = $this->normalizeHost((string) $session['source_host']);

        if ($actualHost === '' || $sourceHost === '' || ! hash_equals($sourceHost, $actualHost)) {
            throw new UnauthorizedException('Tautan login Google bukan untuk domain ini.');
        }

        $context = $this->contextForHost($actualHost);
        if (($context['custom_domain'] ?? false) !== true) {
            throw new UnauthorizedException('Domain showroom custom tidak aktif.');
        }

        $redirectPath = $this->safeNextPath($session['redirect_path'] ?? null) ?? '/';
        $rememberToken = null;

        try {
            $this->pdo->beginTransaction();

            if (! $this->oauthSessions->consume((int) $session['id'], $handoff, date('Y-m-d H:i:s'))) {
                throw new UnauthorizedException('Tautan login Google sudah digunakan.');
            }

            $user = $this->repository->findUserById((int) $session['user_id']);
            if (! $user) {
                throw new UnauthorizedException('Akun Google tidak lagi tersedia.');
            }

            if (($session['completion_cookie'] ?? '') === '' && $this->canAuthenticate($user)) {
                $rememberToken = $this->issueRememberToken(
                    (int) $user['id'],
                    $this->buyerSessionShowroomId($user, ! empty($session['showroom_id']) ? (int) $session['showroom_id'] : null)
                );
            }

            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return [
            'redirect_url' => $this->sourceUrl($sourceHost, $redirectPath),
            'completion_cookie' => ($session['completion_cookie'] ?? '') !== ''
                ? (string) $session['completion_cookie']
                : null,
            'remember_token' => $rememberToken,
        ];
    }

    /**
     * Tujuan setelah login Google gagal di host ini. Login Marketing
     * menampilkan kegagalannya di halamannya sendiri (popup untuk akun tidak
     * aktif); peran lain memakai /google-login/complete.
     *
     * @param array<string, string> $query message dan, bila ada, reason
     */
    public function loginFailurePath(string $host, array $query): string
    {
        try {
            $role = $this->contextForHost($host)['role'] ?? null;
        } catch (Throwable $exception) {
            $role = null;
        }

        if ($role === 'affiliate_admin') {
            return '/login/affiliate?' . http_build_query(['google' => 'error'] + $query);
        }

        // Login Mitra Carlynk juga menampilkan kegagalannya di halamannya sendiri.
        if ($role === PartnerService::ROLE) {
            return '/login/mitra?' . http_build_query(['google' => 'error'] + $query);
        }

        return '/google-login/complete?' . http_build_query(['status' => 'error'] + $query);
    }

    public function brokerFailureLocation(string $state, string $message): string
    {
        $session = $this->oauthSessions->findByState($state);
        $path = '/google-login/complete?' . http_build_query([
            'status' => 'error',
            'message' => $message,
        ]);

        if (! $session || trim((string) ($session['source_host'] ?? '')) === '') {
            return $path;
        }

        return $this->sourceUrl((string) $session['source_host'], $path);
    }

    public function callback(string $code, string $state, ?string $cookieState, string $host = ''): array
    {
        $this->ensureEnabled();
        $statePayload = $this->validateState($state, $cookieState);
        $this->ensureStateHostMatches($statePayload, $host);
        $role = (string) $statePayload['role'];
        $profile = $this->fetchProfile($code, (string) ($statePayload['redirect_uri'] ?? $this->redirectUri()));
        $resolved = $this->resolveUser($role, $profile, isset($statePayload['showroom_id']));
        $user = $resolved['user'];

        // Mitra Carlynk baru: belum ada akun. Data Google dibawa cookie
        // pendaftaran (bertanda tangan) ke formulir data diri.
        if ($user === null) {
            return [
                'redirect_path' => self::PARTNER_SIGNUP_PATH,
                'completion_cookie' => null,
                'partner_signup_cookie' => $this->partnerSignupToken($resolved['profile']),
                'remember_token' => null,
            ];
        }

        if ($this->profileCompletionRequired($user)) {
            return [
                'redirect_path' => '/google-login/complete?status=completion_required&role=' . $this->slugForRole($role),
                'completion_cookie' => $this->completionCookie((int) $user['id'], $role),
                'remember_token' => null,
            ];
        }

        if (! $this->canAuthenticate($user)) {
            // Seller hanya tertahan di sini bila akunnya disuspend: tolak
            // dengan pesan yang sama seperti login password, bukan halaman
            // "menunggu approval".
            if (($user['role'] ?? null) === 'seller') {
                throw new ForbiddenException('Akun Anda sedang disuspended.');
            }

            return [
                'redirect_path' => '/google-login/complete?status=pending_approval&role=' . $this->slugForRole($role),
                'completion_cookie' => null,
                'remember_token' => null,
            ];
        }

        if ($role === 'buyer' && isset($statePayload['showroom_id'])) {
            $this->repository->setHomeShowroomId((int) $user['id'], (int) $statePayload['showroom_id']);
        }

        return [
            'redirect_path' => (isset($statePayload['next']) && is_string($statePayload['next']) && $statePayload['next'] !== '')
                ? $statePayload['next']
                : $this->homeForRole($role),
            'completion_cookie' => null,
            'remember_token' => $this->issueRememberToken(
                (int) $user['id'],
                $this->buyerSessionShowroomId($user, isset($statePayload['showroom_id']) ? (int) $statePayload['showroom_id'] : null)
            ),
        ];
    }

    public function completeProfile(?string $completionToken, array $data): array
    {
        $this->ensureEnabled();
        $payload = $this->validateSignedToken($completionToken, 'google_profile_completion');
        $user = $this->repository->findUserById((int) $payload['user_id']);

        if (! $user) {
            throw new UnauthorizedException('Sesi completion Google tidak valid.');
        }

        if (($user['role'] ?? null) !== 'seller') {
            throw new ForbiddenException('Completion Google hanya tersedia untuk seller.');
        }

        $validated = $this->validateSellerCompletion($data);

        try {
            $this->pdo->beginTransaction();
            $this->repository->updateUserCompletion((int) $user['id'], [
                'name' => $validated['name'],
                'phone_number' => $validated['whatsapp'],
            ]);
            $existingShowroom = $this->repository->findShowroomByUserId((int) $user['id']);
            $this->repository->upsertShowroom((int) $user['id'], [
                'slug' => $this->generateShowroomSlug(
                    $validated['showroom_name'],
                    $existingShowroom ? (int) $existingShowroom['id'] : null
                ),
                'name' => $validated['showroom_name'],
                'address' => $validated['showroom_address'] ?? null,
                'phone_number' => $validated['whatsapp'],
            ]);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        $user = $this->repository->findUserById((int) $user['id']);
        $canAuthenticate = $user && $this->canAuthenticate($user);

        $isApproved = (int) ($user['is_approved'] ?? 0) === 1;

        return [
            'user' => $canAuthenticate ? $this->serializeUser($user) : null,
            'remember_token' => $canAuthenticate ? $this->issueRememberToken((int) $user['id']) : null,
            'profile_completion_required' => false,
            'login_available' => $canAuthenticate,
            'next' => [
                'status' => $isApproved ? 'ready' : 'pending_approval',
                'target' => $isApproved ? $this->homeForRole((string) $user['role']) : '/google-login/complete?status=pending_approval&role=' . $this->slugForRole((string) $user['role']),
                'message' => $isApproved
                    ? 'Profil seller Google lengkap.'
                    : 'Profil seller lengkap, sedang menunggu approval admin.',
            ],
        ];
    }

    public function completionContext(?string $completionToken): ?array
    {
        if (! is_string($completionToken) || $completionToken === '') {
            return null;
        }

        try {
            $payload = $this->validateSignedToken($completionToken, 'google_profile_completion');
            $user = $this->repository->findUserById((int) $payload['user_id']);

            if (! $user) {
                return null;
            }

            $showroom = $this->repository->findShowroomByUserId((int) $user['id']);

            return [
                'required' => $this->profileCompletionRequired($user),
                'role' => $user['role'],
                'role_slug' => $this->slugForRole((string) $user['role']),
                'user' => [
                    'name' => $user['name'] ?? '',
                    'email' => $user['email'] ?? '',
                    'phone_number' => $user['phone_number'] ?? '',
                ],
                'showroom' => $showroom ? [
                    'name' => $showroom['name'] ?? '',
                    'address' => $showroom['address'] ?? '',
                    'phone_number' => $showroom['phone_number'] ?? '',
                ] : null,
            ];
        } catch (Throwable $exception) {
            return null;
        }
    }

    /**
     * Data Google dari cookie pendaftaran Mitra, untuk formulir data diri;
     * null bila cookie tidak ada, rusak, kedaluwarsa, atau akun Google-nya
     * sudah terdaftar (formulir tidak perlu tampil lagi).
     *
     * @return array{email: string, name: string}|null
     */
    public function partnerSignupContext(?string $token): ?array
    {
        try {
            $profile = $this->partnerSignupProfile($token);
        } catch (Throwable $exception) {
            return null;
        }

        if ($this->repository->findIdentity(self::PROVIDER, $profile['provider_user_id'])) {
            return null;
        }

        return [
            'email' => $profile['provider_email'],
            'name' => $profile['provider_name'],
        ];
    }

    /**
     * Formulir data diri Mitra Carlynk sesudah Google: membuat akun Mitra
     * (users.role = 'partner', langsung aktif tanpa persetujuan admin), menyambungkan
     * akun Google-nya, dan menyimpan data diri serta rekeningnya, dalam satu
     * transaksi. Mitra langsung masuk.
     *
     * Akun Google atau email yang selama formulir diisi ternyata sudah punya
     * akun diperlakukan seperti login Google biasa (resolveUser()): akun
     * Mitra langsung masuk, akun peran lain ditolak.
     */
    public function completePartnerSignup(?string $token, array $data): array
    {
        $this->ensureEnabled();

        if ($this->partners === null) {
            throw new RuntimeException('Layanan Mitra Carlynk belum tersedia.');
        }

        try {
            $profile = $this->partnerSignupProfile($token);
        } catch (UnauthorizedException $exception) {
            throw new UnauthorizedException('Sesi pendaftaran Mitra sudah berakhir. Masuk dengan Google lagi untuk melanjutkan.');
        }

        return $this->signUpPartner($profile, $data);
    }

    /**
     * @param array $profile data Google yang sudah diperiksa (partnerSignupProfile())
     * @param array $data    isian formulir data diri
     */
    private function signUpPartner(array $profile, array $data): array
    {
        $resolved = $this->resolveUser(PartnerService::ROLE, $profile);

        if ($resolved['user'] !== null) {
            return $this->partnerSignedIn($resolved['user']);
        }

        $validated = $this->partners->validateSignup($data);
        $now = date('Y-m-d H:i:s');

        try {
            $this->pdo->beginTransaction();
            $userId = $this->repository->createUser([
                'role' => PartnerService::ROLE,
                'name' => $validated['full_name'],
                'phone_number' => $validated['phone_number'],
                'email' => $profile['provider_email'],
                'password_hash' => password_hash(bin2hex(random_bytes(32)), PASSWORD_DEFAULT),
                'address' => null,
                'account_status' => 'active',
                'is_approved' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $this->repository->upsertIdentity($userId, $profile);
            $this->partners->create($userId, $validated, $now);
            $this->pdo->commit();
        } catch (PDOException $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            // Email yang sama baru saja dipakai akun lain (mis. akun yang
            // sudah dihapus tetap memegang emailnya).
            if ($this->emailTaken($profile['provider_email'])) {
                throw $this->partnerEmailTaken();
            }

            throw $exception;
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        $user = $this->repository->findUserById($userId);

        if (! $user) {
            throw new RuntimeException('Akun Mitra gagal dibuat.');
        }

        return $this->partnerSignedIn($user);
    }

    public function partnerSignupCookieHeader(string $token): string
    {
        // Host-only: hanya host Mitra yang membaca cookie ini.
        return $this->cookieHeader(
            (string) config('google.auth.partner_signup_cookie.name', 'partner_signup'),
            $token,
            time() + ((int) config('google.auth.partner_signup_cookie.ttl_minutes', 60) * 60),
            (bool) config('google.auth.partner_signup_cookie.secure', false),
            (string) config('google.auth.partner_signup_cookie.same_site', 'Lax'),
            ''
        );
    }

    public function stateCookieHeader(string $state): string
    {
        return $this->cookieHeader(
            (string) config('google.auth.state_cookie.name', 'google_oauth_state'),
            $state,
            time() + ((int) config('google.auth.state_cookie.ttl_minutes', 15) * 60),
            (bool) config('google.auth.state_cookie.secure', false),
            (string) config('google.auth.state_cookie.same_site', 'Lax')
        );
    }

    public function expiredStateCookieHeader(): string
    {
        return AuthCookie::expiredHeader(
            (string) config('google.auth.state_cookie.name', 'google_oauth_state'),
            (bool) config('google.auth.state_cookie.secure', false),
            (string) config('google.auth.state_cookie.same_site', 'Lax')
        );
    }

    public function completionCookieHeader(string $token, ?string $domain = null): string
    {
        return $this->cookieHeader(
            (string) config('google.auth.completion_cookie.name', 'google_profile_completion'),
            $token,
            time() + ((int) config('google.auth.completion_cookie.ttl_minutes', 60) * 60),
            (bool) config('google.auth.completion_cookie.secure', false),
            (string) config('google.auth.completion_cookie.same_site', 'Lax'),
            $domain
        );
    }

    public function expiredCompletionCookieHeader(?string $domain = null): string
    {
        return $this->cookieHeader(
            (string) config('google.auth.completion_cookie.name', 'google_profile_completion'),
            '',
            1,
            (bool) config('google.auth.completion_cookie.secure', false),
            (string) config('google.auth.completion_cookie.same_site', 'Lax'),
            $domain
        );
    }

    public function rememberCookieHeader(array $token, ?string $domain = null): string
    {
        return $this->cookieHeader(
            (string) config('auth.remember_cookie.name', 'remember_me'),
            $token['value'],
            strtotime($token['expires_at']) ?: time(),
            (bool) config('auth.remember_cookie.secure', false),
            (string) config('auth.remember_cookie.same_site', 'Strict'),
            $domain
        );
    }

    /**
     * @param bool $buyerOpenedShowroom pembeli masuk dari showroom yang ada
     *   (showroom_id di state/sesi Google). Tanpa itu pembeli hanya boleh
     *   masuk ke akun yang sudah punya showroom (BuyerOriginShowroom).
     */
    private function resolveUser(string $role, array $profile, bool $buyerOpenedShowroom = false): array
    {
        $identity = $this->repository->findIdentity(self::PROVIDER, $profile['provider_user_id']);

        if ($identity) {
            $user = $this->repository->findUserById((int) $identity['user_id']);

            if (! $user) {
                if ($role === 'affiliate_admin') {
                    throw $this->marketingAccountInactive();
                }

                throw new UnauthorizedException('Akun Google tidak terhubung ke user aktif.');
            }

            $this->ensureRoleMatches($user, $role);
            $this->ensureMarketingCanSignIn($user);
            $this->ensureBuyerHasShowroom($user, $buyerOpenedShowroom);
            $this->repository->upsertIdentity((int) $user['id'], $profile);

            return ['user' => $user, 'is_new' => false];
        }

        $existing = $this->repository->findUserByEmail((string) $profile['provider_email']);

        // Pendaftaran showroom yang emailnya belum dikonfirmasi tidak
        // disambungkan ke Google: passwordnya dibuat oleh siapa pun yang
        // mendaftar, belum tentu pemilik email ini. Lewat 24 jam (dan belum
        // membayar) pendaftaran itu dihapus dan email ini bebas dipakai lagi.
        if ($existing && EmailVerificationService::isPending($existing)) {
            $released = $this->emailVerification !== null
                && $this->emailVerification->releaseStaleRegistrationForEmail((string) $existing['email']);

            if (! $released) {
                throw new ForbiddenException(
                    'Email ini sedang menunggu konfirmasi pendaftaran showroom. Masuk dengan email dan password '
                    . 'pendaftaran itu lalu masukkan kode dari email, atau daftar lagi setelah batas 24 jam lewat.'
                );
            }

            $existing = null;
        }

        if ($existing) {
            $this->ensureRoleMatches($existing, $role);
            $this->ensureMarketingCanSignIn($existing);
            // Sebelum disambungkan ke Google dan sesi lamanya diakhiri, supaya
            // penolakan tidak mengubah apa pun pada akun itu.
            $this->ensureBuyerHasShowroom($existing, $buyerOpenedShowroom);
            $existingIdentity = $this->repository->findIdentityByUserProvider((int) $existing['id'], self::PROVIDER);

            if ($existingIdentity && (string) $existingIdentity['provider_user_id'] !== (string) $profile['provider_user_id']) {
                throw new ForbiddenException('User ini sudah terhubung ke akun Google lain.');
            }

            $this->repository->upsertIdentity((int) $existing['id'], $profile);

            // Email akun lama tidak pernah diverifikasi: siapa pun yang sudah
            // masuk memakai passwordnya harus keluar saat pemilik emailnya datang.
            if (! $existingIdentity && $existing['role'] === 'buyer') {
                $this->tokens->revokeByUserId((int) $existing['id']);
            }

            return ['user' => $existing, 'is_new' => false];
        }

        if ($role === 'admin') {
            throw new ForbiddenException('Akun admin belum terdaftar. Hubungi administrator.');
        }

        // Mitra Carlynk baru: akunnya belum dibuat di sini. Data Google dibawa
        // ke formulir data diri lewat cookie pendaftaran, dan akun baru lahir
        // saat formulir itu dikirim (completePartnerSignup()).
        if ($role === PartnerService::ROLE) {
            return ['user' => null, 'is_new' => true, 'profile' => $profile];
        }

        // Akun marketing hanya dibuat oleh showroom (Seller > Marketing),
        // jadi email yang belum punya akun tidak dibuatkan akun di sini.
        if ($role === 'affiliate_admin') {
            throw $this->marketingAccountInactive();
        }

        // Google hanya untuk masuk ke akun showroom yang sudah ada. Showroom
        // baru mendaftar lewat Daftar Showroom (pilih paket lalu bayar), jadi
        // tidak ada akun showroom yang dibuat dari sini.
        if ($role === 'seller') {
            throw new ForbiddenException(
                'Email Google ini belum terdaftar sebagai showroom. Daftarkan showroom Anda dulu, lalu masuk lagi dengan Google.',
                [],
                ['google_reason' => 'showroom_not_registered']
            );
        }

        // Akun pembeli baru selalu lahir dari showroom yang dibuka; tanpa itu
        // akunnya tidak dibuat.
        if ($role === 'buyer' && ! $buyerOpenedShowroom) {
            throw BuyerOriginShowroom::required();
        }

        return ['user' => $this->autoRegister($role, $profile), 'is_new' => true];
    }

    private function ensureBuyerHasShowroom(array $user, bool $buyerOpenedShowroom): void
    {
        if (($user['role'] ?? null) !== 'buyer' || $buyerOpenedShowroom) {
            return;
        }

        if ($this->repository->findHomeShowroomSlug((int) $user['id']) === null) {
            throw BuyerOriginShowroom::required();
        }
    }

    private function autoRegister(string $role, array $profile): array
    {
        $now = date('Y-m-d H:i:s');
        $status = $role === 'buyer' ? 'active' : 'pending';
        $approved = $role === 'buyer' ? 1 : 0;

        try {
            $this->pdo->beginTransaction();
            $userId = $this->repository->createUser([
                'role' => $role,
                'name' => $profile['provider_name'] ?: $profile['provider_email'],
                'phone_number' => null,
                'email' => $profile['provider_email'],
                'password_hash' => password_hash(bin2hex(random_bytes(32)), PASSWORD_DEFAULT),
                'address' => null,
                'account_status' => $status,
                'is_approved' => $approved,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $this->repository->upsertIdentity($userId, $profile);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return $this->repository->findUserById($userId) ?: [];
    }

    private function fetchProfile(string $code, string $redirectUri): array
    {
        $token = $this->postForm('https://oauth2.googleapis.com/token', [
            'code' => $code,
            'client_id' => $this->clientId(),
            'client_secret' => $this->clientSecret(),
            'redirect_uri' => $redirectUri,
            'grant_type' => 'authorization_code',
        ]);

        $accessToken = (string) ($token['access_token'] ?? '');

        if ($accessToken === '') {
            throw new UnauthorizedException('Google token tidak valid.');
        }

        $profile = $this->getJson('https://www.googleapis.com/oauth2/v3/userinfo', [
            'Authorization: Bearer ' . $accessToken,
        ]);

        $email = strtolower(trim((string) ($profile['email'] ?? '')));
        $sub = trim((string) ($profile['sub'] ?? ''));

        if ($sub === '' || $email === '') {
            throw new UnauthorizedException('Profil Google tidak lengkap.');
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new UnauthorizedException('Email Google tidak valid.');
        }

        if (! $this->isEmailVerified($profile['email_verified'] ?? false)) {
            throw new UnauthorizedException('Email Google belum terverifikasi.');
        }

        $this->ensureAllowedDomain($email);

        return [
            'provider' => self::PROVIDER,
            'provider_user_id' => $sub,
            'provider_email' => $email,
            'provider_name' => trim((string) ($profile['name'] ?? '')),
            'avatar_url' => trim((string) ($profile['picture'] ?? '')) ?: null,
        ];
    }

    private function validateSellerCompletion(array $data): array
    {
        $errors = [];
        $name = trim((string) ($data['name'] ?? ''));
        $whatsapp = trim((string) ($data['whatsapp'] ?? ''));
        $showroomName = trim((string) ($data['showroom_name'] ?? ''));
        $showroomAddress = trim((string) ($data['showroom_address'] ?? ''));

        if ($name === '' || strlen($name) > 200) {
            $errors['name'] = 'Nama wajib diisi dan maksimal 200 karakter.';
        }

        if (! preg_match('/^62[0-9]{8,18}$/', $whatsapp)) {
            $errors['whatsapp'] = 'Nomor WhatsApp wajib format 62 dan hanya angka, contoh 6281234567890.';
        }

        if ($showroomName === '' || strlen($showroomName) > 225) {
            $errors['showroom_name'] = 'Nama showroom wajib diisi dan maksimal 225 karakter.';
        }

        if ($showroomAddress !== '' && strlen($showroomAddress) > 512) {
            $errors['showroom_address'] = 'Alamat showroom maksimal 512 karakter.';
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return [
            'name' => $name,
            'whatsapp' => $whatsapp,
            'showroom_name' => $showroomName,
            'showroom_address' => $showroomAddress !== '' ? $showroomAddress : null,
        ];
    }

    private function profileCompletionRequired(array $user): bool
    {
        if (($user['role'] ?? null) !== 'seller') {
            return false;
        }

        // Hanya akun seller lama yang dibuat dari Google tanpa showroom sama
        // sekali. Showroom yang sudah ada langsung masuk: formulir ini menulis
        // ulang nama dan alamat (slug) showroom, jadi tidak boleh muncul hanya
        // karena nomor WhatsApp-nya tidak berawalan 62.
        return ! $this->repository->findShowroomByUserId((int) $user['id']);
    }

    private function validateState(string $state, ?string $cookieState): array
    {
        if (! is_string($cookieState) || $cookieState === '' || ! hash_equals($cookieState, $state)) {
            throw new UnauthorizedException('State Google tidak valid.');
        }

        $payload = $this->validateSignedToken($state, 'google_oauth_state');
        $payload['role'] = $this->normalizeRole((string) ($payload['role'] ?? ''));

        return $payload;
    }

    private function ensureStateHostMatches(array $statePayload, string $host): void
    {
        $expectedHost = $this->normalizeHost((string) ($statePayload['host'] ?? ''));
        $actualHost = $this->normalizeHost($host);

        if ($expectedHost === '' || $actualHost === '' || ! hash_equals($expectedHost, $actualHost)) {
            throw new UnauthorizedException('Domain Google Login tidak valid.');
        }

        $context = $this->contextForHost($actualHost);

        if (! (bool) ($context['google_enabled'] ?? false)) {
            throw new ForbiddenException('Google Login tidak tersedia untuk domain ini.');
        }

        if ((string) $statePayload['role'] !== (string) $context['role']) {
            throw new ForbiddenException('Role Google Login tidak sesuai domain.');
        }
    }

    private function validateSignedToken(?string $token, string $type): array
    {
        if (! is_string($token) || strpos($token, '.') === false) {
            throw new UnauthorizedException('Token Google tidak valid.');
        }

        [$body, $signature] = explode('.', $token, 2);
        $expected = $this->base64UrlEncode(hash_hmac('sha256', $body, $this->clientSecret(), true));

        if (! hash_equals($expected, $signature)) {
            throw new UnauthorizedException('Token Google tidak valid.');
        }

        $decoded = json_decode($this->base64UrlDecode($body), true);

        if (! is_array($decoded) || ($decoded['type'] ?? null) !== $type) {
            throw new UnauthorizedException('Token Google tidak valid.');
        }

        if ((int) ($decoded['exp'] ?? 0) < time()) {
            throw new UnauthorizedException('Token Google sudah kedaluwarsa.');
        }

        return $decoded;
    }

    private function completionCookie(int $userId, string $role): string
    {
        return $this->signedToken([
            'type' => 'google_profile_completion',
            'user_id' => $userId,
            'role' => $role,
            'iat' => time(),
            'exp' => time() + ((int) config('google.auth.completion_cookie.ttl_minutes', 60) * 60),
        ]);
    }

    private function signedToken(array $payload): string
    {
        $body = $this->base64UrlEncode(json_encode($payload, JSON_UNESCAPED_SLASHES));
        $signature = $this->base64UrlEncode(hash_hmac('sha256', $body, $this->clientSecret(), true));

        return $body . '.' . $signature;
    }

    private function ensureRoleMatches(array $user, string $expectedRole): void
    {
        if (($user['role'] ?? null) === $expectedRole) {
            return;
        }

        // Satu email hanya untuk satu akun Carlynk. Pemilik showroom, marketing,
        // atau pembeli yang ingin menjadi Mitra memakai email Google lain.
        if ($expectedRole === PartnerService::ROLE) {
            throw $this->partnerEmailTaken();
        }

        // Marketing dan staf berbagi halaman login showroom untuk password.
        // Google marketing ada di halaman Login Marketing sendiri; staf
        // showroom tetap hanya memakai email dan password.
        if ($expectedRole === 'seller' && ($user['role'] ?? null) === 'affiliate_admin') {
            throw new ForbiddenException('Akun marketing masuk dengan Google lewat halaman Login Marketing.');
        }

        if (($user['role'] ?? null) === 'seller_staff') {
            throw new ForbiddenException('Akun staf showroom masuk dengan email dan password, bukan Google.');
        }

        // Akun Google pemilik showroom di Login Marketing: cukup disebut
        // perannya, dengan istilah yang dipakai aplikasi (Showroom).
        if ($expectedRole === 'affiliate_admin' && ($user['role'] ?? null) === 'seller') {
            throw new ForbiddenException('Akun ini terdaftar sebagai Showroom');
        }

        throw new ForbiddenException(sprintf(
            'Akun Google ini terdaftar sebagai %s. Silakan gunakan halaman Google Login %s.',
            $this->labelForRole((string) ($user['role'] ?? '')),
            $this->labelForRole((string) ($user['role'] ?? ''))
        ));
    }

    /**
     * Marketing yang dinonaktifkan showroom-nya (atau belum aktif) ditolak
     * sebelum akun Google-nya disambungkan. Tidak ada yang perlu ditunggu:
     * hanya showroom yang bisa mengaktifkannya lagi.
     */
    private function ensureMarketingCanSignIn(array $user): void
    {
        if (($user['role'] ?? null) === 'affiliate_admin' && ! $this->canAuthenticate($user)) {
            throw $this->marketingAccountInactive();
        }
    }

    /**
     * Email tanpa akun marketing, atau akun marketing yang dinonaktifkan
     * showroom: keduanya dijawab sama. Halaman Login Marketing menampilkannya
     * sebagai popup (google_reason di bawah).
     */
    private function marketingAccountInactive(): ForbiddenException
    {
        return new ForbiddenException(
            'Akun tidak aktif, silahkan hubungi Showroom anda',
            [],
            ['google_reason' => 'marketing_account_inactive']
        );
    }

    /**
     * Email Google yang sudah dipakai akun lain di Carlynk (peran apa pun).
     * Halaman Login Mitra menampilkannya sebagai pesan di atas tombol Google.
     */
    private function partnerEmailTaken(): ForbiddenException
    {
        return new ForbiddenException(
            'Email ini sudah dipakai akun lain di Carlynk. Gunakan email Google lain untuk menjadi Mitra.',
            [],
            ['google_reason' => 'partner_email_taken']
        );
    }

    /**
     * Data Google dari cookie pendaftaran Mitra (bertanda tangan, 60 menit).
     *
     * @return array{provider: string, provider_user_id: string, provider_email: string, provider_name: string, avatar_url: ?string}
     */
    private function partnerSignupProfile(?string $token): array
    {
        $payload = $this->validateSignedToken($token, self::PARTNER_SIGNUP_TOKEN);
        $profile = [
            'provider' => self::PROVIDER,
            'provider_user_id' => trim((string) ($payload['provider_user_id'] ?? '')),
            'provider_email' => strtolower(trim((string) ($payload['provider_email'] ?? ''))),
            'provider_name' => trim((string) ($payload['provider_name'] ?? '')),
            'avatar_url' => is_string($payload['avatar_url'] ?? null) && $payload['avatar_url'] !== '' ? $payload['avatar_url'] : null,
        ];

        if ($profile['provider_user_id'] === '' || $profile['provider_email'] === '') {
            throw new UnauthorizedException('Token Google tidak valid.');
        }

        return $profile;
    }

    private function partnerSignupToken(array $profile): string
    {
        return $this->signedToken([
            'type' => self::PARTNER_SIGNUP_TOKEN,
            'provider_user_id' => (string) ($profile['provider_user_id'] ?? ''),
            'provider_email' => (string) ($profile['provider_email'] ?? ''),
            'provider_name' => (string) ($profile['provider_name'] ?? ''),
            'avatar_url' => $profile['avatar_url'] ?? null,
            'iat' => time(),
            'exp' => time() + ((int) config('google.auth.partner_signup_cookie.ttl_minutes', 60) * 60),
        ]);
    }

    private function partnerSignedIn(array $user): array
    {
        if (! $this->canAuthenticate($user)) {
            throw new ForbiddenException('Akun Mitra ini sedang tidak aktif.');
        }

        return [
            'user' => $this->serializeUser($user),
            'remember_token' => $this->issueRememberToken((int) $user['id']),
            'redirect_path' => $this->homeForRole(PartnerService::ROLE),
        ];
    }

    /** Email dipegang akun mana pun, juga akun yang sudah dihapus. */
    private function emailTaken(string $email): bool
    {
        $stmt = $this->pdo->prepare('SELECT 1 FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => strtolower(trim($email))]);

        return $stmt->fetchColumn() !== false;
    }

    private function normalizeRole(string $role): string
    {
        $map = [
            'buyer' => 'buyer',
            'admin' => 'admin',
            'seller' => 'seller',
            'affiliate' => 'affiliate_admin',
            'affiliate_admin' => 'affiliate_admin',
            'partner' => PartnerService::ROLE,
            'mitra' => PartnerService::ROLE,
        ];

        $normalized = $map[strtolower(trim($role))] ?? null;

        if ($normalized === null) {
            throw new ValidationException(['role' => 'Role Google Login tidak valid.']);
        }

        return $normalized;
    }

    private function ensureEnabled(): void
    {
        if (! $this->isEnabled()) {
            throw new ForbiddenException('Google Login belum dikonfigurasi.');
        }
    }

    private function isEnabled(): bool
    {
        return (bool) config('google.auth.enabled', false) && $this->isConfigured();
    }

    private function isConfigured(): bool
    {
        return $this->missingConfig() === [];
    }

    private function missingConfig(): array
    {
        $missing = [];

        foreach ([
            'GOOGLE_CLIENT_ID' => $this->clientId(),
            'GOOGLE_CLIENT_SECRET' => $this->clientSecret(),
        ] as $key => $value) {
            if (trim((string) $value) === '') {
                $missing[] = $key;
            }
        }

        return $missing;
    }

    private function ensureAllowedDomain(string $email): void
    {
        $domains = (array) config('google.auth.allowed_domains', []);

        if ($domains === []) {
            return;
        }

        $domain = strtolower(substr(strrchr($email, '@') ?: '', 1));

        if (! in_array($domain, $domains, true)) {
            throw new ForbiddenException('Domain email Google tidak diizinkan.');
        }
    }

    /**
     * Showroom sesi pembeli (App\Modules\Auth\Support\BuyerSessionShowroom):
     * showroom yang dibuka saat login, atau showroom akunnya bila tidak ada.
     * null untuk peran lain.
     */
    private function buyerSessionShowroomId(array $user, ?int $openedShowroomId): ?int
    {
        if (($user['role'] ?? null) !== 'buyer') {
            return null;
        }

        if ($openedShowroomId !== null && $openedShowroomId > 0) {
            return $openedShowroomId;
        }

        $homeShowroomId = (int) ($user['home_showroom_id'] ?? 0);

        return $homeShowroomId > 0 ? $homeShowroomId : null;
    }

    /** @param ?int $showroomId showroom sesi pembeli; null untuk peran lain. */
    private function issueRememberToken(int $userId, ?int $showroomId = null): array
    {
        $selector = bin2hex(random_bytes(6));
        // Sama seperti AuthService::issueRememberToken() -- validator acak
        // 256-bit tidak butuh bcrypt, dan keduanya diverifikasi lewat
        // AuthService::authenticateRememberToken() yang sama.
        $validator = bin2hex(random_bytes(32));
        $expiresAt = $this->rememberTokenExpiresAt();

        $this->tokens->create($userId, $selector, hash('sha256', $validator), $expiresAt, $showroomId);

        return [
            'value' => $selector . ':' . $validator,
            'expires_at' => $expiresAt,
        ];
    }

    private function rememberTokenExpiresAt(): string
    {
        return (new DateTimeImmutable())
            ->add(new DateInterval('P' . (int) config('auth.remember_cookie.ttl_days', 365) . 'D'))
            ->format('Y-m-d H:i:s');
    }

    private function canAuthenticate(array $user): bool
    {
        $status = $user['account_status'] ?? null;
        $role = $user['role'] ?? null;

        if ($role === 'seller') {
            return $status !== 'suspended';
        }

        return $status === 'active' && (int) ($user['is_approved'] ?? 0) === 1;
    }

    private function generateShowroomSlug(string $name, ?int $ignoreShowroomId = null): string
    {
        $base = $this->normalizeShowroomSlug($name);

        if ($base === '') {
            $base = 'showroom';
        }

        for ($attempt = 0; $attempt < 20; $attempt++) {
            $suffix = ($attempt === 0 && ! SystemRouteSlugRegistry::isReserved($base))
                ? ''
                : '-' . strtolower(bin2hex(random_bytes(2)));
            $slug = substr($base, 0, 60 - strlen($suffix)) . $suffix;

            if (! $this->repository->showroomSlugExists($slug, $ignoreShowroomId)) {
                return $slug;
            }
        }

        throw new ValidationException(['showroom.slug' => 'Slug showroom gagal dibuat. Silakan coba lagi.']);
    }

    private function normalizeShowroomSlug(string $value): string
    {
        $slug = strtolower(trim($value));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';

        return trim($slug, '-');
    }

    private function serializeUser(array $user): array
    {
        return [
            'id' => (int) $user['id'],
            'role' => $user['role'],
            'name' => $user['name'] ?? null,
            'phone_number' => $user['phone_number'] ?? null,
            'email' => $user['email'] ?? null,
            'address' => $user['address'] ?? null,
            'account_status' => $user['account_status'] ?? null,
            'is_approved' => (bool) ($user['is_approved'] ?? false),
            'created_at' => $user['created_at'] ?? null,
            'updated_at' => $user['updated_at'] ?? null,
            'has_google_identity' => true,
        ];
    }

    private function postForm(string $url, array $payload): array
    {
        return $this->requestJson($url, [
            'method' => 'POST',
            'headers' => ['Content-Type: application/x-www-form-urlencoded'],
            'body' => http_build_query($payload),
        ]);
    }

    private function getJson(string $url, array $headers = []): array
    {
        return $this->requestJson($url, [
            'method' => 'GET',
            'headers' => $headers,
            'body' => null,
        ]);
    }

    private function requestJson(string $url, array $options): array
    {
        $method = (string) ($options['method'] ?? 'GET');
        $headers = (array) ($options['headers'] ?? []);
        $body = $options['body'] ?? null;

        if (extension_loaded('curl')) {
            $ch = curl_init($url);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
            curl_setopt($ch, CURLOPT_TIMEOUT, 15);
            curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

            if ($body !== null) {
                curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
            }

            $raw = curl_exec($ch);
            $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
            $error = curl_error($ch);
            curl_close($ch);
        } else {
            $context = stream_context_create([
                'http' => [
                    'method' => $method,
                    'header' => implode("\n", $headers),
                    'content' => $body !== null ? (string) $body : '',
                    'timeout' => 15,
                    'ignore_errors' => true,
                ],
            ]);
            $raw = file_get_contents($url, false, $context);
            $status = $this->statusFromHttpResponseHeaders($http_response_header ?? []);
            $error = $raw === false ? 'HTTP request failed.' : '';
        }

        if ($raw === false || $raw === '') {
            throw new RuntimeException($error !== '' ? $error : 'Google HTTP response kosong.');
        }

        $decoded = json_decode((string) $raw, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('Google response bukan JSON valid.');
        }

        if ($status < 200 || $status >= 300) {
            throw new UnauthorizedException('Google OAuth request gagal.', [
                'google' => $decoded['error_description'] ?? $decoded['error'] ?? 'Google OAuth error.',
            ]);
        }

        return $decoded;
    }

    private function statusFromHttpResponseHeaders(array $headers): int
    {
        foreach ($headers as $header) {
            if (preg_match('/^HTTP\/\S+\s+(\d{3})/', (string) $header, $matches)) {
                return (int) $matches[1];
            }
        }

        return 200;
    }

    private function isEmailVerified($value): bool
    {
        return $value === true || $value === 'true' || $value === 1 || $value === '1';
    }

    private function homeForRole(string $role): string
    {
        $homes = [
            'buyer' => '/buyer',
            'admin' => '/admin',
            'seller' => '/seller',
            'affiliate_admin' => '/affiliate',
            PartnerService::ROLE => '/mitra',
        ];

        return $homes[$role] ?? '/';
    }

    private function slugForRole(string $role): string
    {
        if ($role === PartnerService::ROLE) {
            return 'mitra';
        }

        return $role === 'affiliate_admin' ? 'affiliate' : $role;
    }

    private function labelForRole(string $role): string
    {
        $labels = [
            'buyer' => 'Buyer',
            'admin' => 'Admin',
            'seller' => 'Seller',
            'affiliate_admin' => 'Marketing',
            PartnerService::ROLE => 'Mitra Carlynk',
        ];

        return $labels[$role] ?? $role;
    }

    private function contextForHost(string $host): array
    {
        $normalizedHost = $this->normalizeHost($host);
        $hosts = (array) config('google.auth.hosts', []);
        $context = $hosts[$normalizedHost] ?? null;

        if (! is_array($context)) {
            $showroom = $this->showrooms->findByCustomDomain($normalizedHost);

            if ($showroom) {
                $context = [
                    'role' => 'buyer',
                    'google_enabled' => true,
                    'custom_domain' => true,
                    'showroom_id' => (int) $showroom['id'],
                    'showroom_slug' => (string) ($showroom['slug'] ?? ''),
                ];
            }
        }

        if (! is_array($context)) {
            throw new ForbiddenException('Domain login tidak diizinkan.');
        }

        $context['host'] = $normalizedHost;
        $context['role'] = $this->normalizeRole((string) ($context['role'] ?? ''));

        return $context;
    }

    /**
     * Skema ditentukan host-nya sendiri, bukan nama domain tertentu.
     *
     * Dulu https dipakai hanya kalau host memuat "garasi-mobil.com", selain itu
     * mengikuti AUTH_REMEMBER_SECURE. Di carlynk.id nilainya false, jadi
     * redirect_uri yang dikirim jadi http:// sementara yang terdaftar di Google
     * Console https:// -- Google menolak dengan redirect_uri_mismatch, dan
     * kegagalannya baru terlihat setelah pengguna memilih akunnya.
     *
     * Hanya host pengembangan lokal yang memakai http.
     */
    private function redirectUriForHost(string $host): string
    {
        return $this->schemeForHost($host) . '://' . $host . '/api/auth/google/callback';
    }

    private function authorizationUrl(string $redirectUri, string $state): string
    {
        $query = http_build_query([
            'client_id' => $this->clientId(),
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => 'select_account',
        ]);

        return 'https://accounts.google.com/o/oauth2/v2/auth?' . $query;
    }

    private function brokerEnabled(): bool
    {
        return (bool) config('google.auth.broker.enabled', true);
    }

    private function brokerHost(): string
    {
        return $this->normalizeHost((string) config('google.auth.broker.host', 'auth.carlynk.id'));
    }

    private function brokerStartUri(): string
    {
        return $this->schemeForHost($this->brokerHost()) . '://' . $this->brokerHost() . '/api/auth/google/start';
    }

    private function brokerCallbackUri(): string
    {
        return $this->schemeForHost($this->brokerHost()) . '://' . $this->brokerHost() . '/api/auth/google/callback';
    }

    private function ensureBrokerRequest(string $host): void
    {
        if (! $this->brokerEnabled() || ! $this->isBrokerHost($host)) {
            throw new ForbiddenException('Domain broker Google tidak diizinkan.');
        }
    }

    private function sourceUrl(string $host, string $path): string
    {
        $path = strpos($path, '/') === 0 ? $path : '/' . $path;

        return $this->schemeForHost($this->normalizeHost($host)) . '://' . $this->normalizeHost($host) . $path;
    }

    private function safeNextPath(?string $path): ?string
    {
        if (! is_string($path)) {
            return null;
        }

        $path = trim($path);

        if ($path === '' || $path[0] !== '/' || strpos($path, '//') === 0) {
            return null;
        }

        // Peramban membaca "\" sebagai "/" dan membuang tab/baris baru, jadi
        // "/\situs-lain" atau "/<tab>/situs-lain" berakhir di situs lain.
        if (preg_match('/[\x00-\x1F\x7F\\\\]/', $path) === 1) {
            return null;
        }

        return substr($path, 0, 512);
    }

    private function schemeForHost(string $host): string
    {
        $tanpaPort = strtolower((string) strtok($host, ':'));

        $lokal = in_array($tanpaPort, ['localhost', '127.0.0.1', '::1'], true)
            || substr($tanpaPort, -6) === '.local'
            || substr($tanpaPort, -5) === '.test';

        return $lokal ? 'http' : 'https';
    }

    private function normalizeHost(string $host): string
    {
        $host = strtolower(trim($host));

        if ($host === '') {
            return '';
        }

        return explode(':', $host, 2)[0];
    }

    private function clientId(): string
    {
        return trim((string) config('google.auth.client_id', ''));
    }

    private function clientSecret(): string
    {
        return trim((string) config('google.auth.client_secret', ''));
    }

    private function redirectUri(): string
    {
        return trim((string) config('google.auth.redirect_uri', ''));
    }

    private function cookieHeader(
        string $name,
        string $value,
        int $expiresAt,
        bool $secure,
        string $sameSite,
        ?string $domain = null
    ): string
    {
        return AuthCookie::headerFromTimestamp($name, $value, $expiresAt, $secure, $sameSite, $domain);
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $value): string
    {
        $padding = strlen($value) % 4;

        if ($padding > 0) {
            $value .= str_repeat('=', 4 - $padding);
        }

        $decoded = base64_decode(strtr($value, '-_', '+/'), true);

        if ($decoded === false) {
            throw new UnauthorizedException('Token Google tidak valid.');
        }

        return $decoded;
    }
}
