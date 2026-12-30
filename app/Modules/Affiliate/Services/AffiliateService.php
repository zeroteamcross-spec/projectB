<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Validation\BankAccountInput;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\TransferProofFile;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Affiliate\Mappers\AffiliateMapper;
use App\Modules\Affiliate\Policies\AffiliatePolicy;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Support\AffiliateDashboardStats;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\MasterData\Support\BankMaster;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\PublicShowroomVisibility;
use PDO;
use Throwable;

class AffiliateService
{
    private PDO $pdo;

    private AffiliateRepository $repository;

    private AffiliateClickLogRepository $clickLogs;

    private AffiliateCommissionLedgerRepository $ledgers;

    private AffiliateCommissionRuleRepository $commissionRules;

    private AffiliateSettlementRepository $settlements;

    private ?NotificationService $notificationService;

    private ?StorageServiceInterface $storage;

    private ?AuthTokenRepository $tokens;

    /** Add-on Marketing menambah batas marketing paket; null = tanpa add-on (tes lama). */
    private ?ShowroomAddonRepository $addons;

    // Master Bank, untuk rekening komisi Marketing (tugas 085).
    private ?BankMaster $banks;

    public function __construct(
        PDO $pdo,
        AffiliateRepository $repository,
        AffiliateClickLogRepository $clickLogs,
        AffiliateCommissionLedgerRepository $ledgers,
        AffiliateCommissionRuleRepository $commissionRules,
        AffiliateSettlementRepository $settlements,
        ?NotificationService $notificationService = null,
        ?StorageServiceInterface $storage = null,
        ?AuthTokenRepository $tokens = null,
        ?ShowroomAddonRepository $addons = null,
        ?BankMaster $banks = null
    ) {
        $this->pdo = $pdo;
        $this->repository = $repository;
        $this->clickLogs = $clickLogs;
        $this->ledgers = $ledgers;
        $this->commissionRules = $commissionRules;
        $this->settlements = $settlements;
        $this->notificationService = $notificationService;
        $this->storage = $storage;
        $this->tokens = $tokens;
        $this->addons = $addons;
        $this->banks = $banks;
    }

    public function create(array $user, array $data): array
    {
        $sellerUserId = (int) ($data['seller_user_id'] ?? $user['id']);
        AffiliatePolicy::ensureCanCreate($user, $sellerUserId);
        $this->ensureValidUsers((int) $data['user_id'], $sellerUserId);

        if ($this->repository->relationExists((int) $data['user_id'], $sellerUserId)) {
            throw new ValidationException([
                'user_id' => 'Marketing ini sudah terdaftar di showroom ini.',
            ]);
        }

        $referralCode = isset($data['referral_code']) && $data['referral_code'] !== ''
            ? $this->normalizeCode($data['referral_code'])
            : $this->generateReferralCode();

        if ($this->repository->referralCodeTakenInShowroom($sellerUserId, $referralCode)) {
            throw new ValidationException([
                'referral_code' => 'Kode referral sudah dipakai.',
            ]);
        }

        if (($data['status'] ?? 'active') === 'active') {
            $this->ensureMarketingQuotaAvailable($user, $sellerUserId);
        }

        $affiliateId = $this->repository->create([
            'user_id' => (int) $data['user_id'],
            'seller_user_id' => $sellerUserId,
            'referral_code' => $referralCode,
            'commission_type' => $data['commission_type'],
            'commission_percent' => $data['commission_type'] === 'percent' ? (float) ($data['commission_percent'] ?? 0) : 0,
            'commission_flat' => $data['commission_type'] === 'flat' ? (float) ($data['commission_flat'] ?? 0) : 0,
            'status' => $data['status'] ?? 'active',
            'created_at' => date('Y-m-d H:i:s'),
        ]);

        return AffiliateMapper::affiliate($this->requireAffiliate($affiliateId));
    }

    public function listBySeller(array $user, int $sellerUserId, array $filters): array
    {
        AffiliatePolicy::ensureCanViewSeller($user, $sellerUserId);
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));
        $offset = ($page - 1) * $limit;

        return [
            'affiliates' => AffiliateMapper::affiliates($this->repository->listBySeller($sellerUserId, $limit, $offset)),
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->repository->countBySeller($sellerUserId),
                // Batas marketing aktif dari paket showroom; null = tanpa batas.
                'marketing_limit' => $this->marketingLimit($sellerUserId),
                // Saklar "Alihkan chat ke Showroom" di halaman Marketing.
                'chat_settings' => $this->chatSettings($sellerUserId),
            ],
        ];
    }

    /**
     * "Alihkan chat ke Showroom": menyala = pembeli dari link marketing chat
     * ke WhatsApp showroom, bukan ke WhatsApp marketingnya. Hanya pemilik
     * showroom yang bisa mengubahnya.
     */
    public function updateChatSettings(array $user, bool $chatToShowroom): array
    {
        if (($user['role'] ?? null) !== 'seller') {
            throw new ForbiddenException('Hanya pemilik showroom yang bisa mengubah pengaturan chat Marketing.');
        }

        $sellerUserId = (int) $user['id'];
        $setting = $this->repository->findChatSettingForSeller($sellerUserId);
        if ($setting === null) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        if ($chatToShowroom && self::showroomChatNumber($setting) === '') {
            throw new ValidationException([
                'is_chat_to_showroom' => 'Nomor WhatsApp showroom belum diisi. Isi dulu di Showroom Saya, lalu nyalakan lagi.',
            ]);
        }

        $this->repository->setChatToShowroom((int) $setting['id'], $chatToShowroom);

        return $this->chatSettings($sellerUserId);
    }

    /** null = pemilik belum punya showroom. */
    private function chatSettings(int $sellerUserId): ?array
    {
        $setting = $this->repository->findChatSettingForSeller($sellerUserId);
        if ($setting === null) {
            return null;
        }

        $number = self::showroomChatNumber($setting);

        return [
            'is_chat_to_showroom' => (int) ($setting['is_affiliate_chat_to_showroom'] ?? 0) === 1,
            'showroom_whatsapp' => $number !== '' ? $number : null,
        ];
    }

    /** Nomor showroom, atau nomor pemilik bila showroom belum punya nomor. */
    private static function showroomChatNumber(array $row): string
    {
        $showroom = trim((string) ($row['phone_number'] ?? $row['showroom_phone_number'] ?? ''));

        return $showroom !== '' ? $showroom : trim((string) ($row['seller_phone_number'] ?? ''));
    }

    public function sellerDetail(array $user, int $affiliateId): array
    {
        $affiliate = $this->requireAffiliate($affiliateId);
        AffiliatePolicy::ensureCanManage($user, $affiliate);

        return AffiliateMapper::affiliate($affiliate);
    }

    public function createManaged(array $user, array $data): array
    {
        $bank = $this->checkBankAccount($data, null);
        $affiliateId = $this->createManagedAccount($user, [
            'name' => $data['name'] ?? '',
            'phone_number' => $data['phone_number'] ?? '',
            'email' => $data['email'] ?? '',
            'password_hash' => password_hash((string) $data['password'], PASSWORD_DEFAULT),
            'address' => null,
            'referral_code' => $data['referral_code'] ?? '',
            'status' => $data['status'] ?? 'active',
            'bank' => $bank,
        ]);

        return AffiliateMapper::affiliate($this->requireAffiliate($affiliateId));
    }

    /**
     * Pendaftar Marketing disetujui pemilik showroom
     * (AffiliateApplicationService::approve()): akunnya dibuat aktif dengan
     * aturan yang sama seperti Tambah Marketing -- email unik, URL marketing
     * unik di showroom ini, dan batas Marketing paket. Kata sandi pilihan
     * pendaftar dipakai apa adanya (sudah berupa hash). $insideTransaction
     * dipanggil dengan (user_id, affiliate_id) di dalam transaksi yang sama,
     * supaya status pendaftarannya ikut batal bila akun gagal dibuat.
     */
    public function createFromApplication(array $owner, array $application, string $referralCode, callable $insideTransaction): array
    {
        $affiliateId = $this->createManagedAccount($owner, [
            'name' => $application['name'] ?? '',
            'phone_number' => $application['phone_number'] ?? '',
            'email' => $application['email'] ?? '',
            'password_hash' => (string) ($application['password_hash'] ?? ''),
            'address' => $application['address'] ?? null,
            'referral_code' => $referralCode,
            'status' => 'active',
            'bank' => BankAccountInput::isComplete($application) ? [
                'bank_type' => (string) $application['bank_type'],
                'bank_account_number' => (string) $application['bank_account_number'],
                'bank_account_name' => (string) $application['bank_account_name'],
            ] : null,
        ], $insideTransaction);

        return AffiliateMapper::affiliate($this->requireAffiliate($affiliateId));
    }

    /**
     * Batas Marketing aktif showroom ini (paket + Add-on Marketing); null =
     * tanpa batas. Dipakai halaman Daftar Marketing untuk menutup pendaftaran
     * bila paketnya tidak membolehkan Marketing sama sekali.
     */
    public function marketingLimitForSeller(int $sellerUserId): ?int
    {
        return $this->marketingLimit($sellerUserId);
    }

    /** Jumlah Marketing aktif showroom ini. */
    public function activeMarketingCount(int $sellerUserId): int
    {
        return $this->repository->countActiveBySeller($sellerUserId);
    }

    /** Email sudah dipakai akun lain di Carlynk (aturan satu email satu akun). */
    public function emailTaken(string $email): bool
    {
        return $this->repository->emailExists(strtolower(trim($email)));
    }

    /** URL marketing sudah dipakai Marketing lain di showroom ini. */
    public function referralCodeTaken(int $sellerUserId, string $referralCode): bool
    {
        return $this->repository->referralCodeTakenInShowroom($sellerUserId, $this->normalizeCode($referralCode));
    }

    private function createManagedAccount(array $user, array $account, ?callable $insideTransaction = null): int
    {
        $sellerUserId = (int) $user['id'];
        AffiliatePolicy::ensureCanCreate($user, $sellerUserId);

        $referralCode = $this->normalizeCode((string) ($account['referral_code'] ?? ''));
        $this->assertReferralCodeFormat($referralCode);
        $email = strtolower(trim((string) ($account['email'] ?? '')));

        // URL marketing cukup unik di showroom ini: tautannya selalu membawa
        // nama showroom (carlynk.id/{showroom}/{kode}).
        if ($this->repository->referralCodeTakenInShowroom($sellerUserId, $referralCode)) {
            throw new ValidationException([
                'referral_code' => 'Kode referral sudah dipakai.',
            ]);
        }

        if ($this->repository->emailExists($email)) {
            throw new ValidationException([
                'email' => 'Email sudah terdaftar.',
            ]);
        }

        $now = date('Y-m-d H:i:s');
        $status = ($account['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active';

        if ($status === 'active') {
            $this->ensureMarketingQuotaAvailable($user, $sellerUserId);
        }

        try {
            $this->pdo->beginTransaction();
            $affiliateUserId = $this->repository->createAffiliateUser([
                'role' => 'affiliate_admin',
                'name' => trim((string) ($account['name'] ?? '')),
                'phone_number' => trim((string) ($account['phone_number'] ?? '')),
                'email' => $email,
                'password_hash' => (string) $account['password_hash'],
                'address' => $account['address'] ?? null,
                'account_status' => $status === 'active' ? 'active' : 'suspended',
                'is_approved' => 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $affiliateId = $this->repository->create([
                'user_id' => $affiliateUserId,
                'seller_user_id' => $sellerUserId,
                'referral_code' => $referralCode,
                'commission_type' => 'flat',
                'commission_percent' => 0,
                'commission_flat' => 0,
                'status' => $status,
                'created_at' => $now,
            ]);
            if (($account['bank']['bank_type'] ?? null) !== null) {
                $this->repository->updateBankAccount($affiliateId, $account['bank'], $now);
            }

            if ($insideTransaction !== null) {
                $insideTransaction($affiliateUserId, $affiliateId);
            }
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return $affiliateId;
    }

    public function updateManaged(array $user, int $affiliateId, array $data): array
    {
        $affiliate = $this->requireAffiliate($affiliateId);
        AffiliatePolicy::ensureCanManage($user, $affiliate);

        $referralCode = $this->normalizeCode((string) ($data['referral_code'] ?? $affiliate['referral_code']));
        $this->assertReferralCodeFormat($referralCode);
        $email = strtolower(trim((string) ($data['email'] ?? ($affiliate['user_email'] ?? ''))));

        if ($this->repository->referralCodeTakenInShowroom((int) $affiliate['seller_user_id'], $referralCode, $affiliateId)) {
            throw new ValidationException([
                'referral_code' => 'Kode referral sudah dipakai.',
            ]);
        }

        if ($this->repository->emailExists($email, (int) $affiliate['user_id'])) {
            throw new ValidationException([
                'email' => 'Email sudah terdaftar.',
            ]);
        }

        $bank = $this->checkBankAccount($data, $affiliate);
        $now = date('Y-m-d H:i:s');
        $status = ($data['status'] ?? $affiliate['status']) === 'inactive' ? 'inactive' : 'active';
        $password = trim((string) ($data['password'] ?? ''));

        if ($status === 'active' && ($affiliate['status'] ?? null) !== 'active') {
            $this->ensureMarketingQuotaAvailable($user, (int) $affiliate['seller_user_id']);
        }

        try {
            $this->pdo->beginTransaction();
            $this->repository->updateAffiliateUser((int) $affiliate['user_id'], [
                'name' => trim((string) ($data['name'] ?? ($affiliate['user_name'] ?? ''))),
                'phone_number' => trim((string) ($data['phone_number'] ?? ($affiliate['user_phone_number'] ?? ''))),
                'email' => $email,
                'password_hash' => $password !== '' ? password_hash($password, PASSWORD_DEFAULT) : null,
                'account_status' => $status === 'active' ? 'active' : 'suspended',
                'is_approved' => 1,
                'updated_at' => $now,
            ]);
            $this->repository->updateSettings($affiliateId, [
                'referral_code' => $referralCode,
                'commission_type' => $affiliate['commission_type'],
                'commission_percent' => (float) $affiliate['commission_percent'],
                'commission_flat' => (float) $affiliate['commission_flat'],
                'status' => $status,
                'updated_at' => $now,
            ]);
            if ($bank !== null) {
                $this->repository->updateBankAccount($affiliateId, $bank, $now);
            }
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        // Password direset showroom: login marketing yang lama di semua
        // perangkat ikut keluar, jadi hanya password baru yang berlaku.
        if ($password !== '' && $this->tokens !== null) {
            $this->tokens->revokeByUserId((int) $affiliate['user_id']);
        }

        return AffiliateMapper::affiliate($this->requireAffiliate($affiliateId));
    }

    /**
     * Profil marketing: Marketing mengisi atau mengganti rekening komisinya
     * sendiri (tugas 085). Sekali tersimpan tidak bisa dikosongkan.
     */
    public function updateOwnBankAccount(array $user, array $data): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ForbiddenException('Rekening komisi hanya untuk akun marketing.');
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);
        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        // Form rekening di Profil selalu dikirim lengkap, jadi ketiganya wajib.
        [$bank, $errors] = BankAccountInput::check(
            $data,
            $this->activeBankSlugs(),
            $affiliate['bank_type'] ?? null,
            true
        );
        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        $this->repository->updateBankAccount((int) $affiliate['id'], $bank, date('Y-m-d H:i:s'));

        return AffiliateMapper::affiliate($this->repository->findByUserId((int) $user['id']) ?? $affiliate);
    }

    /**
     * Isian rekening Marketing (bank dari Master Bank, nomor, atas nama).
     * null = tidak dikirim (rekening tidak diubah). Kosong ketiganya boleh
     * selama belum pernah tersimpan; bila $stored sudah punya rekening,
     * ketiganya wajib diisi (tidak bisa dikosongkan lagi).
     */
    private function checkBankAccount(array $data, ?array $stored): ?array
    {
        $sent = array_intersect_key($data, array_flip(['bank_type', 'bank_account_number', 'bank_account_name']));
        if ($sent === []) {
            return null;
        }

        $hasStored = $stored !== null && BankAccountInput::isComplete($stored);
        [$bank, $errors] = BankAccountInput::check(
            $data,
            $this->activeBankSlugs(),
            $stored['bank_type'] ?? null,
            $hasStored
        );
        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return $bank;
    }

    /**
     * Slug bank aktif dari Master Bank. Container selalu mengisi BankMaster;
     * null (hanya bila dibuat tanpa BankMaster) = daftar bank tidak diperiksa.
     */
    private function activeBankSlugs(): ?array
    {
        return $this->banks?->activeSlugs();
    }

    public function checkAvailability(array $user, string $referralCode, ?int $ignoreAffiliateId = null): array
    {
        AffiliatePolicy::ensureCanGenerateReferralCode($user);

        $normalized = $this->normalizeCode($referralCode);
        $this->assertReferralCodeFormat($normalized);

        // Pemilik showroom memeriksa di showroom-nya sendiri. Admin tidak
        // memeriksa untuk showroom tertentu, jadi memakai aturan paling ketat.
        $taken = ($user['role'] ?? null) === 'seller'
            ? $this->repository->referralCodeTakenInShowroom((int) $user['id'], $normalized, $ignoreAffiliateId)
            : $this->repository->referralCodeExists($normalized, $ignoreAffiliateId);

        return [
            'referral_code' => $normalized,
            'is_available' => ! $taken,
        ];
    }

    public function updateSettings(array $user, int $affiliateId, array $data): array
    {
        $affiliate = $this->requireAffiliate($affiliateId);
        AffiliatePolicy::ensureCanManage($user, $affiliate);
        $commissionType = $data['commission_type'] ?? $affiliate['commission_type'];
        $referralCode = isset($data['referral_code'])
            ? $this->normalizeCode($data['referral_code'])
            : $affiliate['referral_code'];

        if ($this->repository->referralCodeTakenInShowroom((int) $affiliate['seller_user_id'], $referralCode, $affiliateId)) {
            throw new ValidationException([
                'referral_code' => 'Kode referral sudah dipakai.',
            ]);
        }

        if (($data['status'] ?? $affiliate['status']) === 'active' && ($affiliate['status'] ?? null) !== 'active') {
            $this->ensureMarketingQuotaAvailable($user, (int) $affiliate['seller_user_id']);
        }

        $this->repository->updateSettings($affiliateId, [
            'referral_code' => $referralCode,
            'commission_type' => $commissionType,
            'commission_percent' => $commissionType === 'percent'
                ? (float) ($data['commission_percent'] ?? $affiliate['commission_percent'])
                : 0,
            'commission_flat' => $commissionType === 'flat'
                ? (float) ($data['commission_flat'] ?? $affiliate['commission_flat'])
                : 0,
            'status' => $data['status'] ?? $affiliate['status'],
            'updated_at' => date('Y-m-d H:i:s'),
        ]);

        return AffiliateMapper::affiliate($this->requireAffiliate($affiliateId));
    }

    public function generate(array $user, array $data = []): array
    {
        AffiliatePolicy::ensureCanGenerateReferralCode($user);

        $code = $this->generateReferralCode($data['prefix'] ?? null);

        return [
            'referral_code' => $code,
            'is_available' => true,
        ];
    }

    /**
     * $showroomSlug: showroom di tautan marketing (carlynk.id/{showroom}/{kode}
     * atau domain showroom). Tanpa itu, tautan lama /af/{kode}: lihat
     * AffiliateRepository::findByReferralCode().
     */
    public function validateCode(string $referralCode, ?string $showroomSlug = null): array
    {
        $normalized = $this->normalizeCode($referralCode);
        $affiliate = $this->repository->findPublicContextByReferralCode(
            $normalized,
            $this->sellerUserIdForShowroomSlug($showroomSlug)
        );
        $showroomNumber = $affiliate ? self::showroomChatNumber($affiliate) : '';
        // Pemilik menyalakan "Alihkan chat ke Showroom": chat ke nomor
        // showroom, dan nomor marketing tidak ikut dikirim ke pembeli.
        $chatToShowroom = $affiliate !== null
            && (int) ($affiliate['showroom_is_affiliate_chat_to_showroom'] ?? 0) === 1
            && $showroomNumber !== '';

        return [
            'referral_code' => $normalized,
            'is_valid' => $affiliate !== null && ($affiliate['status'] ?? null) === 'active',
            'affiliate_id' => $affiliate ? (int) $affiliate['id'] : null,
            'seller_user_id' => $affiliate ? (int) $affiliate['seller_user_id'] : null,
            'contact_whatsapp' => $affiliate
                ? ($chatToShowroom ? $showroomNumber : ($affiliate['affiliate_phone_number'] ?: ($showroomNumber !== '' ? $showroomNumber : null)))
                : null,
            'chat_to_showroom' => $chatToShowroom,
            'affiliate' => $affiliate
                ? [
                    'id' => (int) $affiliate['user_id'],
                    // Endpoint ini publik: email tidak disertakan, begitu juga
                    // nomor pribadi pemilik. Nomor untuk dihubungi ada di
                    // contact_whatsapp.
                    'name' => $affiliate['affiliate_name'] ?? null,
                    'phone_number' => $chatToShowroom ? null : ($affiliate['affiliate_phone_number'] ?? null),
                ]
                : null,
            'seller' => $affiliate
                ? [
                    'id' => (int) $affiliate['seller_user_id'],
                    'name' => $affiliate['seller_name'] ?? null,
                ]
                : null,
            'showroom' => $affiliate && isset($affiliate['showroom_id']) && $affiliate['showroom_id'] !== null
                ? [
                    'id' => (int) $affiliate['showroom_id'],
                    'slug' => $affiliate['showroom_slug'] ?? null,
                    'name' => $affiliate['showroom_name'] ?? null,
                    'address' => $affiliate['showroom_address'] ?? null,
                    // Kota untuk kartu Info Showroom di Beranda buyer.
                    'city_name' => $affiliate['showroom_city_name'] ?? null,
                    'phone_number' => $affiliate['showroom_phone_number'] ?? null,
                    'header_logo_url' => $affiliate['showroom_header_logo_url'] ?? null,
                    'header_color' => $affiliate['showroom_header_color'] ?? null,
                    'icon_url' => $affiliate['showroom_icon_url'] ?? null,
                    'tab_title' => $affiliate['showroom_tab_title'] ?? null,
                    // Sosial media untuk kartu Info Showroom di Beranda buyer.
                    'instagram_url' => $affiliate['showroom_instagram_url'] ?? null,
                    'facebook_url' => $affiliate['showroom_facebook_url'] ?? null,
                    'youtube_url' => $affiliate['showroom_youtube_url'] ?? null,
                    'tiktok_url' => $affiliate['showroom_tiktok_url'] ?? null,
                    'is_active' => PublicShowroomVisibility::isLive($affiliate['showroom_is_active'] ?? 1, $affiliate['seller_is_approved'] ?? 1),
                ]
                : null,
        ];
    }

    public function recordClick(array $data, ?string $ipAddress, ?string $userAgent): array
    {
        $affiliate = $this->repository->findByReferralCode(
            $this->normalizeCode($data['referral_code']),
            $this->sellerUserIdForShowroomSlug($data['showroom_slug'] ?? null)
        );

        if (! $affiliate || ($affiliate['status'] ?? null) !== 'active') {
            throw new NotFoundException('Kode referral tidak ditemukan.');
        }

        try {
            $this->pdo->beginTransaction();
            $clickId = $this->clickLogs->create((int) $affiliate['id'], [
                'clicked_at' => date('Y-m-d H:i:s'),
                'ip_address' => $ipAddress,
                'user_agent' => $userAgent,
                'landing_url' => $data['landing_url'] ?? null,
                'created_at' => date('Y-m-d H:i:s'),
            ]);
            $this->clickLogs->incrementAffiliateClicks((int) $affiliate['id']);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return [
            'id' => $clickId,
            'affiliate_id' => (int) $affiliate['id'],
            'referral_code' => $affiliate['referral_code'],
            'clicked_at' => date('Y-m-d H:i:s'),
        ];
    }

    public function createLedger(array $user, int $affiliateId, array $data): array
    {
        $affiliate = $this->requireAffiliate($affiliateId);
        AffiliatePolicy::ensureCanManage($user, $affiliate);

        $startedTransaction = ! $this->pdo->inTransaction();

        try {
            if ($startedTransaction) {
                $this->pdo->beginTransaction();
            }
            $ledgerId = $this->ledgers->create([
                'affiliate_id' => $affiliateId,
                'affiliate_user_id' => (int) $affiliate['user_id'],
                'transaction_id' => isset($data['transaction_id']) ? (int) $data['transaction_id'] : null,
                'seller_user_id' => $data['seller_user_id'] ?? null,
                'showroom_id' => $data['showroom_id'] ?? null,
                'buyer_user_id' => $data['buyer_user_id'] ?? null,
                'source_type' => $data['source_type'] ?? (isset($data['transaction_id']) ? 'transaction' : null),
                'source_id' => $data['source_id'] ?? (isset($data['transaction_id']) ? (string) $data['transaction_id'] : null),
                'entry_type' => $data['entry_type'],
                'rule_source' => $data['rule_source'] ?? null,
                'commission_type' => $data['commission_type'] ?? null,
                'commission_value_snapshot' => $data['commission_value_snapshot'] ?? null,
                'base_amount' => $data['base_amount'] ?? null,
                'commission_amount' => (float) $data['amount'],
                'amount' => (float) $data['amount'],
                'currency' => $data['currency'] ?? 'IDR',
                'ledger_status' => $data['ledger_status'] ?? null,
                'status_reason' => $data['status_reason'] ?? null,
                'settlement_id' => null,
                'finality_event' => $data['finality_event'] ?? null,
                'accrued_at' => ($data['ledger_status'] ?? null) === 'accrued' ? date('Y-m-d H:i:s') : null,
                'notes' => $data['notes'] ?? null,
                'created_at' => date('Y-m-d H:i:s'),
                'updated_at' => date('Y-m-d H:i:s'),
            ]);
            $this->ledgers->syncAffiliateAggregate($affiliateId);
            if ($startedTransaction) {
                $this->pdo->commit();
            }
        } catch (Throwable $exception) {
            if ($startedTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return AffiliateMapper::ledger($this->ledgers->findById($ledgerId));
    }

    public function listLedgers(array $user, int $affiliateId, array $filters): array
    {
        $affiliate = $this->requireAffiliate($affiliateId);
        AffiliatePolicy::ensureCanManage($user, $affiliate);
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));
        $offset = ($page - 1) * $limit;

        return [
            'ledgers' => AffiliateMapper::ledgers($this->ledgers->listByAffiliate($affiliateId, $limit, $offset)),
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->ledgers->countByAffiliate($affiliateId),
            ],
        ];
    }

    public function resolveTransactionAttribution(string $referralCode, int $sellerUserId): array
    {
        $normalized = $this->normalizeCode($referralCode);
        // Marketing showroom pemilik mobil ini. Kode yang hanya ada di
        // showroom lain tetap dijawab "tidak sesuai", seperti sebelumnya.
        $affiliate = $this->repository->findByReferralCode($normalized, $sellerUserId)
            ?? $this->repository->findByReferralCode($normalized);

        if (! $affiliate || ($affiliate['status'] ?? null) !== 'active') {
            throw new ValidationException([
                'affiliate_referral_code' => 'Affiliate context tidak valid.',
            ]);
        }

        if ((int) $affiliate['seller_user_id'] !== $sellerUserId) {
            throw new ValidationException([
                'affiliate_referral_code' => 'Affiliate tidak sesuai dengan seller mobil yang dipilih.',
            ]);
        }

        return [
            'affiliate_id' => (int) $affiliate['id'],
            'affiliate_referral_code_snapshot' => $affiliate['referral_code'],
        ];
    }

    public function me(array $user): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ValidationException([
                'user' => 'Affiliate dashboard hanya tersedia untuk level user affiliate.',
            ]);
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);

        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        $result = AffiliateMapper::affiliate($affiliate);
        $recentLimit = 5;
        // Dengan data mobil & transaksi, supaya Komisi terbaru di dashboard
        // memakai nama mobil seperti halaman Komisi.
        $recentLedgers = $this->ledgers->listDetailedByAffiliate((int) $affiliate['id'], $recentLimit, 0);

        return array_merge($result, [
            'seller' => [
                'id' => (int) $affiliate['seller_user_id'],
                'name' => $affiliate['seller_name'] ?? null,
                'email' => $affiliate['seller_email'] ?? null,
                'phone_number' => $affiliate['seller_phone_number'] ?? null,
            ],
            'showroom' => isset($affiliate['showroom_id']) && $affiliate['showroom_id'] !== null
                ? [
                    'id' => (int) $affiliate['showroom_id'],
                    'slug' => $affiliate['showroom_slug'] ?? null,
                    'name' => $affiliate['showroom_name'] ?? null,
                    'address' => $affiliate['showroom_address'] ?? null,
                    'phone_number' => $affiliate['showroom_phone_number'] ?? null,
                    // Logo dan warna header rancangan showroom: header halaman
                    // akun marketing memakai tampilan yang sama.
                    'header_logo_url' => $affiliate['showroom_header_logo_url'] ?? null,
                    'header_color' => $affiliate['showroom_header_color'] ?? null,
                    // Ikon dan judul tab browser akun marketing, sama dengan
                    // halaman buyer showroom itu.
                    'icon_url' => $affiliate['showroom_icon_url'] ?? null,
                    'tab_title' => $affiliate['showroom_tab_title'] ?? null,
                    // Kota untuk kotak Alamat di kartu Showroom Anda.
                    'city_name' => $affiliate['showroom_city_name'] ?? null,
                ]
                : null,
            'recent_ledgers' => AffiliateMapper::ledgers($recentLedgers),
            'ledger_meta' => [
                'page' => 1,
                'limit' => $recentLimit,
                'total' => $this->ledgers->countByAffiliate((int) $affiliate['id']),
            ],
            'summary' => [
                'total_clicks' => (int) ($affiliate['total_clicks'] ?? 0),
                'total_transactions' => (int) ($affiliate['total_transactions'] ?? 0),
                'total_commission' => (float) ($affiliate['total_commission'] ?? 0),
            ],
        ]);
    }

    public function myClicks(array $user, array $filters): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ValidationException([
                'user' => 'Aktivitas affiliate hanya tersedia untuk level user affiliate.',
            ]);
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);

        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));
        $offset = ($page - 1) * $limit;
        $clicks = $this->clickLogs->listByAffiliate((int) $affiliate['id'], $limit, $offset);
        $topLanding = $this->clickLogs->topLandingByAffiliate((int) $affiliate['id']);

        return [
            'clicks' => array_map(static fn (array $click): array => [
                'id' => (int) $click['id'],
                'affiliate_id' => (int) $click['affiliate_id'],
                'clicked_at' => $click['clicked_at'],
                'landing_url' => $click['landing_url'] ?? null,
                'created_at' => $click['created_at'] ?? null,
            ], $clicks),
            'summary' => [
                'total_clicks' => $this->clickLogs->countByAffiliate((int) $affiliate['id']),
                'today_clicks' => $this->clickLogs->todayCountByAffiliate((int) $affiliate['id']),
                'top_landing_url' => $topLanding['landing_url'] ?? null,
                'top_landing_clicks' => isset($topLanding['total']) ? (int) $topLanding['total'] : 0,
            ],
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->clickLogs->countByAffiliate((int) $affiliate['id']),
            ],
        ];
    }

    public function myLedgers(array $user, array $filters): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ValidationException([
                'user' => 'Ledger affiliate hanya tersedia untuk level user affiliate.',
            ]);
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);

        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));
        $offset = ($page - 1) * $limit;
        $ledgers = AffiliateMapper::ledgers($this->ledgers->listDetailedByAffiliate((int) $affiliate['id'], $limit, $offset));
        $aggregate = $this->ledgers->aggregateByAffiliate((int) $affiliate['id']);

        return [
            'ledgers' => $ledgers,
            'summary' => [
                'total_commission' => (float) ($aggregate['total_commission'] ?? 0),
                'total_transactions' => (int) ($aggregate['total_transactions'] ?? 0),
                'pending_total' => (float) ($aggregate['pending_total'] ?? 0),
                'confirmed_total' => (float) ($aggregate['confirmed_total'] ?? 0),
                'status_available' => true,
                // Komisi penjualan + penyesuaian admin per status (tanpa payout).
                'status_totals' => AffiliateDashboardStats::statuses(
                    $this->ledgers->statusTotalsByAffiliate((int) $affiliate['id'], ['accrual', 'adjustment'])
                ),
            ],
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->ledgers->countByAffiliate((int) $affiliate['id']),
            ],
        ];
    }

    public function mySettlements(array $user, array $filters): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ValidationException([
                'user' => 'Settlement affiliate hanya tersedia untuk level user affiliate.',
            ]);
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);

        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));
        $offset = ($page - 1) * $limit;
        $eligibleLimit = max(1, min((int) ($filters['eligible_limit'] ?? 10), 50));
        $eligibleOffset = max(0, (int) ($filters['eligible_offset'] ?? 0));

        return [
            'summary' => $this->normalizeSettlementAggregate($this->ledgers->settlementAggregateByAffiliate((int) $affiliate['id'])),
            'eligible_ledgers' => AffiliateMapper::ledgers(
                $this->ledgers->listEligibleDetailedByAffiliate((int) $affiliate['id'], $eligibleLimit, $eligibleOffset)
            ),
            'settlements' => AffiliateMapper::settlements(
                $this->settlements->listByAffiliate((int) $affiliate['id'], $limit, $offset)
            ),
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->settlements->countByAffiliate((int) $affiliate['id']),
            ],
        ];
    }

    /**
     * Data grafik Dashboard marketing (lihat AffiliateDashboardStats).
     */
    public function myStats(array $user): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ValidationException([
                'user' => 'Statistik marketing hanya tersedia untuk level user affiliate.',
            ]);
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);

        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        $affiliateId = (int) $affiliate['id'];
        $today = date('Y-m-d H:i:s');
        $since = AffiliateDashboardStats::since($today, 6);
        $aggregate = $this->ledgers->aggregateByAffiliate($affiliateId);

        return AffiliateDashboardStats::build(
            $this->clickLogs->dailyCountsByAffiliate($affiliateId, $since),
            $this->ledgers->dashboardRowsByAffiliate($affiliateId, $since),
            $this->ledgers->statusTotalsByAffiliate($affiliateId),
            $this->repository->customerCountsByAffiliate($affiliateId, AffiliateDashboardStats::dailySince($today, 14)),
            [
                'clicks' => $this->clickLogs->countByAffiliate($affiliateId),
                'today_clicks' => $this->clickLogs->todayCountByAffiliate($affiliateId),
                'transactions' => (int) ($aggregate['total_transactions'] ?? 0),
                'commission' => (float) ($aggregate['total_commission'] ?? 0),
            ],
            $today,
            6,
            14,
            $this->repository->journeyCountsByAffiliate($affiliateId, substr($today, 0, 10))
        );
    }

    public function adminSettlements(array $user, array $filters): array
    {
        AffiliatePolicy::ensureCanManageSettlement($user);
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));
        $offset = ($page - 1) * $limit;

        return [
            'settlements' => AffiliateMapper::settlements(
                $this->settlements->listAll($filters, $limit, $offset)
            ),
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->settlements->countAll($filters),
            ],
        ];
    }

    public function adminLedgers(array $user, array $filters): array
    {
        AffiliatePolicy::ensureCanManageSettlement($user);
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 50), 100));
        $offset = ($page - 1) * $limit;

        return [
            'ledgers' => AffiliateMapper::ledgers(
                $this->ledgers->listAllDetailed($filters, $limit, $offset)
            ),
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->ledgers->countAll($filters),
            ],
        ];
    }

    public function sellerCommissionRules(array $user, array $filters): array
    {
        $sellerUserId = (int) $user['id'];
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);

        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 50), 100));
        $offset = ($page - 1) * $limit;
        $globalRule = $this->commissionRules->findGlobalRuleBySeller($sellerUserId);
        $overrides = $this->commissionRules->listOverridesBySeller($sellerUserId, $limit, $offset);

        return [
            'global_rule' => $globalRule ? $this->mapCommissionRule($globalRule, 'global') : null,
            'overrides' => array_map(fn (array $rule): array => $this->mapCommissionRule($rule, 'override'), $overrides),
            'meta' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $this->commissionRules->countOverridesBySeller($sellerUserId),
                'priority' => 'override_over_global',
            ],
        ];
    }

    public function upsertSellerGlobalCommissionRule(array $user, array $data): array
    {
        $sellerUserId = (int) $user['id'];
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);
        $normalized = $this->normalizeCommissionPayload($data, null);
        $current = $this->commissionRules->findGlobalRuleBySeller($sellerUserId);

        if ($current) {
            $this->commissionRules->update((int) $current['id'], array_merge($normalized, [
                'car_id' => null,
                'updated_at' => date('Y-m-d H:i:s'),
            ]));

            return $this->mapCommissionRule($this->requireCommissionRule((int) $current['id']), 'global');
        }

        $ruleId = $this->commissionRules->create(array_merge($normalized, [
            'seller_user_id' => $sellerUserId,
            'car_id' => null,
            'created_at' => date('Y-m-d H:i:s'),
        ]));

        return $this->mapCommissionRule($this->requireCommissionRule($ruleId), 'global');
    }

    public function createSellerCommissionOverride(array $user, array $data): array
    {
        $sellerUserId = (int) $user['id'];
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);
        $carId = (int) ($data['car_id'] ?? 0);
        $this->assertSellerCarExists($sellerUserId, $carId);

        if ($this->commissionRules->findOverrideByCar($sellerUserId, $carId) !== null) {
            throw new ValidationException([
                'car_id' => 'Override komisi untuk mobil ini sudah ada.',
            ]);
        }

        $ruleId = $this->commissionRules->create(array_merge($this->normalizeCommissionPayload($data, $carId), [
            'seller_user_id' => $sellerUserId,
            'car_id' => $carId,
            'created_at' => date('Y-m-d H:i:s'),
        ]));

        return $this->mapCommissionRule($this->requireCommissionRule($ruleId), 'override');
    }

    public function updateSellerCommissionOverride(array $user, int $ruleId, array $data): array
    {
        $sellerUserId = (int) $user['id'];
        AffiliatePolicy::ensureCanManageCommission($user, $sellerUserId);
        $rule = $this->requireCommissionRule($ruleId);

        if ((int) $rule['seller_user_id'] !== $sellerUserId || $rule['car_id'] === null) {
            throw new NotFoundException('Override komisi tidak ditemukan.');
        }

        $carId = (int) ($data['car_id'] ?? $rule['car_id']);
        $this->assertSellerCarExists($sellerUserId, $carId);

        $existing = $this->commissionRules->findOverrideByCar($sellerUserId, $carId, $ruleId);
        if ($existing !== null) {
            throw new ValidationException([
                'car_id' => 'Override komisi untuk mobil ini sudah ada.',
            ]);
        }

        $this->commissionRules->update($ruleId, array_merge($this->normalizeCommissionPayload($data, $carId), [
            'car_id' => $carId,
            'updated_at' => date('Y-m-d H:i:s'),
        ]));

        return $this->mapCommissionRule($this->requireCommissionRule($ruleId), 'override');
    }

    /**
     * Membatalkan komisi karena transaksinya diretur showroom.
     *
     * Menolak bila komisi sudah `paid_out` (uangnya sudah keluar) atau masih
     * `pending` di batch settlement (batch itu nanti akan membayarnya).
     * Membatalkan ledger dalam kedua kondisi itu membuat pembukuan tidak cocok.
     */
    public function voidCommissionForReturnedTransaction(array $transaction, string $reason): ?array
    {
        $transactionId = (int) ($transaction['id'] ?? 0);
        if ($transactionId <= 0) {
            return null;
        }

        $ledger = $this->ledgers->findAccrualByTransactionId($transactionId);
        if (! $ledger) {
            return null;
        }

        $statusSekarang = (string) ($ledger['ledger_status'] ?? '');

        if ($statusSekarang === 'voided') {
            return AffiliateMapper::ledger($ledger);
        }

        // Pesan juga dikirim sebagai message utama supaya toast showroom
        // menampilkannya, bukan "Validation failed".
        if ($statusSekarang === 'paid_out') {
            $pesan = 'Komisi marketing untuk transaksi ini sudah dibayarkan lewat settlement, '
                . 'sehingga transaksi tidak bisa diretur.';
            throw new ValidationException(['commission_ledger' => $pesan], $pesan);
        }

        if ($statusSekarang === 'pending') {
            $pesan = 'Komisi marketing untuk transaksi ini sedang diproses dalam batch settlement. '
                . 'Minta admin membatalkan batch settlement-nya lebih dulu sebelum meretur.';
            throw new ValidationException(['commission_ledger' => $pesan], $pesan);
        }

        $this->ledgers->updateStatusesByIds([(int) $ledger['id']], 'voided', null, $reason);
        $this->ledgers->syncAffiliateAggregate((int) $ledger['affiliate_id']);

        return AffiliateMapper::ledger($this->ledgers->findById((int) $ledger['id']) ?? $ledger);
    }

    /**
     * Tanggal komisi tercatat: tanggal pelunasan bila showroom mencatatnya
     * (dipakai untuk laporan dan batas cair), selain itu saat ini.
     */
    private function accrualDate(array $transaction, string $now): string
    {
        $completionPaidAt = trim((string) ($transaction['completion_paid_at'] ?? ''));
        if ($completionPaidAt === '') {
            return $now;
        }

        // Pelunasan hari ini memakai jam sekarang; tanggal mundur memakai
        // awal hari tanggal itu.
        return substr($completionPaidAt, 0, 10) === substr($now, 0, 10) ? $now : $completionPaidAt;
    }

    public function accrueCommissionForPaidTransaction(array $transaction): ?array
    {
        $transactionId = (int) ($transaction['id'] ?? 0);
        $affiliateId = isset($transaction['affiliate_id']) ? (int) $transaction['affiliate_id'] : 0;

        // Komisi terbit saat pelunasan (`paid`), bukan saat Booking Fee.
        // Cicilan pelunasan tidak ada: transaksi Booking Fee langsung `paid`
        // ketika showroom mencatat pelunasan.
        $statusFinal = ['paid'];

        if ($transactionId <= 0 || $affiliateId <= 0
            || ! in_array($transaction['transaction_status'] ?? null, $statusFinal, true)) {
            return null;
        }

        $existing = $this->ledgers->findAccrualByTransactionId($transactionId);
        if ($existing) {
            $this->notifyCommissionAccrued($existing, $transaction);
            return AffiliateMapper::ledger($existing);
        }

        $rule = $this->resolveEffectiveCommissionRule((int) $transaction['seller_user_id'], (int) $transaction['car_id']);
        if ($rule === null) {
            return null;
        }

        $baseAmount = (float) ($transaction['car_price'] ?? 0);
        if ($baseAmount <= 0) {
            return null;
        }

        $commissionAmount = $this->calculateCommissionAmount($rule, $baseAmount);
        if ($commissionAmount <= 0) {
            return null;
        }

        $now = date('Y-m-d H:i:s');
        $startedTransaction = ! $this->pdo->inTransaction();

        try {
            if ($startedTransaction) {
                $this->pdo->beginTransaction();
            }
            $ledgerId = $this->ledgers->create([
                'affiliate_id' => $affiliateId,
                'affiliate_user_id' => isset($transaction['affiliate_user_id']) && $transaction['affiliate_user_id'] !== null
                    ? (int) $transaction['affiliate_user_id']
                    : (int) ($this->repository->findById($affiliateId)['user_id'] ?? 0),
                'transaction_id' => $transactionId,
                'seller_user_id' => (int) $transaction['seller_user_id'],
                'showroom_id' => isset($transaction['showroom_id']) && $transaction['showroom_id'] !== null
                    ? (int) $transaction['showroom_id']
                    : null,
                'buyer_user_id' => isset($transaction['buyer_user_id']) ? (int) $transaction['buyer_user_id'] : null,
                'source_type' => 'transaction',
                'source_id' => (string) $transactionId,
                'entry_type' => 'accrual',
                'rule_source' => $rule['car_id'] === null ? 'global' : 'car_override',
                'commission_type' => $rule['commission_type'],
                'commission_value_snapshot' => $rule['commission_type'] === 'percent'
                    ? (float) $rule['commission_percent']
                    : (float) $rule['commission_flat'],
                'base_amount' => $baseAmount,
                'commission_amount' => $commissionAmount,
                'amount' => $commissionAmount,
                'currency' => 'IDR',
                'ledger_status' => 'accrued',
                'status_reason' => 'transaction_paid',
                'settlement_id' => null,
                'finality_event' => 'paid',
                // Tanggal pelunasan = dasar laporan dan batas cair 14 hari kerja.
                'accrued_at' => $this->accrualDate($transaction, $now),
                'notes' => sprintf(
                    'Accrued automatically when transaction %s reached %s.',
                    $transaction['transaction_code'] ?? ('#' . $transactionId),
                    $transaction['transaction_status'] ?? 'paid'
                ),
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $this->ledgers->syncAffiliateAggregate($affiliateId);
            if ($startedTransaction) {
                $this->pdo->commit();
            }
        } catch (Throwable $exception) {
            if ($startedTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        $ledger = $this->ledgers->findById($ledgerId);
        if ($ledger) {
            $this->notifyCommissionAccrued($ledger, $transaction);
        }

        return AffiliateMapper::ledger($ledger);
    }

    public function createSettlementBatch(array $user, array $data): array
    {
        AffiliatePolicy::ensureCanManageSettlement($user);
        $affiliateId = (int) $data['affiliate_id'];
        $affiliate = $this->requireAffiliate($affiliateId);
        $ledgerIds = array_values(array_unique(array_map('intval', $data['ledger_ids'] ?? [])));
        $eligibleLedgers = $this->ledgers->findEligibleAccrualsForAffiliate($affiliateId, $ledgerIds);

        if (count($eligibleLedgers) !== count($ledgerIds)) {
            throw new ValidationException([
                'ledger_ids' => 'Sebagian ledger tidak eligible untuk settlement.',
            ]);
        }

        $requestedAmount = array_reduce(
            $eligibleLedgers,
            static fn (float $carry, array $ledger): float => $carry + (float) ($ledger['amount'] ?? 0),
            0.0
        );
        $now = date('Y-m-d H:i:s');

        try {
            $this->pdo->beginTransaction();
            $batchId = $this->settlements->createBatch([
                'settlement_code' => $this->generateSettlementCode(),
                'affiliate_id' => $affiliateId,
                'affiliate_user_id' => (int) $affiliate['user_id'],
                'requested_amount' => $requestedAmount,
                'currency' => $data['currency'] ?? 'IDR',
                'ledger_count' => count($eligibleLedgers),
                'status' => 'pending',
                'payment_method' => $data['payment_method'] ?? null,
                'payment_reference' => $data['payment_reference'] ?? null,
                'payment_note' => $data['payment_note'] ?? ($data['notes'] ?? null),
                'proof_file_url' => $data['proof_file_url'] ?? null,
                'period_start' => $data['period_start'] ?? null,
                'period_end' => $data['period_end'] ?? null,
                'requested_by' => (int) $user['id'],
                'approved_by' => null,
                'paid_by' => null,
                'cancelled_by' => null,
                'notes' => $data['notes'] ?? ($data['payment_note'] ?? null),
                'requested_at' => $now,
                'settled_at' => null,
                'cancelled_at' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            $this->settlements->attachItems($batchId, array_map(
                static fn (array $ledger): array => [
                    'ledger_id' => (int) $ledger['id'],
                    'amount_snapshot' => (float) ($ledger['amount'] ?? 0),
                    'created_at' => $now,
                ],
                $eligibleLedgers
            ));
            $this->ledgers->updateStatusesByIds($ledgerIds, 'pending', $batchId, 'settlement_pending');
            $this->settlements->createHistory($batchId, null, 'pending', $data['payment_note'] ?? ($data['notes'] ?? null), (int) $user['id']);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        return AffiliateMapper::settlement($this->settlementWithRelations($batchId));
    }

    public function updateSettlementBatchStatus(array $user, int $batchId, array $data): array
    {
        AffiliatePolicy::ensureCanManageSettlement($user);
        $batch = $this->requireSettlementBatch($batchId);
        $status = (string) $data['status'];
        $now = date('Y-m-d H:i:s');

        if (($batch['status'] ?? null) === $status) {
            return AffiliateMapper::settlement($this->settlementWithRelations($batchId));
        }

        if (($batch['status'] ?? null) !== 'pending') {
            throw new ValidationException([
                'status' => 'Hanya settlement batch pending yang boleh diubah.',
            ]);
        }

        // Komisi tidak boleh tercatat dibayar tanpa bukti transfer, lewat
        // endpoint mana pun (temuan simulasi 29 Desember 2026).
        if ($status === 'settled' && trim((string) ($data['proof_file_url'] ?? ($batch['proof_file_url'] ?? ''))) === '') {
            throw new ValidationException([
                'proof' => 'Bukti transfer wajib diunggah sebelum komisi ditandai dibayar.',
            ]);
        }

        $ledgerIds = $this->settlementLedgerIds($batchId);
        $ledgerStatus = $status === 'settled' ? 'paid_out' : 'accrued';

        try {
            $this->pdo->beginTransaction();
            $this->settlements->updateBatchStatus($batchId, [
                'status' => $status,
                'notes' => $data['notes'] ?? ($data['payment_note'] ?? ($batch['notes'] ?? null)),
                'payment_method' => $data['payment_method'] ?? ($batch['payment_method'] ?? null),
                'payment_reference' => $data['payment_reference'] ?? ($batch['payment_reference'] ?? null),
                'payment_note' => $data['payment_note'] ?? ($data['notes'] ?? ($batch['payment_note'] ?? null)),
                'proof_file_url' => $data['proof_file_url'] ?? ($batch['proof_file_url'] ?? null),
                'paid_by' => $status === 'settled' ? (int) $user['id'] : ($batch['paid_by'] ?? null),
                'cancelled_by' => $status === 'cancelled' ? (int) $user['id'] : ($batch['cancelled_by'] ?? null),
                'settled_at' => $status === 'settled' ? $now : null,
                'cancelled_at' => $status === 'cancelled' ? $now : null,
                'updated_at' => $now,
            ]);
            $this->ledgers->updateStatusesByIds(
                $ledgerIds,
                $ledgerStatus,
                $status === 'cancelled' ? null : $batchId,
                $status === 'settled' ? 'settlement_settled' : 'settlement_cancelled',
                'pending'
            );
            $this->settlements->createHistory($batchId, (string) $batch['status'], $status, $data['payment_note'] ?? ($data['notes'] ?? null), (int) $user['id']);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }

            throw $exception;
        }

        $updated = $this->settlementWithRelations($batchId);
        if ($status === 'settled') {
            $this->notifySettlementPaid($updated);
        }

        return AffiliateMapper::settlement($updated);
    }

    /**
     * "Tandai dibayar": admin mencatat transfer komisi satu batch beserta
     * buktinya. Gambar disimpan sebagai .webp di folder settlements/, yang
     * tidak bisa dibuka langsung (public/index.php); Marketing dan admin
     * melihatnya lewat GET /api/affiliate/settlements/{id}/proof.
     */
    public function settleSettlementBatch(array $user, int $batchId, array $data): array
    {
        AffiliatePolicy::ensureCanManageSettlement($user);
        $batch = $this->requireSettlementBatch($batchId);

        if (($batch['status'] ?? null) !== 'pending') {
            throw new ValidationException([
                'status' => 'Batch ini sudah tidak menunggu pembayaran. Muat ulang halaman.',
            ]);
        }

        if ($this->storage === null) {
            throw new ValidationException(['proof' => 'Bukti transfer belum bisa disimpan. Coba lagi nanti.']);
        }

        $proof = WebpUpload::convert($data['proof'], $data['mime_type'] ?? null, WebpUpload::PROOF)['file'];
        $stored = $this->storage->storeUploadedFile($proof, 'settlements/' . $batchId);

        try {
            return $this->updateSettlementBatchStatus($user, $batchId, [
                'status' => 'settled',
                'payment_method' => $data['payment_method'] ?? null,
                'payment_reference' => $data['payment_reference'] ?? null,
                'payment_note' => $data['payment_note'] ?? null,
                'proof_file_url' => $stored['file_path'],
            ]);
        } catch (Throwable $exception) {
            // Berkas dibuang hanya bila batch-nya tidak jadi tercatat dibayar;
            // gagal kirim notifikasi sesudah tersimpan tidak menghapus bukti.
            $current = $this->settlements->findBatchById($batchId);
            if (($current['proof_file_url'] ?? null) !== $stored['file_path']) {
                $this->storage->delete($stored['file_path']);
            }

            throw $exception;
        }
    }

    public function settlementDetail(array $user, int $batchId): array
    {
        $batch = $this->settlementWithRelations($batchId);
        $this->ensureCanViewSettlement($user, $batch);

        return AffiliateMapper::settlement($batch);
    }

    /** Foto bukti pembayaran komisi yang tersimpan di server ini. */
    public function settlementProof(array $user, int $batchId): array
    {
        $batch = $this->requireSettlementBatch($batchId);
        $this->ensureCanViewSettlement($user, $batch);

        $path = (string) ($batch['proof_file_url'] ?? '');
        if ($this->storage === null || ! AffiliateMapper::isStoredSettlementProof($path)) {
            throw new NotFoundException('Bukti transfer tidak ditemukan.');
        }

        return TransferProofFile::read($this->storage, $path, 'bukti-komisi-' . $batchId);
    }

    private function ensureCanViewSettlement(array $user, array $batch): void
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            AffiliatePolicy::ensureCanManageSettlement($user);

            return;
        }

        $affiliate = $this->repository->findByUserId((int) $user['id']);
        if (! $affiliate || (int) $affiliate['id'] !== (int) $batch['affiliate_id']) {
            throw new NotFoundException('Settlement affiliate tidak ditemukan.');
        }
    }

    /**
     * Batas marketing aktif dari Master Harga ("Batasi jumlah marketing"),
     * dicek saat marketing dibuat aktif atau diaktifkan kembali. Marketing
     * nonaktif tidak dihitung, jadi menonaktifkan satu marketing membuka satu
     * tempat. Seperti batas listing (CarService::enforceListingLimit()), Admin
     * dikecualikan; Admin yang sedang masuk sebagai showroom tetap terkena
     * batas, karena saat itu ia beraksi sebagai showroom.
     */
    private function ensureMarketingQuotaAvailable(array $user, int $sellerUserId): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        $limit = $this->marketingLimit($sellerUserId);
        if ($limit === null) {
            return;
        }

        if ($limit <= 0) {
            throw new ValidationException([
                'marketing_limit' => 'Paket showroom Anda belum termasuk marketing aktif. Ganti paket untuk mengaktifkan marketing.',
            ]);
        }

        if ($this->repository->countActiveBySeller($sellerUserId) >= $limit) {
            throw new ValidationException([
                'marketing_limit' => "Paket showroom Anda membolehkan maksimal {$limit} marketing aktif, dan batas itu sudah tercapai. Nonaktifkan marketing lain atau ganti paket untuk menambah.",
            ]);
        }
    }

    /**
     * Batas marketing aktif: batas paket showroom utama + Add-on Marketing
     * yang aktif. null = tanpa batas (paket tanpa batas tidak terpengaruh
     * add-on).
     */
    private function marketingLimit(int $sellerUserId): ?int
    {
        $limit = $this->repository->marketingLimitForSeller($sellerUserId);
        if ($limit === null || $this->addons === null) {
            return $limit;
        }

        return $limit + $this->addons->activeQuantityForSeller($sellerUserId, AddonCatalog::TYPE_MARKETING);
    }

    private function ensureValidUsers(int $affiliateUserId, int $sellerUserId): void
    {
        $affiliateUser = $this->repository->findUser($affiliateUserId);
        $sellerUser = $this->repository->findUser($sellerUserId);

        if (! $affiliateUser) {
            throw new ValidationException(['user_id' => 'Akun marketing tidak ditemukan.']);
        }

        if (! $sellerUser || ($sellerUser['role'] ?? null) !== 'seller') {
            throw new ValidationException(['seller_user_id' => 'Akun seller tidak valid.']);
        }
    }

    private function requireAffiliate(int $affiliateId): array
    {
        $affiliate = $this->repository->findById($affiliateId);

        if (! $affiliate) {
            throw new NotFoundException('Affiliate tidak ditemukan.');
        }

        return $affiliate;
    }

    private function notifyCommissionAccrued(array $ledger, array $transaction): void
    {
        if ($this->notificationService === null) {
            return;
        }

        $affiliateId = (int) ($ledger['affiliate_id'] ?? 0);
        if ($affiliateId <= 0) {
            return;
        }

        $affiliate = $this->repository->findById($affiliateId);
        if (! $affiliate) {
            return;
        }

        $this->notificationService->createCommissionAccruedNotification($ledger, $affiliate, $transaction);
    }

    private function notifySettlementPaid(array $settlement): void
    {
        if ($this->notificationService === null) {
            return;
        }

        $affiliateId = (int) ($settlement['affiliate_id'] ?? 0);
        if ($affiliateId <= 0) {
            return;
        }

        $affiliate = $this->repository->findById($affiliateId);
        if (! $affiliate) {
            return;
        }

        $this->notificationService->createSettlementPaidNotification($settlement, $affiliate);
    }

    private function requireCommissionRule(int $ruleId): array
    {
        $rule = $this->commissionRules->findById($ruleId);

        if (! $rule) {
            throw new NotFoundException('Rule komisi tidak ditemukan.');
        }

        return $rule;
    }

    private function requireSettlementBatch(int $batchId): array
    {
        $batch = $this->settlements->findBatchById($batchId);

        if (! $batch) {
            throw new NotFoundException('Settlement affiliate tidak ditemukan.');
        }

        return $batch;
    }

    private function settlementWithRelations(int $batchId): array
    {
        $batch = $this->requireSettlementBatch($batchId);
        $batch['items'] = $this->settlements->itemsByBatch($batchId);
        $batch['histories'] = $this->settlements->historiesByBatch($batchId);
        $batch['ledger_ids'] = array_map(
            static fn (array $item): int => (int) $item['ledger_id'],
            $batch['items']
        );

        return $batch;
    }

    private function generateReferralCode(?string $prefix = null): string
    {
        $base = $prefix ? $this->normalizeCode($prefix) : 'ref';

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $code = substr($base, 0, 20) . '-' . strtolower(bin2hex(random_bytes(3)));

            if (! $this->repository->referralCodeExists($code)) {
                return $code;
            }
        }

        throw new ValidationException(['referral_code' => 'Kode referral gagal dibuat. Silakan coba lagi.']);
    }

    private function generateSettlementCode(): string
    {
        return 'AFS-' . date('Ymd-His') . '-' . strtoupper(bin2hex(random_bytes(3)));
    }

    /**
     * Pemilik showroom dari slug di tautan marketing. Slug kosong atau tidak
     * dikenal memberi null: kode dicari seperti tautan lama tanpa showroom.
     */
    private function sellerUserIdForShowroomSlug($showroomSlug): ?int
    {
        $slug = is_string($showroomSlug) ? strtolower(trim($showroomSlug)) : '';

        return $slug === '' ? null : $this->repository->findSellerUserIdByShowroomSlug($slug);
    }

    private function normalizeCode(string $referralCode): string
    {
        return strtolower(trim($referralCode));
    }

    private function assertReferralCodeFormat(string $referralCode): void
    {
        if ($referralCode === '' || ! preg_match('/^[a-z0-9_-]+$/', $referralCode)) {
            throw new ValidationException([
                'referral_code' => 'Kode referral hanya boleh berisi huruf, angka, garis bawah, dan tanda hubung.',
            ]);
        }
    }

    private function normalizeCommissionPayload(array $data, ?int $carId): array
    {
        $type = (string) ($data['commission_type'] ?? 'flat');
        $value = (float) ($data['commission_value'] ?? 0);

        if ($type === 'percent' && $value > 100) {
            throw new ValidationException([
                'commission_value' => 'Nilai komisi persen harus antara 0 dan 100.',
            ]);
        }

        return [
            'car_id' => $carId,
            'commission_type' => $type,
            'commission_percent' => $type === 'percent' ? $value : 0,
            'commission_flat' => $type === 'flat' ? $value : 0,
            'status' => ($data['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active',
        ];
    }

    private function assertSellerCarExists(int $sellerUserId, int $carId): void
    {
        if ($carId <= 0 || $this->commissionRules->findSellerCar($sellerUserId, $carId) === null) {
            throw new ValidationException([
                'car_id' => 'Mobil seller tidak ditemukan.',
            ]);
        }
    }

    private function resolveEffectiveCommissionRule(int $sellerUserId, int $carId): ?array
    {
        $override = $this->commissionRules->findOverrideByCar($sellerUserId, $carId, null, true);
        if ($override !== null) {
            return $override;
        }

        return $this->commissionRules->findGlobalRuleBySeller($sellerUserId, true);
    }

    private function calculateCommissionAmount(array $rule, float $baseAmount): float
    {
        if (($rule['commission_type'] ?? null) === 'percent') {
            return round($baseAmount * ((float) ($rule['commission_percent'] ?? 0) / 100), 2);
        }

        return round((float) ($rule['commission_flat'] ?? 0), 2);
    }

    private function settlementLedgerIds(int $batchId): array
    {
        return $this->settlements->ledgerIdsByBatch($batchId);
    }

    private function normalizeSettlementAggregate(array $aggregate): array
    {
        return [
            'total_accrued_commission' => (float) ($aggregate['total_accrued_commission'] ?? 0),
            'total_unsettled_commission' => (float) ($aggregate['total_unsettled_commission'] ?? 0),
            'total_settled_commission' => (float) ($aggregate['total_settled_commission'] ?? 0),
            'eligible_ledger_count' => (int) ($aggregate['eligible_ledger_count'] ?? 0),
            'pending_settlement_total' => (float) ($aggregate['pending_settlement_total'] ?? 0),
        ];
    }

    private function mapCommissionRule(array $rule, string $priority): array
    {
        return [
            'id' => (int) $rule['id'],
            'seller_user_id' => (int) $rule['seller_user_id'],
            'car_id' => isset($rule['car_id']) && $rule['car_id'] !== null ? (int) $rule['car_id'] : null,
            'scope' => $rule['car_id'] === null ? 'global' : 'car_override',
            'priority' => $priority,
            'commission_type' => $rule['commission_type'],
            'commission_value' => $rule['commission_type'] === 'percent'
                ? (float) $rule['commission_percent']
                : (float) $rule['commission_flat'],
            'commission_percent' => (float) ($rule['commission_percent'] ?? 0),
            'commission_flat' => (float) ($rule['commission_flat'] ?? 0),
            'status' => $rule['status'],
            'created_at' => $rule['created_at'] ?? null,
            'updated_at' => $rule['updated_at'] ?? null,
            'car' => isset($rule['car_id']) && $rule['car_id'] !== null
                ? [
                    'id' => (int) $rule['car_id'],
                    'brand_name' => $rule['brand_name'] ?? null,
                    'model_name' => $rule['model_name'] ?? null,
                    'sub_model_name' => $rule['sub_model_name'] ?? null,
                    'listing_status' => $rule['listing_status'] ?? null,
                    'price_cash' => isset($rule['price_cash']) ? (int) $rule['price_cash'] : null,
                ]
                : null,
        ];
    }
}
