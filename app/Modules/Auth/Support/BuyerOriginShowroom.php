<?php

declare(strict_types=1);

namespace App\Modules\Auth\Support;

use App\Core\Exceptions\ForbiddenException;

/**
 * Pembeli hanya boleh masuk bila ada showroom yang menjadi asalnya.
 *
 * Aturan (diputuskan 2026-12-18): login pembeli, lewat Google maupun
 * password, harus membawa showroom yang sedang dibuka (alamat showroom,
 * ?from=, atau showroom terakhir dibuka di perangkat itu). Tanpa itu, hanya
 * akun yang sudah tercatat punya showroom (users.home_showroom_id ke
 * showroom yang masih ada) yang boleh masuk. Akun baru tanpa showroom tidak
 * dibuat, dan akun lama tanpa showroom ditolak dengan pesan di bawah.
 */
final class BuyerOriginShowroom
{
    public const MESSAGE = 'Silakan buka halaman showroom terlebih dahulu untuk masuk.';

    /** Alasan untuk halaman hasil Google (?reason=). */
    public const REASON = 'buyer_showroom_required';

    public static function required(): ForbiddenException
    {
        return new ForbiddenException(self::MESSAGE, [], ['google_reason' => self::REASON]);
    }

    /** Slug dari halaman login; kosong bila tidak ada. */
    public static function slugFrom(mixed $value): string
    {
        return is_string($value) ? strtolower(trim($value)) : '';
    }
}
