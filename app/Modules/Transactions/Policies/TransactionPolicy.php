<?php

declare(strict_types=1);

namespace App\Modules\Transactions\Policies;

use App\Core\Exceptions\ForbiddenException;
use App\Modules\Auth\Policies\StaffAccessPolicy;
use App\Modules\Auth\Support\BuyerSessionShowroom;

class TransactionPolicy
{
    public static function ensureCanCreateOfflineBooking(array $user, array $car): void
    {
        if (($user['role'] ?? null) !== 'seller'
            || (int) ($user['id'] ?? 0) !== (int) ($car['seller_user_id'] ?? 0)) {
            throw new ForbiddenException('Hanya owner showroom pemilik mobil yang dapat membuat booking offline.');
        }
    }

    public static function ensureCanRecordOfflinePayment(array $user, array $transaction): void
    {
        if (($user['role'] ?? null) !== 'seller'
            || (int) ($user['id'] ?? 0) !== (int) ($transaction['seller_user_id'] ?? 0)) {
            throw new ForbiddenException('Hanya owner showroom pemilik transaksi yang dapat mencatat pembayaran offline.');
        }
    }

    public static function scopeFilters(array $user, array $filters): array
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return $filters;
        }

        if (($user['role'] ?? null) === 'seller') {
            $filters['seller_user_id'] = (int) $user['id'];
            unset($filters['buyer_user_id'], $filters['showroom_id']);

            return $filters;
        }

        if (($user['role'] ?? null) === 'seller_staff') {
            // Staf tidak punya seller_user_id sendiri -- disaring per cabang
            // yang ditugaskan, bukan per akun yang login.
            $filters['showroom_id'] = (int) ($user['staff_showroom_id'] ?? 0);
            unset($filters['buyer_user_id'], $filters['seller_user_id']);

            return $filters;
        }

        $filters['buyer_user_id'] = (int) $user['id'];
        unset($filters['seller_user_id'], $filters['showroom_id']);

        // Pembeli hanya melihat transaksi showroom tempat ia login
        // (BuyerSessionShowroom). Tanpa showroom sesi: tidak ada.
        if (($user['role'] ?? null) === 'buyer') {
            $filters['showroom_id'] = BuyerSessionShowroom::id($user) ?? 0;
        }

        return $filters;
    }

    /**
     * Pembeli pemilik transaksi yang sedang login di showroom transaksi itu.
     * Transaksi di showroom lain hanya bisa dibuka setelah login di sana.
     */
    private static function isBuyerOf(array $user, array $transaction): bool
    {
        return ($user['role'] ?? null) === 'buyer'
            && (int) ($user['id'] ?? 0) === (int) ($transaction['buyer_user_id'] ?? 0)
            && BuyerSessionShowroom::matches($user, $transaction['showroom_id'] ?? 0);
    }

    public static function ensureCanCreate(array $user, int $buyerUserId): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        if (($user['role'] ?? null) === 'buyer' && (int) $user['id'] === $buyerUserId) {
            return;
        }

        throw new ForbiddenException('Akses transaksi tidak diizinkan.');
    }

    public static function ensureCanView(array $user, array $transaction): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        if (self::isBuyerOf($user, $transaction)) {
            return;
        }

        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return;
        }

        throw new ForbiddenException('Akses transaksi tidak diizinkan.');
    }

    public static function ensureCanUpdateStatus(array $user, array $transaction, string $targetStatus): void
    {
        if ($targetStatus === 'completed') {
            throw new ForbiddenException('Transaksi selesai lewat langkah "Unit sudah diserahkan" oleh showroom.');
        }

        self::ensureCanManageStatus($user, $transaction);
    }

    public static function ensureCanManageStatus(array $user, array $transaction): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return;
        }

        throw new ForbiddenException('Akses update status transaksi tidak diizinkan.');
    }

    public static function ensureCanManageFulfillmentChecklist(array $user, array $transaction): void
    {
        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return;
        }

        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        throw new ForbiddenException('Hanya seller yang dapat memperbarui checklist transaksi.');
    }

    /**
     * Retur adalah keputusan showroom pemilik transaksi. Admin platform ikut
     * diizinkan untuk kebutuhan penanganan sengketa.
     */
    public static function ensureCanReturn(array $user, array $transaction): void
    {
        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return;
        }

        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        throw new ForbiddenException('Hanya showroom pemilik transaksi yang dapat melakukan retur.');
    }

    /**
     * Pelunasan dan serah terima unit dicatat showroom pemilik transaksi
     * (pemilik atau staf cabangnya). Admin ikut diizinkan untuk penanganan
     * sengketa, sama seperti retur.
     */
    public static function ensureCanRecordCompletion(array $user, array $transaction): void
    {
        if (! self::isShowroomSideOf($user, $transaction)) {
            throw new ForbiddenException('Hanya showroom pemilik transaksi yang dapat mencatat pelunasan.');
        }
    }

    public static function ensureCanMarkDelivered(array $user, array $transaction): void
    {
        if (! self::isShowroomSideOf($user, $transaction)) {
            throw new ForbiddenException('Hanya showroom pemilik transaksi yang dapat menandai unit sudah diserahkan.');
        }
    }

    private static function isShowroomSideOf(array $user, array $transaction): bool
    {
        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return true;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return true;
        }

        return in_array(($user['role'] ?? null), ['admin', 'super_admin'], true);
    }

    public static function ensureCanCompletePayment(array $user, array $transaction): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        if (self::isBuyerOf($user, $transaction)) {
            return;
        }

        throw new ForbiddenException('Akses pelunasan transaksi tidak diizinkan.');
    }

    public static function ensureCanSubmitManualTransferProof(array $user, array $transaction): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        if (self::isBuyerOf($user, $transaction)) {
            return;
        }

        throw new ForbiddenException('Hanya buyer pemilik transaksi yang dapat mengunggah bukti transfer.');
    }

    /**
     * Konfirmasi transfer manual adalah keputusan showroom pemilik transaksi
     * -- rekeningnya rekening mereka, mereka yang tahu mutasinya. Admin ikut
     * diizinkan sebagai jaring pengaman, sama seperti retur transaksi.
     */
    public static function ensureCanConfirmManualTransfer(array $user, array $transaction): void
    {
        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return;
        }

        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        throw new ForbiddenException('Hanya showroom pemilik transaksi yang dapat mengonfirmasi transfer manual.');
    }

    public static function ensureCanCancel(array $user, array $transaction): void
    {
        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        if (self::isBuyerOf($user, $transaction)) {
            return;
        }

        if (($user['role'] ?? null) === 'seller' && (int) $user['id'] === (int) $transaction['seller_user_id']) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) ($transaction['showroom_id'] ?? 0))) {
            return;
        }

        throw new ForbiddenException('Akses pembatalan transaksi tidak diizinkan.');
    }
}
