<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Pendaftaran showroom dianggap selesai kalau akun pemiliknya sudah disetujui
 * dan showroomnya sudah pernah membayar paket (status sekarang lunas, pernah
 * dikonfirmasi Admin, atau punya riwayat pembayaran lunas -- lihat
 * ShowroomRepository::ownerHasPaidOnce()).
 *
 * Selama belum selesai, pemilik boleh login, tetapi hanya untuk menyelesaikan
 * pendaftaran di halaman Daftar Showroom: dasbor dan semua data showroom
 * ditolak server (AuthenticatedUserMiddleware). Showroom yang sudah pernah
 * membayar lalu jatuh tempo atau ganti paket tetap dianggap selesai.
 */
final class SellerRegistration
{
    public const INCOMPLETE_MESSAGE = 'Pendaftaran showroom Anda belum selesai. Selesaikan pembayaran paket di halaman Daftar Showroom untuk membuka dasbor.';

    /**
     * Permintaan yang dibutuhkan untuk menyelesaikan pendaftaran: membaca dan
     * mengubah data showroom sendiri (termasuk memilih paket), membayar lewat
     * Virtual Account atau bukti transfer, melihat riwayat/bukti bayarnya,
     * membaca akunnya sendiri, dan keluar.
     *
     * @var array<int, array{0: string, 1: string}>
     */
    private const ALLOWED_WHILE_INCOMPLETE = [
        ['GET', '#^/api/showrooms/me$#'],
        ['PATCH', '#^/api/showrooms/me$#'],
        ['POST', '#^/api/showrooms/me/subscription/(proof|midtrans/charge)$#'],
        ['GET', '#^/api/showrooms/me/subscription/history$#'],
        ['GET', '#^/api/showrooms/mine$#'],
        ['GET', '#^/api/showrooms/\d+/mine$#'],
        ['PATCH', '#^/api/showrooms/\d+/mine$#'],
        ['POST', '#^/api/showrooms/\d+/mine/subscription/(proof|midtrans/charge)$#'],
        ['GET', '#^/api/showrooms/\d+/mine/subscription/history$#'],
        ['GET', '#^/api/showrooms/\d+/subscription/proof$#'],
        ['GET', '#^/api/showrooms/\d+/subscription/history/\d+/proof$#'],
        ['GET', '#^/api/users/me$#'],
        ['POST', '#^/api/profile/logout$#'],
    ];

    public static function isComplete(array $user, bool $hasPaidOnce): bool
    {
        return (int) ($user['is_approved'] ?? 0) === 1 && $hasPaidOnce;
    }

    public static function allowsIncompleteRequest(string $method, string $path): bool
    {
        $method = strtoupper($method);
        $path = '/' . ltrim((string) (parse_url($path, PHP_URL_PATH) ?? ''), '/');
        $path = $path !== '/' ? rtrim($path, '/') : $path;

        foreach (self::ALLOWED_WHILE_INCOMPLETE as [$allowedMethod, $pattern]) {
            if ($allowedMethod === $method && preg_match($pattern, $path) === 1) {
                return true;
            }
        }

        return false;
    }
}
