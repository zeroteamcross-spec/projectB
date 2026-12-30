<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\TransferProofFile;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Email\Services\SubscriptionPaymentEmailService;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Partners\Services\PartnerCommissionService;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\BillingCycle;
use App\Modules\Showrooms\Support\MidtransChargeData;
use App\Modules\Showrooms\Support\PlanBillingOptions;
use App\Modules\Showrooms\Support\PlanCustomDomain;
use App\Modules\Showrooms\Support\PromoRenewalPricing;
use App\Modules\Showrooms\Support\PublicShowroomVisibility;
use App\Modules\Showrooms\Support\RegistrationSlugHold;
use App\Modules\Showrooms\Support\ShowroomSocialLinks;
use App\Modules\Showrooms\Support\SubscriptionPaymentMode;
use Throwable;

class ShowroomService
{
    /**
     * Sama seperti bank yang didukung untuk pembayaran transaksi mobil (lihat
     * MidtransPaymentAdapter::applyPaymentMethod()).
     */
    private const MIDTRANS_VA_BANKS = ['bca', 'bni', 'bri', 'mandiri'];

    /**
     * Selain Virtual Account, tagihan paket bisa dibayar lewat QRIS Midtrans
     * (field "bank" berisi "qris"). Kode QR-nya berlaku singkat karena
     * dibayar saat itu juga dari HP; VA tetap 24 jam.
     */
    private const SUBSCRIPTION_QRIS = 'qris';
    private const SUBSCRIPTION_QRIS_EXPIRY_MINUTES = 15;

    /** Sama dengan AuthService::SHOWROOM_SLUG_MAX_LENGTH (kolom showrooms.slug). */
    private const SLUG_MAX_LENGTH = 80;

    /**
     * Toleransi hari sejak subscription_next_due_at sebelum showroom
     * disuspend otomatis -- lihat suspendOverdue().
     */
    private const AUTO_SUSPEND_GRACE_DAYS = 14;

    private ShowroomRepository $showrooms;

    private MasterDataService $masterData;

    private StorageServiceInterface $storage;

    private MidtransHttpClient $midtransHttp;

    private AuthUserRepository $users;

    private ?NotificationService $notificationService;

    private CustomDomainRdapService $customDomainRdap;

    private ?SubscriptionPaymentEmailService $subscriptionEmails;

    /** Add-on paket (Add-on Listing/Marketing); null = tanpa add-on (dipakai tes lama). */
    private ?ShowroomAddonService $addons;

    /** Kelebihan mobil/marketing saat batas turun; null = tidak ditegakkan (tes lama). */
    private ?ShowroomLimitEnforcer $limits;

    private ?PartnerCommissionService $partnerCommissions;

    // Master Menu: nama menu pilihan showroom, ikut di data showroom milik
    // sendiri (mine(), mineList(), mineById()) sebagai menu_labels.
    private ?ShowroomMenuLabelService $menuLabels;

    /** Alamat pendaftaran yang pembayarannya kedaluwarsa boleh dipakai pendaftar lain. */
    private RegistrationSlugReleaseService $slugRelease;

    /** @var array<int, array>|null Paket Master Harga, lihat pricingPlans(). */
    private ?array $pricingPlansCache = null;

    private const SUBSCRIPTION_ORDER_PREFIX = 'SUBSCR-';

    /** Membedakan order paket langganan dari order transaksi mobil di Midtrans. */
    public static function isSubscriptionOrderId(string $orderId): bool
    {
        return strpos($orderId, self::SUBSCRIPTION_ORDER_PREFIX) === 0;
    }

    public function __construct(
        ShowroomRepository $showrooms,
        MasterDataService $masterData,
        StorageServiceInterface $storage,
        MidtransHttpClient $midtransHttp,
        AuthUserRepository $users,
        ?NotificationService $notificationService = null,
        ?CustomDomainRdapService $customDomainRdap = null,
        ?SubscriptionPaymentEmailService $subscriptionEmails = null,
        ?ShowroomAddonService $addons = null,
        ?ShowroomLimitEnforcer $limits = null,
        ?PartnerCommissionService $partnerCommissions = null,
        ?ShowroomMenuLabelService $menuLabels = null
    ) {
        $this->showrooms = $showrooms;
        $this->masterData = $masterData;
        $this->storage = $storage;
        $this->midtransHttp = $midtransHttp;
        $this->users = $users;
        $this->notificationService = $notificationService;
        $this->customDomainRdap = $customDomainRdap ?? new CustomDomainRdapService();
        $this->subscriptionEmails = $subscriptionEmails;
        $this->addons = $addons;
        $this->limits = $limits;
        $this->partnerCommissions = $partnerCommissions;
        $this->menuLabels = $menuLabels;
        $this->slugRelease = new RegistrationSlugReleaseService($showrooms);
    }

    public function mine(array $user): array
    {
        $this->ensureSellerOrStaff($user);
        $showroom = ($user['role'] ?? null) === 'seller_staff'
            ? $this->showrooms->findById((int) ($user['staff_showroom_id'] ?? 0))
            : $this->showrooms->findByUserId((int) $user['id']);

        if (! $showroom) {
            throw new NotFoundException('Showroom belum tersedia.');
        }

        return $this->serializeOwnedShowroom($showroom);
    }

    /**
     * Semua cabang milik seller yang sedang login -- dipakai pemilih cabang
     * di frontend. Berbeda dari mine(), yang cuma balik cabang pertama untuk
     * kompatibilitas mundur. Staf terikat ke satu cabang tertentu, jadi
     * baginya ini selalu balik maksimal satu elemen -- pemilih cabang di
     * frontend otomatis sembunyi sendiri untuknya.
     */
    public function mineList(array $user): array
    {
        $this->ensureSellerOrStaff($user);

        if (($user['role'] ?? null) === 'seller_staff') {
            $showroom = $this->showrooms->findById((int) ($user['staff_showroom_id'] ?? 0));

            return $showroom ? [$this->serializeOwnedShowroom($showroom)] : [];
        }

        return array_map(
            fn (array $showroom): array => $this->serializeOwnedShowroom($showroom),
            $this->showrooms->findAllByUserId((int) $user['id'])
        );
    }

    /**
     * Cabang pertama SELALU lewat pendaftaran (AuthService::register()),
     * bukan lewat sini -- method ini murni jalur "tambah cabang ke-2 dst"
     * untuk akun yang sudah punya minimal satu showroom. Digerbangi dua
     * syarat: paket cabang pertama harus mendukung multi-cabang, dan cabang
     * pertama itu harus sudah lunas -- supaya menambah cabang tidak jadi
     * cara menghindar dari membayar cabang yang sudah ada.
     */
    public function createBranch(array $user, array $data): array
    {
        $this->ensureSeller($user);
        $branches = $this->showrooms->findAllByUserId((int) $user['id']);

        if ($branches === []) {
            throw new ValidationException([
                'showroom' => 'Cabang pertama dibuat lewat pendaftaran showroom, bukan lewat sini.',
            ]);
        }

        $firstBranch = $branches[0];

        // selected_plan_allows_multi_branch disnapshot dari Master Harga
        // persis seperti selected_plan_listing_limit -- lihat
        // resolveSelectedPlan() dan checkbox "Multi-cabang" di form paket
        // Admin.
        if (! (bool) ($firstBranch['selected_plan_allows_multi_branch'] ?? false)) {
            throw new ValidationException([
                'plan' => 'Paket Anda belum mendukung multi-cabang.',
            ]);
        }

        if (($firstBranch['subscription_payment_status'] ?? 'unpaid') !== 'paid' || $this->isSubscriptionDue($firstBranch)) {
            throw new ValidationException([
                'subscription_payment_status' => 'Lunasi pembayaran cabang pertama sebelum menambah cabang baru.',
            ]);
        }

        $name = trim((string) ($data['name'] ?? ''));
        if ($name === '') {
            throw new ValidationException(['name' => 'Nama showroom wajib diisi.']);
        }

        $data['name'] = $name;
        $data['slug'] = $this->generateSlug($name);
        $showroomId = $this->showrooms->create((int) $user['id'], $data);

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    public function show(int $id, array $user): array
    {
        $showroom = $this->showrooms->findById($id);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        if (($user['role'] ?? null) !== 'admin' && (int) $showroom['user_id'] !== (int) $user['id']) {
            throw new ForbiddenException('Akses showroom tidak diizinkan.');
        }

        return $this->serializeShowroom($showroom);
    }

    /**
     * Versi seller-facing dari show() -- sama-sama menerima showroom_id
     * eksplisit, tapi lewat rute /showrooms/{id}/mine (bukan /showrooms/{id}
     * yang admin-only lewat rute HTTP-nya). Ownership check-nya sama persis
     * (ShowroomPolicy::ensureOwnedByUser(), diekstrak dari pengecekan yang
     * sudah ada di show()).
     */
    public function mineById(array $user, int $showroomId): array
    {
        $this->ensureSellerOrStaff($user);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedOrStaffAssigned($showroom, $user);

        return $this->serializeOwnedShowroom($showroom);
    }

    /**
     * Admin menonaktifkan showroom -- mis. menunggak lama, melanggar aturan.
     * Sengaja TIDAK menyentuh account_status seller (login tetap jalan)
     * supaya seller masih bisa masuk dashboard dan melihat alasannya, tapi
     * halaman showroom publik & katalog mobilnya diarahkan ke halaman
     * maintenance (lihat ShowroomController::validateSlug() dan
     * CarService::catalog()).
     */
    public function deactivate(array $actor, int $showroomId, string $reason): array
    {
        AuthPolicy::requireAdmin($actor);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        $reason = trim($reason);
        if ($reason === '') {
            throw new ValidationException(['reason' => 'Alasan menonaktifkan showroom wajib diisi.']);
        }

        $this->showrooms->updateActivation($showroomId, false, $reason, (int) $actor['id'], date('Y-m-d H:i:s'));

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    public function activate(array $actor, int $showroomId): array
    {
        AuthPolicy::requireAdmin($actor);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        $this->showrooms->updateActivation($showroomId, true, null, null, date('Y-m-d H:i:s'));

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    /**
     * Dipanggil dari endpoint cron internal (tidak diautentikasi, tidak ada
     * $actor admin), sekali sehari -- lihat ShowroomCronController. Showroom
     * yang jatuh temponya sudah lewat AUTO_SUSPEND_GRACE_DAYS hari dinonaktifkan
     * persis lewat mekanisme yang sama dengan deactivate() manual admin
     * (katalog publik ditutup, seller tetap bisa login untuk membayar).
     *
     * Sengaja TIDAK ada logika reaktivasi otomatis saat showroom bayar --
     * sejalan dengan filosofi yang sudah ada di
     * handleSubscriptionMidtransCallback() (lihat komentarnya): is_active
     * murni keputusan admin, pembayaran tidak pernah mengubahnya sendiri.
     * Admin mengaktifkan lagi manual lewat User Management setelah
     * mengonfirmasi pembayarannya.
     */
    public function suspendOverdue(): array
    {
        $now = date('Y-m-d H:i:s');
        $cutoffAt = date('Y-m-d H:i:s', strtotime('-' . self::AUTO_SUSPEND_GRACE_DAYS . ' days'));
        $suspendedIds = [];

        foreach ($this->showrooms->findOverdueForAutoSuspend($cutoffAt) as $showroom) {
            $reason = sprintf(
                'Otomatis: tagihan menunggak lebih dari %d hari sejak jatuh tempo.',
                self::AUTO_SUSPEND_GRACE_DAYS
            );

            $this->showrooms->updateActivation((int) $showroom['id'], false, $reason, null, $now);
            $suspendedIds[] = (int) $showroom['id'];

            if ($this->notificationService !== null) {
                $this->notificationService->createSubscriptionSuspendedNotification($showroom);
            }
        }

        return [
            'suspended_count' => count($suspendedIds),
            'showroom_ids' => $suspendedIds,
        ];
    }

    /**
     * Sejak fitur multi-cabang, method ini adalah alias lama untuk
     * kompatibilitas mundur -- selalu bekerja pada cabang PERTAMA
     * (findByUserId() sekarang begitu artinya). Kode baru yang perlu
     * mengedit cabang tertentu pakai updateBranch() dengan showroom_id
     * eksplisit.
     */
    public function upsertMine(array $user, array $data): array
    {
        $this->ensureSeller($user);
        $existing = $this->showrooms->findByUserId((int) $user['id']);

        if ($existing) {
            return $this->applyShowroomUpdate($existing, $data);
        }

        $data['slug'] = $this->generateSlug((string) $data['name']);
        $showroomId = $this->showrooms->create((int) $user['id'], $data);

        return $this->show((int) $showroomId, $user);
    }

    /**
     * Edit cabang TERTENTU (bukan selalu cabang pertama seperti upsertMine())
     * -- dipakai UI baru pemilih cabang. Cabang baru (ke-2 dst) dibuat lewat
     * createBranch(), bukan lewat sini -- method ini murni untuk mengedit
     * profil cabang yang sudah ada.
     */
    public function updateBranch(array $user, int $showroomId, array $data): array
    {
        $this->ensureSellerOrStaff($user);
        $existing = $this->showrooms->findById($showroomId);

        if (! $existing) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedOrStaffAssigned($existing, $user);

        // Ganti paket adalah keputusan billing pemilik, bukan staf -- meski
        // staf lolos pengecekan kepemilikan di atas untuk mengedit
        // profil/branding cabangnya, payload yang menyertakan
        // selected_plan_name tetap ditolak di sini.
        if (($user['role'] ?? null) === 'seller_staff' && array_key_exists('selected_plan_name', $data)) {
            throw new ForbiddenException('Staf tidak dapat mengubah paket langganan.');
        }

        return $this->applyShowroomUpdate($existing, $data);
    }

    /**
     * Showroom mendaftarkan domain sendiri (backlog #7) -- keputusan
     * pengaturan tingkat showroom, sama seperti ganti paket, jadi owner-only
     * (ensureSeller(), staf dilarang menyentuh). Mengganti domain yang
     * sudah verified/active mengembalikannya ke pending_dns lagi -- domain
     * baru wajib diverifikasi ulang, tidak mewarisi status domain lama.
     */
    public function requestCustomDomain(array $user, int $showroomId, string $domain): array
    {
        $this->ensureSeller($user);
        $existing = $this->showrooms->findById($showroomId);

        if (! $existing) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($existing, $user);
        $this->ensurePlanAllowsCustomDomain($existing);

        $normalized = $this->normalizeCustomDomain($domain);
        $this->ensureCustomDomainAvailable($normalized, $showroomId);

        $this->showrooms->updateCustomDomainRequest($showroomId, $normalized, date('Y-m-d H:i:s'));

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    /**
     * Cek kandidat domain melalui RDAP dari backend. Endpoint ini tidak
     * mengubah showroom dan tidak menjadikan browser sebagai proxy ke URL
     * eksternal. Hasil "available" berarti registry belum mengembalikan object
     * domain; pembelian final tetap harus dikonfirmasi oleh registrar.
     */
    public function checkCustomDomainAvailability(array $user, int $showroomId, string $domain): array
    {
        $this->ensureSeller($user);
        $existing = $this->showrooms->findById($showroomId);

        if (! $existing) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($existing, $user);
        $this->ensurePlanAllowsCustomDomain($existing);

        $normalized = $this->normalizeCustomDomain($domain);

        if ($this->isSystemCustomDomain($normalized)) {
            return [
                'domain' => $normalized,
                'status' => 'unavailable',
                'available' => false,
                'source' => 'carlynk',
                'message' => 'Domain ini dipakai sistem Carlynk dan tidak dapat digunakan showroom.',
            ];
        }

        if ($this->showrooms->customDomainExists($normalized, $showroomId)) {
            return [
                'domain' => $normalized,
                'status' => 'unavailable',
                'available' => false,
                'source' => 'carlynk',
                'message' => 'Domain ini sudah digunakan showroom lain.',
            ];
        }

        return $this->customDomainRdap->check($normalized);
    }

    /**
     * Cek DNS read-only (dns_get_record/gethostbyname) -- TIDAK PERNAH
     * menyentuh nginx/SSL/server, murni pengecekan sebelum admin melakukan
     * langkah manual itu (lihat plan groovy-napping-thacker.md, Fase 3
     * Runbook). Dipicu showroom sendiri, boleh diulang kapan pun.
     */
    public function checkCustomDomainDns(array $user, int $showroomId): array
    {
        $this->ensureSeller($user);
        $existing = $this->showrooms->findById($showroomId);

        if (! $existing) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($existing, $user);
        $this->ensurePlanAllowsCustomDomain($existing);

        $domain = trim((string) ($existing['custom_domain'] ?? ''));
        if ($domain === '') {
            throw new ValidationException(['custom_domain' => 'Belum ada domain yang didaftarkan.']);
        }

        $serverIp = trim((string) config('app.custom_domain.server_ip', ''));
        $resolvedIp = $this->resolveDomainIp($domain);

        if ($serverIp === '' || $resolvedIp === null || $resolvedIp !== $serverIp) {
            throw new ValidationException([
                'custom_domain' => 'DNS domain belum mengarah ke server kami. Pastikan A record sudah diarahkan, lalu coba lagi setelah propagasi DNS selesai.',
            ]);
        }

        $now = date('Y-m-d H:i:s');
        $this->showrooms->updateCustomDomainVerified($showroomId, $now);
        $verified = $this->showrooms->findById($showroomId);

        if ($this->notificationService !== null) {
            $this->notificationService->createCustomDomainVerifiedNotification($verified);
        }

        return $this->serializeShowroom($verified);
    }

    /**
     * Murni menyalakan FLAG di database -- TIDAK menyentuh nginx/SSL sama
     * sekali. Admin menjalankan langkah manual di server (Runbook) LEBIH
     * DULU, baru menekan ini begitu domainnya benar-benar sudah bisa
     * diakses -- urutan terbalik akan membuat domain "aktif" di database
     * padahal belum benar-benar melayani trafik.
     */
    public function activateCustomDomain(array $actor, int $showroomId): array
    {
        AuthPolicy::requireAdmin($actor);
        $existing = $this->showrooms->findById($showroomId);

        if (! $existing) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        if (($existing['custom_domain_status'] ?? null) !== 'verified') {
            throw new ValidationException([
                'custom_domain_status' => 'Domain harus lolos verifikasi DNS lebih dulu sebelum diaktifkan.',
            ]);
        }

        if (! PlanCustomDomain::showroomAllows($existing)) {
            throw new ValidationException(['custom_domain' => PlanCustomDomain::ADMIN_LOCKED_MESSAGE]);
        }

        $this->showrooms->updateCustomDomainActivated($showroomId, date('Y-m-d H:i:s'));

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    /**
     * Mencabut domain custom -- owner (mis. mau ganti domain lain) atau
     * admin (mis. domain bermasalah) boleh melakukan ini.
     */
    public function removeCustomDomain(array $user, int $showroomId): array
    {
        $existing = $this->showrooms->findById($showroomId);

        if (! $existing) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        if (! in_array($user['role'] ?? null, ['admin', 'super_admin'], true)) {
            $this->ensureSeller($user);
            ShowroomPolicy::ensureOwnedByUser($existing, $user);
        }

        $this->showrooms->clearCustomDomain($showroomId, date('Y-m-d H:i:s'));

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    /**
     * Domain Custom termasuk fitur paket (Support\PlanCustomDomain). Mencabut
     * domain tetap boleh walau paketnya tidak termasuk fitur ini.
     */
    private function ensurePlanAllowsCustomDomain(array $showroom): void
    {
        if (! PlanCustomDomain::showroomAllows($showroom)) {
            throw new ValidationException(['custom_domain' => PlanCustomDomain::LOCKED_MESSAGE]);
        }
    }

    private function normalizeCustomDomain(string $domain): string
    {
        $domain = strtolower(trim($domain));
        $domain = preg_replace('#^https?://#', '', $domain) ?? $domain;
        $domain = rtrim(explode('/', $domain)[0], '.');

        if ($domain === '' || ! preg_match('/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/', $domain)) {
            throw new ValidationException(['custom_domain' => 'Format domain tidak valid.']);
        }

        return $domain;
    }

    /**
     * Domain sendiri (carlynk.id) dan 5 host peran tetap (role_hosts) tidak
     * boleh diklaim sebagai domain custom showroom -- itu domain sistem,
     * bukan milik showroom mana pun.
     */
    private function ensureCustomDomainAvailable(string $domain, int $showroomId): void
    {
        if ($this->isSystemCustomDomain($domain)) {
            throw new ValidationException(['custom_domain' => 'Domain ini dipakai sistem, tidak bisa didaftarkan showroom.']);
        }

        if ($this->showrooms->customDomainExists($domain, $showroomId)) {
            throw new ValidationException(['custom_domain' => 'Domain ini sudah didaftarkan showroom lain.']);
        }
    }

    private function isSystemCustomDomain(string $domain): bool
    {
        $systemHosts = array_filter(array_map(
            static fn ($host): string => strtolower(trim((string) $host)),
            (array) config('app.role_hosts', [])
        ));
        $systemHosts[] = 'carlynk.id';

        return in_array($domain, $systemHosts, true)
            || substr($domain, -strlen('.carlynk.id')) === '.carlynk.id';
    }

    private function resolveDomainIp(string $domain): ?string
    {
        $records = @dns_get_record($domain, DNS_A);
        if (is_array($records) && isset($records[0]['ip'])) {
            return (string) $records[0]['ip'];
        }

        $resolved = @gethostbyname($domain);

        return ($resolved !== $domain && $resolved !== false) ? $resolved : null;
    }

    /**
     * Isi bersama upsertMine() (jalur update) dan updateBranch() -- dulu
     * cuma ditulis sekali di dalam upsertMine() karena cuma ada satu
     * showroom per user; diekstrak supaya kedua jalur (cabang pertama lewat
     * alias lama, cabang tertentu lewat endpoint baru) tidak menyalin ulang
     * ~40 baris logika snapshot paket yang sama.
     */
    private function applyShowroomUpdate(array $existing, array $data): array
    {
        // Harga/periode tagihan TIDAK BOLEH dipercaya dari klien -- kalau
        // tidak, showroom bisa mengaku pilih paket apa saja dengan harga
        // berapa saja (termasuk 0 atau negatif) lewat request yang
        // dimodifikasi manual. Begitu selected_plan_name dikirim, nilai
        // harga & periode selalu diambil ulang dari Master Harga di sini,
        // bukan dari $data.
        $hasPlanSelection = array_key_exists('selected_plan_name', $data);
        $plan = $hasPlanSelection
            ? $this->resolveSelectedPlan($data['selected_plan_name'], $data['selected_plan_billing_period'] ?? null, $existing)
            : null;
        // Ganti paket (mis. upgrade/downgrade) atau ganti durasinya (mis.
        // bulanan ke tahunan) berarti harga berubah, jadi pembayaran & bukti
        // transfer yang lama tidak lagi berlaku -- harus bayar ulang, bukan
        // otomatis "sudah lunas".
        $planChanged = $hasPlanSelection && (
            ($plan['name'] ?? null) !== $existing['selected_plan_name']
            || ($plan['name'] !== null && ! $this->sameBillingCycle($plan['billing_period'], $existing['selected_plan_billing_period'] ?? null))
        );
        $planPrices = $hasPlanSelection ? $this->planPricesFor($plan, $existing) : null;

        // Pembayaran add-on dihitung dari masa paket yang sekarang; selama
        // masih berjalan, paket tidak bisa diganti.
        if ($planChanged && $this->addons !== null && $this->addons->hasOpenPayment((int) $existing['id'])) {
            throw new ValidationException([
                'selected_plan_name' => 'Pembayaran add-on Anda masih diproses. Ganti paket setelah pembayaran add-on selesai.',
            ]);
        }

        $chosenSlug = array_key_exists('slug', $data)
            ? $this->chooseRegistrationSlug($existing, (string) ($data['slug'] ?? ''))
            : null;

        $payload = [
            'slug' => $chosenSlug ?? ($existing['slug'] ?: $this->generateSlug((string) ($data['name'] ?? $existing['name']), (int) $existing['id'])),
            'name' => $data['name'] ?? $existing['name'],
            'address' => array_key_exists('address', $data) ? $data['address'] : $existing['address'],
            'city_name' => array_key_exists('city_name', $data) ? $data['city_name'] : $existing['city_name'],
            'phone_number' => array_key_exists('phone_number', $data) ? $data['phone_number'] : $existing['phone_number'],
            'bank_account_number' => array_key_exists('bank_account_number', $data)
                ? $data['bank_account_number']
                : $existing['bank_account_number'],
            'bank_type' => array_key_exists('bank_type', $data) ? $data['bank_type'] : $existing['bank_type'],
            'bank_account_name' => array_key_exists('bank_account_name', $data)
                ? $data['bank_account_name']
                : $existing['bank_account_name'],
            'icon_url' => array_key_exists('icon_url', $data) ? $data['icon_url'] : $existing['icon_url'],
            'header_logo_url' => array_key_exists('header_logo_url', $data)
                ? $data['header_logo_url']
                : $existing['header_logo_url'],
            'header_color' => array_key_exists('header_color', $data)
                ? (($data['header_color'] ?? '') !== '' ? strtolower((string) $data['header_color']) : null)
                : ($existing['header_color'] ?? null),
            'tab_title' => array_key_exists('tab_title', $data) ? $data['tab_title'] : $existing['tab_title'],
            // Sosial media: nama akun/link dirapikan jadi link https lengkap.
            'instagram_url' => array_key_exists('instagram_url', $data)
                ? ShowroomSocialLinks::normalize('instagram_url', $data['instagram_url'])
                : ($existing['instagram_url'] ?? null),
            'facebook_url' => array_key_exists('facebook_url', $data)
                ? ShowroomSocialLinks::normalize('facebook_url', $data['facebook_url'])
                : ($existing['facebook_url'] ?? null),
            'youtube_url' => array_key_exists('youtube_url', $data)
                ? ShowroomSocialLinks::normalize('youtube_url', $data['youtube_url'])
                : ($existing['youtube_url'] ?? null),
            'tiktok_url' => array_key_exists('tiktok_url', $data)
                ? ShowroomSocialLinks::normalize('tiktok_url', $data['tiktok_url'])
                : ($existing['tiktok_url'] ?? null),
            // Paket harga dipilih persis sekali, sesaat setelah showroom
            // mendaftar (lihat routes.js public.showroom-register alur
            // pilih-paket) -- namanya dan harganya disalin (snapshot) ke
            // sini, bukan disimpan sebagai referensi ke Master Harga,
            // supaya kalau Admin nanti mengubah/menghapus paket itu di
            // Master Harga, riwayat pilihan showroom lama tidak ikut
            // berubah.
            'selected_plan_name' => $hasPlanSelection ? $plan['name'] : $existing['selected_plan_name'],
            'selected_plan_price' => $hasPlanSelection ? $planPrices['price'] : $existing['selected_plan_price'],
            'selected_plan_renewal_price' => $hasPlanSelection
                ? $planPrices['renewal_price']
                : ($existing['selected_plan_renewal_price'] ?? null),
            'selected_plan_renewal_base_price' => $hasPlanSelection
                ? $planPrices['renewal_base_price']
                : ($existing['selected_plan_renewal_base_price'] ?? null),
            'selected_plan_billing_period' => $hasPlanSelection
                ? $plan['billing_period']
                : $existing['selected_plan_billing_period'],
            'selected_plan_listing_limit' => $hasPlanSelection
                ? $plan['listing_limit']
                : ($existing['selected_plan_listing_limit'] ?? null),
            'selected_plan_allows_multi_branch' => $hasPlanSelection
                ? $plan['allows_multi_branch']
                : ($existing['selected_plan_allows_multi_branch'] ?? false),
            'selected_plan_staff_limit' => $hasPlanSelection
                ? $plan['staff_limit']
                : ($existing['selected_plan_staff_limit'] ?? 0),
            'selected_plan_marketing_limit' => $hasPlanSelection
                ? $plan['marketing_limit']
                : ($existing['selected_plan_marketing_limit'] ?? null),
            'selected_plan_allows_custom_domain' => $hasPlanSelection
                ? $plan['allows_custom_domain']
                : ($existing['selected_plan_allows_custom_domain'] ?? null),
            'selected_plan_selected_at' => $hasPlanSelection ? date('Y-m-d H:i:s') : $existing['selected_plan_selected_at'],
            'subscription_payment_status' => $planChanged ? 'unpaid' : $existing['subscription_payment_status'],
            'subscription_proof_path' => $planChanged ? null : $existing['subscription_proof_path'],
            'subscription_proof_note' => $planChanged ? null : $existing['subscription_proof_note'],
            'subscription_proof_submitted_at' => $planChanged ? null : $existing['subscription_proof_submitted_at'],
            'subscription_confirmed_at' => $planChanged ? null : $existing['subscription_confirmed_at'],
            'subscription_confirmed_by' => $planChanged ? null : $existing['subscription_confirmed_by'],
            'subscription_rejected_at' => $planChanged ? null : $existing['subscription_rejected_at'],
            'subscription_rejected_reason' => $planChanged ? null : $existing['subscription_rejected_reason'],
            'subscription_next_due_at' => $planChanged ? null : $existing['subscription_next_due_at'],
            // Sesi VA lama menagih harga PAKET LAMA -- kalau tetap
            // dibiarkan, membayarnya tidak akan pernah cocok dengan paket
            // yang baru dipilih. Diputus sama seperti bukti transfer
            // manual di atas.
            'subscription_payment_method' => $planChanged ? 'manual' : ($existing['subscription_payment_method'] ?? 'manual'),
            'subscription_midtrans_order_id' => $planChanged ? null : $existing['subscription_midtrans_order_id'],
            'subscription_midtrans_transaction_id' => $planChanged ? null : $existing['subscription_midtrans_transaction_id'],
            'subscription_midtrans_payment_data' => $planChanged ? null : $existing['subscription_midtrans_payment_data'],
            'subscription_midtrans_expires_at' => $planChanged ? null : $existing['subscription_midtrans_expires_at'],
            'subscription_midtrans_paid_at' => $planChanged ? null : $existing['subscription_midtrans_paid_at'],
        ];

        try {
            $this->showrooms->update((int) $existing['id'], $payload);
        } catch (\PDOException $exception) {
            // Dua pendaftar memilih alamat yang sama di saat bersamaan.
            if ($chosenSlug !== null && $chosenSlug !== $existing['slug'] && (string) $exception->getCode() === '23000') {
                throw new ValidationException(['slug' => "Alamat '{$chosenSlug}' baru saja dipakai showroom lain. Pilih alamat lain."]);
            }

            throw $exception;
        }

        // Add-on tetap aktif dan ikut tagihan paket baru (sisa masanya
        // diperhitungkan); baris tagihan paket lama tidak berlaku lagi.
        if ($planChanged && $this->addons !== null) {
            $this->addons->billing()->clear((int) $existing['id']);
        }

        if ($planChanged && $this->subscriptionEmails !== null) {
            $this->subscriptionEmails->queuePlanSelected((int) $existing['id']);
        }

        return $this->serializeShowroom($this->showrooms->findById((int) $existing['id']));
    }

    /**
     * Showroom mengunggah bukti transfer untuk paket yang sudah dipilih.
     * Bisa dipanggil ulang selama belum dikonfirmasi Admin -- upload baru
     * menimpa bukti lama dan mencabut penolakan sebelumnya, sama seperti
     * pola transfer manual transaksi mobil.
     */
    public function submitSubscriptionProof(array $user, array $data): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findByUserId((int) $user['id']);

        if (! $showroom) {
            throw new NotFoundException('Showroom belum tersedia.');
        }

        return $this->applySubscriptionProofSubmission($showroom, $data);
    }

    /**
     * Versi seller-facing dengan showroom_id eksplisit -- dipakai UI baru
     * pemilih cabang untuk mengunggah bukti bagi cabang manapun, bukan
     * selalu cabang pertama.
     */
    public function submitSubscriptionProofFor(array $user, int $showroomId, array $data): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $this->applySubscriptionProofSubmission($showroom, $data);
    }

    private function applySubscriptionProofSubmission(array $showroom, array $data): array
    {
        $this->ensureSubscriptionPaymentMethodAllowed('manual');
        $this->ensureSlugNotReleased($showroom);
        $showroom = $this->syncPromoRenewalBill($showroom);

        if (($showroom['selected_plan_name'] ?? null) === null) {
            throw new ValidationException([
                'selected_plan_name' => 'Pilih paket harga dulu sebelum mengunggah bukti transfer.',
            ]);
        }

        // "paid" cuma menahan upload ulang kalau siklus tagihan saat ini
        // belum jatuh tempo -- begitu jatuh tempo (perpanjangan berikutnya),
        // showroom yang sama harus bisa unggah bukti transfer lagi.
        if (($showroom['subscription_payment_status'] ?? 'unpaid') === 'paid' && ! $this->isSubscriptionDue($showroom)) {
            throw new ValidationException([
                'subscription_payment_status' => 'Pembayaran paket ini sudah dikonfirmasi.',
            ]);
        }

        // Metode pembayaran hanya bisa diganti sebelum mulai bayar: selama
        // Virtual Account tagihan ini masih bisa dibayar, transfer manual
        // ditolak supaya tagihan yang sama tidak dibayar dua kali.
        if ($this->hasWaitingSubscriptionVa($showroom)) {
            throw new ValidationException([
                'payment_method' => $this->waitingSubscriptionIsQris($showroom)
                    ? 'Kode QRIS untuk tagihan ini sudah dibuat. Bayar dengan kode QRIS itu, atau tunggu sampai kedaluwarsa untuk beralih ke transfer manual.'
                    : 'Virtual Account untuk tagihan ini sudah dibuat. Bayar ke Virtual Account itu, atau tunggu sampai kedaluwarsa untuk beralih ke transfer manual.',
            ]);
        }

        $showroomId = (int) $showroom['id'];
        // Add-on yang ikut tagihan ini, dihitung sebelum bukti disimpan
        // (setelahnya tagihan dianggap sedang dibayar).
        $addonLines = $this->addons !== null ? $this->addons->billing()->cycleLines($showroom) : [];
        // Bukti transfer berupa gambar disimpan sebagai .webp tanpa mengaburkan tulisannya (lihat WebpUpload).
        $proof = WebpUpload::convert($data['proof'], null, WebpUpload::PROOF)['file'];
        $stored = $this->storage->storeUploadedFile($proof, 'showrooms/' . $showroomId . '/subscription');
        $now = date('Y-m-d H:i:s');

        try {
            $this->showrooms->updateSubscriptionSubmission($showroomId, [
                'subscription_proof_path' => $stored['file_path'],
                'subscription_proof_note' => ($data['note'] ?? '') !== '' ? $data['note'] : null,
                'subscription_proof_submitted_at' => $now,
                'updated_at' => $now,
            ]);
        } catch (Throwable $exception) {
            $this->storage->delete($stored['file_path']);
            throw $exception;
        }

        if ($this->addons !== null) {
            $this->addons->billing()->freeze($showroomId, $addonLines);
        }

        $updated = $this->showrooms->findById($showroomId) ?? $showroom;

        if ($this->notificationService !== null) {
            $this->notificationService->createSubscriptionProofSubmittedNotification($updated);
        }

        if ($this->subscriptionEmails !== null) {
            $this->subscriptionEmails->queueProofSubmitted($showroomId);
        }

        return $this->serializeShowroom($updated);
    }

    /**
     * Admin mengonfirmasi pembayaran paket yang sudah diverifikasi. Untuk
     * pendaftaran pertama, konfirmasi ini sekaligus menyelesaikan approval
     * owner showroom; pembayaran perpanjangan tidak mengubah approval akun.
     */
    public function confirmSubscriptionPayment(array $actor, int $showroomId): array
    {
        AuthPolicy::requireAdmin($actor);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        // Dulu memeriksa subscription_proof_path secara langsung -- tidak lagi
        // cukup sejak pembayaran Midtrans otomatis juga bisa berujung ke
        // status ini TANPA file bukti (lihat claimSubscriptionMidtransPaid()).
        // "pending_verification" sudah berarti ada sesuatu untuk ditinjau,
        // baik itu bukti transfer manual maupun VA yang sudah dibayar.
        if (($showroom['subscription_payment_status'] ?? null) !== 'pending_verification') {
            throw new ValidationException([
                'subscription_payment_status' => 'Showroom belum mengunggah bukti transfer atau membayar via Midtrans.',
            ]);
        }

        $now = date('Y-m-d H:i:s');
        // Siklus berikutnya dihitung dari due date SEBELUMNYA (kalau ada),
        // bukan dari "sekarang" -- supaya tanggal jatuh tempo tetap di
        // tanggal yang sama tiap siklus (1, 3, 6 bulan, setahun, dst) walau
        // konfirmasinya telat beberapa hari, tidak makin bergeser.
        $anchor = $showroom['subscription_next_due_at'] ?? $showroom['subscription_confirmed_at'] ?? $now;
        $nextDueAt = $this->addBillingInterval($anchor, $showroom['selected_plan_billing_period'] ?? null);

        // Disalin ke riwayat SEBELUM kolom siklus-berjalan di bawah menimpanya
        // -- sekali ditimpa, bukti/detail VA siklus ini tidak bisa dilihat lagi
        // lewat showrooms saja (lihat findSubscriptionPaymentHistory()).
        $this->recordSubscriptionPaymentHistory($showroom, 'paid', $now, (int) $actor['id'], null);

        $this->showrooms->updateSubscriptionConfirmation($showroomId, [
            'subscription_confirmed_at' => $now,
            'subscription_confirmed_by' => (int) $actor['id'],
            'subscription_next_due_at' => $nextDueAt,
            'next_plan_price' => $this->nextPromoPlanPrice($showroom),
            'updated_at' => $now,
        ]);

        if ($this->addons !== null) {
            $this->addons->billing()->applyConfirmedCycle($showroomId, $nextDueAt);
        }

        // Approval akun hanya relevan untuk pendaftaran pertama. Cabang
        // berikutnya memakai akun owner yang sama, sehingga pembayaran
        // cabang tersebut tidak boleh mengubah status approval lagi.
        $ownerBranches = $this->showrooms->findAllByUserId((int) $showroom['user_id']);
        $firstBranchId = isset($ownerBranches[0]['id']) ? (int) $ownerBranches[0]['id'] : null;

        if ($firstBranchId === $showroomId) {
            $user = $this->users->findById((int) $showroom['user_id']);
            if ($user && ! (bool) ($user['is_approved'] ?? false)) {
                $this->users->approveUsers([(int) $showroom['user_id']]);
            }
        }

        $confirmed = $this->showrooms->findById($showroomId);
        if ($this->notificationService !== null) {
            $this->notificationService->createSubscriptionPaymentConfirmedNotification($confirmed);
        }

        if ($this->subscriptionEmails !== null) {
            $this->subscriptionEmails->queuePaid($showroomId, 'admin:' . $now);
        }

        $this->enforcePlanLimits($showroomId);

        return $this->serializeShowroom($confirmed);
    }

    /**
     * Riwayat pembayaran paket showroom -- siklus-siklus SEBELUMNYA, bukan
     * yang sedang berjalan (itu sudah ada di serializeShowroom() lewat
     * subscription_payment_status dkk).
     */
    public function subscriptionHistory(array $user): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findByUserId((int) $user['id']);

        if (! $showroom) {
            throw new NotFoundException('Showroom belum tersedia.');
        }

        return $this->subscriptionHistoryRows((int) $showroom['id']);
    }

    /**
     * Versi seller-facing dengan showroom_id eksplisit -- namanya sengaja
     * beda dari subscriptionHistoryForAdmin() (method admin yang sudah ada,
     * otorisasinya AuthPolicy::requireAdmin bukan kepemilikan) supaya tidak
     * rancu dua model otorisasi berbeda.
     */
    public function subscriptionHistoryForOwnedShowroom(array $user, int $showroomId): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $this->subscriptionHistoryRows($showroomId);
    }

    /**
     * Bukti transfer paket: siklus berjalan, atau satu baris riwayat kalau
     * $paymentId diisi. Urusan billing, jadi staf showroom tidak termasuk.
     */
    public function subscriptionProof(array $user, int $showroomId, ?int $paymentId = null): array
    {
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return TransferProofFile::read(
            $this->storage,
            $paymentId === null
                ? ($showroom['subscription_proof_path'] ?? null)
                : $this->showrooms->findSubscriptionPaymentProofPath($showroomId, $paymentId),
            'bukti-langganan-' . $showroomId . ($paymentId === null ? '' : '-' . $paymentId)
        );
    }

    /** Alamat bukti untuk respons API; alamat berkasnya sendiri tidak dibuka ke publik. */
    public static function subscriptionProofUrl(array $showroom): ?string
    {
        return trim((string) ($showroom['subscription_proof_path'] ?? '')) !== ''
            ? '/api/showrooms/' . (int) $showroom['id'] . '/subscription/proof'
            : null;
    }

    public function subscriptionHistoryForAdmin(array $actor, int $showroomId): array
    {
        AuthPolicy::requireAdmin($actor);

        if (! $this->showrooms->findById($showroomId)) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        return $this->subscriptionHistoryRows($showroomId);
    }

    private function recordSubscriptionPaymentHistory(array $showroom, string $status, string $decidedAt, ?int $decidedBy, ?string $rejectedReason): void
    {
        $historyId = $this->showrooms->insertSubscriptionPaymentHistory([
            'showroom_id' => (int) $showroom['id'],
            'plan_name' => $showroom['selected_plan_name'] ?? null,
            'plan_price' => $showroom['selected_plan_price'] ?? null,
            'plan_billing_period' => $showroom['selected_plan_billing_period'] ?? null,
            'payment_method' => $showroom['subscription_payment_method'] ?? 'manual',
            'proof_path' => $showroom['subscription_proof_path'] ?? null,
            'proof_note' => $showroom['subscription_proof_note'] ?? null,
            'proof_submitted_at' => $showroom['subscription_proof_submitted_at'] ?? null,
            'midtrans_order_id' => $showroom['subscription_midtrans_order_id'] ?? null,
            'midtrans_transaction_id' => $showroom['subscription_midtrans_transaction_id'] ?? null,
            'midtrans_payment_data' => $showroom['subscription_midtrans_payment_data'] ?? null,
            'midtrans_paid_at' => $showroom['subscription_midtrans_paid_at'] ?? null,
            'status' => $status,
            'decided_at' => $decidedAt,
            'decided_by' => $decidedBy,
            'rejected_reason' => $rejectedReason,
            'created_at' => $decidedAt,
        ]);

        // Add-on yang dibekukan di tagihan ini (bukti diunggah / VA dibuat).
        if ($this->addons !== null) {
            $billing = $this->addons->billing();
            $billing->attachToHistory($historyId, $billing->frozenLines((int) $showroom['id']));
        }

        // Komisi Mitra Carlynk: hanya pembayaran pertama showroom bawaan Mitra.
        // Dua jalur lunas (persetujuan admin dan Midtrans) lewat sini.
        if ($status === 'paid' && $this->partnerCommissions !== null) {
            $this->partnerCommissions->accrueForFirstPayment($showroom, $historyId, $decidedAt);
        }
    }

    /**
     * Riwayat pembayaran paket, digabung dengan pembayaran add-on di tengah
     * masa paket (record_type "addon"), terbaru dulu.
     */
    private function subscriptionHistoryRows(int $showroomId): array
    {
        $rows = $this->serializeSubscriptionHistory($this->showrooms->findSubscriptionPaymentHistory($showroomId));
        if ($this->addons === null) {
            return $rows;
        }

        $rows = array_merge($rows, $this->addons->decidedPayments($showroomId));
        usort($rows, static fn (array $a, array $b): int => strcmp((string) ($b['decided_at'] ?? ''), (string) ($a['decided_at'] ?? '')));

        return $rows;
    }

    private function serializeSubscriptionHistory(array $rows): array
    {
        return array_map(static function (array $row): array {
            $paymentData = is_string($row['midtrans_payment_data'] ?? null)
                ? (json_decode((string) $row['midtrans_payment_data'], true) ?: [])
                : [];
            $addonLines = ShowroomAddonBilling::historyLines($row['addons_data'] ?? null);
            $addonsAmount = isset($row['addons_amount']) ? (float) $row['addons_amount'] : 0.0;
            $planPrice = isset($row['plan_price']) ? (float) $row['plan_price'] : null;

            return [
                'record_type' => 'plan',
                'id' => (int) $row['id'],
                'plan_name' => $row['plan_name'] ?? null,
                'plan_price' => $planPrice,
                // Add-on yang ikut dibayar bersama paket di tagihan ini.
                'addons' => $addonLines,
                'addons_amount' => $addonsAmount,
                'total_amount' => $planPrice !== null ? $planPrice + $addonsAmount : null,
                'plan_billing_period' => $row['plan_billing_period'] ?? null,
                'payment_method' => $row['payment_method'] ?? 'manual',
                'proof_path' => trim((string) ($row['proof_path'] ?? '')) !== ''
                    ? '/api/showrooms/' . (int) $row['showroom_id'] . '/subscription/history/' . (int) $row['id'] . '/proof'
                    : null,
                'proof_note' => $row['proof_note'] ?? null,
                'proof_submitted_at' => $row['proof_submitted_at'] ?? null,
                'midtrans_order_id' => $row['midtrans_order_id'] ?? null,
                'midtrans_payment_data' => $paymentData,
                'midtrans_paid_at' => $row['midtrans_paid_at'] ?? null,
                'status' => $row['status'],
                'decided_at' => $row['decided_at'],
                'decided_by_name' => $row['decided_by_name'] ?? null,
                'rejected_reason' => $row['rejected_reason'] ?? null,
            ];
        }, $rows);
    }

    /**
     * Semua showroom yang sudah disetujui Admin dan siklus tagihannya perlu
     * ditinjau -- sudah jatuh tempo, atau sudah unggah bukti perpanjangan
     * dan menunggu dikonfirmasi.
     */
    public function dueSubscriptions(array $actor): array
    {
        AuthPolicy::requireAdmin($actor);

        $rows = $this->showrooms->findDueSubscriptions();
        $branchCounts = $this->branchCountsByUserId(array_column($rows, 'user_id'));

        return array_map(
            fn (array $showroom): array => array_merge(
                $this->serializeShowroom($showroom),
                ['branch_count' => $branchCounts[(int) $showroom['user_id']] ?? 1]
            ),
            $rows
        );
    }

    /**
     * "Cabang ke-N dari akun X" (fitur multi-cabang) -- admin yang meninjau
     * tagihan perlu tahu showroom mana yang berbagi satu akun login, supaya
     * tidak salah kira dua baris berbeda ini dua showroom independen.
     * Dihitung sekali per user_id UNIK yang muncul di hasil (bukan per
     * baris) supaya daftar tagihan berukuran wajar tidak memicu query
     * berulang untuk user yang sama.
     *
     * @param array<int, int|string> $userIds
     * @return array<int, int>
     */
    private function branchCountsByUserId(array $userIds): array
    {
        $counts = [];
        foreach (array_unique(array_map('intval', $userIds)) as $userId) {
            $counts[$userId] = count($this->showrooms->findAllByUserId($userId));
        }

        return $counts;
    }

    /**
     * Admin menolak bukti transfer -- nominal tidak cocok, bukti tidak
     * jelas, dsb. Kolom siklus-berjalan (subscription_proof_path dkk)
     * dikosongkan supaya showroom harus unggah yang baru, tapi datanya
     * tersimpan permanen di showroom_subscription_payments sebelum itu
     * terjadi -- lihat recordSubscriptionPaymentHistory().
     */
    public function rejectSubscriptionPayment(array $actor, int $showroomId, array $data): array
    {
        AuthPolicy::requireAdmin($actor);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        // Sama seperti confirmSubscriptionPayment() -- proof_path saja tidak
        // lagi cukup sejak pembayaran Midtrans bisa masuk ke status ini tanpa
        // file bukti.
        if (($showroom['subscription_payment_status'] ?? null) !== 'pending_verification') {
            throw new ValidationException([
                'subscription_payment_status' => 'Showroom belum mengunggah bukti transfer atau membayar via Midtrans.',
            ]);
        }

        $reason = trim((string) ($data['reason'] ?? ''));

        if ($reason === '') {
            throw new ValidationException(['reason' => 'Alasan penolakan wajib diisi.']);
        }

        $now = date('Y-m-d H:i:s');

        // Disalin ke riwayat SEBELUM kolom siklus-berjalan di bawah menimpanya
        // -- sama seperti confirmSubscriptionPayment(). File buktinya SENGAJA
        // TIDAK dihapus lagi (beda dari perilaku sebelum ada riwayat ini) --
        // baris riwayat di atas menyimpan proof_path yang sama, jadi
        // menghapus filenya sekarang akan membuat link "Lihat bukti transfer"
        // di riwayat menunjuk ke file yang sudah tidak ada.
        $this->recordSubscriptionPaymentHistory($showroom, 'rejected', $now, (int) $actor['id'], $reason);

        $this->showrooms->updateSubscriptionRejection($showroomId, [
            'subscription_rejected_at' => $now,
            'subscription_rejected_reason' => $reason,
            'updated_at' => $now,
        ]);

        $rejected = $this->showrooms->findById($showroomId);
        if ($this->notificationService !== null) {
            $this->notificationService->createSubscriptionPaymentRejectedNotification($rejected);
        }

        if ($this->subscriptionEmails !== null) {
            $this->subscriptionEmails->queueRejected($showroomId);
        }

        return $this->serializeShowroom($rejected);
    }

    /**
     * Showroom memilih bayar via Virtual Account Midtrans, sebagai alternatif
     * transfer manual -- dipakai baik saat registrasi (pilih paket pertama
     * kali) maupun perpanjangan (siklus berikutnya di halaman Langganan).
     * Belum mengubah subscription_payment_status: itu baru terjadi kalau
     * pembayarannya benar-benar dikonfirmasi lewat callback Midtrans (lihat
     * handleSubscriptionMidtransCallback()), bukan begitu VA dibuat.
     */
    /**
     * Pemilik memilih transfer manual dan rekening tujuan tampil di layar:
     * kirim arahan transfer (rekening + total tagihan) ke emailnya. Tidak
     * mengubah tagihan. queued = false kalau tidak ada yang perlu dibayar
     * lewat transfer manual (sudah lunas, bukti sedang diperiksa, VA/QRIS
     * masih berjalan, atau rekening belum diatur Admin).
     *
     * @return array{queued: bool}
     */
    public function sendSubscriptionManualInstructions(array $user): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findByUserId((int) $user['id']);

        if (! $showroom) {
            throw new NotFoundException('Showroom belum tersedia.');
        }

        return $this->queueSubscriptionManualInstructions($showroom);
    }

    /** @return array{queued: bool} */
    public function sendSubscriptionManualInstructionsFor(array $user, int $showroomId): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $this->queueSubscriptionManualInstructions($showroom);
    }

    /** @return array{queued: bool} */
    private function queueSubscriptionManualInstructions(array $showroom): array
    {
        $this->ensureSubscriptionPaymentMethodAllowed('manual');
        $showroom = $this->syncPromoRenewalBill($showroom);
        $status = (string) ($showroom['subscription_payment_status'] ?? 'unpaid');
        $destination = SubscriptionPaymentMode::destination($this->masterData);

        if ($this->subscriptionEmails === null
            || $destination === null
            || trim((string) ($showroom['selected_plan_name'] ?? '')) === ''
            || $status === 'pending_verification'
            || ($status === 'paid' && ! $this->isSubscriptionDue($showroom))
            || $this->hasWaitingSubscriptionVa($showroom)) {
            return ['queued' => false];
        }

        // Add-on yang ikut tagihan ini, sama seperti saat bukti diunggah
        // (applySubscriptionProofSubmission()).
        $addonLines = $this->addons !== null ? $this->addons->billing()->cycleLines($showroom) : [];
        $total = (int) round((float) ($showroom['selected_plan_price'] ?? 0)) + ShowroomAddonBilling::total($addonLines);
        if ($total <= 0) {
            return ['queued' => false];
        }

        $this->subscriptionEmails->queueManualInstructions((int) $showroom['id'], $addonLines, $destination);

        return ['queued' => true];
    }

    public function createSubscriptionMidtransPayment(array $user, string $bank): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findByUserId((int) $user['id']);

        if (! $showroom) {
            throw new NotFoundException('Showroom belum tersedia.');
        }

        return $this->applySubscriptionMidtransPayment($showroom, $user, $bank);
    }

    /**
     * Versi seller-facing dengan showroom_id eksplisit -- dipakai UI baru
     * pemilih cabang untuk membuat VA bagi cabang manapun, bukan selalu
     * cabang pertama.
     */
    public function createSubscriptionMidtransPaymentFor(array $user, int $showroomId, string $bank): array
    {
        $this->ensureSeller($user);
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $this->applySubscriptionMidtransPayment($showroom, $user, $bank);
    }

    private function applySubscriptionMidtransPayment(array $showroom, array $user, string $bank): array
    {
        $this->ensureSubscriptionPaymentMethodAllowed('midtrans');
        $this->ensureSlugNotReleased($showroom);
        $showroom = $this->syncPromoRenewalBill($showroom);

        if (($showroom['selected_plan_name'] ?? null) === null) {
            throw new ValidationException([
                'selected_plan_name' => 'Pilih paket harga dulu sebelum membuat pembayaran.',
            ]);
        }

        if (($showroom['subscription_payment_status'] ?? 'unpaid') === 'paid' && ! $this->isSubscriptionDue($showroom)) {
            throw new ValidationException([
                'subscription_payment_status' => 'Pembayaran paket ini sudah dikonfirmasi.',
            ]);
        }

        // Bukti transfer yang sudah dikirim sedang ditinjau Admin: metode
        // pembayaran tidak bisa diganti lagi untuk tagihan ini.
        if (($showroom['subscription_payment_status'] ?? 'unpaid') === 'pending_verification') {
            throw new ValidationException([
                'payment_method' => 'Pembayaran tagihan ini sedang diperiksa. Tunggu hasilnya sebelum membayar dengan cara lain.',
            ]);
        }

        $bank = strtolower(trim($bank));
        $isQris = $bank === self::SUBSCRIPTION_QRIS;
        if (! $isQris && ! in_array($bank, self::MIDTRANS_VA_BANKS, true)) {
            throw new ValidationException([
                'bank' => 'Metode pembayaran tidak didukung.',
            ]);
        }

        $showroomId = (int) $showroom['id'];
        $planAmount = (int) round((float) $showroom['selected_plan_price']);
        // Add-on ikut tagihan paket ini (perpanjangan, atau tagihan pertama
        // setelah ganti paket), satu baris item per add-on.
        $addonLines = $this->addons !== null ? $this->addons->billing()->cycleLines($showroom) : [];
        $amount = $planAmount + ShowroomAddonBilling::total($addonLines);
        $orderId = self::SUBSCRIPTION_ORDER_PREFIX . $showroomId . '-' . time() . '-' . strtoupper(bin2hex(random_bytes(2)));

        $payload = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $amount,
            ],
            'customer_details' => [
                'first_name' => $user['name'] ?? $showroom['name'] ?? 'Showroom',
                'email' => $user['email'] ?? null,
                'phone' => $showroom['phone_number'] ?? null,
            ],
            'item_details' => $this->subscriptionItemDetails($showroom, $planAmount, $addonLines),
            'metadata' => [
                'purpose' => 'showroom_subscription',
                'showroom_id' => $showroomId,
                'plan_name' => $showroom['selected_plan_name'],
            ],
        ];

        if ($isQris) {
            $payload['payment_type'] = 'qris';
            $payload['custom_expiry'] = [
                'expiry_duration' => self::SUBSCRIPTION_QRIS_EXPIRY_MINUTES,
                'unit' => 'minute',
            ];
            $expiresAt = date('Y-m-d H:i:s', strtotime('+' . self::SUBSCRIPTION_QRIS_EXPIRY_MINUTES . ' minutes'));
        } else {
            // Tagihan paket, bukan transaksi mobil yang perlu "sekarang juga" --
            // 24 jam supaya showroom sempat transfer tanpa terburu-buru,
            // konsisten dengan cara orang membayar tagihan bulanan. Mandiri
            // memakai Mandiri Bill Payment (lihat MidtransChargeData::MANDIRI).
            [$vaPayload, $expiresAt] = MidtransChargeData::methodPayload($bank, time());
            $payload = $vaPayload + $payload;
        }

        $response = $this->midtransHttp->post('/v2/charge', $payload);
        $paymentData = $isQris ? $this->extractQrisPaymentData($response) : $this->extractVaPaymentData($response);
        // Tanpa gambar kode QR (yang ditampilkan halaman), tidak ada yang bisa
        // dibayar: jangan catat order-nya.
        if ($isQris && $paymentData['qr_code_url'] === null) {
            throw new ValidationException([
                'bank' => 'Kode QRIS gagal dibuat. Coba lagi beberapa saat lagi.',
            ]);
        }
        // Jumlah tagihan ini. Setelah lunas, selected_plan_price bisa sudah
        // pindah ke harga perpanjangan (promo "Pembayaran pertama"), jadi
        // bukti bayar di layar membaca jumlah yang dibayar dari sini.
        $paymentData['amount'] = $amount;
        $now = date('Y-m-d H:i:s');

        $this->showrooms->updateSubscriptionMidtransCharge($showroomId, [
            'subscription_midtrans_order_id' => $orderId,
            'subscription_midtrans_transaction_id' => $response['transaction_id'] ?? null,
            'subscription_midtrans_payment_data' => json_encode($paymentData, JSON_UNESCAPED_SLASHES),
            'subscription_midtrans_expires_at' => $expiresAt,
            'updated_at' => $now,
        ]);

        if ($this->addons !== null) {
            $this->addons->billing()->freeze($showroomId, $addonLines);
        }

        // Arahan pembayaran ikut dikirim ke email: nomor VA, atau gambar kode
        // QRIS (berlaku 15 menit) supaya bisa dipindai dari layar lain.
        if ($this->subscriptionEmails !== null) {
            if ($isQris) {
                $this->subscriptionEmails->queueQrisCreated($showroomId);
            } else {
                $this->subscriptionEmails->queueVirtualAccountCreated($showroomId);
            }
        }

        return $this->serializeShowroom($this->showrooms->findById($showroomId));
    }

    /**
     * Baris item tagihan paket di Midtrans: paket, lalu add-on yang ikut
     * ditagih. Jumlah semua baris sama dengan gross_amount.
     */
    private function subscriptionItemDetails(array $showroom, int $planAmount, array $addonLines): array
    {
        $showroomId = (int) $showroom['id'];
        $items = [[
            'id' => 'SUBSCRIPTION-' . $showroomId,
            'price' => $planAmount,
            'quantity' => 1,
            'name' => 'Paket ' . $showroom['selected_plan_name'],
        ]];

        foreach ($addonLines as $line) {
            if ((int) $line['amount'] <= 0) {
                continue;
            }

            $items[] = [
                'id' => 'ADDON-' . strtoupper((string) $line['addon_type']) . '-' . $showroomId,
                'price' => (int) $line['amount'],
                'quantity' => 1,
                // Midtrans membatasi nama item 50 karakter.
                'name' => substr($line['type_label'] . ' ' . $line['label'] . ' (' . $line['months'] . ' bulan)', 0, 50),
            ];
        }

        return $items;
    }

    /** Aturannya dipakai bersama pembayaran add-on, lihat SubscriptionPaymentMode. */
    /**
     * Alamat halaman showroom ini sudah dipakai pendaftar lain (pembayarannya
     * kedaluwarsa): pemiliknya memilih alamat baru dulu (PATCH slug) sebelum
     * membayar, supaya showroom tidak aktif dengan alamat sementara.
     */
    private function ensureSlugNotReleased(array $showroom): void
    {
        if (RegistrationSlugHold::isReleased($showroom)) {
            throw new ValidationException(
                ['slug' => RegistrationSlugHold::RELEASED_MESSAGE],
                RegistrationSlugHold::RELEASED_MESSAGE,
                ['slug_released' => true]
            );
        }
    }

    /**
     * Alamat halaman baru yang dipilih di langkah bayar Daftar Showroom, mis.
     * setelah pembayaran kedaluwarsa dan alamat lamanya dipakai pendaftar
     * lain. Hanya selama pendaftaran belum selesai dan tidak ada pembayaran
     * yang sedang berjalan; aturannya sama dengan alamat saat mendaftar
     * (AuthService::resolveShowroomSlug()). Mengembalikan alamat yang
     * dinormalkan; alamat yang sama dengan sekarang tidak mengubah apa pun.
     */
    private function chooseRegistrationSlug(array $existing, string $requested): string
    {
        $slug = $this->normalizeSlug($requested);

        if ($slug === (string) $existing['slug']) {
            return $slug;
        }

        $owner = $this->users->findById((int) $existing['user_id']);
        if ((int) ($owner['is_approved'] ?? 0) === 1 || $this->showrooms->ownerHasPaidOnce((int) $existing['user_id'])) {
            throw new ValidationException(['slug' => 'Alamat halaman showroom tidak bisa diubah setelah pendaftaran selesai.']);
        }

        if ($this->hasWaitingSubscriptionVa($existing)
            || ($existing['subscription_payment_status'] ?? 'unpaid') === 'pending_verification') {
            throw new ValidationException(['slug' => 'Alamat halaman showroom tidak bisa diubah selama pembayaran masih berjalan.']);
        }

        if ($slug === '') {
            throw new ValidationException(['slug' => 'Isi alamat halaman showroom dengan huruf atau angka.']);
        }

        if (strlen($slug) > self::SLUG_MAX_LENGTH) {
            throw new ValidationException(['slug' => 'Alamat halaman maksimal ' . self::SLUG_MAX_LENGTH . ' karakter.']);
        }

        if (SystemRouteSlugRegistry::isReserved($slug)) {
            throw new ValidationException(['slug' => "Alamat '{$slug}' dipakai oleh halaman sistem. Pilih alamat lain."]);
        }

        if ($this->showrooms->slugExists($slug, (int) $existing['id'])) {
            $holderId = $this->slugRelease->lapsedHolderId($slug, (int) $existing['id']);

            if ($holderId === null || ! $this->slugRelease->release($holderId, $slug)) {
                throw new ValidationException(['slug' => "Alamat '{$slug}' sudah dipakai showroom lain. Pilih alamat lain."]);
            }
        }

        return $slug;
    }

    private function ensureSubscriptionPaymentMethodAllowed(string $method): void
    {
        SubscriptionPaymentMode::ensureAllowed($this->masterData, $method);
    }

    /**
     * Callback Midtrans untuk pembayaran paket showroom -- endpoint TERPISAH
     * dari callback transaksi mobil (lihat TransactionController::providerCallback())
     * supaya order_id-nya tidak pernah perlu disatukan dengan tabel transaksi
     * mobil. Sengaja selalu "acknowledged" walau order_id-nya tidak dikenali
     * (Midtrans akan mengulang kalau responsnya bukan 2xx).
     *
     * Beda dari transfer manual (yang statusnya berhenti di
     * "pending_verification" sampai Admin mengecek foto bukti transfer secara
     * manual): signature callback ini sudah diverifikasi HMAC dengan server
     * key (lihat MidtransCallbackHandler::verifySignature()), jadi pembayaran
     * ini sudah pasti nyata begitu sampai di sini -- tidak ada foto yang bisa
     * dipalsukan untuk diperiksa manusia. Pembayaran langsung dikonfirmasi
     * ("paid") dan akun showroom langsung disetujui di sini juga, tanpa
     * menunggu klik Admin.
     */
    public function handleSubscriptionMidtransCallback(array $payload): array
    {
        $orderId = (string) ($payload['order_id'] ?? '');

        // Order add-on (SUBSCR-ADDON-...) punya tabelnya sendiri.
        if ($this->addons !== null && ShowroomAddonService::isAddonOrderId($orderId)) {
            return $this->addons->handleMidtransCallback($payload);
        }

        $showroom = $orderId !== '' ? $this->showrooms->findBySubscriptionMidtransOrderId($orderId) : null;

        if (! $showroom) {
            return [
                'acknowledged' => true,
                'processed' => false,
                'order_id' => $orderId,
            ];
        }

        $status = (string) ($payload['transaction_status'] ?? '');
        $isSuccess = in_array($status, ['capture', 'settlement'], true)
            && in_array((string) ($payload['fraud_status'] ?? 'accept'), ['accept', ''], true);

        if (! $isSuccess) {
            return [
                'acknowledged' => true,
                'processed' => false,
                'order_id' => $orderId,
                'transaction_status' => $status,
            ];
        }

        $showroomId = (int) $showroom['id'];
        $now = date('Y-m-d H:i:s');
        $paymentData = $this->decodeMidtransPaymentData($showroom['subscription_midtrans_payment_data'] ?? null);
        $paymentData['transaction_status'] = $status;

        $paidData = [
            'subscription_proof_submitted_at' => $now,
            'subscription_midtrans_transaction_id' => $payload['transaction_id'] ?? $showroom['subscription_midtrans_transaction_id'] ?? null,
            'subscription_midtrans_payment_data' => json_encode($paymentData, JSON_UNESCAPED_SLASHES),
            'subscription_midtrans_paid_at' => $now,
            'updated_at' => $now,
        ];

        // Midtrans bisa mengirim notifikasi lunas yang sama lebih dari sekali.
        // Hanya callback pertama untuk sebuah order yang boleh memperpanjang
        // masa aktif dan menulis riwayat; sisanya cukup di-acknowledge.
        if (! $this->showrooms->claimSubscriptionMidtransPaid($showroomId, $orderId, $paidData)) {
            // Data lama: VA siklus ini dibuat sebelum pembuatan VA mengosongkan
            // paid_at, jadi paid_at yang terisi bisa milik order sebelumnya.
            // Order seperti itu belum dibayar dan tetap diproses, juga lewat
            // klaim atomik.
            $stalePaidAt = $this->stalePaidMarkFromEarlierOrder($showroomId, $orderId);
            $claimed = $stalePaidAt !== null
                && $this->showrooms->claimSubscriptionMidtransPaid($showroomId, $orderId, $paidData, $stalePaidAt);

            if (! $claimed) {
                return [
                    'acknowledged' => true,
                    'processed' => false,
                    'already_processed' => true,
                    'order_id' => $orderId,
                ];
            }
        }

        // Anchor & riwayat sama persis seperti confirmSubscriptionPayment()
        // (jalur konfirmasi manual Admin) -- bedanya cuma decided_by null,
        // menandai ini keputusan sistem/otomatis, bukan admin tertentu.
        $showroom = $this->showrooms->findById($showroomId);
        $anchor = $showroom['subscription_next_due_at'] ?? $showroom['subscription_confirmed_at'] ?? $now;
        $nextDueAt = $this->addBillingInterval($anchor, $showroom['selected_plan_billing_period'] ?? null);

        $this->recordSubscriptionPaymentHistory($showroom, 'paid', $now, null, null);

        // is_active (nonaktifkan showroom oleh Admin, lihat deactivate()) TIDAK
        // disentuh di sini dengan sengaja -- itu keputusan Admin yang berdiri
        // sendiri (mis. showroom melanggar aturan), pembayaran yang lunas
        // tidak boleh diam-diam menghidupkan lagi showroom yang sudah
        // dinonaktifkan admin untuk alasan lain.
        $this->showrooms->updateSubscriptionConfirmation($showroomId, [
            'subscription_confirmed_at' => $now,
            'subscription_confirmed_by' => null,
            'subscription_next_due_at' => $nextDueAt,
            'next_plan_price' => $this->nextPromoPlanPrice($showroom),
            'updated_at' => $now,
        ]);

        if ($this->addons !== null) {
            $this->addons->billing()->applyConfirmedCycle($showroomId, $nextDueAt);
        }

        if ($this->notificationService !== null) {
            $this->notificationService->createSubscriptionPaymentConfirmedNotification(
                $this->showrooms->findById($showroomId) ?? $showroom
            );
        }

        if ($this->subscriptionEmails !== null) {
            $this->subscriptionEmails->queuePaid($showroomId, 'midtrans:' . $orderId);
        }

        $this->enforcePlanLimits($showroomId);

        // Approval akun cuma relevan untuk pendaftaran PERTAMA KALI (belum
        // is_approved) -- pembayaran perpanjangan (akun sudah aktif) tidak
        // menyentuh ini sama sekali. Sejak fitur multi-cabang, ini juga harus
        // dibatasi ke CABANG PERTAMA milik akun itu: cabang ke-2 dst cuma
        // bisa dibuat oleh akun yang sudah disetujui & cabang pertamanya
        // lunas (lihat createBranch()), jadi baris ini secara alami tidak
        // akan pernah kena untuk cabang ke-2 dst -- tetap dijaga eksplisit di
        // sini supaya tidak diam-diam bergantung pada urutan pemanggilan.
        $ownerBranches = $this->showrooms->findAllByUserId((int) $showroom['user_id']);
        $firstBranchId = isset($ownerBranches[0]['id']) ? (int) $ownerBranches[0]['id'] : null;

        if ($firstBranchId === $showroomId) {
            $user = $this->users->findById((int) $showroom['user_id']);
            if ($user && ! (bool) ($user['is_approved'] ?? false)) {
                $this->users->approveUsers([(int) $showroom['user_id']]);
            }
        }

        return [
            'acknowledged' => true,
            'processed' => true,
            'order_id' => $orderId,
            'showroom' => $this->serializeShowroom($this->showrooms->findById($showroomId)),
        ];
    }

    /**
     * Klaim callback pertama gagal: paid_at sudah terisi. Mengembalikan nilai
     * paid_at itu kalau ternyata milik order SEBELUMNYA (data dari sebelum
     * pembuatan VA mengosongkan paid_at), atau null kalau order ini memang
     * sudah dibayar. Order id memuat waktu pembuatannya
     * (SUBSCR-{showroom}-{unix time}-{acak}); paid_at yang lebih awal dari
     * waktu itu pasti milik order lain. Bila ragu, null: lebih baik
     * callback diabaikan daripada masa aktif diperpanjang dua kali.
     */
    private function stalePaidMarkFromEarlierOrder(int $showroomId, string $orderId): ?string
    {
        $current = $this->showrooms->findBySubscriptionMidtransOrderId($orderId);
        $paidAt = $current['subscription_midtrans_paid_at'] ?? null;

        if (! $current || (int) $current['id'] !== $showroomId || empty($paidAt)) {
            return null;
        }

        if (! preg_match('/^SUBSCR-\d+-(\d+)-/', $orderId, $match)) {
            return null;
        }

        $paidTimestamp = strtotime((string) $paidAt);
        if ($paidTimestamp === false || $paidTimestamp >= (int) $match[1]) {
            return null;
        }

        if ($this->showrooms->hasPaidSubscriptionPaymentForOrder($showroomId, $orderId)) {
            return null;
        }

        return (string) $paidAt;
    }

    /** Dipakai bersama pembayaran add-on, lihat MidtransChargeData. */
    private function extractVaPaymentData(array $response): array
    {
        return MidtransChargeData::virtualAccount($response);
    }

    /** Kode QRIS dari respons charge Midtrans, lihat MidtransChargeData::qris(). */
    private function extractQrisPaymentData(array $response): array
    {
        return MidtransChargeData::qris($response);
    }

    private function decodeMidtransPaymentData($raw): array
    {
        return MidtransChargeData::decode($raw);
    }

    public function validateSlug(string $slug): array
    {
        $normalized = $this->normalizeSlug($slug);
        $this->assertSlugFormat($normalized);
        $showroom = $this->showrooms->findPublicContextBySlug($normalized);
        $isReserved = SystemRouteSlugRegistry::isReserved($normalized);
        // Pendaftaran yang pembayarannya kedaluwarsa tidak lagi memegang
        // alamatnya: alamat itu dilepas saat pendaftar lain memakainya
        // (RegistrationSlugHold). Halaman publiknya tetap seperti biasa.
        $isHeldByLapsedRegistration = $showroom !== null
            && $this->slugRelease->lapsedHolderId($normalized) !== null;

        return [
            'slug' => $normalized,
            'is_valid' => $showroom !== null,
            'is_reserved' => $isReserved,
            'is_available' => ($showroom === null || $isHeldByLapsedRegistration) && ! $isReserved,
            'seller_user_id' => $showroom ? (int) $showroom['user_id'] : null,
            'contact_whatsapp' => $showroom ? ($showroom['phone_number'] ?: $showroom['seller_phone_number']) : null,
            'seller' => $showroom ? [
                'id' => (int) $showroom['user_id'],
                // Endpoint ini publik: email dan nomor pribadi pemilik tidak
                // disertakan. Nomor untuk dihubungi ada di contact_whatsapp.
                'name' => $showroom['seller_name'] ?? null,
            ] : null,
            'showroom' => $showroom ? [
                'id' => (int) $showroom['id'],
                'slug' => $showroom['slug'],
                'name' => $showroom['name'] ?? null,
                'address' => $showroom['address'] ?? null,
                'city_name' => $showroom['city_name'] ?? null,
                'phone_number' => $showroom['phone_number'] ?? null,
                'icon_url' => $showroom['icon_url'] ?? null,
                'header_logo_url' => $showroom['header_logo_url'] ?? null,
                'header_color' => $showroom['header_color'] ?? null,
                'tab_title' => $showroom['tab_title'] ?? null,
                // Sosial media untuk kartu Info Showroom di Beranda buyer.
                'instagram_url' => $showroom['instagram_url'] ?? null,
                'facebook_url' => $showroom['facebook_url'] ?? null,
                'youtube_url' => $showroom['youtube_url'] ?? null,
                'tiktok_url' => $showroom['tiktok_url'] ?? null,
                // Dipakai buat mengalihkan halaman showroom publik ke halaman
                // maintenance -- alasannya sengaja tidak disertakan di sini,
                // itu catatan internal admin, bukan untuk buyer. Showroom yang
                // pemiliknya belum disetujui Admin juga tampil maintenance.
                'is_active' => PublicShowroomVisibility::isLive($showroom['is_active'] ?? 1, $showroom['seller_is_approved'] ?? 1),
            ] : null,
        ];
    }

    /**
     * Cari paket yang namanya cocok & aktif di Master Harga, lalu kembalikan
     * harga/periode tagihan dari sana -- satu-satunya sumber kebenaran untuk
     * nilai yang di-snapshot ke showroom. Nama paket yang tidak ditemukan
     * (typo, sudah dihapus admin, atau dikarang manual) ditolak, bukan
     * diterima apa adanya.
     */
    private function resolveSelectedPlan($planName, $billingPeriod = null, ?array $existing = null): array
    {
        $planName = is_string($planName) ? trim($planName) : '';
        $billingPeriod = is_string($billingPeriod) ? trim($billingPeriod) : '';

        if ($planName === '') {
            return ['name' => null, 'price' => null, 'original_price' => null, 'discount_first_payment_only' => false, 'renewal_discount_percent' => 0.0, 'renewal_base_price' => null, 'renewal_price' => null, 'billing_period' => null, 'listing_limit' => null, 'allows_multi_branch' => false, 'staff_limit' => 0, 'marketing_limit' => null, 'allows_custom_domain' => null];
        }

        $plans = [];

        try {
            $master = $this->masterData->get('pricing.plans');
            $plans = $master['data']['plans'] ?? [];
        } catch (NotFoundException $exception) {
            $plans = [];
        }

        foreach ($plans as $candidate) {
            $isMatch = ($candidate['name'] ?? null) === $planName;
            $isActive = ($candidate['status'] ?? 'active') === 'active';

            if ($isMatch && $isActive) {
                $listingLimit = $candidate['listing_limit'] ?? null;
                // "Batasi jumlah marketing": NULL = tanpa batas, 0 = paket tanpa
                // marketing aktif. Ditegakkan di AffiliateService.
                $marketingLimit = $candidate['marketing_limit'] ?? null;
                // Harga, harga coret, harga perpanjangan promo (planPricesFor())
                // dan periode diambil dari opsi harga yang dipilih
                // (PlanBillingOptions). Showroom yang sudah pernah membayar
                // memilih dari opsi harga perpanjangan.
                $option = $existing !== null && $this->hasPaidBefore($existing)
                    ? $this->selectedRenewalOption($candidate, $billingPeriod, $existing)
                    : $this->selectedBillingOption($candidate, $billingPeriod, $existing);

                return [
                    'name' => $candidate['name'],
                    'price' => $option['price'],
                    'original_price' => $option['original_price'],
                    'discount_first_payment_only' => $option['discount_first_payment_only'],
                    'renewal_discount_percent' => $option['renewal_discount_percent'],
                    'renewal_base_price' => $option['renewal_base_price'],
                    // Harga perpanjangan opsi ini (diskon % atau nominal).
                    'renewal_price' => $option['renewal_price'],
                    'billing_period' => $option['billing_period'],
                    'listing_limit' => $listingLimit !== null && $listingLimit !== '' ? (int) $listingLimit : null,
                    'allows_multi_branch' => (bool) ($candidate['allows_multi_branch'] ?? false),
                    'staff_limit' => (int) ($candidate['staff_limit'] ?? 0),
                    'marketing_limit' => is_numeric($marketingLimit) ? max(0, (int) $marketingLimit) : null,
                    'allows_custom_domain' => PlanCustomDomain::planAllows($candidate),
                ];
            }
        }

        throw new ValidationException([
            'selected_plan_name' => "Paket '{$planName}' tidak ditemukan atau sudah tidak aktif.",
        ]);
    }

    /**
     * Durasi paket yang dipakai untuk snapshot:
     * - durasi yang diminta, kalau dikirim (harus dijual paket ini, atau
     *   durasi nonaktif yang sedang dipakai showroom ini);
     * - tanpa permintaan durasi dan paketnya tetap sama: durasi yang sedang
     *   dipakai showroom (juga kalau sudah dinonaktifkan Admin), supaya klien
     *   lama yang hanya mengirim nama paket tidak diam-diam memindahkan
     *   showroom tahunan ke opsi lain;
     * - selain itu opsi utama paket (yang tampil di kartu paket).
     */
    private function selectedBillingOption(array $plan, string $billingPeriod, ?array $existing): array
    {
        $samePlan = $existing !== null && ($existing['selected_plan_name'] ?? null) === $plan['name'];

        if ($billingPeriod !== '') {
            $option = PlanBillingOptions::find($plan, $billingPeriod);

            // Durasi yang sudah dinonaktifkan tetap berjalan untuk showroom
            // yang sedang memakainya, tetapi tidak bisa dipilih showroom lain.
            if ($option === null && $samePlan && $this->sameBillingCycle($billingPeriod, $existing['selected_plan_billing_period'] ?? null)) {
                $option = PlanBillingOptions::find($plan, $billingPeriod, true);
            }

            if ($option === null) {
                throw new ValidationException([
                    'selected_plan_billing_period' => "Durasi '{$billingPeriod}' tidak tersedia untuk paket '{$plan['name']}'.",
                ]);
            }

            return $option;
        }

        if ($samePlan) {
            $current = PlanBillingOptions::find($plan, $existing['selected_plan_billing_period'] ?? null, true);

            if ($current !== null) {
                return $current;
            }
        }

        return PlanBillingOptions::featured($plan);
    }

    /**
     * Durasi untuk showroom yang sudah pernah membayar: opsi harga
     * perpanjangan aktif (juga durasi yang hanya untuk perpanjangan), atau
     * opsi perpanjangan nonaktif yang sedang dipakai showroom ini. Tanpa
     * permintaan durasi: durasi yang sedang dipakai (paket sama), selain itu
     * opsi perpanjangan bawaan (PlanBillingOptions::featuredRenewal()).
     */
    private function selectedRenewalOption(array $plan, string $billingPeriod, array $existing): array
    {
        $samePlan = ($existing['selected_plan_name'] ?? null) === $plan['name'];

        if ($billingPeriod !== '') {
            $renewal = PlanBillingOptions::findRenewal($plan, $billingPeriod);

            if ($renewal === null && $samePlan && $this->sameBillingCycle($billingPeriod, $existing['selected_plan_billing_period'] ?? null)) {
                $renewal = PlanBillingOptions::findRenewal($plan, $billingPeriod, true);
            }

            if ($renewal === null) {
                throw new ValidationException([
                    'selected_plan_billing_period' => "Durasi '{$billingPeriod}' tidak tersedia untuk paket '{$plan['name']}'.",
                ]);
            }

            return PlanBillingOptions::renewalAsOption($renewal);
        }

        if ($samePlan) {
            $current = PlanBillingOptions::findRenewal($plan, $existing['selected_plan_billing_period'] ?? null, true);

            if ($current !== null) {
                return PlanBillingOptions::renewalAsOption($current);
            }
        }

        $featured = PlanBillingOptions::featuredRenewal($plan);

        if ($featured === null) {
            throw new ValidationException([
                'selected_plan_billing_period' => "Paket '{$plan['name']}' belum punya opsi perpanjangan aktif.",
            ]);
        }

        return PlanBillingOptions::renewalAsOption($featured);
    }

    /**
     * Showroom (cabang) ini sudah pernah membayar paket: ada riwayat lunas,
     * atau siklus berjalan sudah dikonfirmasi (data lama dari sebelum
     * riwayat pembayaran dicatat).
     */
    private function hasPaidBefore(array $showroom): bool
    {
        return ! empty($showroom['subscription_confirmed_at'])
            || (isset($showroom['id']) && $this->showrooms->hasPaidSubscriptionPayment((int) $showroom['id']));
    }

    /** Dua teks periode dengan jumlah bulan yang sama dianggap durasi yang sama. */
    private function sameBillingCycle(?string $left, ?string $right): bool
    {
        return BillingCycle::months($left) === BillingCycle::months($right);
    }

    /**
     * Harga yang disnapshot ke showroom saat memilih paket. Harga opsi hanya
     * untuk showroom (cabang) yang belum pernah membayar paket apa pun:
     * tagihan pertamanya harga opsi, dan harga normal perpanjangannya (harga
     * normal x durasi) disimpan sebagai renewal_price dan
     * renewal_base_price. Begitu pembayaran itu dikonfirmasi, tagihan
     * berikutnya mengikuti Master Harga saat tagihan itu dibuat: harga
     * normal x durasi, dikurangi diskon perpanjangan kalau opsinya sedang
     * dicentang Promo (ShowroomRepository::updateSubscriptionConfirmation(),
     * PromoRenewalPricing). Showroom yang sudah pernah membayar langsung
     * memakai harga perpanjangan itu, supaya harga opsi tidak bisa didapat
     * lagi dengan memilih ulang paket. "Sudah pernah membayar": ada riwayat
     * lunas, atau siklus berjalan sudah dikonfirmasi (data lama dari sebelum
     * riwayat pembayaran dicatat).
     *
     * @return array{price: float|null, renewal_price: float|null, renewal_base_price: float|null}
     */
    private function planPricesFor(array $plan, array $showroom): array
    {
        $base = $plan['renewal_base_price'] ?? null;

        // Harga normal Rp 0: tidak ada harga perpanjangan.
        if (! is_numeric($base)) {
            return ['price' => $plan['price'], 'renewal_price' => null, 'renewal_base_price' => null];
        }

        $base = (float) $base;

        if ($this->hasPaidBefore($showroom)) {
            return [
                'price' => is_numeric($plan['renewal_price'] ?? null)
                    ? (float) $plan['renewal_price']
                    : PlanBillingOptions::discounted($base, (float) ($plan['renewal_discount_percent'] ?? 0)),
                'renewal_price' => null,
                'renewal_base_price' => $base,
            ];
        }

        return ['price' => $plan['price'], 'renewal_price' => $base, 'renewal_base_price' => $base];
    }

    /**
     * Paket di Master Harga (aktif dan nonaktif). Untuk tampilan dibaca
     * sekali per request; $fresh untuk tagihan yang dibuat sekarang, supaya
     * selalu memakai diskon perpanjangan terbaru. Gagal dibaca = kosong:
     * konfirmasi pembayaran (juga callback Midtrans) tidak boleh gagal karena
     * ini; tagihan perpanjangan promo lalu memakai harga normalnya.
     */
    private function pricingPlans(bool $fresh = false): array
    {
        if ($fresh || $this->pricingPlansCache === null) {
            try {
                $master = $this->masterData->get('pricing.plans');
                $plans = $master['data']['plans'] ?? [];
                $this->pricingPlansCache = is_array($plans) ? array_values($plans) : [];
            } catch (Throwable $exception) {
                $this->pricingPlansCache = [];
            }
        }

        return $this->pricingPlansCache;
    }

    /**
     * Tagihan siklus berikutnya: harga perpanjangan terbaru di Master Harga,
     * atau null kalau paketnya sudah dihapus dan tidak ada harga normal
     * tersimpan (tagihan tersimpan dipakai apa adanya).
     */
    private function nextPromoPlanPrice(array $showroom): ?float
    {
        return PromoRenewalPricing::nextPlanPrice($showroom, $this->pricingPlans(true));
    }

    /**
     * Showroom yang akan membayar tagihan perpanjangan (atau tagihan pertama
     * paket baru setelah pernah membayar): jumlahnya mengikuti Master Harga
     * terbaru, selama tagihan ini belum mulai dibayar (lihat
     * PromoRenewalPricing).
     */
    private function syncPromoRenewalBill(array $showroom): array
    {
        $paidBefore = ($showroom['selected_plan_renewal_price'] ?? null) === null
            && ! is_numeric($showroom['selected_plan_renewal_base_price'] ?? null)
            && empty($showroom['subscription_confirmed_at'])
            && ! empty($showroom['id'])
            && $this->showrooms->hasPaidSubscriptionPayment((int) $showroom['id']);
        $target = PromoRenewalPricing::awaitingBillPrice($showroom, $this->pricingPlans(true), $paidBefore);

        if ($target === null
            || abs($target - (float) ($showroom['selected_plan_price'] ?? 0)) < 0.01
            || ($showroom['subscription_payment_status'] ?? null) === 'pending_verification'
            || $this->hasWaitingSubscriptionVa($showroom)) {
            return $showroom;
        }

        if ($this->showrooms->updatePromoRenewalPrice((int) $showroom['id'], $target, date('Y-m-d H:i:s'), $paidBefore)) {
            $showroom['selected_plan_price'] = $target;
        }

        return $showroom;
    }

    /**
     * true kalau siklus tagihan saat ini sudah lewat tanggal jatuh temponya.
     * Sengaja dihitung langsung di sini (bukan lewat cron yang menulis ulang
     * status), supaya tidak ada proses terjadwal yang perlu dijaga -- setiap
     * kali data showroom ini dibaca, "jatuh tempo atau tidak" selalu akurat.
     */
    /**
     * Virtual Account tagihan ini sudah dibuat dan masih bisa dibayar (belum
     * lunas, belum kedaluwarsa). Sama dengan status "waiting" di
     * utils/subscriptionPaymentState.js.
     */
    private function hasWaitingSubscriptionVa(array $showroom): bool
    {
        if (($showroom['subscription_payment_method'] ?? null) !== 'midtrans'
            || trim((string) ($showroom['subscription_midtrans_order_id'] ?? '')) === ''
            || ! empty($showroom['subscription_midtrans_paid_at'])) {
            return false;
        }

        $expiresAt = $showroom['subscription_midtrans_expires_at'] ?? null;

        return $expiresAt !== null && $expiresAt !== '' && strtotime((string) $expiresAt) > time();
    }

    private function waitingSubscriptionIsQris(array $showroom): bool
    {
        $paymentData = $this->decodeMidtransPaymentData($showroom['subscription_midtrans_payment_data'] ?? null);

        return ($paymentData['method'] ?? null) === self::SUBSCRIPTION_QRIS;
    }

    private function isSubscriptionDue(array $showroom): bool
    {
        $dueAt = $showroom['subscription_next_due_at'] ?? null;

        if ($dueAt === null) {
            return false;
        }

        return strtotime((string) $dueAt) <= time();
    }

    /**
     * Tagihan paket baru lunas: kalau batasnya turun (add-on turun/berhenti
     * atau paket baru lebih kecil), kelebihan mobil dan marketing
     * dinonaktifkan -- lihat ShowroomLimitEnforcer. Kegagalannya tidak
     * boleh membatalkan pembayaran yang sudah tercatat.
     */
    private function enforcePlanLimits(int $showroomId): void
    {
        if ($this->limits === null) {
            return;
        }

        try {
            $this->limits->enforce($showroomId);
        } catch (Throwable $exception) {
            error_log(sprintf('[langganan] batas paket showroom #%d tidak ditegakkan: %s', $showroomId, $exception->getMessage()));
        }
    }

    /**
     * Tanggal jatuh tempo berikutnya, dihitung dari $anchor + satu siklus
     * paket. Siklusnya dibaca dari selected_plan_billing_period, snapshot
     * teks periode Master Harga ("/bulan", "/3 bulan", "/6 bulan", "/tahun")
     * -- lihat BillingCycle::months(). Jadi paket 6 bulan aktif 6 bulan
     * setelah dibayar, dan tiap perpanjangannya juga 6 bulan.
     */
    private function addBillingInterval(string $anchor, ?string $billingPeriod): string
    {
        return BillingCycle::nextDueAt($anchor, $billingPeriod);
    }

    private function ensureSeller(array $user): void
    {
        if (! in_array(($user['role'] ?? null), ['seller', 'super_admin'], true)) {
            throw new ForbiddenException('Hanya seller yang dapat mengelola showroom.');
        }
    }

    /**
     * Sama seperti ensureSeller(), TAPI juga meloloskan staf showroom --
     * dipakai HANYA di method yang boleh diakses staf (profil/branding
     * cabangnya, bukan billing/ganti-paket/tambah-cabang). Method billing
     * tetap memanggil ensureSeller() di atas, tidak pernah method ini.
     */
    private function ensureSellerOrStaff(array $user): void
    {
        if (! in_array(($user['role'] ?? null), ['seller', 'super_admin', 'seller_staff'], true)) {
            throw new ForbiddenException('Hanya seller yang dapat mengelola showroom.');
        }
    }

    /**
     * Data showroom untuk pemilik dan stafnya sendiri: sama dengan
     * serializeShowroom() ditambah menu_labels (nama menu pilihan showroom
     * dari Master Menu; objek kosong = semua nama awal) dan hidden_menus
     * (kunci menu yang disembunyikan dari menu samping; kosong = semua tampil).
     */
    private function serializeOwnedShowroom(array $showroom): array
    {
        $payload = $this->serializeShowroom($showroom);
        if ($this->menuLabels !== null) {
            $payload['menu_labels'] = (object) $this->menuLabels->labelsFor((int) $showroom['id']);
            $payload['hidden_menus'] = $this->menuLabels->hiddenFor((int) $showroom['id']);
        }

        return $payload;
    }

    private function serializeShowroom(array $showroom): array
    {
        $isDue = $this->isSubscriptionDue($showroom);
        $addons = $this->addons !== null ? $this->addons->billing()->forShowroom($showroom, $isDue) : null;

        return [
            'id' => (int) $showroom['id'],
            'user_id' => (int) $showroom['user_id'],
            'slug' => $showroom['slug'] ?? null,
            // Pembayaran pendaftaran kedaluwarsa dan alamatnya sudah dipakai
            // pendaftar lain: pilih alamat baru sebelum membayar lagi.
            // released_slug = alamat yang dulu dipilih.
            'slug_released' => RegistrationSlugHold::isReleased($showroom),
            'released_slug' => RegistrationSlugHold::requestedSlug($showroom),
            'custom_domain' => $showroom['custom_domain'] ?? null,
            'custom_domain_status' => $showroom['custom_domain_status'] ?? null,
            'custom_domain_requested_at' => $showroom['custom_domain_requested_at'] ?? null,
            'custom_domain_verified_at' => $showroom['custom_domain_verified_at'] ?? null,
            'custom_domain_activated_at' => $showroom['custom_domain_activated_at'] ?? null,
            'name' => $showroom['name'],
            'address' => $showroom['address'],
            'city_name' => $showroom['city_name'] ?? null,
            'phone_number' => $showroom['phone_number'],
            'bank_account_number' => $showroom['bank_account_number'],
            'bank_type' => $showroom['bank_type'],
            'bank_account_name' => $showroom['bank_account_name'],
            'icon_url' => $showroom['icon_url'] ?? null,
            'header_logo_url' => $showroom['header_logo_url'] ?? null,
            'header_color' => $showroom['header_color'] ?? null,
            'tab_title' => $showroom['tab_title'] ?? null,
            'instagram_url' => $showroom['instagram_url'] ?? null,
            'facebook_url' => $showroom['facebook_url'] ?? null,
            'youtube_url' => $showroom['youtube_url'] ?? null,
            'tiktok_url' => $showroom['tiktok_url'] ?? null,
            'selected_plan_name' => $showroom['selected_plan_name'] ?? null,
            'selected_plan_price' => isset($showroom['selected_plan_price']) ? (float) $showroom['selected_plan_price'] : null,
            // Terisi hanya selama pembayaran pertama (harga opsi) belum lunas:
            // harga perpanjangan setelahnya menurut Master Harga sekarang.
            'selected_plan_renewal_price' => isset($showroom['selected_plan_renewal_price'])
                ? PromoRenewalPricing::upcomingRenewalPrice($showroom, $this->pricingPlans())
                : null,
            'selected_plan_billing_period' => $showroom['selected_plan_billing_period'] ?? null,
            'selected_plan_listing_limit' => isset($showroom['selected_plan_listing_limit']) ? (int) $showroom['selected_plan_listing_limit'] : null,
            'selected_plan_allows_multi_branch' => (bool) ($showroom['selected_plan_allows_multi_branch'] ?? false),
            'selected_plan_staff_limit' => (int) ($showroom['selected_plan_staff_limit'] ?? 0),
            // Batas marketing aktif paket ini; NULL = tanpa batas.
            'selected_plan_marketing_limit' => isset($showroom['selected_plan_marketing_limit']) ? (int) $showroom['selected_plan_marketing_limit'] : null,
            // Paket ini termasuk Domain Custom (NULL di database = termasuk).
            'custom_domain_allowed' => PlanCustomDomain::showroomAllows($showroom),
            'selected_plan_selected_at' => $showroom['selected_plan_selected_at'] ?? null,
            'subscription_payment_status' => $showroom['subscription_payment_status'] ?? 'unpaid',
            'subscription_proof_path' => self::subscriptionProofUrl($showroom),
            'subscription_proof_note' => $showroom['subscription_proof_note'] ?? null,
            'subscription_proof_submitted_at' => $showroom['subscription_proof_submitted_at'] ?? null,
            'subscription_confirmed_at' => $showroom['subscription_confirmed_at'] ?? null,
            'subscription_confirmed_by' => isset($showroom['subscription_confirmed_by']) ? (int) $showroom['subscription_confirmed_by'] : null,
            'subscription_rejected_at' => $showroom['subscription_rejected_at'] ?? null,
            'subscription_rejected_reason' => $showroom['subscription_rejected_reason'] ?? null,
            'subscription_next_due_at' => $showroom['subscription_next_due_at'] ?? null,
            'subscription_is_due' => $isDue,
            // Rincian tagihan paket: harga paket + add-on yang ikut ditagih
            // (ShowroomAddonBilling::bill()). null = tanpa modul add-on.
            'subscription_bill' => $addons['bill'] ?? null,
            // Add-on yang aktif sekarang; batas listing/marketing = paket + ini.
            'subscription_addons' => $addons['active'] ?? [],
            'subscription_payment_method' => $showroom['subscription_payment_method'] ?? 'manual',
            'subscription_midtrans_order_id' => $showroom['subscription_midtrans_order_id'] ?? null,
            'subscription_midtrans_payment_data' => $this->decodeMidtransPaymentData($showroom['subscription_midtrans_payment_data'] ?? null),
            'subscription_midtrans_expires_at' => $showroom['subscription_midtrans_expires_at'] ?? null,
            'subscription_midtrans_paid_at' => $showroom['subscription_midtrans_paid_at'] ?? null,
            'is_active' => (bool) ($showroom['is_active'] ?? 1),
            'deactivated_reason' => $showroom['deactivated_reason'] ?? null,
            'deactivated_at' => $showroom['deactivated_at'] ?? null,
            'seller_name' => $showroom['seller_name'] ?? null,
            'seller_email' => $showroom['seller_email'] ?? null,
            'created_at' => $showroom['created_at'],
            'updated_at' => $showroom['updated_at'],
        ];
    }

    public function ensureSellerAccess(array $user): void
    {
        $this->ensureSeller($user);
    }

    private function generateSlug(string $name, ?int $ignoreShowroomId = null): string
    {
        $base = $this->normalizeSlug($name);

        if ($base === '') {
            $base = 'showroom';
        }

        for ($attempt = 0; $attempt < 20; $attempt++) {
            // Prefix yang sedang dipakai route sistem mendapat suffix sejak
            // percobaan pertama, sama seperti tabrakan slug biasa.
            $suffix = ($attempt === 0 && ! SystemRouteSlugRegistry::isReserved($base))
                ? ''
                : '-' . strtolower(bin2hex(random_bytes(2)));
            $slug = substr($base, 0, 60 - strlen($suffix)) . $suffix;

            if (! $this->showrooms->slugExists($slug, $ignoreShowroomId)) {
                return $slug;
            }
        }

        throw new ValidationException(['slug' => 'Slug showroom gagal dibuat. Silakan coba lagi.']);
    }

    private function normalizeSlug(string $value): string
    {
        $slug = strtolower(trim($value));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
        $slug = trim($slug, '-');

        return $slug;
    }

    private function assertSlugFormat(string $slug): void
    {
        if ($slug === '' || ! preg_match('/^[a-z0-9-]+$/', $slug)) {
            throw new ValidationException([
                'slug' => 'Slug showroom hanya boleh berisi huruf kecil, angka, dan dash.',
            ]);
        }
    }
}
