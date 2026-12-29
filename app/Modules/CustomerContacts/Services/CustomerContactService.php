<?php

declare(strict_types=1);

namespace App\Modules\CustomerContacts\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\CustomerContacts\Repositories\CustomerContactRepository;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDOException;

/**
 * Data Pelanggan: nama dan nomor WhatsApp yang diisi pengunjung di popup
 * "Chat dengan Showroom" (tombol Pesan di menu bawah katalog).
 *
 * Aturan dari pemilik produk (2026-12-15):
 * - hanya pemilik showroom yang bisa melihat datanya (bukan staf);
 * - nomor pelanggan yang sama dicatat satu baris per nomor WhatsApp tujuan:
 *   chat lagi ke marketing/showroom yang sama hanya memperbarui baris itu,
 *   chat lewat marketing lain menjadi baris baru.
 */
class CustomerContactService
{
    /** Batas baris baru per alamat IP per showroom dalam satu jam (pembatas spam). */
    public const MAX_NEW_CONTACTS_PER_IP_PER_HOUR = 20;

    /** Daftar dikirim utuh (pagination di frontend), dibatasi supaya tetap ringan. */
    public const LIST_LIMIT = 2000;

    private CustomerContactRepository $contacts;

    private ShowroomRepository $showrooms;

    private AffiliateRepository $affiliates;

    public function __construct(
        CustomerContactRepository $contacts,
        ShowroomRepository $showrooms,
        AffiliateRepository $affiliates
    ) {
        $this->contacts = $contacts;
        $this->showrooms = $showrooms;
        $this->affiliates = $affiliates;
    }

    /**
     * Mencatat satu chat dari popup. Nomor tujuan ditentukan di sini dari data
     * showroom/marketing (sama seperti contact_whatsapp di validasi slug), bukan
     * dari kiriman browser.
     */
    public function record(array $data, ?string $ipAddress): void
    {
        $name = self::cleanName((string) ($data['customer_name'] ?? ''));
        $phone = self::normalizePhone((string) ($data['customer_phone'] ?? ''));
        $showroom = $this->showrooms->findPublicContextBySlug(strtolower(trim((string) ($data['showroom_slug'] ?? ''))));

        if (! $showroom || ! (bool) ($showroom['is_active'] ?? true)) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        $showroomId = (int) $showroom['id'];
        $affiliateId = null;
        $target = self::normalizePhone((string) (($showroom['phone_number'] ?? '') ?: ($showroom['seller_phone_number'] ?? '')));
        $referralCode = strtolower(trim((string) ($data['referral_code'] ?? '')));

        if ($referralCode !== '') {
            // URL marketing unik per showroom: cari di showroom ini saja.
            $affiliate = $this->affiliates->findPublicContextByReferralCode($referralCode, (int) ($showroom['user_id'] ?? 0));
            $affiliatePhone = $affiliate ? self::normalizePhone((string) ($affiliate['affiliate_phone_number'] ?? '')) : '';
            $sellsHere = $affiliate
                && ($affiliate['status'] ?? null) === 'active'
                && (int) ($affiliate['seller_user_id'] ?? 0) === (int) ($showroom['user_id'] ?? 0);

            if ($sellsHere && $target !== '' && (int) ($affiliate['showroom_is_affiliate_chat_to_showroom'] ?? 0) === 1) {
                // "Alihkan chat ke Showroom" menyala: chat ke nomor showroom,
                // tetapi tetap dicatat atas nama marketing yang membawa pembeli.
                $affiliateId = (int) $affiliate['id'];
            } elseif ($sellsHere && $affiliatePhone !== '') {
                // Marketing dihitung hanya bila aktif, menjual untuk pemilik
                // showroom ini, dan chat memang menuju nomornya sendiri. Tanpa
                // nomor sendiri, chat masuk ke nomor showroom dan dicatat
                // sebagai chat ke showroom.
                $affiliateId = (int) $affiliate['id'];
                $target = $affiliatePhone;
            }
        }

        if ($target === '') {
            throw new ValidationException([
                'showroom_slug' => 'Nomor WhatsApp showroom belum tersedia.',
            ]);
        }

        $row = [
            'showroom_id' => $showroomId,
            'affiliate_id' => $affiliateId,
            'customer_name' => $name,
            'customer_phone' => $phone,
            'whatsapp_target' => $target,
            'contacted_at' => date('Y-m-d H:i:s'),
            'ip_address' => $ipAddress !== null && $ipAddress !== '' ? substr($ipAddress, 0, 50) : null,
        ];

        $existing = $this->contacts->findByKey($showroomId, $phone, $target);
        if ($existing) {
            // Chat ulang langsung ke nomor showroom tidak menghapus marketing
            // yang tercatat dari chat yang dialihkan sebelumnya.
            if ($row['affiliate_id'] === null && ($existing['affiliate_id'] ?? null) !== null) {
                $row['affiliate_id'] = (int) $existing['affiliate_id'];
            }
            $this->contacts->recordRepeat((int) $existing['id'], $row);

            return;
        }

        $this->guardNewContactRate($showroomId, $row['ip_address']);

        try {
            $this->contacts->create($row);
        } catch (PDOException $exception) {
            // Dua kiriman bersamaan untuk nomor yang sama: yang kalah cukup
            // memperbarui baris yang baru saja dibuat.
            $existing = (string) $exception->getCode() === '23000'
                ? $this->contacts->findByKey($showroomId, $phone, $target)
                : null;
            if (! $existing) {
                throw $exception;
            }
            $this->contacts->recordRepeat((int) $existing['id'], $row);
        }
    }

    public function listForShowroom(array $user, int $showroomId): array
    {
        $showroom = $this->showrooms->findById($showroomId);

        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        // Pemilik saja: staf yang ditugaskan ke showroom ini tetap ditolak.
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return [
            'contacts' => array_map(
                static function (array $row): array {
                    return self::serialize($row);
                },
                $this->contacts->listForShowroom($showroomId, self::LIST_LIMIT)
            ),
            'meta' => [
                'total' => $this->contacts->countForShowroom($showroomId),
                'limit' => self::LIST_LIMIT,
            ],
        ];
    }

    /**
     * Halaman Pelanggan akun Marketing (tugas 093): pelanggan yang datang dari
     * link Marketing ini, di semua cabang pemiliknya. Chat yang dialihkan ke
     * nomor showroom ("Alihkan chat ke Showroom") tetap tampil, tetapi
     * nomornya disamarkan di sini dan tidak pernah dikirim utuh, karena
     * showroom yang menangani chat itu (keputusan pemilik produk 2026-12-29).
     * Sama dengan Data Pelanggan showroom: chat ke Marketing = nomor tujuan
     * sama dengan nomor Marketing saat ini.
     */
    public function listForAffiliate(array $user): array
    {
        if (($user['role'] ?? null) !== 'affiliate_admin') {
            throw new ForbiddenException('Data pelanggan ini hanya untuk akun marketing.');
        }

        $affiliate = $this->affiliates->findByUserId((int) ($user['id'] ?? 0));

        if (! $affiliate) {
            throw new NotFoundException('Akun marketing tidak ditemukan.');
        }

        $affiliateId = (int) $affiliate['id'];
        // Saklar "Alihkan chat ke Showroom" ada di showroom utama pemilik.
        $setting = $this->affiliates->findChatSettingForSeller((int) ($affiliate['seller_user_id'] ?? 0));
        $chatToShowroom = (int) ($setting['is_affiliate_chat_to_showroom'] ?? 0) === 1;

        return [
            'contacts' => array_map(
                static fn (array $row): array => self::serializeForAffiliate($row, $chatToShowroom),
                $this->contacts->listForAffiliate($affiliateId, self::LIST_LIMIT)
            ),
            'meta' => [
                'total' => $this->contacts->countForAffiliate($affiliateId),
                'limit' => self::LIST_LIMIT,
            ],
        ];
    }

    /**
     * Nomor WhatsApp dalam format internasional tanpa tanda: 0812... dan
     * +62 812... sama-sama menjadi 62812..., supaya nomor yang sama tidak
     * tercatat dua kali hanya karena cara menulisnya berbeda.
     */
    public static function normalizePhone(string $value): string
    {
        $digits = preg_replace('/\D+/', '', $value) ?? '';

        if (substr($digits, 0, 2) === '00') {
            $digits = substr($digits, 2);
        }

        if (substr($digits, 0, 1) === '0') {
            return '62' . substr($digits, 1);
        }

        if (substr($digits, 0, 1) === '8') {
            return '62' . $digits;
        }

        return $digits;
    }

    public static function cleanName(string $value): string
    {
        $value = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value) ?? '';
        $value = preg_replace('/\s+/u', ' ', $value) ?? '';

        return trim($value);
    }

    private static function serialize(array $row): array
    {
        $affiliateId = $row['affiliate_id'] ?? null;
        $affiliatePhone = self::normalizePhone((string) ($row['affiliate_phone_number'] ?? ''));

        return [
            'id' => (int) $row['id'],
            'customer_name' => (string) $row['customer_name'],
            'customer_phone' => (string) $row['customer_phone'],
            'whatsapp_target' => (string) $row['whatsapp_target'],
            'contact_count' => (int) $row['contact_count'],
            'first_contacted_at' => (string) $row['created_at'],
            'last_contacted_at' => (string) $row['last_contacted_at'],
            'affiliate' => $affiliateId !== null ? [
                'id' => (int) $affiliateId,
                'referral_code' => $row['affiliate_referral_code'] ?? null,
                'name' => $row['affiliate_name'] ?? null,
                // false = pembeli datang dari link marketing ini, tetapi chatnya
                // dialihkan ke nomor showroom ("Alihkan chat ke Showroom").
                'is_chat_target' => $affiliatePhone !== '' && $affiliatePhone === (string) $row['whatsapp_target'],
            ] : null,
        ];
    }

    /** Untuk akun Marketing: tanpa nomor tujuan, alamat IP, atau data Marketing lain. */
    private static function serializeForAffiliate(array $row, bool $chatToShowroom): array
    {
        $isChatTarget = self::isMarketingChat($row, $chatToShowroom);
        $phone = (string) $row['customer_phone'];

        return [
            'id' => (int) $row['id'],
            'customer_name' => (string) $row['customer_name'],
            // Nomor hanya dikirim bila showroom memakai "Chat ke WA
            // masing-masing marketing" dan chatnya memang tidak masuk ke WA
            // showroom; selain itu chatnya dikelola Admin Showroom.
            'customer_phone' => $isChatTarget ? $phone : null,
            // false = chatnya dikelola showroom (dialihkan).
            'is_chat_target' => $isChatTarget,
            'showroom_id' => (int) $row['showroom_id'],
            'showroom_name' => isset($row['showroom_name']) ? (string) $row['showroom_name'] : null,
            'contact_count' => (int) $row['contact_count'],
            'first_contacted_at' => (string) $row['created_at'],
            'last_contacted_at' => (string) $row['last_contacted_at'],
        ];
    }

    /**
     * Chat milik Marketing bila saklar "Alihkan chat ke Showroom" sedang mati
     * (atau showroom belum punya nomor, sehingga chat tetap ke marketing) dan
     * chat itu tidak masuk ke nomor showroom. Tidak dibandingkan dengan nomor
     * Marketing saat ini: chat lama ke nomor lama Marketing tetap miliknya.
     */
    private static function isMarketingChat(array $row, bool $chatToShowroom): bool
    {
        $showroomPhone = self::normalizePhone((string) ($row['showroom_phone_number'] ?? ''));
        $ownerPhone = self::normalizePhone((string) ($row['owner_phone_number'] ?? ''));
        $showroomNumber = $showroomPhone !== '' ? $showroomPhone : $ownerPhone;
        if ($chatToShowroom && $showroomNumber !== '') {
            return false;
        }
        $target = (string) $row['whatsapp_target'];

        return $target === '' || ! in_array($target, array_filter([$showroomPhone, $ownerPhone]), true);
    }

    private function guardNewContactRate(int $showroomId, ?string $ipAddress): void
    {
        if ($ipAddress === null) {
            return;
        }

        $since = date('Y-m-d H:i:s', time() - 3600);
        if ($this->contacts->countCreatedFromIpSince($showroomId, $ipAddress, $since) >= self::MAX_NEW_CONTACTS_PER_IP_PER_HOUR) {
            throw new HttpException('Terlalu banyak data dikirim. Coba lagi nanti.', 429);
        }
    }
}
