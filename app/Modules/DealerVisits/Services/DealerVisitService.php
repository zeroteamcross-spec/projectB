<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\TransferProofFile;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Auth\Support\BuyerSessionShowroom;
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\DealerVisits\Repositories\DealerVisitRepository;
use App\Modules\DealerVisits\Support\DealerVisitCheckInCode;
use App\Modules\DealerVisits\Support\DealerVisitTime;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use Throwable;

/**
 * Visit Dealer: kunjungan pelanggan ke dealer (keputusan pemilik produk
 * 2026-12-29, tugas 083 + 096).
 *
 * - Pembeli (wajib login, di showroom sesinya) menjadwalkan datang dari
 *   halaman mobil: nama, nomor WA, tanggal + jam. Satu jadwal aktif per mobil;
 *   menjadwalkan lagi mengubah jadwal itu. Marketing diambil dari link yang
 *   dipakai pembeli (kode milik pemilik mobil, Marketing aktif); kode yang
 *   tidak cocok diabaikan, jadwal tetap tercatat tanpa Marketing.
 * - Hanya pemilik showroom (bukan staf, bukan Marketing) yang menandai
 *   datang / tidak datang, mencatat pelanggan yang datang langsung (memilih
 *   Marketing-nya), dan menghapus. Foto bukti privat, hanya untuk pemilik.
 * - Marketing melihat kunjungan pelanggannya (tanpa nomor WA, foto, catatan).
 * - Check-in (2026-12-29): setiap jadwal pembeli punya kode (QR di Beranda
 *   buyer + kode cadangan). Pemilik dan staf cabangnya memindai/mengetik kode
 *   itu: langsung ditandai datang dengan jam saat itu, Marketing diberi tahu.
 */
class DealerVisitService
{
    /** Jadwal paling jauh dari hari ini. */
    public const MAX_DAYS_AHEAD = 60;
    /** Lihat ensureNotFuture: zona WIT (+2 jam dari WIB) + 10 menit. */
    public const MAX_VISITED_AHEAD_SECONDS = 7800;

    /** Daftar dikirim utuh (pagination di frontend). */
    public const LIST_LIMIT = 2000;

    /** Jadwal aktif pembeli di Beranda (satu per mobil). */
    public const BUYER_LIST_LIMIT = 50;

    private DealerVisitRepository $visits;

    private StorageServiceInterface $storage;

    private ?NotificationService $notifications;

    public function __construct(DealerVisitRepository $visits, StorageServiceInterface $storage, ?NotificationService $notifications = null)
    {
        $this->visits = $visits;
        $this->storage = $storage;
        $this->notifications = $notifications;
    }

    /* ---------------- Pembeli ---------------- */

    /** Jadwal yang masih menunggu untuk mobil ini (null bila tidak ada). */
    public function buyerCurrent(array $user, int $carId): ?array
    {
        $this->ensureBuyer($user);
        $car = $this->visits->findCar($carId);
        if (! $car) {
            throw new NotFoundException('Mobil tidak ditemukan.');
        }
        if (! BuyerSessionShowroom::matches($user, $car['showroom_id'] ?? 0)) {
            return null;
        }
        $visit = $this->visits->findScheduledForBuyer((int) $user['id'], $carId);

        return $visit ? self::forBuyer($this->withCheckInCode($visit)) : null;
    }

    /**
     * Jadwal aktif pembeli di showroom sesinya, terdekat dulu, untuk kartu
     * Jadwal Visit di Beranda (lengkap dengan kode check-in dan foto mobil).
     */
    public function buyerScheduled(array $user): array
    {
        $this->ensureBuyer($user);
        $showroomId = BuyerSessionShowroom::id($user);
        if ($showroomId === null) {
            return [];
        }
        $rows = $this->visits->listScheduledForBuyer((int) $user['id'], $showroomId, self::BUYER_LIST_LIMIT);
        $covers = $this->visits->coverImagesForCars(array_map(static fn (array $row): int => (int) ($row['car_id'] ?? 0), $rows));

        return array_map(function (array $row) use ($covers): array {
            return self::forBuyer($this->withCheckInCode($row)) + ['car_image_url' => $covers[(int) ($row['car_id'] ?? 0)] ?? null];
        }, $rows);
    }

    public function schedule(array $user, array $data, ?int $now = null): array
    {
        $this->ensureBuyer($user);
        $now ??= time();
        $car = $this->visits->findCar((int) $data['car_id']);
        if (! $car || ($car['listing_status'] ?? null) !== 'published' || (int) ($car['showroom_id'] ?? 0) <= 0) {
            throw new NotFoundException('Mobil ini sudah tidak tersedia untuk Visit Dealer.');
        }
        if (! BuyerSessionShowroom::matches($user, $car['showroom_id'])) {
            throw BuyerSessionShowroom::mismatch();
        }
        $showroom = $this->visits->findShowroom((int) $car['showroom_id']);
        if (! $showroom || (int) ($showroom['is_active'] ?? 1) !== 1) {
            throw new ValidationException(['car_id' => 'Showroom ini sedang tidak aktif.']);
        }
        if ((int) $car['seller_user_id'] === (int) $user['id']) {
            throw new ValidationException(['car_id' => 'Ini mobil milik Anda sendiri.']);
        }

        $scheduledAt = (string) DealerVisitTime::normalize((string) $data['scheduled_at']);
        $time = strtotime($scheduledAt);
        if ($time === false || $time < $now - 300) {
            throw new ValidationException(['scheduled_at' => 'Waktu datang sudah lewat. Pilih waktu berikutnya.']);
        }
        if ($time > strtotime('+' . self::MAX_DAYS_AHEAD . ' days', $now)) {
            throw new ValidationException(['scheduled_at' => 'Pilih waktu datang paling lambat ' . self::MAX_DAYS_AHEAD . ' hari dari sekarang.']);
        }

        $affiliate = null;
        $code = strtolower(trim((string) ($data['affiliate_referral_code'] ?? '')));
        if ($code !== '') {
            $found = $this->visits->findAffiliateByReferralCode($code, (int) $car['seller_user_id']);
            $affiliate = $found && ($found['status'] ?? null) === 'active' ? $found : null;
        }

        $fields = [
            'customer_name' => CustomerContactService::cleanName((string) $data['customer_name']),
            'customer_phone' => CustomerContactService::normalizePhone((string) $data['customer_phone']),
            'scheduled_at' => $scheduledAt,
        ];
        $stamp = date('Y-m-d H:i:s', $now);
        $existing = $this->visits->findScheduledForBuyer((int) $user['id'], (int) $car['id']);
        if ($existing) {
            // Link Marketing yang dipakai saat menjadwalkan ulang menggantikan
            // yang lama; tanpa link, Marketing jadwal pertama tetap.
            if ($affiliate !== null) {
                $fields['affiliate_id'] = (int) $affiliate['id'];
            }
            $this->visits->update((int) $existing['id'], $fields + ['updated_at' => $stamp]);
            $visitId = (int) $existing['id'];
            $changed = (string) $existing['scheduled_at'] !== $scheduledAt
                || (int) ($existing['affiliate_id'] ?? 0) !== (int) ($fields['affiliate_id'] ?? $existing['affiliate_id'] ?? 0);
        } else {
            $visitId = $this->visits->create($fields + [
                'check_in_code' => $this->newCheckInCode(),
                'showroom_id' => (int) $car['showroom_id'],
                'car_id' => (int) $car['id'],
                'affiliate_id' => $affiliate !== null ? (int) $affiliate['id'] : null,
                'buyer_user_id' => (int) $user['id'],
                'source' => 'buyer',
                'visit_status' => 'scheduled',
                'created_at' => $stamp,
                'updated_at' => null,
            ]);
            $changed = true;
        }

        $visit = $this->visits->find($visitId);
        if ($changed && $visit) {
            $this->notifySafely(function () use ($visit): void {
                $this->notifications?->createDealerVisitScheduledNotifications($visit, $this->affiliateOf($visit));
            });
        }

        return self::forBuyer($visit ? $this->withCheckInCode($visit) : []);
    }

    /**
     * Status satu jadwal milik pembeli: popup QR di Beranda menanyakannya
     * berkala supaya tertutup sendiri begitu showroom mencatat hadir.
     */
    public function buyerVisitStatus(array $user, int $visitId): array
    {
        $this->ensureBuyer($user);
        $visit = $this->visits->find($visitId);
        if (! $visit || (int) ($visit['buyer_user_id'] ?? 0) !== (int) $user['id']) {
            throw new NotFoundException('Jadwal kunjungan tidak ditemukan.');
        }

        return [
            'id' => (int) $visit['id'],
            'visit_status' => (string) ($visit['visit_status'] ?? ''),
            'visited_at' => $visit['visited_at'] ?? null,
        ];
    }

    public function cancel(array $user, int $visitId, ?int $now = null): array
    {
        $this->ensureBuyer($user);
        $visit = $this->visits->find($visitId);
        if (! $visit || (int) ($visit['buyer_user_id'] ?? 0) !== (int) $user['id']) {
            throw new NotFoundException('Jadwal kunjungan tidak ditemukan.');
        }
        if (($visit['visit_status'] ?? null) !== 'scheduled') {
            throw new ValidationException(['visit' => 'Jadwal ini sudah tidak bisa dibatalkan.']);
        }
        $this->visits->update($visitId, ['visit_status' => 'cancelled', 'updated_at' => date('Y-m-d H:i:s', $now ?? time())]);

        return self::forBuyer($this->visits->find($visitId) ?? $visit);
    }

    /* ---------------- Pemilik showroom ---------------- */

    public function listForShowroom(array $user, int $showroomId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $sellerUserId = (int) $showroom['user_id'];

        return [
            'visits' => array_map(static fn (array $row): array => self::forOwner($row), $this->visits->listForShowroom($showroomId, self::LIST_LIMIT)),
            'affiliates' => array_map(static fn (array $row): array => ['id' => (int) $row['id'], 'name' => (string) ($row['name'] ?? '')], $this->visits->activeAffiliatesForSeller($sellerUserId)),
            'cars' => array_map(static fn (array $row): array => [
                'id' => (int) $row['id'],
                'label' => self::carLabel($row),
                'listing_status' => (string) ($row['listing_status'] ?? ''),
            ], $this->visits->carsForShowroom($showroomId)),
            'meta' => ['total' => $this->visits->countForShowroom($showroomId), 'limit' => self::LIST_LIMIT],
        ];
    }

    /** Pelanggan datang langsung tanpa jadwal. */
    public function record(array $user, int $showroomId, array $data, ?int $now = null): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $now ??= time();
        $this->ensureNotFuture((string) $data['visited_at'], $now);

        $carId = $data['car_id'] ?? null;
        if ($carId !== null) {
            $car = $this->visits->findCar((int) $carId);
            if (! $car || (int) ($car['showroom_id'] ?? 0) !== $showroomId) {
                throw new ValidationException(['car_id' => 'Mobil tidak ditemukan di showroom ini.']);
            }
        }
        $affiliateId = $data['affiliate_id'] ?? null;
        if ($affiliateId !== null) {
            $affiliate = $this->visits->findAffiliateForSeller((int) $affiliateId, (int) $showroom['user_id']);
            if (! $affiliate || ($affiliate['status'] ?? null) !== 'active') {
                throw new ValidationException(['affiliate_id' => 'Marketing tidak ditemukan di showroom ini.']);
            }
        }

        $stored = $this->storePhoto($data, $showroomId);
        try {
            $visitId = $this->visits->create([
                'showroom_id' => $showroomId,
                'car_id' => $carId !== null ? (int) $carId : null,
                'affiliate_id' => $affiliateId !== null ? (int) $affiliateId : null,
                'buyer_user_id' => null,
                'source' => 'showroom',
                'visit_status' => 'visited',
                'customer_name' => (string) $data['customer_name'],
                'customer_phone' => $data['customer_phone'] ?? null,
                'scheduled_at' => null,
                'visited_at' => (string) $data['visited_at'],
                'proof_photo_path' => $stored['file_path'] ?? null,
                'note' => ($data['note'] ?? '') !== '' ? (string) $data['note'] : null,
                'recorded_by_user_id' => (int) $user['id'],
                'created_at' => date('Y-m-d H:i:s', $now),
                'updated_at' => null,
            ]);
        } catch (Throwable $exception) {
            if ($stored !== null) {
                $this->storage->delete($stored['file_path']);
            }
            throw $exception;
        }

        return $this->afterVisited($visitId);
    }

    /** Jadwal pembeli (atau yang ditandai tidak datang) ditandai sudah datang. */
    public function markVisited(array $user, int $showroomId, int $visitId, array $data, ?int $now = null): array
    {
        $this->ownedShowroom($user, $showroomId);
        $now ??= time();
        $visit = $this->visitOfShowroom($visitId, $showroomId);
        if (! in_array($visit['visit_status'] ?? null, ['scheduled', 'no_show'], true)) {
            throw new ValidationException(['visit' => 'Kunjungan ini sudah tercatat datang atau dibatalkan pembeli.']);
        }
        $this->ensureNotFuture((string) $data['visited_at'], $now);

        $stored = $this->storePhoto($data, $showroomId);
        $fields = [
            'visit_status' => 'visited',
            'visited_at' => (string) $data['visited_at'],
            'note' => ($data['note'] ?? '') !== '' ? (string) $data['note'] : null,
            'recorded_by_user_id' => (int) $user['id'],
            'updated_at' => date('Y-m-d H:i:s', $now),
        ];
        if ($stored !== null) {
            $fields['proof_photo_path'] = $stored['file_path'];
        }
        try {
            $this->visits->update($visitId, $fields);
        } catch (Throwable $exception) {
            if ($stored !== null) {
                $this->storage->delete($stored['file_path']);
            }
            throw $exception;
        }
        if ($stored !== null && ! empty($visit['proof_photo_path'])) {
            $this->storage->delete((string) $visit['proof_photo_path']);
        }

        return $this->afterVisited($visitId);
    }

    /**
     * Scan barcode / ketik kode cadangan (pemilik atau staf cabang ini):
     * jadwal pembeli langsung ditandai datang dengan jam saat itu, lalu
     * Marketing-nya diberi tahu. Kode yang sudah tercatat datang tidak dicatat
     * lagi (already_visited).
     */
    public function checkIn(array $user, int $showroomId, string $input, ?int $now = null): array
    {
        $showroom = $this->visits->findShowroom($showroomId);
        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        ShowroomPolicy::ensureOwnedOrStaffAssigned($showroom, $user);

        $code = DealerVisitCheckInCode::normalize($input);
        if ($code === null) {
            throw new ValidationException(['code' => 'Kode tidak dikenali. Kode Visit terdiri dari 8 angka.']);
        }
        $visit = $this->visits->findByCheckInCode($code);
        if (! $visit || (int) $visit['showroom_id'] !== $showroomId) {
            throw new NotFoundException('Kode ini bukan jadwal Visit di showroom ini.');
        }
        if (($visit['visit_status'] ?? null) === 'visited') {
            return self::forCheckIn($visit, true);
        }
        if (! in_array($visit['visit_status'] ?? null, ['scheduled', 'no_show'], true)) {
            throw new ValidationException(['code' => 'Jadwal ini sudah dibatalkan pembeli.']);
        }

        $stamp = date('Y-m-d H:i:s', $now ?? time());
        $changed = $this->visits->updateIfStatus((int) $visit['id'], ['scheduled', 'no_show'], [
            'visit_status' => 'visited',
            'visited_at' => $stamp,
            'recorded_by_user_id' => (int) $user['id'],
            'updated_at' => $stamp,
        ]);
        $fresh = $this->visits->find((int) $visit['id']) ?? $visit;
        if (! $changed) {
            return self::forCheckIn($fresh, ($fresh['visit_status'] ?? null) === 'visited');
        }
        $this->notifyVisited($fresh);

        return self::forCheckIn($fresh, false);
    }

    public function markNoShow(array $user, int $showroomId, int $visitId, ?int $now = null): array
    {
        $this->ownedShowroom($user, $showroomId);
        $visit = $this->visitOfShowroom($visitId, $showroomId);
        if (($visit['visit_status'] ?? null) !== 'scheduled') {
            throw new ValidationException(['visit' => 'Hanya jadwal yang belum datang yang bisa ditandai tidak datang.']);
        }
        $this->visits->update($visitId, [
            'visit_status' => 'no_show',
            'recorded_by_user_id' => (int) $user['id'],
            'updated_at' => date('Y-m-d H:i:s', $now ?? time()),
        ]);

        return self::forOwner($this->visits->find($visitId) ?? $visit);
    }

    public function remove(array $user, int $showroomId, int $visitId, ?int $now = null): array
    {
        $this->ownedShowroom($user, $showroomId);
        $visit = $this->visitOfShowroom($visitId, $showroomId);
        $this->visits->update($visitId, ['deleted_at' => date('Y-m-d H:i:s', $now ?? time())]);

        return ['id' => (int) $visit['id'], 'deleted' => true];
    }

    /** Foto bukti (privat). */
    public function photo(array $user, int $showroomId, int $visitId): array
    {
        $this->ownedShowroom($user, $showroomId);
        $visit = $this->visitOfShowroom($visitId, $showroomId);

        return TransferProofFile::read($this->storage, $visit['proof_photo_path'] ?? null, 'visit-dealer-' . $visitId, 'Foto bukti kunjungan tidak ditemukan.');
    }

    /* ---------------- Marketing ---------------- */

    /** Kunjungan pelanggan Marketing yang sedang login (hanya lihat). */
    public function forAffiliateUser(array $user): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ForbiddenException('Daftar kunjungan hanya untuk akun Marketing.');
        }
        $affiliate = $this->visits->findAffiliateByUserId((int) $user['id']);
        if (! $affiliate) {
            throw new NotFoundException('Akun Marketing tidak ditemukan.');
        }

        return array_map(static fn (array $row): array => self::forAffiliate($row), $this->visits->listForAffiliate((int) $affiliate['id'], self::LIST_LIMIT));
    }

    /* ---------------- Bantuan ---------------- */

    private function afterVisited(int $visitId): array
    {
        $visit = $this->visits->find($visitId);
        if (! $visit) {
            throw new NotFoundException('Kunjungan tidak ditemukan.');
        }
        $this->notifyVisited($visit);

        return self::forOwner($visit);
    }

    /** Marketing (notifikasi + WA) diberi tahu pelanggannya sudah datang. */
    private function notifyVisited(array $visit): void
    {
        if ((int) ($visit['affiliate_id'] ?? 0) > 0) {
            $this->notifySafely(function () use ($visit): void {
                $this->notifications?->createDealerVisitVisitedNotification($visit, $this->affiliateOf($visit));
            });
        }
    }

    /** Jadwal pembeli yang belum punya kode check-in (dibuat sebelum fitur ini) diberi kode. */
    private function withCheckInCode(array $visit): array
    {
        // Jadwal tanpa kode, atau dengan kode huruf lama (sebelum 2026-12-30), diberi kode angka baru.
        if (($visit['visit_status'] ?? null) !== 'scheduled' || DealerVisitCheckInCode::isValid($visit['check_in_code'] ?? null) || (int) ($visit['id'] ?? 0) <= 0) {
            return $visit;
        }
        $code = $this->newCheckInCode();
        $this->visits->update((int) $visit['id'], ['check_in_code' => $code]);
        $visit['check_in_code'] = $code;

        return $visit;
    }

    private function newCheckInCode(): string
    {
        for ($attempt = 0; $attempt < 10; $attempt++) {
            $code = DealerVisitCheckInCode::generate();
            if (! $this->visits->checkInCodeExists($code)) {
                return $code;
            }
        }
        throw new \RuntimeException('Kode check-in Visit tidak bisa dibuat.');
    }

    private function affiliateOf(array $visit): ?array
    {
        $affiliateId = (int) ($visit['affiliate_id'] ?? 0);

        return $affiliateId > 0 ? $this->visits->findAffiliateForSeller($affiliateId, (int) ($visit['showroom_owner_user_id'] ?? 0)) : null;
    }

    /** Notifikasi tidak boleh menggagalkan jadwal/kunjungan yang sudah tersimpan. */
    private function notifySafely(callable $job): void
    {
        try {
            $job();
        } catch (Throwable $exception) {
            error_log('[dealer-visit] notifikasi gagal: ' . $exception->getMessage());
        }
    }

    private function storePhoto(array $data, int $showroomId): ?array
    {
        if (! is_array($data['photo'] ?? null)) {
            return null;
        }
        $photo = WebpUpload::convert($data['photo'], $data['photo_mime_type'] ?? null)['file'];

        return $this->storage->storeUploadedFile($photo, 'dealer-visits/' . $showroomId);
    }

    /**
     * Waktu datang diisi dari jam HP pemilik dan disimpan apa adanya (WIB di
     * server). Showroom di WITA/WIT jamnya 1-2 jam di depan WIB, jadi batasnya
     * 2 jam 10 menit setelah sekarang (WIB); di HP-nya sendiri form sudah
     * menolak waktu lebih dari 10 menit ke depan.
     */
    private function ensureNotFuture(string $visitedAt, int $now): void
    {
        $time = strtotime($visitedAt);
        if ($time === false || $time > $now + self::MAX_VISITED_AHEAD_SECONDS) {
            throw new ValidationException(['visited_at' => 'Waktu datang tidak boleh setelah sekarang.']);
        }
    }

    private function ensureBuyer(array $user): void
    {
        if (($user['role'] ?? null) !== 'buyer') {
            throw new ForbiddenException('Visit Dealer hanya untuk akun pembeli.');
        }
    }

    private function ownedShowroom(array $user, int $showroomId): array
    {
        $showroom = $this->visits->findShowroom($showroomId);
        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        // Pemilik saja: staf showroom dan Marketing tetap ditolak.
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $showroom;
    }

    private function visitOfShowroom(int $visitId, int $showroomId): array
    {
        $visit = $this->visits->find($visitId);
        if (! $visit || (int) $visit['showroom_id'] !== $showroomId) {
            throw new NotFoundException('Kunjungan tidak ditemukan.');
        }

        return $visit;
    }

    public static function carLabel(array $row): string
    {
        return trim(implode(' ', array_filter([
            trim((string) ($row['brand_name'] ?? '')),
            trim((string) ($row['model_name'] ?? '')),
            trim((string) ($row['sub_model_name'] ?? '')),
        ], static fn (string $part): bool => $part !== '')));
    }

    private static function forBuyer(array $row): array
    {
        return [
            'id' => (int) ($row['id'] ?? 0),
            'car_id' => (int) ($row['car_id'] ?? 0) ?: null,
            'visit_status' => (string) ($row['visit_status'] ?? ''),
            'customer_name' => (string) ($row['customer_name'] ?? ''),
            'customer_phone' => (string) ($row['customer_phone'] ?? ''),
            'scheduled_at' => $row['scheduled_at'] ?? null,
            'showroom_name' => (string) ($row['showroom_name'] ?? ''),
            'car_label' => self::carLabel($row) ?: null,
            // QR + kode cadangan hanya untuk jadwal yang masih menunggu.
            'check_in_code' => ($row['visit_status'] ?? null) === 'scheduled' && (string) ($row['check_in_code'] ?? '') !== ''
                ? (string) $row['check_in_code'] : null,
        ];
    }

    /** Hasil scan untuk pemilik/staf: tanpa nomor WA, foto, catatan. */
    private static function forCheckIn(array $row, bool $alreadyVisited): array
    {
        $hasMarketing = (int) ($row['affiliate_id'] ?? 0) > 0;

        return [
            'id' => (int) $row['id'],
            'visit_status' => (string) $row['visit_status'],
            'customer_name' => (string) $row['customer_name'],
            'car_label' => self::carLabel($row) ?: null,
            'affiliate_name' => $hasMarketing ? (string) ($row['affiliate_name'] ?? '') : null,
            'scheduled_at' => $row['scheduled_at'] ?? null,
            'visited_at' => $row['visited_at'] ?? null,
            'already_visited' => $alreadyVisited,
            'marketing_notified' => $hasMarketing && ! $alreadyVisited,
        ];
    }

    private static function forOwner(array $row): array
    {
        $id = (int) $row['id'];
        $photo = (string) ($row['proof_photo_path'] ?? '');

        return [
            'id' => $id,
            'source' => (string) $row['source'],
            'visit_status' => (string) $row['visit_status'],
            'customer_name' => (string) $row['customer_name'],
            'customer_phone' => $row['customer_phone'] !== null && $row['customer_phone'] !== '' ? (string) $row['customer_phone'] : null,
            'car_id' => (int) ($row['car_id'] ?? 0) ?: null,
            'car_label' => self::carLabel($row) ?: null,
            'car_listing_status' => $row['car_listing_status'] ?? null,
            'affiliate_id' => (int) ($row['affiliate_id'] ?? 0) ?: null,
            'affiliate_name' => (int) ($row['affiliate_id'] ?? 0) > 0 ? (string) ($row['affiliate_name'] ?? '') : null,
            'scheduled_at' => $row['scheduled_at'] ?? null,
            'visited_at' => $row['visited_at'] ?? null,
            'note' => $row['note'] ?? null,
            'has_photo' => $photo !== '',
            // Versi foto ikut di alamatnya supaya foto pengganti langsung tampil.
            'photo_url' => $photo !== '' ? sprintf('/api/showrooms/%d/mine/dealer-visits/%d/photo?v=%s', (int) $row['showroom_id'], $id, substr(sha1($photo), 0, 10)) : null,
            'created_at' => $row['created_at'] ?? null,
            'updated_at' => $row['updated_at'] ?? null,
        ];
    }

    private static function forAffiliate(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'source' => (string) $row['source'],
            'visit_status' => (string) $row['visit_status'],
            'customer_name' => (string) $row['customer_name'],
            'car_label' => self::carLabel($row) ?: null,
            'showroom_name' => (string) ($row['showroom_name'] ?? ''),
            'scheduled_at' => $row['scheduled_at'] ?? null,
            'visited_at' => $row['visited_at'] ?? null,
            'created_at' => $row['created_at'] ?? null,
        ];
    }
}
