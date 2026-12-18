<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Alamat halaman (slug) yang dipilih saat Daftar Showroom hanya dikunci
 * selama pendaftar masih bisa membayar. Begitu pembayaran Virtual Account
 * atau QRIS-nya kedaluwarsa tanpa dibayar, dan pemiliknya belum pernah
 * membayar paket (belum disetujui), alamat itu boleh dipakai pendaftar lain.
 *
 * Alamat dilepas saat orang lain memakainya, bukan lewat proses terjadwal
 * (lihat RegistrationSlugReleaseService). Showroom yang alamatnya dilepas
 * diberi alamat sementara "<alamat-lama>--<id showroom>". Bentuk itu tidak
 * pernah dihasilkan dari isian pendaftar (tanda "-" berurutan selalu
 * digabung jadi satu), jadi bisa dikenali sebagai "sudah dilepas", dan
 * pemiliknya wajib memilih alamat baru sebelum membayar lagi.
 */
final class RegistrationSlugHold
{
    public const RELEASED_MESSAGE = 'Alamat halaman showroom Anda sudah dipakai pendaftar lain karena pembayaran sebelumnya kedaluwarsa. Pilih alamat baru dulu, lalu bayar lagi.';

    private const SLUG_MAX_LENGTH = 80;

    /**
     * Showroom ini masih pendaftaran (pemilik belum disetujui, belum pernah
     * membayar) dan pembayaran otomatisnya kedaluwarsa tanpa dibayar. Sama
     * dengan keadaan "expired" di utils/subscriptionPaymentState.js. Bukti
     * transfer yang sedang diperiksa Admin tetap mengunci alamatnya.
     */
    public static function isLapsed(array $showroom, bool $ownerApproved, bool $ownerHasPaidOnce, ?int $now = null): bool
    {
        if ($ownerApproved || $ownerHasPaidOnce || self::isReleased($showroom)) {
            return false;
        }

        if (($showroom['subscription_payment_method'] ?? null) !== 'midtrans'
            || trim((string) ($showroom['subscription_midtrans_order_id'] ?? '')) === ''
            || ! empty($showroom['subscription_midtrans_paid_at'])
            || ! in_array($showroom['subscription_payment_status'] ?? 'unpaid', ['unpaid', 'rejected'], true)) {
            return false;
        }

        $expiresAt = strtotime((string) ($showroom['subscription_midtrans_expires_at'] ?? ''));

        return $expiresAt !== false && $expiresAt <= ($now ?? time());
    }

    /** Alamat sementara untuk showroom yang alamatnya dilepas. */
    public static function placeholder(string $slug, int $showroomId): string
    {
        $suffix = '--' . $showroomId;

        return rtrim(substr($slug, 0, self::SLUG_MAX_LENGTH - strlen($suffix)), '-') . $suffix;
    }

    public static function isReleased(array $showroom): bool
    {
        return self::requestedSlug($showroom) !== null;
    }

    /** Alamat yang dulu dipilih pemiliknya, kalau alamat itu sudah dilepas. */
    public static function requestedSlug(array $showroom): ?string
    {
        $id = (int) ($showroom['id'] ?? 0);
        $slug = (string) ($showroom['slug'] ?? '');
        $suffix = '--' . $id;

        if ($id <= 0 || strlen($slug) <= strlen($suffix) || substr($slug, -strlen($suffix)) !== $suffix) {
            return null;
        }

        return substr($slug, 0, -strlen($suffix));
    }
}
