<?php

declare(strict_types=1);

namespace App\Modules\Partners\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Validation\ContactNumber;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Partners\Repositories\PartnerRepository;
use App\Modules\Partners\Support\PartnerReferralCode;
use DateTimeImmutable;
use PDOException;
use Throwable;

/**
 * Akun Mitra Carlynk: orang luar yang menjual langganan Carlynk ke pemilik
 * showroom (docs/RANCANGAN_MITRA_CARLYNK.md). Bukan Marketing showroom, yang
 * di kode bernama affiliate.
 *
 * Akun Mitra lahir dari Google di host Mitra lalu formulir data diri dan
 * rekening (GoogleAuthService::completePartnerSignup()); service ini
 * memeriksa isian formulir itu, menyimpan baris partners, dan membacakan
 * data Mitra untuk halaman akunnya.
 */
class PartnerService
{
    public const ROLE = 'partner';

    /** Pencairan setiap Senin, minimal Rp50.000; kurang dari itu ikut minggu berikutnya (D1). */
    public const PAYOUT_MINIMUM = 50000;

    /** Sapaan promosi Tools Mitra paling banyak 80 karakter (partners.promo_greeting). */
    public const GREETING_MAX_LENGTH = 80;

    /** Batas baris daftar showroom dan komisi di halaman akun Mitra. */
    private const ACCOUNT_LIST_LIMIT = 500;

    // Grafik Beranda: 30 hari terakhir (klik, mendaftar, bayar), komisi 6
    // bulan terakhir, dan 3 showroom serta 3 komisi terbaru.
    private const STATS_DAYS = 30;
    private const STATS_MONTHS = 6;
    private const STATS_RECENT = 3;

    private const BANK_MASTER_KEY = 'payments.banks';

    /** Cara checkProfile() memeriksa rekening. */
    private const BANK_SKIP = 'skip';
    private const BANK_OPTIONAL = 'optional';
    private const BANK_REQUIRED = 'required';

    private PartnerRepository $partners;

    private MasterDataRepository $masters;

    private ?NotificationService $notifications;

    public function __construct(PartnerRepository $partners, MasterDataRepository $masters, ?NotificationService $notifications = null)
    {
        $this->partners = $partners;
        $this->masters = $masters;
        $this->notifications = $notifications;
    }

    /**
     * Isian formulir pendaftaran Mitra, sudah dirapikan. Nomor WhatsApp dan
     * rekening disimpan sebagai angka saja; WhatsApp yang diawali 0 diubah ke
     * 62 supaya bisa langsung dipakai untuk link WhatsApp.
     *
     * @return array{full_name: string, phone_number: string, city_name: string, bank_type: null, bank_account_number: null, bank_account_name: null, referral_code: string}
     */
    public function validateSignup(array $data): array
    {
        // Rekening tidak diminta saat daftar (keputusan 2026-12-23), diisi
        // nanti di Profil. Isian bank yang tetap terkirim diabaikan.
        [$values, $errors] = $this->checkProfile($data, null, self::BANK_SKIP);

        $referralCode = PartnerReferralCode::normalize($data['referral_code'] ?? '');
        $codeError = PartnerReferralCode::error($referralCode);
        if ($codeError === null && $this->partners->referralCodeExists($referralCode)) {
            $codeError = 'Kode Mitra ini sudah dipakai. Pilih kode lain.';
        }
        if ($codeError !== null) {
            $errors['referral_code'] = $codeError;
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return $values + ['referral_code' => $referralCode];
    }

    /**
     * Isian data diri dan rekening (formulir daftar dan halaman Profil).
     * $currentBank: bank yang sudah tersimpan tetap boleh dipakai walau
     * sudah dinonaktifkan di Master Bank, supaya Mitra bisa mengubah isian
     * lain tanpa dipaksa ganti bank.
     *
     * $bankMode: BANK_SKIP (daftar: rekening tidak diminta, disimpan NULL),
     * BANK_OPTIONAL (Profil Mitra yang belum punya rekening: boleh kosong
     * semua, tetapi bila salah satu diisi ketiganya wajib benar), atau
     * BANK_REQUIRED (Profil Mitra yang sudah punya rekening: tidak bisa
     * dikosongkan lagi).
     *
     * @return array{0: array{full_name: string, phone_number: string, city_name: string, bank_type: ?string, bank_account_number: ?string, bank_account_name: ?string}, 1: array<string, string>}
     */
    private function checkProfile(array $data, ?string $currentBank, string $bankMode = self::BANK_REQUIRED): array
    {
        $errors = [];

        $fullName = $this->text($data['full_name'] ?? '');
        if ($fullName === '') {
            $errors['full_name'] = 'Nama lengkap wajib diisi.';
        } elseif (mb_strlen($fullName) > 200) {
            $errors['full_name'] = 'Nama lengkap maksimal 200 karakter.';
        }

        $phoneInput = trim((string) ($data['phone_number'] ?? ''));
        $phoneError = $phoneInput === ''
            ? 'Nomor WhatsApp wajib diisi.'
            : ContactNumber::phoneError('Nomor WhatsApp', $phoneInput);
        if ($phoneError !== null) {
            $errors['phone_number'] = $phoneError;
        }

        $cityName = $this->text($data['city_name'] ?? '');
        if ($cityName === '') {
            $errors['city_name'] = 'Kota wajib dipilih.';
        } elseif (mb_strlen($cityName) > 100) {
            $errors['city_name'] = 'Kota maksimal 100 karakter.';
        }

        $values = [
            'full_name' => $fullName,
            'phone_number' => $this->whatsappDigits($phoneInput),
            'city_name' => $cityName,
            'bank_type' => null,
            'bank_account_number' => null,
            'bank_account_name' => null,
        ];

        $bankType = strtolower(trim((string) ($data['bank_type'] ?? '')));
        $accountInput = trim((string) ($data['bank_account_number'] ?? ''));
        $accountName = $this->text($data['bank_account_name'] ?? '');
        $bankEmpty = $bankType === '' && $accountInput === '' && $accountName === '';
        if ($bankMode === self::BANK_SKIP || ($bankMode === self::BANK_OPTIONAL && $bankEmpty)) {
            return [$values, $errors];
        }

        if ($bankType === '') {
            $errors['bank_type'] = 'Bank wajib dipilih.';
        } elseif ($bankType !== $currentBank && ! in_array($bankType, $this->activeBankSlugs(), true)) {
            $errors['bank_type'] = 'Pilih bank dari daftar.';
        }

        $accountError = $accountInput === ''
            ? 'Nomor rekening wajib diisi.'
            : ContactNumber::accountNumberError('Nomor rekening', $accountInput);
        if ($accountError !== null) {
            $errors['bank_account_number'] = $accountError;
        }

        if ($accountName === '') {
            $errors['bank_account_name'] = 'Nama pemilik rekening wajib diisi.';
        } elseif (mb_strlen($accountName) > 225) {
            $errors['bank_account_name'] = 'Nama pemilik rekening maksimal 225 karakter.';
        }

        return [array_merge($values, [
            'bank_type' => $bankType,
            'bank_account_number' => (string) preg_replace('/\D/', '', $accountInput),
            'bank_account_name' => $accountName,
        ]), $errors];
    }

    /** Rekening Mitra lengkap (bank, nomor, dan atas nama terisi), syarat komisinya bisa ditransfer. */
    public static function hasBankAccount(array $partner): bool
    {
        return trim((string) ($partner['bank_type'] ?? '')) !== ''
            && trim((string) ($partner['bank_account_number'] ?? '')) !== ''
            && trim((string) ($partner['bank_account_name'] ?? '')) !== '';
    }

    /**
     * Menyimpan baris partners untuk akun yang baru dibuat. Dipanggil di
     * dalam transaksi pembuatan akun; kode yang ternyata baru saja dipakai
     * orang lain dijawab sebagai isian yang salah, bukan galat server.
     */
    public function create(int $userId, array $validated, string $now): int
    {
        try {
            return $this->partners->create([
                'user_id' => $userId,
                'referral_code' => $validated['referral_code'],
                'full_name' => $validated['full_name'],
                'phone_number' => $validated['phone_number'],
                'city_name' => $validated['city_name'],
                'bank_type' => $validated['bank_type'],
                'bank_account_number' => $validated['bank_account_number'],
                'bank_account_name' => $validated['bank_account_name'],
                'status' => 'active',
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        } catch (PDOException $exception) {
            if ($this->partners->referralCodeExists($validated['referral_code'])) {
                throw new ValidationException(['referral_code' => 'Kode Mitra ini sudah dipakai. Pilih kode lain.']);
            }

            throw $exception;
        }
    }

    /**
     * Mitra yang membawa pendaftar Daftar Showroom, dari kode Mitra yang
     * tersimpan di browsernya (kolom tersembunyi partner_code). Kode kosong,
     * salah bentuk, tidak dikenal, atau milik Mitra nonaktif diabaikan tanpa
     * pesan: pendaftaran tetap jalan, hanya tanpa Mitra (keputusan A3, K6).
     *
     * @return array{id: int, user_id: int, referral_code: string}|null
     */
    public function referrerForCode($code): ?array
    {
        if (! is_string($code)) {
            return null;
        }

        $referralCode = PartnerReferralCode::normalize($code);

        if (PartnerReferralCode::error($referralCode) !== null) {
            return null;
        }

        // Daftar Showroom tidak boleh gagal karena data Mitra, mis. bila
        // tabel partners belum dibuat di server: showroom tercatat tanpa Mitra.
        try {
            $partner = $this->partners->findActiveByReferralCode($referralCode);
        } catch (PDOException $exception) {
            error_log('[partners] referral lookup failed: ' . $exception->getMessage());

            return null;
        }

        return $partner
            ? ['id' => (int) $partner['id'], 'user_id' => (int) $partner['user_id'], 'referral_code' => (string) $partner['referral_code']]
            : null;
    }

    /**
     * Notifikasi "showroom baru mendaftar lewat link Anda", sesudah
     * pendaftaran showroom tersimpan. Gagal mengirim tidak mengganggu
     * pendaftarannya.
     */
    public function notifyShowroomRegistered(array $referrer, int $showroomId, string $showroomName, string $cityName): void
    {
        if ($this->notifications === null || $showroomId <= 0 || (int) ($referrer['user_id'] ?? 0) <= 0) {
            return;
        }

        $name = trim($showroomName) !== '' ? trim($showroomName) : 'baru';
        $city = trim($cityName);

        try {
            $this->notifications->createOnce([
                'user_id' => (int) $referrer['user_id'],
                'role' => self::ROLE,
                'type' => 'partner_showroom_registered',
                'title' => 'Showroom baru mendaftar',
                'body' => sprintf(
                    'Showroom %s%s mendaftar lewat link Anda. Komisi tercatat saat pembayaran paket pertamanya berhasil.',
                    $name,
                    $city !== '' ? ' dari ' . $city : ''
                ),
                'data' => ['showroom_id' => $showroomId],
                'link_url' => '/mitra/showroom',
                'icon_key' => 'showroom',
                'priority' => 'normal',
                'source_type' => 'partner_showroom',
                'source_id' => (string) $showroomId,
            ]);
        } catch (Throwable $exception) {
            error_log('[partners] showroom registered notification ' . $showroomId . ' failed: ' . $exception->getMessage());
        }
    }

    /**
     * Mencatat satu pembukaan link Mitra (carlynk.id/?sub={kode}). Kode yang
     * tidak dikenal atau milik Mitra nonaktif dijawab "tidak ditemukan", jadi
     * browser tidak menyimpannya dan link Mitra sebelumnya tetap berlaku.
     */
    public function recordClick(array $data, ?string $ipAddress, ?string $userAgent): array
    {
        $partner = $this->referrerForCode($data['referral_code'] ?? null);

        if ($partner === null) {
            throw new NotFoundException('Kode Mitra tidak ditemukan.');
        }

        $now = date('Y-m-d H:i:s');
        $landingUrl = is_string($data['landing_url'] ?? null) ? trim($data['landing_url']) : '';

        $this->partners->recordClick($partner['id'], [
            'clicked_at' => $now,
            'ip_address' => $this->limit($ipAddress, 50),
            'user_agent' => $this->limit($userAgent, 255),
            'landing_url' => $landingUrl === '' ? null : $this->limit($landingUrl, 2000),
            'created_at' => $now,
        ]);

        return [
            'referral_code' => $partner['referral_code'],
            'clicked_at' => $now,
        ];
    }

    /** Data akun Mitra yang sedang login, untuk halaman akun Mitra. */
    public function me(array $user): array
    {
        $partner = $this->requirePartner($user);
        $hasBank = self::hasBankAccount($partner);

        return [
            'id' => (int) $partner['id'],
            'referral_code' => (string) $partner['referral_code'],
            'full_name' => (string) $partner['full_name'],
            'email' => $user['email'] ?? null,
            'phone_number' => (string) $partner['phone_number'],
            'city_name' => (string) $partner['city_name'],
            // Rekening belum diisi (daftar tanpa rekening): ketiganya null.
            'bank_type' => $hasBank ? (string) $partner['bank_type'] : null,
            'bank_name' => $hasBank ? $this->bankName((string) $partner['bank_type']) : null,
            'bank_account_number' => $hasBank ? (string) $partner['bank_account_number'] : null,
            'bank_account_name' => $hasBank ? (string) $partner['bank_account_name'] : null,
            'has_bank_account' => $hasBank,
            'status' => (string) $partner['status'],
            'total_clicks' => (int) $partner['total_clicks'],
            // Tools Mitra: sapaan di materi promosi dan pilihan menampilkan
            // nomor WhatsApp (scripts/sql/20261224_partner_promo_settings.sql).
            'promo_greeting' => self::greetingValue($partner['promo_greeting'] ?? null),
            'is_phone_public' => self::phoneIsPublic($partner),
            'created_at' => $partner['created_at'] ?? null,
        ];
    }

    /**
     * Tools Mitra: menyimpan sapaan promosi dan pilihan menampilkan nomor
     * WhatsApp. Isian yang tidak dikirim tidak berubah.
     */
    public function updatePromo(array $user, array $data): array
    {
        $partner = $this->requirePartner($user);
        $errors = [];

        $greeting = self::greetingValue($partner['promo_greeting'] ?? null);
        if (array_key_exists('promo_greeting', $data)) {
            [$greeting, $greetingError] = self::checkGreeting($data['promo_greeting']);
            if ($greetingError !== null) {
                $errors['promo_greeting'] = $greetingError;
            }
        }

        $isPhonePublic = self::phoneIsPublic($partner);
        if (array_key_exists('is_phone_public', $data)) {
            $choice = is_bool($data['is_phone_public'])
                ? $data['is_phone_public']
                : filter_var($data['is_phone_public'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($choice === null) {
                $errors['is_phone_public'] = 'Pilihan tampilkan nomor WhatsApp tidak dikenal.';
            } else {
                $isPhonePublic = $choice;
            }
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        $this->partners->updatePromo((int) $partner['id'], $greeting, $isPhonePublic, date('Y-m-d H:i:s'));

        return $this->me($user);
    }

    /**
     * Publik: data Mitra untuk kotak "Direkomendasikan oleh" di carlynk.id.
     * Hanya Mitra aktif; nomor WhatsApp hanya bila Mitra memilih
     * menampilkannya. Tanpa email, rekening, dan angka komisi.
     *
     * @return array{referral_code: string, full_name: string, city_name: string, promo_greeting: ?string, whatsapp_number: ?string}
     */
    public function publicPromo($code): array
    {
        $referralCode = PartnerReferralCode::normalize(is_string($code) ? $code : '');
        $partner = PartnerReferralCode::error($referralCode) === null
            ? $this->partners->findActivePromoByReferralCode($referralCode)
            : null;

        if ($partner === null) {
            throw new NotFoundException('Mitra tidak ditemukan.');
        }

        $phone = (string) ($partner['phone_number'] ?? '');

        return [
            'referral_code' => (string) $partner['referral_code'],
            'full_name' => (string) $partner['full_name'],
            'city_name' => (string) $partner['city_name'],
            'promo_greeting' => self::greetingValue($partner['promo_greeting'] ?? null),
            'whatsapp_number' => self::phoneIsPublic($partner) && $phone !== '' ? $phone : null,
        ];
    }

    /**
     * Sapaan satu baris, tanpa alamat situs: link Mitra sudah ikut di setiap
     * materi, dan alamat lain di halaman carlynk.id bisa menyesatkan
     * pembeli. Kosong = tanpa sapaan.
     *
     * @return array{0: ?string, 1: ?string} nilai yang disimpan, pesan galat
     */
    private static function checkGreeting($value): array
    {
        if ($value !== null && ! is_string($value)) {
            return [null, 'Sapaan harus berupa teks.'];
        }

        $greeting = trim((string) preg_replace('/[\p{Cc}\p{Cf}\s]+/u', ' ', (string) $value));
        if ($greeting === '') {
            return [null, null];
        }
        if (mb_strlen($greeting) > self::GREETING_MAX_LENGTH) {
            return [null, sprintf('Sapaan maksimal %d karakter.', self::GREETING_MAX_LENGTH)];
        }
        if (preg_match('~(https?:|www\.|[a-z0-9-]\.(com|id|net|org|co|io|xyz|info|biz|me|site|online|store|link|ly)\b)~iu', $greeting) === 1) {
            return [null, 'Sapaan tidak boleh berisi alamat situs. Link Mitra Anda sudah ikut otomatis.'];
        }

        return [$greeting, null];
    }

    private static function greetingValue($value): ?string
    {
        $greeting = trim((string) $value);

        return $greeting === '' ? null : $greeting;
    }

    /** Sebelum kolomnya ada (data lama), nomor dianggap boleh tampil: nilai bawaan kolomnya. */
    private static function phoneIsPublic(array $partner): bool
    {
        return ! array_key_exists('is_phone_public', $partner) || (int) $partner['is_phone_public'] === 1;
    }

    /** Halaman Profil: data diri dan rekening. Kode Mitra tidak bisa diubah. */
    public function updateProfile(array $user, array $data): array
    {
        $partner = $this->requirePartner($user);
        // Rekening yang sudah tersimpan tidak bisa dikosongkan lagi; yang
        // belum pernah diisi boleh tetap kosong.
        $hasBank = self::hasBankAccount($partner);
        [$values, $errors] = $this->checkProfile(
            $data,
            $hasBank ? (string) $partner['bank_type'] : null,
            $hasBank ? self::BANK_REQUIRED : self::BANK_OPTIONAL
        );

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        $this->partners->updateProfile((int) $partner['id'], $values, date('Y-m-d H:i:s'));

        return $this->me($user);
    }

    /** Beranda: angka klik, showroom, dan komisi. */
    public function summary(array $user, ?DateTimeImmutable $now = null): array
    {
        $partner = $this->requirePartner($user);
        $counts = $this->partners->showroomCounts((int) $partner['id']);

        return [
            'total_clicks' => (int) $partner['total_clicks'],
            'showrooms_registered' => $counts['registered'],
            'showrooms_paid' => $counts['paid'],
        ] + $this->commissionTotals((int) $partner['id'], $now ?? new DateTimeImmutable('now'));
    }

    /**
     * Halaman Showroom: showroom bawaan Mitra. Kontak pemilik (nomor HP,
     * email) tidak ikut (K7).
     *
     * @return list<array<string, mixed>>
     */
    public function showrooms(array $user): array
    {
        $partner = $this->requirePartner($user);

        return array_map(
            [self::class, 'showroomRow'],
            $this->partners->accountShowrooms((int) $partner['id'], self::ACCOUNT_LIST_LIMIT)
        );
    }

    /** Halaman Komisi: jumlah, perkiraan pencairan Senin berikutnya, dan riwayat komisi. */
    public function commissions(array $user, ?DateTimeImmutable $now = null): array
    {
        $partner = $this->requirePartner($user);
        $rows = array_map(
            [self::class, 'ledgerRow'],
            $this->partners->accountLedgers((int) $partner['id'], self::ACCOUNT_LIST_LIMIT)
        );

        return $this->commissionTotals((int) $partner['id'], $now ?? new DateTimeImmutable('now')) + [
            'commissions' => $rows,
            'payouts' => $this->payouts((int) $partner['id']),
        ];
    }

    /**
     * Grafik Beranda. `daily`: 30 hari sampai hari ini, tiap hari jumlah
     * klik link, showroom yang mendaftar, dan showroom yang lunas bayar
     * pertama. `monthly`: 6 bulan sampai bulan ini, komisi menurut bulan
     * tercatat, dipisah yang belum dan sudah ditransfer. Ditambah 3 showroom
     * dan 3 komisi terbaru (bentuknya sama dengan halaman Showroom dan Komisi).
     */
    public function stats(array $user, ?DateTimeImmutable $now = null): array
    {
        $partner = $this->requirePartner($user);
        $partnerId = (int) $partner['id'];
        $today = ($now ?? new DateTimeImmutable('now'))->setTime(0, 0);
        $firstDay = $today->modify('-' . (self::STATS_DAYS - 1) . ' days');

        $daily = [];
        for ($day = $firstDay; $day <= $today; $day = $day->modify('+1 day')) {
            $key = $day->format('Y-m-d');
            $daily[$key] = ['date' => $key, 'clicks' => 0, 'registered' => 0, 'paid' => 0];
        }
        foreach ($this->partners->dailyClicks($partnerId, $firstDay->format('Y-m-d H:i:s')) as $key => $clicks) {
            if (isset($daily[$key])) {
                $daily[$key]['clicks'] = $clicks;
            }
        }
        // Sama dengan halaman Showroom: showroom yang dihapus tidak dihitung.
        $showrooms = $this->partners->accountShowrooms($partnerId, self::ACCOUNT_LIST_LIMIT);
        foreach ($showrooms as $row) {
            $registered = substr((string) ($row['created_at'] ?? ''), 0, 10);
            if (isset($daily[$registered])) {
                $daily[$registered]['registered']++;
            }
            $paid = substr((string) ($row['first_paid_at'] ?? ''), 0, 10);
            if (isset($daily[$paid])) {
                $daily[$paid]['paid']++;
            }
        }

        $firstMonth = $today->modify('first day of this month')->modify('-' . (self::STATS_MONTHS - 1) . ' months');
        $monthly = [];
        for ($i = 0; $i < self::STATS_MONTHS; $i++) {
            $key = $firstMonth->modify("+{$i} months")->format('Y-m');
            $monthly[$key] = ['month' => $key, 'accrued' => 0, 'paid_out' => 0, 'count' => 0];
        }
        foreach ($this->partners->monthlyCommissions($partnerId, $firstMonth->format('Y-m-d H:i:s')) as $row) {
            $status = $row['ledger_status'];
            if (! isset($monthly[$row['month']]) || ! in_array($status, ['accrued', 'paid_out'], true)) {
                continue;
            }
            $monthly[$row['month']][$status] += (int) round($row['total']);
            $monthly[$row['month']]['count'] += $row['ledger_count'];
        }

        return [
            'days' => self::STATS_DAYS,
            'daily' => array_values($daily),
            'monthly' => array_values($monthly),
            'recent_showrooms' => array_map([self::class, 'showroomRow'], array_slice($showrooms, 0, self::STATS_RECENT)),
            'recent_commissions' => array_map(
                [self::class, 'ledgerRow'],
                $this->partners->accountLedgers($partnerId, self::STATS_RECENT)
            ),
        ];
    }

    /** Satu showroom bawaan untuk akun Mitra, tanpa kontak pemilik (K7). */
    private static function showroomRow(array $row): array
    {
        $paidAt = $row['first_paid_at'] ?? null;

        return [
            'name' => (string) $row['name'],
            'city_name' => $row['city_name'] !== null && $row['city_name'] !== '' ? (string) $row['city_name'] : null,
            'registered_at' => $row['created_at'] ?? null,
            'payment_status' => $paidAt !== null ? 'paid' : 'unpaid',
            'paid_at' => $paidAt,
            'commission_amount' => $row['commission_amount'] !== null ? (int) round((float) $row['commission_amount']) : null,
        ];
    }

    /** Satu baris komisi untuk akun Mitra. */
    private static function ledgerRow(array $row): array
    {
        $type = (string) $row['commission_type'];
        $value = (float) $row['commission_value_snapshot'];

        return [
            'id' => (int) $row['id'],
            'showroom_name' => $row['showroom_name'] !== null ? (string) $row['showroom_name'] : null,
            'plan_name' => $row['plan_name'],
            'plan_billing_period' => $row['plan_billing_period'],
            'base_amount' => (int) round((float) $row['base_amount']),
            'commission_type' => $type,
            'commission_value' => $type === 'flat' ? (int) round($value) : $value,
            'commission_amount' => (int) round((float) $row['commission_amount']),
            'status' => (string) $row['ledger_status'],
            'payout_id' => isset($row['payout_id']) ? (int) $row['payout_id'] : null,
            'accrued_at' => $row['accrued_at'],
        ];
    }

    /**
     * Riwayat transfer komisi beserta alamat buktinya. Sebelum tabel
     * pencairan dibuat di server, daftarnya kosong dan halaman tetap terbuka.
     */
    private function payouts(int $partnerId): array
    {
        try {
            $rows = $this->partners->accountPayouts($partnerId, self::ACCOUNT_LIST_LIMIT);
        } catch (PDOException $exception) {
            return [];
        }

        return array_map(static function (array $row): array {
            $cutoff = strtotime((string) $row['cutoff_at']);

            return [
                'id' => (int) $row['id'],
                'amount' => (int) round((float) $row['amount']),
                'ledger_count' => (int) $row['ledger_count'],
                'period_end' => $cutoff !== false ? date('Y-m-d', $cutoff - 86400) : null,
                'bank_name' => (string) $row['bank_name'],
                'bank_account_number' => (string) $row['bank_account_number'],
                'bank_account_name' => (string) $row['bank_account_name'],
                'note' => $row['note'] ?? null,
                'transferred_at' => $row['transferred_at'],
                'proof_url' => '/api/partner-payouts/' . (int) $row['id'] . '/proof',
            ];
        }, $rows);
    }

    /**
     * Jumlah komisi dan perkiraan pencairan berikutnya. Senin dibayar
     * komisi sampai Minggu 23.59 WIB (K5), minimal Rp50.000 (D1). Pada hari
     * Senin, komisi hari itu sudah ikut Senin depan.
     */
    private function commissionTotals(int $partnerId, DateTimeImmutable $now): array
    {
        $today = $now->setTime(0, 0);
        $totals = $this->partners->ledgerTotals($partnerId, $today->format('Y-m-d H:i:s'));
        $isMonday = $now->format('N') === '1';

        if ($isMonday && $totals['accrued_before'] >= self::PAYOUT_MINIMUM) {
            $payoutDate = $today;
            $payoutAmount = $totals['accrued_before'];
        } else {
            $payoutDate = $today->modify('next monday');
            $payoutAmount = $totals['accrued'];
        }

        return [
            'commission' => [
                'total' => (int) round($totals['total']),
                'ready' => (int) round($totals['accrued']),
                'paid_out' => (int) round($totals['paid_out']),
                'count' => $totals['count'],
            ],
            'next_payout' => [
                'date' => $payoutDate->format('Y-m-d'),
                'amount' => (int) round($payoutAmount),
                'minimum' => self::PAYOUT_MINIMUM,
                'meets_minimum' => $payoutAmount >= self::PAYOUT_MINIMUM,
            ],
        ];
    }

    private function requirePartner(array $user): array
    {
        if (($user['role'] ?? null) !== self::ROLE) {
            throw new ForbiddenException('Halaman ini hanya untuk Mitra Carlynk.');
        }

        $partner = $this->partners->findByUserId((int) $user['id']);

        if (! $partner) {
            throw new NotFoundException('Data Mitra tidak ditemukan.');
        }

        return $partner;
    }

    private function text($value): string
    {
        return trim((string) preg_replace('/\s+/u', ' ', (string) $value));
    }

    private function limit(?string $value, int $length): ?string
    {
        $value = $value === null ? '' : trim($value);

        return $value === '' ? null : mb_substr($value, 0, $length);
    }

    private function whatsappDigits(string $value): string
    {
        $digits = (string) preg_replace('/\D/', '', $value);

        return strpos($digits, '0') === 0 ? '62' . substr($digits, 1) : $digits;
    }

    /** @return list<string> */
    private function activeBankSlugs(): array
    {
        $slugs = [];

        foreach ($this->banks() as $bank) {
            if (($bank['status'] ?? 'active') === 'inactive') {
                continue;
            }

            $slug = strtolower(trim((string) ($bank['slug'] ?? '')));
            if ($slug !== '') {
                $slugs[] = $slug;
            }
        }

        return $slugs;
    }

    private function bankName(string $slug): string
    {
        foreach ($this->banks() as $bank) {
            if (strtolower(trim((string) ($bank['slug'] ?? ''))) === strtolower($slug)) {
                return (string) ($bank['bank_name'] ?? $slug);
            }
        }

        return $slug;
    }

    /** @return list<array<string, mixed>> */
    private function banks(): array
    {
        $master = $this->masters->findByKey(self::BANK_MASTER_KEY);
        $data = $master ? json_decode((string) ($master['data_json'] ?? ''), true) : null;
        $banks = is_array($data) ? ($data['banks'] ?? []) : [];

        return is_array($banks) ? array_values(array_filter($banks, 'is_array')) : [];
    }
}
