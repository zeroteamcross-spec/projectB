<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Validation\BankAccountInput;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Affiliate\Mappers\AffiliateApplicationMapper;
use App\Modules\Affiliate\Repositories\AffiliateApplicationRepository;
use App\Modules\Auth\Services\RegistrationEmailVerificationService;
use App\Modules\Email\Services\AffiliateApplicationEmailService;
use App\Modules\MasterData\Support\BankMaster;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Repositories\ShowroomMenuLabelRepository;
use App\Modules\Showrooms\Services\ShowroomWaNotifier;
use App\Modules\Showrooms\Support\PublicShowroomVisibility;
use PDO;
use Throwable;

/**
 * Pendaftaran Marketing mandiri (keputusan pemilik produk 2026-12-28,
 * docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md):
 * - calon Marketing mengisi formulir lewat link pendaftaran sebuah showroom
 *   (marketing.carlynk.id/affiliate/daftar/{slug}). Emailnya wajib
 *   diverifikasi dengan kode 6 angka lebih dulu (RegistrationEmailVerificationService);
 * - pemilik showroom itu mendapat email dan pemberitahuan, lalu menyetujui
 *   (akun Marketing aktif dibuat, AffiliateService::createFromApplication())
 *   atau menolak (alasan boleh kosong). Admin Carlynk hanya bisa melihat
 *   foto KTP-nya;
 * - satu email satu akun: email yang sudah dipakai akun mana pun, atau masih
 *   menunggu di pendaftaran lain, tidak bisa dipakai mendaftar;
 * - pendaftaran tertutup bila showroom belum tayang, pemiliknya menutup
 *   saklar pendaftaran, atau paketnya tidak membolehkan Marketing sama sekali
 *   (batas 0). Batas yang sudah penuh hanya menahan tombol Setujui;
 * - foto KTP berkas pribadi (affiliate-applications/, tertutup di
 *   public/index.php). Foto pendaftar yang ditolak dihapus 30 hari setelah
 *   ditolak, setiap kali ada pendaftaran baru atau keputusan baru.
 */
class AffiliateApplicationService
{
    public const CLOSED_MESSAGE = 'Showroom ini belum membuka pendaftaran Marketing.';

    public const KTP_RETENTION_DAYS = 30;

    private const KTP_DIRECTORY = 'affiliate-applications';

    private const KTP_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    private PDO $pdo;

    private AffiliateApplicationRepository $applications;

    private AffiliateService $affiliates;

    private RegistrationEmailVerificationService $emailVerification;

    private StorageServiceInterface $storage;

    private ?AffiliateApplicationEmailService $emails;

    private ?NotificationService $notifications;

    // Nama menu Marketing pilihan showroom (Master Menu), untuk judul halaman
    // Daftar Marketing.
    private ?ShowroomMenuLabelRepository $menuLabels;

    private ?ShowroomWaNotifier $waNotifier;

    // Master Bank, untuk rekening komisi di Daftar Marketing (tugas 085).
    private ?BankMaster $banks;

    public function __construct(
        PDO $pdo,
        AffiliateApplicationRepository $applications,
        AffiliateService $affiliates,
        RegistrationEmailVerificationService $emailVerification,
        StorageServiceInterface $storage,
        ?AffiliateApplicationEmailService $emails = null,
        ?NotificationService $notifications = null,
        ?ShowroomMenuLabelRepository $menuLabels = null,
        ?ShowroomWaNotifier $waNotifier = null,
        ?BankMaster $banks = null
    ) {
        $this->pdo = $pdo;
        $this->applications = $applications;
        $this->affiliates = $affiliates;
        $this->emailVerification = $emailVerification;
        $this->storage = $storage;
        $this->emails = $emails;
        $this->notifications = $notifications;
        $this->menuLabels = $menuLabels;
        $this->waNotifier = $waNotifier;
        $this->banks = $banks;
    }

    /**
     * Slug bank aktif dari Master Bank. Container selalu mengisi BankMaster;
     * null (hanya bila dibuat tanpa BankMaster) = daftar bank tidak diperiksa.
     */
    private function activeBankSlugs(): ?array
    {
        return $this->banks?->activeSlugs();
    }

    /**
     * Halaman Daftar Marketing: nama dan logo showroom, dan apakah
     * pendaftarannya terbuka. Alasan tertutup tidak dibedakan untuk tamu.
     */
    public function publicShowroom(string $slug): array
    {
        $showroom = $this->applications->findShowroomBySlug(trim($slug));
        if ($showroom === null) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        $isOpen = $this->closedReason($showroom) === null;

        // marketing_label: nama menu Marketing pilihan showroom di Master Menu
        // (null = "Marketing"); dipakai judul dan kalimat pembuka halaman.
        $payload = AffiliateApplicationMapper::publicShowroom($showroom);
        $payload['marketing_label'] = $this->menuLabels?->labelFor((int) $showroom['id'], 'seller.affiliates');

        return [
            'showroom' => $payload,
            'is_open' => $isOpen,
            'message' => $isOpen ? null : self::CLOSED_MESSAGE,
        ];
    }

    /**
     * @param array $data hasil SubmitAffiliateApplicationRequest
     */
    public function submit(array $data): array
    {
        $showroom = $this->applications->findShowroomBySlug((string) $data['showroom_slug']);
        if ($showroom === null) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        if ($this->closedReason($showroom) !== null) {
            throw new ValidationException(['showroom_slug' => self::CLOSED_MESSAGE], self::CLOSED_MESSAGE, ['application_closed' => true]);
        }

        // Rekening komisi wajib di Daftar Marketing (tugas 085), bank dari
        // Master Bank. Disalin ke akun Marketing saat pendaftar disetujui.
        [$bank, $bankErrors] = BankAccountInput::check($data, $this->activeBankSlugs(), null, true);
        if ($bankErrors !== []) {
            throw new ValidationException($bankErrors);
        }

        $email = RegistrationEmailVerificationService::normalizeEmail((string) $data['email']);
        $this->ensureEmailCanApply($email);

        $now = date('Y-m-d H:i:s');
        $storedPath = null;

        try {
            $this->pdo->beginTransaction();
            // Token dari kode email: milik email ini, belum kedaluwarsa, sekali
            // pakai. Ikut batal bila pendaftaran gagal disimpan.
            $this->emailVerification->useToken((string) $data['email_verification_token'], $email);

            $applicationId = $this->applications->create([
                'seller_user_id' => (int) $showroom['user_id'],
                'showroom_id' => (int) $showroom['id'],
                'name' => (string) $data['name'],
                'address' => (string) $data['address'],
                'phone_number' => (string) $data['phone_number'],
                'email' => $email,
                'bank_type' => $bank['bank_type'],
                'bank_account_number' => $bank['bank_account_number'],
                'bank_account_name' => $bank['bank_account_name'],
                'password_hash' => password_hash((string) $data['password'], PASSWORD_DEFAULT),
                'ktp_path' => null,
                'email_verified_at' => $now,
                'consented_at' => $now,
                'created_at' => $now,
            ]);

            $storedPath = $this->storeKtp($data['ktp'], $applicationId);
            $this->applications->setKtpPath($applicationId, $storedPath);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            if ($storedPath !== null) {
                $this->storage->delete($storedPath);
            }

            throw $exception;
        }

        $application = $this->applications->findById($applicationId) ?? [];
        $this->notifyOwner($application);
        $this->emails?->queueSubmitted($applicationId);
        $this->pruneRejectedKtp();

        return [
            'application' => [
                'id' => $applicationId,
                'status' => 'pending',
                'email' => $email,
                'showroom_name' => (string) ($showroom['name'] ?? ''),
            ],
        ];
    }

    /**
     * Menu Marketing pemilik showroom: daftar pendaftar per status, jumlahnya,
     * dan pengaturan link pendaftaran.
     */
    public function listForOwner(array $user, array $filters): array
    {
        $ownerId = $this->ensureOwner($user);
        $status = in_array($filters['status'] ?? null, ['pending', 'approved', 'rejected'], true) ? (string) $filters['status'] : 'pending';
        $limit = max(1, min((int) ($filters['limit'] ?? 50), 100));
        $page = max(1, (int) ($filters['page'] ?? 1));

        $rows = $this->applications->listForSeller($ownerId, $status, $limit, ($page - 1) * $limit);
        $applications = array_map(fn (array $row): array => $this->mapForOwner($row, $ownerId), $rows);

        return [
            'applications' => $applications,
            'counts' => $this->applications->countsForSeller($ownerId),
            'settings' => $this->settingsFor($ownerId),
            'meta' => ['status' => $status, 'page' => $page, 'limit' => $limit],
        ];
    }

    public function detailForOwner(array $user, int $applicationId): array
    {
        $ownerId = $this->ensureOwner($user);

        return $this->mapForOwner($this->requireOwnApplication($ownerId, $applicationId), $ownerId);
    }

    /**
     * Foto KTP: pemilik showroom tujuan, atau Admin Carlynk.
     *
     * @return array{body: string, content_type: string, filename: string}
     */
    public function ktpFile(array $user, int $applicationId): array
    {
        $application = $this->applications->findById($applicationId);
        if ($application === null) {
            throw new NotFoundException('Pendaftaran tidak ditemukan.');
        }

        $role = (string) ($user['role'] ?? '');
        $isAdmin = in_array($role, ['admin', 'super_admin'], true);
        $isOwner = $role === 'seller' && (int) ($user['id'] ?? 0) === (int) $application['seller_user_id'];
        if (! $isAdmin && ! $isOwner) {
            throw new NotFoundException('Pendaftaran tidak ditemukan.');
        }

        $path = trim((string) ($application['ktp_path'] ?? ''));
        $body = $path !== '' ? $this->storage->read($path) : null;
        $contentType = $body !== null ? (string) (new \finfo(FILEINFO_MIME_TYPE))->buffer($body) : '';
        if (! in_array($contentType, self::KTP_MIME_TYPES, true)) {
            throw new NotFoundException('Foto KTP tidak tersedia.');
        }

        $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$contentType];

        return [
            'body' => $body,
            'content_type' => $contentType,
            'filename' => 'ktp-pendaftar-' . $applicationId . '.' . $extension,
        ];
    }

    public function approve(array $user, int $applicationId, string $referralCode): array
    {
        $ownerId = $this->ensureOwner($user);
        $application = $this->requireOwnApplication($ownerId, $applicationId);
        $this->ensurePending($application);

        if (trim((string) ($application['password_hash'] ?? '')) === '') {
            throw new ValidationException(['application' => 'Data kata sandi pendaftar tidak lengkap. Tolak pendaftaran ini dan minta pendaftar mendaftar lagi.']);
        }

        $affiliate = $this->affiliates->createFromApplication(
            $user,
            $application,
            $referralCode,
            function (int $affiliateUserId, int $affiliateId) use ($applicationId, $ownerId): void {
                if (! $this->applications->markApproved($applicationId, $ownerId, $affiliateUserId, $affiliateId, date('Y-m-d H:i:s'))) {
                    throw new ValidationException(['application' => 'Pendaftaran ini sudah diputuskan.']);
                }
            }
        );

        $this->emails?->queueApproved($applicationId, (string) ($affiliate['referral_code'] ?? $referralCode));
        // Notifikasi WA "Pendaftaran marketing disetujui" (bila pemilik menyalakannya).
        $this->waNotifier?->applicationApproved($applicationId, (string) ($affiliate['referral_code'] ?? $referralCode));
        $this->pruneRejectedKtp();

        return [
            'application' => $this->mapForOwner($this->applications->findById($applicationId) ?? $application, $ownerId),
            'affiliate' => $affiliate,
        ];
    }

    public function reject(array $user, int $applicationId, ?string $reason): array
    {
        $ownerId = $this->ensureOwner($user);
        $application = $this->requireOwnApplication($ownerId, $applicationId);
        $this->ensurePending($application);

        $reason = trim((string) $reason);
        if (! $this->applications->markRejected($applicationId, $ownerId, $reason !== '' ? $reason : null, date('Y-m-d H:i:s'))) {
            throw new ValidationException(['application' => 'Pendaftaran ini sudah diputuskan.']);
        }

        $this->emails?->queueRejected($applicationId);
        $this->pruneRejectedKtp();

        return [
            'application' => $this->mapForOwner($this->applications->findById($applicationId) ?? $application, $ownerId),
        ];
    }

    public function updateSettings(array $user, bool $isOpen): array
    {
        $ownerId = $this->ensureOwner($user);
        $showroom = $this->applications->findMainShowroomForSeller($ownerId);
        if ($showroom === null) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        $this->applications->setApplicationOpen((int) $showroom['id'], $isOpen);

        return $this->settingsFor($ownerId);
    }

    /**
     * Foto KTP pendaftar yang ditolak lebih dari 30 hari lalu dihapus. Tidak
     * pernah menggagalkan permintaan yang memanggilnya.
     */
    public function pruneRejectedKtp(): int
    {
        $deleted = 0;
        try {
            $before = date('Y-m-d H:i:s', time() - self::KTP_RETENTION_DAYS * 86400);
            foreach ($this->applications->rejectedWithKtpDecidedBefore($before) as $row) {
                $this->storage->delete((string) $row['ktp_path']);
                $this->applications->clearKtp((int) $row['id'], date('Y-m-d H:i:s'));
                $deleted++;
            }
        } catch (Throwable $exception) {
            error_log('[affiliate] pembersihan foto KTP pendaftar gagal: ' . $exception->getMessage());
        }

        return $deleted;
    }

    /**
     * URL marketing usulan dari nama pendaftar ("Budi Santoso" ->
     * "budi-santoso"), diberi angka bila sudah dipakai di showroom ini.
     */
    public function suggestReferralCode(int $ownerId, string $name): string
    {
        $base = strtolower(trim((string) preg_replace('/[^a-z0-9]+/i', '-', $name), '-'));
        $base = substr($base !== '' ? $base : 'marketing', 0, 40);
        $base = rtrim($base, '-');

        $code = $base;
        for ($suffix = 2; $this->affiliates->referralCodeTaken($ownerId, $code) && $suffix < 100; $suffix++) {
            $code = $base . '-' . $suffix;
        }

        return $code;
    }

    /**
     * null = pendaftaran terbuka; selain itu kode alasannya (hanya untuk
     * pemilik showroom).
     */
    private function closedReason(array $showroom): ?string
    {
        if (! PublicShowroomVisibility::isLive($showroom['is_active'] ?? 0, $showroom['owner_is_approved'] ?? 0)
            || ($showroom['owner_account_status'] ?? 'active') !== 'active') {
            return 'showroom_not_live';
        }
        if ((int) ($showroom['is_affiliate_application_open'] ?? 1) !== 1) {
            return 'closed_by_owner';
        }
        if ($this->affiliates->marketingLimitForSeller((int) $showroom['user_id']) === 0) {
            return 'plan_without_marketing';
        }

        return null;
    }

    private function settingsFor(int $ownerId): array
    {
        $showroom = $this->applications->findMainShowroomForSeller($ownerId);
        $limit = $this->affiliates->marketingLimitForSeller($ownerId);
        $active = $this->affiliates->activeMarketingCount($ownerId);

        return [
            'is_open' => $showroom !== null && (int) ($showroom['is_affiliate_application_open'] ?? 1) === 1,
            'closed_reason' => $showroom !== null ? $this->closedReason($showroom) : 'showroom_not_live',
            'showroom_slug' => $showroom !== null ? (string) $showroom['slug'] : null,
            'link_path' => $showroom !== null ? '/affiliate/daftar/' . rawurlencode((string) $showroom['slug']) : null,
            'marketing_limit' => $limit,
            'active_marketing_count' => $active,
            'is_limit_full' => $limit !== null && $active >= $limit,
        ];
    }

    private function mapForOwner(array $row, int $ownerId): array
    {
        $mapped = AffiliateApplicationMapper::forOwner($row);
        if (($row['status'] ?? null) === 'pending') {
            $mapped['suggested_referral_code'] = $this->suggestReferralCode($ownerId, (string) ($row['name'] ?? ''));
        }

        return $mapped;
    }

    private function ensureEmailCanApply(string $email): void
    {
        if ($this->affiliates->emailTaken($email)) {
            throw new ValidationException(['email' => 'Email sudah terdaftar. Gunakan email lain.'], 'Email sudah terdaftar. Gunakan email lain.', ['email_unavailable' => true]);
        }
        if ($this->applications->pendingExistsForEmail($email)) {
            $message = 'Pendaftaran dengan email ini masih menunggu persetujuan showroom.';
            throw new ValidationException(['email' => $message], $message, ['email_unavailable' => true]);
        }
    }

    private function storeKtp(array $file, int $applicationId): string
    {
        $mime = (string) (new \finfo(FILEINFO_MIME_TYPE))->file((string) ($file['tmp_name'] ?? ''));
        // Tulisan KTP harus tetap tajam: mutu yang sama dengan bukti transfer.
        $converted = WebpUpload::convert($file, $mime, WebpUpload::PROOF);
        $stored = $this->storage->storeUploadedFile($converted['file'], self::KTP_DIRECTORY . '/' . $applicationId);

        return (string) $stored['storage_path'];
    }

    private function notifyOwner(array $application): void
    {
        if ($this->notifications === null || $application === []) {
            return;
        }

        try {
            $this->notifications->createAffiliateApplicationSubmittedNotification($application);
        } catch (Throwable $exception) {
            error_log(sprintf('[affiliate] pemberitahuan pendaftar #%d gagal: %s', (int) ($application['id'] ?? 0), $exception->getMessage()));
        }
    }

    /**
     * Hanya pemilik showroom (termasuk Admin yang sedang masuk sebagai
     * showroom, karena perannya saat itu seller) yang memutuskan.
     */
    private function ensureOwner(array $user): int
    {
        if (($user['role'] ?? null) !== 'seller') {
            throw new ForbiddenException('Hanya pemilik showroom yang bisa memeriksa pendaftar Marketing.');
        }

        return (int) $user['id'];
    }

    private function requireOwnApplication(int $ownerId, int $applicationId): array
    {
        $application = $this->applications->findById($applicationId);
        if ($application === null || (int) $application['seller_user_id'] !== $ownerId) {
            throw new NotFoundException('Pendaftaran tidak ditemukan.');
        }

        return $application;
    }

    private function ensurePending(array $application): void
    {
        if (($application['status'] ?? null) !== 'pending') {
            throw new ValidationException(['application' => 'Pendaftaran ini sudah diputuskan.']);
        }
    }
}
