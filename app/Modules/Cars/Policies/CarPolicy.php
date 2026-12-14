<?php

declare(strict_types=1);

namespace App\Modules\Cars\Policies;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Modules\Auth\Policies\StaffAccessPolicy;

class CarPolicy
{
    public static function requireSeller(array $user): void
    {
        if (! in_array(($user['role'] ?? null), ['seller', 'super_admin', 'seller_staff'], true)) {
            throw new ForbiddenException('Hanya seller yang dapat mengelola mobil seller.');
        }
    }

    public static function requireAdmin(array $user): void
    {
        if (! in_array($user['role'] ?? null, ['admin', 'super_admin'], true)) {
            throw new ForbiddenException('Hanya admin yang dapat mengelola mobil admin.');
        }
    }

    public static function requireSellerOrAdmin(array $user): void
    {
        if (! in_array($user['role'] ?? null, ['seller', 'admin', 'super_admin', 'seller_staff'], true)) {
            throw new ForbiddenException('Hanya seller atau admin yang dapat mengelola mobil.');
        }
    }

    public static function canView(array $car, ?array $user): bool
    {
        // `view_sold` sengaja tetap dapat dibaca publik agar kartu mobil yang
        // sudah terjual tetapi masih ditampilkan di katalog bisa membuka
        // detailnya. Status `sold` biasa tetap tersembunyi dari publik.
        if (in_array(($car['listing_status'] ?? null), ['published', 'view_sold'], true)) {
            return true;
        }

        if (! $user) {
            return false;
        }

        return in_array($user['role'] ?? null, ['admin', 'super_admin'], true)
            || (int) $car['seller_user_id'] === (int) $user['id']
            || StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($car['showroom_id'] ?? 0));
    }

    public static function ensureCanManage(?array $car, array $user): void
    {
        if (! $car) {
            throw new NotFoundException('Mobil tidak ditemukan.');
        }

        if (! self::canManage($car, $user)) {
            throw new ForbiddenException('Akses pengelolaan mobil tidak diizinkan.');
        }
    }

    /** Admin, showroom pemilik mobil, dan staf cabangnya. */
    public static function canManage(array $car, ?array $user): bool
    {
        if (! $user) {
            return false;
        }

        $role = $user['role'] ?? null;

        return in_array($role, ['admin', 'super_admin'], true)
            || ($role === 'seller' && (int) $car['seller_user_id'] === (int) $user['id'])
            || StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($car['showroom_id'] ?? 0));
    }
}
