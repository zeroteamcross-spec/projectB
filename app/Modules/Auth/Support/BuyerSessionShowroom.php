<?php

declare(strict_types=1);

namespace App\Modules\Auth\Support;

use App\Core\Exceptions\ForbiddenException;

/**
 * Akun pembeli terikat per showroom (keputusan pemilik produk 2026-12-18).
 *
 * Satu email tetap satu akun, tetapi setiap login pembeli berlaku untuk SATU
 * showroom: showroom tempat ia login. Showroom itu disimpan di sesinya
 * (user_auth_tokens.showroom_id) dan ikut di data pengguna yang sedang login
 * sebagai session_showroom_id dan session_showroom_slug
 * (AuthService::authenticateRememberToken()). Login di showroom lain membuat
 * sesi baru untuk showroom itu; di perangkat yang sama sesi lama ikut
 * berakhir karena cookie-nya diganti.
 *
 * Transaksi, favorit, dan notifikasi pembeli hanya dibaca dan diubah untuk
 * showroom sesi. Profil (nama, nomor HP, foto, password) tetap satu untuk
 * semua showroom.
 */
final class BuyerSessionShowroom
{
    public const MISMATCH_MESSAGE = 'Silakan masuk di showroom ini terlebih dahulu.';

    public const MISMATCH_REASON = 'buyer_session_showroom_mismatch';

    /** Showroom sesi pembeli; null untuk peran lain. */
    public static function id(array $user): ?int
    {
        if (($user['role'] ?? null) !== 'buyer') {
            return null;
        }

        $showroomId = (int) ($user['session_showroom_id'] ?? 0);

        return $showroomId > 0 ? $showroomId : null;
    }

    /**
     * true hanya untuk pembeli yang sedang login di showroom ini. Pembeli
     * tanpa showroom sesi tidak cocok dengan showroom mana pun.
     */
    public static function matches(array $user, mixed $showroomId): bool
    {
        $sessionShowroomId = self::id($user);

        return $sessionShowroomId !== null && $sessionShowroomId === (int) $showroomId;
    }

    public static function mismatch(): ForbiddenException
    {
        return new ForbiddenException(self::MISMATCH_MESSAGE, [], ['reason' => self::MISMATCH_REASON]);
    }
}
