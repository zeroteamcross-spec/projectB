<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\UnauthorizedException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\Auth\Support\BuyerOriginShowroom;
use App\Modules\Email\Services\RegistrationEmailCodeEmailService;
use App\Modules\Email\Services\ShowroomRegistrationEmailService;
use App\Modules\Partners\Services\PartnerService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\RegistrationSlugReleaseService;
use App\Modules\Showrooms\Support\SellerRegistration;
use App\Modules\Showrooms\Services\SystemRouteSlugRegistry;
use DateInterval;
use DateTimeImmutable;
use PDO;
use PDOException;
use RuntimeException;
use Throwable;

class AuthService
{
    private const SHOWROOM_SLUG_MIN_LENGTH = 1;

    private const REGISTRATION_EXPIRED_MESSAGE = 'Batas konfirmasi email 24 jam sudah lewat, jadi pendaftaran ini tidak berlaku lagi. Silakan daftar ulang dengan email yang sama.';

    private const SHOWROOM_SLUG_MAX_LENGTH = 80;

    private PDO $pdo;

    private AuthUserRepository $users;

    private AuthTokenRepository $tokens;

    private ShowroomRepository $showrooms;

    private ?ShowroomRegistrationEmailService $registrationEmails;

    private ?LoginThrottle $loginThrottle;

    private ?EmailVerificationService $emailVerification;

    private ?RegistrationEmailVerificationService $registrationEmailVerification;

    private ?RegistrationSlugReleaseService $slugRelease = null;

    private ?PartnerService $partners;

    public function __construct(
        PDO $pdo,
        AuthUserRepository $users,
        AuthTokenRepository $tokens,
        ShowroomRepository $showrooms,
        ?ShowroomRegistrationEmailService $registrationEmails = null,
        ?LoginThrottle $loginThrottle = null,
        ?EmailVerificationService $emailVerification = null,
        ?RegistrationEmailVerificationService $registrationEmailVerification = null,
        ?PartnerService $partners = null
    ) {
        $this->pdo = $pdo;
        $this->users = $users;
        $this->tokens = $tokens;
        $this->showrooms = $showrooms;
        $this->registrationEmails = $registrationEmails;
        $this->loginThrottle = $loginThrottle;
        $this->emailVerification = $emailVerification;
        $this->registrationEmailVerification = $registrationEmailVerification;
        $this->partners = $partners;
    }

    /**
     * Pendaftaran showroom mandiri wajib mengonfirmasi email dengan kode 6
     * angka sebelum bisa memilih paket, membayar, dan login. Ada dua jalan:
     * - formulir membawa email_verification_token dari tombol "Verifikasi"
     *   (RegistrationEmailVerificationService): akun tersimpan sebagai
     *   terkonfirmasi dan pendaftar langsung masuk;
     * - tanpa token: akun menunggu kode yang dikirim setelah mendaftar
     *   (EmailVerificationService), seperti sebelum tombol itu ada.
     * Akun yang dibuat super admin melewati keduanya lewat
     * $options['email_verified'].
     */
    public function register(array $data, array $options = []): array
    {
        $data['email'] = trim((string) ($data['email'] ?? ''));
        $verificationToken = trim((string) ($data['email_verification_token'] ?? ''));
        $verifiedByToken = $data['role'] === 'seller' && empty($options['email_verified']) && $verificationToken !== '';
        $requiresVerification = $data['role'] === 'seller' && empty($options['email_verified']) && ! $verifiedByToken;

        if ($this->emailVerification !== null) {
            $this->emailVerification->releaseStaleRegistrationForEmail($data['email']);
        }

        $this->ensureEmailAvailable($data['email']);

        $now = date('Y-m-d H:i:s');
        $accountStatus = $data['role'] === 'buyer' ? 'active' : 'pending';
        $isApproved = $data['role'] === 'buyer' ? 1 : 0;
        [$showroomSlug, $lapsedSlugHolderId] = $data['role'] === 'seller'
            ? $this->resolveShowroomSlug((string) ($data['showroom']['slug'] ?? ''))
            : [null, null];
        // Mitra Carlynk yang membawa pendaftar ini, dari kolom tersembunyi
        // partner_code (kode link Mitra yang tersimpan di browsernya). Dikunci
        // saat "Daftarkan showroom" ditekan; kode yang tidak berlaku diabaikan.
        $referrer = $data['role'] === 'seller' && $this->partners !== null
            ? $this->partners->referrerForCode($data['partner_code'] ?? null)
            : null;

        $showroomId = 0;

        try {
            $this->pdo->beginTransaction();

            $userData = [
                'role' => $data['role'],
                'name' => $data['name'],
                'phone_number' => $this->ownerContactValue($data, 'phone_number'),
                'email' => $data['email'],
                'password_hash' => password_hash($data['password'], PASSWORD_DEFAULT),
                'address' => $this->ownerContactValue($data, 'address'),
                'account_status' => $accountStatus,
                'is_approved' => $isApproved,
                'created_at' => $now,
            ];

            if ($requiresVerification) {
                $userData['email_verified_at'] = null;
            }

            // Di dalam transaksi: pendaftaran yang gagal (mis. alamat halaman
            // keduluan orang lain) tidak menghabiskan tokennya.
            if ($verifiedByToken) {
                $this->registrationEmailService()->useToken($verificationToken, $data['email']);
                $userData['email_verified_at'] = $now;
            }

            $userId = $this->users->createUser($userData);

            if ($data['role'] === 'seller') {
                // Alamatnya masih dipegang pendaftaran lain yang pembayarannya
                // kedaluwarsa: dilepas di dalam transaksi ini, jadi pendaftaran
                // yang gagal tidak mengambil alamat orang itu.
                if ($lapsedSlugHolderId !== null && ! $this->slugRelease()->release($lapsedSlugHolderId, $showroomSlug)) {
                    throw $this->showroomSlugTakenException($showroomSlug);
                }

                $showroom = $data['showroom'];
                $showroom['created_at'] = $now;
                $showroom['slug'] = $showroomSlug;
                // Mitra hanya dari kode yang sudah diperiksa, tidak pernah dari
                // isian showroom yang dikirim browser.
                unset($showroom['partner_id'], $showroom['partner_referral_code_snapshot']);
                if ($referrer !== null) {
                    $showroom['partner_id'] = $referrer['id'];
                    $showroom['partner_referral_code_snapshot'] = $referrer['referral_code'];
                }
                $showroomId = $this->users->createShowroom($userId, $showroom);
            }

            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            // Two registrations can pass the availability check and still collide
            // on the unique index. Surface that as the same validation error
            // instead of a 500. The email check goes first: the slug check only
            // looks for "slug" in the message, which an email address can contain.
            if ($this->isEmailConflict($exception)) {
                throw new ValidationException(['email' => 'Email sudah digunakan']);
            }

            if ($showroomSlug !== null && $this->isShowroomSlugConflict($exception)) {
                throw $this->showroomSlugTakenException($showroomSlug);
            }

            throw $exception;
        }

        // Mitra diberi tahu begitu pendaftarannya tersimpan, juga bila
        // pemilik belum memasukkan kode dari email.
        if ($referrer !== null && $this->partners !== null) {
            $this->partners->notifyShowroomRegistered(
                $referrer,
                $showroomId,
                (string) ($data['showroom']['name'] ?? ''),
                (string) ($data['showroom']['city_name'] ?? '')
            );
        }

        $user = $this->users->findById($userId);
        $result = [
            'user' => $this->serializeUser($user),
        ];

        // Belum ada sesi: pendaftar baru bisa masuk setelah memasukkan kode
        // dari email (confirmEmailVerification()). Email "pendaftaran
        // diterima" juga baru dikirim saat itu, ke alamat yang sudah terbukti.
        if ($requiresVerification) {
            $result['email_verification'] = $this->emailVerification !== null && is_array($user)
                ? $this->emailVerification->issueAfterRegistration($user)
                : null;

            return $result;
        }

        if ($data['role'] === 'seller') {
            $this->notifyShowroomRegistered(is_array($user) ? $user : [], [
                'name' => $data['showroom']['name'] ?? '',
                'slug' => $showroomSlug,
            ]);
        }

        // Email sudah terbukti lewat tombol "Verifikasi": langsung masuk, sama
        // seperti setelah confirmEmailVerification().
        if ($verifiedByToken && is_array($user)) {
            $session = $this->sessionAfterVerifiedRegistration($user);
            if ($session !== null) {
                $result['remember_token'] = $session;
            }
        }

        return $result;
    }

    /**
     * Tombol "Verifikasi" di formulir Daftar Showroom: kode hanya dikirim ke
     * email yang bisa dipakai mendaftar, dengan jawaban yang sama seperti
     * registrationEmailAvailability(). $reuseValidCode: lihat
     * RegistrationEmailVerificationService::send().
     */
    /**
     * $purpose memilih kata-kata email kodenya: 'showroom' (Daftar Showroom)
     * atau 'marketing' (Daftar Marketing). Aturan kode dan token sama.
     */
    public function sendRegistrationEmailCode(string $email, bool $reuseValidCode = false, string $purpose = RegistrationEmailCodeEmailService::PURPOSE_SHOWROOM): array
    {
        $email = trim($email);
        $availability = $this->registrationEmailAvailability($email);

        if (($availability['available'] ?? false) !== true) {
            $message = (string) ($availability['message'] ?? 'Email sudah terdaftar.');

            throw new ValidationException(['email' => $message], $message, [
                'email_unavailable' => true,
                'reason' => $availability['reason'] ?? null,
            ]);
        }

        return $this->registrationEmailService()->send($email, $reuseValidCode, $purpose);
    }

    public function confirmRegistrationEmailCode(string $email, string $code): array
    {
        return $this->registrationEmailService()->confirm($email, $code);
    }

    /**
     * Akun baru tetap tersimpan walau sesinya tidak bisa dibuat; pendaftar
     * cukup masuk dengan email dan password-nya.
     */
    private function sessionAfterVerifiedRegistration(array $user): ?array
    {
        try {
            $this->ensureCanAuthenticate($user);

            return $this->issueRememberToken((int) $user['id']);
        } catch (Throwable $exception) {
            error_log(sprintf('[auth] sesi setelah pendaftaran user #%d tidak dibuat: %s', (int) ($user['id'] ?? 0), $exception->getMessage()));

            return null;
        }
    }

    private function registrationEmailService(): RegistrationEmailVerificationService
    {
        if ($this->registrationEmailVerification === null) {
            throw new RuntimeException('Layanan verifikasi email pendaftaran belum tersedia.');
        }

        return $this->registrationEmailVerification;
    }

    /**
     * Kode dari email cocok: email ditandai terkonfirmasi, pendaftar langsung
     * masuk untuk melanjutkan ke pilihan paket, dan menerima email
     * "pendaftaran showroom diterima".
     */
    public function confirmEmailVerification(array $data): array
    {
        $user = $this->authenticateCredentials((string) ($data['email'] ?? ''), (string) ($data['password'] ?? ''));
        $this->ensurePendingRegistration($user);
        $this->verificationService()->verify($user, (string) ($data['code'] ?? ''));

        $user = $this->users->findById((int) $user['id']) ?? $user;
        $this->ensureCanAuthenticate($user);
        $this->notifyShowroomRegistered($user, $this->users->findShowroomSummaryByUserId((int) $user['id']) ?? []);

        return [
            'user' => $this->serializeUser($user),
            'remember_token' => $this->issueRememberToken((int) $user['id']),
        ];
    }

    public function resendEmailVerification(array $data): array
    {
        $user = $this->authenticateCredentials((string) ($data['email'] ?? ''), (string) ($data['password'] ?? ''));
        $this->ensurePendingRegistration($user);

        return [
            'email_verification' => $this->verificationService()->issue($user),
        ];
    }

    /**
     * Pendaftar salah mengetik email: alamatnya diganti, kode lama dicabut,
     * dan kode baru dikirim ke alamat yang baru.
     */
    public function changeRegistrationEmail(array $data): array
    {
        $user = $this->authenticateCredentials((string) ($data['email'] ?? ''), (string) ($data['password'] ?? ''));
        $this->ensurePendingRegistration($user);

        $newEmail = trim((string) ($data['new_email'] ?? ''));
        $changed = strcasecmp($newEmail, (string) ($user['email'] ?? '')) !== 0;

        if ($changed) {
            $this->verificationService()->releaseStaleRegistrationForEmail($newEmail);

            if ($this->users->emailExists($newEmail)) {
                throw new ValidationException(['new_email' => 'Email sudah digunakan.']);
            }

            try {
                $this->users->updateEmail((int) $user['id'], $newEmail, date('Y-m-d H:i:s'));
            } catch (PDOException $exception) {
                if ($this->isEmailConflict($exception)) {
                    throw new ValidationException(['new_email' => 'Email sudah digunakan.']);
                }

                throw $exception;
            }

            $user = $this->users->findById((int) $user['id']) ?? $user;
        }

        // Alamat baru belum pernah menerima kode, jadi jeda kirim ulang hanya
        // berlaku bila alamatnya sama. Batas jumlah kode tetap berlaku.
        return [
            'email_verification' => $this->verificationService()->issue($user, ! $changed),
        ];
    }

    /**
     * Dipanggil halaman Daftar Showroom saat email diketik: apakah email ini
     * bisa dipakai mendaftar. Jawabannya sama dengan yang diberikan
     * register() saat formulir dikirim (ensureEmailAvailable()), tanpa
     * mengubah apa pun: pendaftaran lama yang belum dikonfirmasi dan sudah
     * lewat 24 jam dianggap bebas, karena register() akan menghapusnya.
     *
     * @return array{available: bool, reason: string|null, message: string}
     */
    public function registrationEmailAvailability(string $email): array
    {
        $existing = $this->users->findByEmail(trim($email));

        if ($existing === null || (EmailVerificationService::isPending($existing) && EmailVerificationService::isExpired($existing))) {
            return ['available' => true, 'reason' => null, 'message' => 'Email bisa dipakai untuk mendaftar.'];
        }

        if (EmailVerificationService::isPending($existing)) {
            return [
                'available' => false,
                'reason' => 'pending_verification',
                'message' => 'Email ini sudah dipakai mendaftar dan masih menunggu konfirmasi. Masuk dengan email dan password '
                    . 'pendaftaran itu untuk memasukkan kodenya, atau daftar lagi setelah batas 24 jam lewat.',
            ];
        }

        return ['available' => false, 'reason' => 'taken', 'message' => 'Email sudah terdaftar.'];
    }

    /**
     * Nomor HP atau alamat pemilik akun yang disimpan saat mendaftar.
     *
     * Formulir Daftar Showroom hanya menanyakan nomor WA dan alamat showroom,
     * sehingga Profil > Data Pribadi pemilik kosong setelah mendaftar. Untuk pemilik showroom
     * yang tidak mengirim data pribadinya sendiri, nomor WA dan alamat showroom
     * dipakai juga sebagai nomor HP dan alamat pemilik. Pemilik tetap bisa
     * mengubahnya di Profil. Isian pemilik sendiri tidak pernah ditimpa.
     */
    private function ownerContactValue(array $data, string $field): ?string
    {
        $own = trim((string) ($data[$field] ?? ''));
        if ($own !== '') {
            return $own;
        }

        if (($data['role'] ?? '') !== 'seller' || ! is_array($data['showroom'] ?? null)) {
            return null;
        }

        $fromShowroom = trim((string) ($data['showroom'][$field] ?? ''));

        return $fromShowroom === '' ? null : $fromShowroom;
    }

    private function ensureEmailAvailable(string $email): void
    {
        $existing = $this->users->findByEmail($email);

        if ($existing === null) {
            return;
        }

        if (EmailVerificationService::isPending($existing) && ! EmailVerificationService::isExpired($existing)) {
            $message = 'Email ini sudah dipakai mendaftar dan masih menunggu konfirmasi. Masuk dengan email dan password '
                . 'pendaftaran itu untuk memasukkan kodenya, atau daftar lagi setelah batas 24 jam lewat.';

            throw new ValidationException(['email' => $message], 'Email sudah digunakan', ['email_verification_pending' => true]);
        }

        throw new ValidationException([
            'email' => 'Email sudah digunakan',
        ]);
    }

    /**
     * Endpoint konfirmasi email tidak punya sesi, jadi setiap permintaan
     * membuktikan diri dengan email dan password pendaftaran, dengan batas
     * percobaan yang sama seperti login.
     */
    private function authenticateCredentials(string $email, string $password): array
    {
        $email = trim($email);
        $user = $email !== '' ? $this->users->findByEmail($email) : null;
        $throttleKey = $user ? 'user:' . $user['id'] : 'identifier:' . strtolower($email);

        if ($this->loginThrottle !== null) {
            $this->loginThrottle->hit($throttleKey);
        }

        if (! $user || ! password_verify($password, (string) ($user['password_hash'] ?? ''))) {
            throw new UnauthorizedException('Email atau password salah.');
        }

        if ($this->loginThrottle !== null) {
            $this->loginThrottle->clear($throttleKey);
        }

        return $user;
    }

    private function ensurePendingRegistration(array $user): void
    {
        if (! EmailVerificationService::isPending($user)) {
            $message = 'Email akun ini sudah dikonfirmasi. Silakan masuk.';

            throw new ValidationException(['email' => $message], $message, ['email_already_verified' => true]);
        }

        if (EmailVerificationService::isExpired($user)) {
            throw new ForbiddenException(self::REGISTRATION_EXPIRED_MESSAGE, [], [
                'email_verification_required' => true,
                'email_verification_expired' => true,
            ]);
        }
    }

    private function emailVerificationRequired(array $user): ForbiddenException
    {
        $state = $this->emailVerification !== null
            ? $this->emailVerification->state($user)
            : ['email' => $user['email'] ?? null, 'expired' => EmailVerificationService::isExpired($user)];
        $expired = (bool) ($state['expired'] ?? false);

        return new ForbiddenException(
            $expired ? self::REGISTRATION_EXPIRED_MESSAGE : 'Email belum dikonfirmasi. Masukkan kode 6 angka yang kami kirim ke email Anda.',
            [],
            [
                'email_verification_required' => true,
                'email_verification_expired' => $expired,
                'email_verification' => $state,
            ]
        );
    }

    private function verificationService(): EmailVerificationService
    {
        if ($this->emailVerification === null) {
            throw new RuntimeException('Layanan konfirmasi email belum tersedia.');
        }

        return $this->emailVerification;
    }

    /**
     * Dipanggil setelah commit: registrasi sudah tersimpan, jadi kegagalan
     * email (SMTP mati, tabel log belum ada) hanya dicatat dan tidak pernah
     * mengubah respons registrasi.
     */
    private function notifyShowroomRegistered(array $owner, array $showroom): void
    {
        if ($this->registrationEmails === null || $owner === []) {
            return;
        }

        try {
            $this->registrationEmails->sendRegistrationReceived($owner, $showroom);
        } catch (Throwable $exception) {
            error_log('[email] showroom registration email failed: ' . $exception->getMessage());
        }
    }

    /**
     * Internal booking integration only. The caller authorizes the owner and
     * owns the database transaction; this method sends no email or credentials.
     */
    /**
     * @param ?int $homeShowroomId showroom yang membuat booking-nya, dicatat
     *   sebagai showroom asal akun (lihat BuyerOriginShowroom).
     */
    public function createBuyerForOfflineBooking(
        string $name,
        ?string $phoneNumber,
        string $buyerUsername,
        string $password,
        ?string $email = null,
        ?int $homeShowroomId = null
    ): int {
        if (strlen($password) < 6 || strlen($password) > 72) {
            throw new ValidationException([
                'password' => 'Password Buyer harus 6-72 karakter.',
            ]);
        }
        if (trim($buyerUsername) === '') {
            throw new ValidationException([
                'buyer_username' => 'Username Buyer wajib diisi.',
            ]);
        }

        return $this->users->createBuyerWithCredentials(
            $name,
            $phoneNumber,
            $buyerUsername,
            password_hash($password, PASSWORD_DEFAULT),
            $email,
            $homeShowroomId
        );
    }

    public function login(array $data): array
    {
        $user = ! empty($data['buyer_username'])
            ? $this->users->findBuyerByUsername($data['buyer_username'])
            : $this->users->findByEmail($data['email'] ?? '');

        // Password akun ini bisa saja dibuat orang lain sebelum pemilik emailnya
        // masuk lewat Google, jadi begitu terhubung hanya Google yang berlaku.
        if ($user && $user['role'] === 'buyer' && $this->users->hasGoogleIdentity((int) $user['id'])) {
            throw new UnauthorizedException(
                'Akun ini sudah terhubung ke Google. Silakan masuk dengan Google.',
                [],
                ['google_login_required' => true]
            );
        }

        $throttleKey = $user
            ? 'user:' . $user['id']
            : 'identifier:' . strtolower(trim((string) (($data['buyer_username'] ?? '') ?: ($data['email'] ?? ''))));
        if ($this->loginThrottle !== null) {
            $this->loginThrottle->hit($throttleKey);
        }

        if (! $user || ! password_verify($data['password'], $user['password_hash'])) {
            throw new UnauthorizedException('Email, username, atau password salah.');
        }

        if ($this->loginThrottle !== null) {
            $this->loginThrottle->clear($throttleKey);
        }

        $this->ensureCanAuthenticate($user);

        $sessionShowroom = null;
        if (($user['role'] ?? null) === 'buyer') {
            $user = $this->recordBuyerOriginShowroom($user, $data['showroom_slug'] ?? null);
            // Sesi ini hanya berlaku di showroom tempat pembeli login: yang
            // dibuka, atau showroom akunnya bila tidak ada yang dibuka.
            $sessionShowroom = $this->buyerAccountShowroom($user);
            if ($sessionShowroom === null) {
                throw BuyerOriginShowroom::required();
            }
        }

        return [
            'user' => $this->withSessionShowroom($this->serializeUser($user), $sessionShowroom),
            'remember_token' => $this->issueRememberToken((int) $user['id'], $sessionShowroom['id'] ?? null),
        ];
    }

    /**
     * Pembeli yang masuk dengan password: showroom yang sedang dibuka dicatat
     * sebagai showroom asalnya, sama seperti login Google dari showroom.
     * Tanpa showroom yang dibuka, hanya akun yang sudah punya showroom yang
     * boleh masuk. Dipanggil setelah password terbukti benar, jadi
     * penolakannya tidak membocorkan akun mana yang ada.
     */
    private function recordBuyerOriginShowroom(array $user, mixed $showroomSlug): array
    {
        $slug = BuyerOriginShowroom::slugFrom($showroomSlug);
        $showroomId = $slug !== '' ? $this->users->findShowroomIdBySlug($slug) : null;

        if ($showroomId !== null) {
            $this->users->setHomeShowroomId((int) $user['id'], $showroomId);

            return $this->users->findById((int) $user['id']) ?? $user;
        }

        if ($this->homeShowroomSlug($user) === null) {
            throw BuyerOriginShowroom::required();
        }

        return $user;
    }

    public function authenticateRememberToken(?string $rawToken): array
    {
        [$selector, $validator] = $this->parseRememberToken($rawToken);
        $token = $this->tokens->findActiveBySelector($selector);

        if (! $token || ! hash_equals((string) $token['hashed_validator'], hash('sha256', $validator))) {
            $this->tokens->revokeBySelector($selector);
            throw new UnauthorizedException('Remember token tidak valid.');
        }

        $user = $this->users->findById((int) $token['user_id']);

        if (! $user) {
            $this->tokens->revokeBySelector($selector);
            throw new UnauthorizedException('User tidak ditemukan.');
        }

        $this->ensureCanAuthenticate($user);

        $sessionShowroom = null;
        if (($user['role'] ?? null) === 'buyer') {
            $sessionShowroom = $this->buyerSessionShowroom($token, $user);
            if ($sessionShowroom === null) {
                $this->tokens->revokeBySelector($selector);
                throw new UnauthorizedException('Sesi pembeli tidak terhubung ke showroom. Silakan masuk lagi dari halaman showroom.');
            }
        }

        $this->tokens->markLastUsed((int) $token['id']);

        // Token rotation can be added here later by returning a replacement token with the user payload.
        return [
            'user' => $this->withSessionShowroom($this->serializeUser($user), $sessionShowroom),
        ];
    }

    /**
     * Showroom sesi pembeli (lihat BuyerSessionShowroom): showroom yang
     * tersimpan di sesinya. Sesi dari sebelum aturan ini tidak menyimpan
     * showroom, jadi diikat ke showroom akunnya saat ini. null bila
     * showroomnya tidak ada lagi: pembeli harus login ulang.
     *
     * @return ?array{id: int, slug: string}
     */
    private function buyerSessionShowroom(array $token, array $user): ?array
    {
        $tokenShowroomId = (int) ($token['showroom_id'] ?? 0);
        if ($tokenShowroomId <= 0) {
            $showroom = $this->buyerAccountShowroom($user);
            if ($showroom !== null) {
                $this->tokens->setShowroomId((int) $token['id'], $showroom['id']);
            }

            return $showroom;
        }

        $slug = $this->users->findShowroomSlugById($tokenShowroomId);

        return $slug !== null ? ['id' => $tokenShowroomId, 'slug' => $slug] : null;
    }

    /**
     * Showroom akun pembeli (users.home_showroom_id), bila showroomnya masih
     * ada. Saat login, ini showroom yang baru saja dicatat dari halaman
     * showroom yang dibuka.
     *
     * @return ?array{id: int, slug: string}
     */
    private function buyerAccountShowroom(array $user): ?array
    {
        $showroomId = (int) ($user['home_showroom_id'] ?? 0);
        $slug = $showroomId > 0 ? $this->users->findShowroomSlugById($showroomId) : null;

        return $slug !== null ? ['id' => $showroomId, 'slug' => $slug] : null;
    }

    /**
     * Data pengguna untuk tampilan dan aturan akses: pembeli membawa
     * showroom sesinya (session_showroom_id, session_showroom_slug).
     */
    private function withSessionShowroom(array $serialized, ?array $sessionShowroom): array
    {
        if (($serialized['role'] ?? null) !== 'buyer') {
            return $serialized;
        }

        $serialized['session_showroom_id'] = $sessionShowroom['id'] ?? null;
        $serialized['session_showroom_slug'] = $sessionShowroom['slug'] ?? null;

        return $serialized;
    }

    public function logout(?string $rawToken): void
    {
        if (! is_string($rawToken) || strpos($rawToken, ':') === false) {
            return;
        }

        [$selector] = explode(':', $rawToken, 2);

        if ($selector !== '') {
            $this->tokens->revokeBySelector($selector);
        }
    }

    public function confirmOtp(array $data): array
    {
        $user = $this->users->findByPhoneAndOtp($data['phone_number'], $data['otp_code']);

        if (! $user) {
            throw new UnauthorizedException('Konfirmasi OTP gagal.');
        }

        if (! empty($user['otp_expires_at']) && strtotime((string) $user['otp_expires_at']) < time()) {
            throw new UnauthorizedException('OTP sudah kedaluwarsa.');
        }

        $this->users->clearOtp((int) $user['id']);

        $sessionShowroom = ($user['role'] ?? null) === 'buyer' ? $this->buyerAccountShowroom($user) : null;
        $result = [
            'user' => $this->withSessionShowroom($this->serializeUser($user), $sessionShowroom),
            'remember_token' => null,
        ];

        if ($this->canAuthenticate($user)) {
            $result['remember_token'] = $this->issueRememberToken((int) $user['id'], $sessionShowroom['id'] ?? null);
        }

        return $result;
    }

    public function pendingUsers(array $actor, int $limit = 500): array
    {
        AuthPolicy::requireAdmin($actor);

        return array_map(fn (array $user): array => $this->serializeUser($user), $this->users->pendingUsers($limit));
    }

    public function approveUsers(array $actor, array $userIds): array
    {
        AuthPolicy::requireAdmin($actor);

        $ids = array_values(array_unique(array_map('intval', $userIds)));
        $ids = array_filter($ids, fn (int $id): bool => $id > 0);

        // Showroom (seller) tidak boleh di-approve sebelum pembayaran paketnya
        // dikonfirmasi Admin -- kalau tidak, approval jadi jalan pintas yang
        // melewati keputusan pembayaran sama sekali. Peran lain (buyer,
        // affiliate) tidak punya paket, jadi tidak kena syarat ini.
        $approvableIds = [];
        $blocked = [];

        foreach ($ids as $id) {
            $user = $this->users->findById($id);

            if (! $user) {
                continue;
            }

            if (($user['role'] ?? null) === 'seller') {
                $showroom = $this->showrooms->findByUserId($id);
                $isPaid = $showroom && ($showroom['subscription_payment_status'] ?? null) === 'paid';

                if (! $isPaid) {
                    $blocked[] = [
                        'user_id' => $id,
                        'reason' => 'Pembayaran paket showroom ini belum dikonfirmasi.',
                    ];

                    continue;
                }
            }

            $approvableIds[] = $id;
        }

        return [
            'approved_count' => $this->users->approveUsers($approvableIds),
            'user_ids' => $approvableIds,
            'blocked' => $blocked,
        ];
    }

    /** @param ?int $showroomId showroom sesi pembeli; null untuk peran lain. */
    private function issueRememberToken(int $userId, ?int $showroomId = null): array
    {
        $selector = bin2hex(random_bytes(6));
        // Validator ini rahasia acak 256-bit, bukan password manusia yang bisa
        // ditebak -- bcrypt di sini cuma membakar ~1.2 detik CPU per login
        // tanpa manfaat keamanan tambahan (ruang tebakannya sudah astronomis).
        // Hash cepat + hash_equals() tetap aman untuk kasus ini: lihat
        // authenticateRememberToken().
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

    private function parseRememberToken(?string $rawToken): array
    {
        if (! is_string($rawToken) || strpos($rawToken, ':') === false) {
            throw new UnauthorizedException('Remember token tidak ditemukan.');
        }

        [$selector, $validator] = explode(':', $rawToken, 2);

        if ($selector === '' || $validator === '') {
            throw new UnauthorizedException('Remember token tidak valid.');
        }

        return [$selector, $validator];
    }

    /**
     * Setelah password diganti, sesi di perangkat lain ikut keluar. Sesi yang
     * dipakai untuk mengganti password (cookie remember saat ini) tetap masuk.
     */
    public function endOtherSessions(int $userId, ?string $currentRawToken): void
    {
        $selector = '';
        if (is_string($currentRawToken) && strpos($currentRawToken, ':') !== false) {
            $selector = (string) explode(':', $currentRawToken, 2)[0];
        }

        if ($selector === '') {
            $this->tokens->revokeByUserId($userId);
            return;
        }

        $this->tokens->revokeByUserIdExceptSelector($userId, $selector);
    }

    private function ensureCanAuthenticate(array $user): void
    {
        if (EmailVerificationService::isPending($user)) {
            throw $this->emailVerificationRequired($user);
        }

        if (! $this->canAuthenticate($user)) {
            if (($user['account_status'] ?? null) === 'suspended') {
                // Akun marketing hanya dinonaktifkan oleh showroom pemiliknya.
                if (($user['role'] ?? null) === 'affiliate_admin') {
                    throw new ForbiddenException('Akun marketing Anda dinonaktifkan oleh showroom. Hubungi pemilik showroom.');
                }

                throw new ForbiddenException('Akun Anda sedang disuspended.');
            }

            throw new ForbiddenException('Akun Anda belum aktif, hubungi Admin untuk informasi lebih lanjut.', [], [
                'account_status' => $user['account_status'] ?? null,
                'is_approved' => (bool) ($user['is_approved'] ?? false),
            ]);
        }
    }

    private function canAuthenticate(array $user): bool
    {
        $status = $user['account_status'] ?? null;
        $role = $user['role'] ?? null;

        if (EmailVerificationService::isPending($user)) {
            return false;
        }

        if ($role === 'seller') {
            return $status !== 'suspended';
        }

        return $status === 'active' && (int) ($user['is_approved'] ?? 0) === 1;
    }

    /**
     * The showroom picks its own slug at registration. Normalize it, hold it to
     * the canon format, then make sure nothing else already owns it.
     *
     * Returns the slug and, when a registration whose payment expired still
     * holds it, that showroom's id: register() releases it in its transaction
     * (RegistrationSlugHold).
     *
     * @return array{0: string, 1: int|null}
     */
    private function resolveShowroomSlug(string $requested): array
    {
        $slug = $this->normalizeShowroomSlug($requested);

        if (strlen($slug) < self::SHOWROOM_SLUG_MIN_LENGTH) {
            throw new ValidationException([
                'showroom.slug' => 'Alamat halaman showroom minimal ' . self::SHOWROOM_SLUG_MIN_LENGTH
                    . ' huruf atau angka.',
            ]);
        }

        if (strlen($slug) > self::SHOWROOM_SLUG_MAX_LENGTH) {
            throw new ValidationException([
                'showroom.slug' => 'Slug showroom maksimal ' . self::SHOWROOM_SLUG_MAX_LENGTH . ' karakter.',
            ]);
        }

        if (SystemRouteSlugRegistry::isReserved($slug)) {
            throw new ValidationException([
                'showroom.slug' => "Alamat '{$slug}' dipakai oleh halaman sistem. Pilih alamat lain.",
            ]);
        }

        if ($this->users->showroomSlugExists($slug) && ! $this->releaseStaleSlug($slug)) {
            $lapsedHolderId = $this->slugRelease()->lapsedHolderId($slug);

            if ($lapsedHolderId === null) {
                throw $this->showroomSlugTakenException($slug);
            }

            return [$slug, $lapsedHolderId];
        }

        return [$slug, null];
    }

    private function slugRelease(): RegistrationSlugReleaseService
    {
        return $this->slugRelease ??= new RegistrationSlugReleaseService($this->showrooms);
    }

    /**
     * Alamat halaman yang dipegang pendaftaran lewat 24 jam tanpa konfirmasi
     * (dan belum membayar) boleh dipakai lagi; pendaftaran lamanya dihapus.
     */
    private function releaseStaleSlug(string $slug): bool
    {
        return $this->emailVerification !== null
            && $this->emailVerification->releaseStaleRegistrationForSlug($slug);
    }

    private function showroomSlugTakenException(string $slug): ValidationException
    {
        $suggestion = $this->suggestShowroomSlug($slug);
        $message = "Slug '{$slug}' sudah dipakai.";

        if ($suggestion !== null) {
            $message .= " Coba '{$suggestion}'.";
        }

        return new ValidationException(['showroom.slug' => $message]);
    }

    private function suggestShowroomSlug(string $base): ?string
    {
        for ($counter = 2; $counter <= 50; $counter++) {
            $suffix = '-' . $counter;
            $candidate = substr($base, 0, self::SHOWROOM_SLUG_MAX_LENGTH - strlen($suffix)) . $suffix;

            if (! $this->users->showroomSlugExists($candidate)) {
                return $candidate;
            }
        }

        return null;
    }

    private function isEmailConflict(Throwable $exception): bool
    {
        if (! $exception instanceof PDOException || ($exception->errorInfo[0] ?? null) !== '23000') {
            return false;
        }

        $message = $exception->getMessage();

        return stripos($message, 'uq_users_email') !== false || stripos($message, 'users.email') !== false;
    }

    private function isShowroomSlugConflict(Throwable $exception): bool
    {
        if (! $exception instanceof PDOException) {
            return false;
        }

        if (($exception->errorInfo[0] ?? null) !== '23000') {
            return false;
        }

        return stripos($exception->getMessage(), 'showrooms_slug_unique') !== false
            || stripos($exception->getMessage(), 'slug') !== false;
    }

    private function normalizeShowroomSlug(string $value): string
    {
        $slug = strtolower(trim($value));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';

        return trim($slug, '-');
    }

    public function serializeUser(?array $user): array
    {
        if (! $user) {
            return [];
        }

        $serialized = [
            'id' => (int) $user['id'],
            'role' => $user['role'],
            'name' => $user['name'] ?? null,
            'phone_number' => $user['phone_number'] ?? null,
            'email' => $user['email'] ?? null,
            'buyer_username' => ($user['role'] ?? null) === 'buyer' ? ($user['buyer_username'] ?? null) : null,
            'address' => $user['address'] ?? null,
            'avatar_url' => $user['avatar_url'] ?? null,
            'account_status' => $user['account_status'] ?? null,
            'is_approved' => (bool) ($user['is_approved'] ?? false),
            'created_at' => $user['created_at'] ?? null,
            'updated_at' => $user['updated_at'] ?? null,
            'has_google_identity' => (bool) ($user['has_google_identity'] ?? false),
            'home_showroom_slug' => $this->homeShowroomSlug($user),
            'staff_showroom_id' => isset($user['staff_showroom_id']) && $user['staff_showroom_id'] !== null
                ? (int) $user['staff_showroom_id']
                : null,
        ];

        // Hanya pemilik showroom: pendaftaran selesai = disetujui dan sudah
        // pernah membayar paket. Belum selesai = hanya Daftar Showroom.
        if (($user['role'] ?? null) === 'seller') {
            $serialized['registration_complete'] = (int) ($user['is_approved'] ?? 0) === 1
                && SellerRegistration::isComplete($user, $this->showrooms->ownerHasPaidOnce((int) $user['id']));
        }

        return $serialized;
    }

    /**
     * Which showroom this buyer is a customer of, set the first time they log
     * in through a showroom-scoped Google login and overwritten on every
     * later login through a different showroom's link. Meaningless for other
     * roles, so this stays null for them.
     */
    private function homeShowroomSlug(array $user): ?string
    {
        if (($user['role'] ?? null) !== 'buyer') {
            return null;
        }

        $showroomId = $user['home_showroom_id'] ?? null;

        return $showroomId !== null ? $this->users->findShowroomSlugById((int) $showroomId) : null;
    }
}
