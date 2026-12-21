<?php

declare(strict_types=1);

namespace App\Modules\Users\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Users\Repositories\UserRepository;
use Throwable;

/**
 * Foto profil akun showroom (pemilik dan staf). File lama dihapus setelah
 * foto baru tersimpan, dan hanya file milik user itu sendiri yang boleh
 * dihapus.
 */
class ProfileAvatarService
{
    private const ALLOWED_ROLES = ['seller', 'seller_staff'];

    private UserRepository $users;

    private StorageServiceInterface $storage;

    public function __construct(UserRepository $users, StorageServiceInterface $storage)
    {
        $this->users = $users;
        $this->storage = $storage;
    }

    public function upload(array $user, array $payload): ?string
    {
        $userId = $this->ensureAllowed($user);
        $current = $this->users->findById($userId);
        if (! $current) {
            throw new NotFoundException('User tidak ditemukan.');
        }

        // Foto profil disimpan sebagai .webp (lihat WebpUpload).
        $avatar = WebpUpload::convert($payload['avatar'])['file'];
        $stored = $this->storage->storeUploadedFile($avatar, $this->directory($userId));

        try {
            $this->users->updateAvatar($userId, $stored['file_path']);
        } catch (Throwable $exception) {
            $this->storage->delete($stored['file_path']);
            throw $exception;
        }

        $this->deleteOwnedFile($userId, $current['avatar_url'] ?? null);

        return $stored['file_path'];
    }

    public function remove(array $user): void
    {
        $userId = $this->ensureAllowed($user);
        $current = $this->users->findById($userId);
        if (! $current) {
            throw new NotFoundException('User tidak ditemukan.');
        }

        $this->users->updateAvatar($userId, null);
        $this->deleteOwnedFile($userId, $current['avatar_url'] ?? null);
    }

    private function ensureAllowed(array $user): int
    {
        if (! in_array(($user['role'] ?? null), self::ALLOWED_ROLES, true)) {
            throw new ForbiddenException('Foto profil hanya bisa diatur oleh akun showroom.');
        }

        return (int) $user['id'];
    }

    private function directory(int $userId): string
    {
        return 'users/' . $userId . '/avatar';
    }

    /** Hapus hanya file di folder avatar milik user ini sendiri. */
    private function deleteOwnedFile(int $userId, ?string $path): void
    {
        $path = trim((string) $path);
        $prefix = rtrim((string) config('storage.public_uploads_prefix', '/storage/uploads'), '/') . '/' . $this->directory($userId) . '/';
        if ($path === '' || strpos($path, $prefix) !== 0 || strpos($path, '..') !== false) {
            return;
        }

        try {
            $this->storage->delete($path);
        } catch (Throwable $exception) {
            // File lama yang gagal dihapus tidak boleh menggagalkan ganti foto.
        }
    }
}
