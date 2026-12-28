<?php

declare(strict_types=1);

namespace App\Modules\Inspection\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Images\Services\CarPhotoVariantService;
use App\Modules\Inspection\Mappers\InspectionFileMapper;
use App\Modules\Inspection\Policies\InspectionPolicy;
use App\Modules\Inspection\Repositories\InspectionFileRepository;
use App\Modules\Inspection\Repositories\InspectionRepository;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use Throwable;

/**
 * Upload Inspeksi (2026-12-28): showroom memilih versi inspeksi, input
 * (checklist Master Inspeksi) atau upload (gambar/PDF per mobil).
 *
 * - Paling banyak MAX_FILES file per mobil, 10 MB per file
 *   (UploadInspectionFileRequest). Gambar disimpan sebagai WebP, PDF apa
 *   adanya. Nama berkas tersimpan selalu mengikuti jenis isinya.
 * - File langsung terlihat pembeli selama iklan mobilnya tayang, showroomnya
 *   aktif, dan showroomnya memakai versi upload.
 * - Yang boleh mengunggah dan menghapus sama dengan yang boleh mengisi
 *   inspeksi: pemilik mobil, staf cabangnya, admin. Versi inspeksi hanya
 *   diubah pemilik showroom.
 */
class InspectionFileService
{
    public const MAX_FILES = 10;

    private const EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'application/pdf' => 'pdf',
    ];

    private InspectionRepository $inspections;

    private InspectionFileRepository $files;

    private StorageServiceInterface $storage;

    private ShowroomRepository $showrooms;

    private CarPhotoVariantService $variants;

    public function __construct(
        InspectionRepository $inspections,
        InspectionFileRepository $files,
        StorageServiceInterface $storage,
        ShowroomRepository $showrooms,
        ?CarPhotoVariantService $variants = null
    ) {
        $this->inspections = $inspections;
        $this->files = $files;
        $this->storage = $storage;
        $this->showrooms = $showrooms;
        $this->variants = $variants ?? new CarPhotoVariantService();
    }

    /** GET /api/cars/{car_id}/inspection-files: versi inspeksi showroom mobil ini + filenya. */
    public function listForCar(int $carId, ?array $user): array
    {
        $car = $this->requireCar($carId);
        $mode = $this->files->modeForShowroom((int) ($car['showroom_id'] ?? 0));

        if ($user !== null && $this->canManage($user, $car)) {
            return [
                'inspection_mode' => $mode,
                'files' => InspectionFileMapper::many($this->files->listByCar($carId), true),
            ];
        }

        if (($car['listing_status'] ?? null) !== 'published' || ! $this->showroomIsActive($car)) {
            throw new ForbiddenException('Akses inspeksi mobil tidak diizinkan.');
        }

        return [
            'inspection_mode' => $mode,
            'files' => $mode === 'upload' ? InspectionFileMapper::many($this->files->listByCar($carId), false) : [],
        ];
    }

    public function upload(int $carId, array $user, array $payload): array
    {
        $car = $this->requireCar($carId);
        InspectionPolicy::ensureCanManage($user, $car);

        if ($this->files->countByCar($carId) >= self::MAX_FILES) {
            throw new ValidationException([
                'file' => 'Paling banyak ' . self::MAX_FILES . ' file inspeksi per mobil. Hapus file lama dulu.',
            ]);
        }

        $file = $payload['file'];
        $mimeType = (string) $payload['mime_type'];
        if ($mimeType !== 'application/pdf') {
            $converted = WebpUpload::convert($file, $mimeType);
            $file = $converted['file'];
            $mimeType = (string) ($converted['mime_type'] ?? $mimeType);
        }

        $extension = self::EXTENSIONS[$mimeType] ?? null;
        if ($extension === null) {
            throw new ValidationException(['file' => 'File harus berupa gambar JPG, PNG, WebP, atau PDF.']);
        }
        // Ekstensi berkas tersimpan dari jenis isinya, bukan dari nama kiriman.
        $file['name'] = 'inspeksi.' . $extension;
        $size = (int) ($file['size'] ?? 0);

        $stored = $this->storage->storeUploadedFile($file, 'inspections/cars/' . $carId);

        try {
            $fileId = $this->files->create([
                'car_id' => $carId,
                'user_id' => (int) $user['id'],
                'file_path' => $stored['file_path'],
                'original_name' => $payload['original_name'] ?? null,
                'file_size' => max(0, $size),
                'mime_type' => $mimeType,
                'sort_order' => $this->files->nextSortOrder($carId),
                'created_at' => date('Y-m-d H:i:s'),
            ]);
        } catch (Throwable $exception) {
            $this->storage->delete($stored['file_path']);
            throw $exception;
        }

        $row = $this->files->find($fileId);
        if (! $row) {
            throw new NotFoundException('File inspeksi tidak ditemukan.');
        }

        return InspectionFileMapper::toArray($row, true);
    }

    public function delete(int $carId, int $fileId, array $user): array
    {
        $car = $this->requireCar($carId);
        InspectionPolicy::ensureCanManage($user, $car);

        $file = $this->files->find($fileId);
        if (! $file || (int) $file['car_id'] !== $carId) {
            throw new NotFoundException('File inspeksi tidak ditemukan.');
        }

        $this->files->delete($fileId);
        $this->forgetFile((string) $file['file_path']);

        return ['id' => $fileId, 'car_id' => $carId];
    }

    /** PATCH /api/showrooms/{showroom_id}/mine/inspection-mode: hanya pemilik showroom itu. */
    public function updateMode(int $showroomId, array $user, string $mode): array
    {
        $showroom = $this->showrooms->findById($showroomId);
        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        if (($user['role'] ?? null) !== 'seller') {
            throw new ForbiddenException('Hanya pemilik showroom yang dapat mengubah versi inspeksi.');
        }
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        $mode = InspectionFileRepository::normalizeMode($mode);
        $this->files->updateMode($showroomId, $mode);

        return ['showroom_id' => $showroomId, 'inspection_mode' => $mode];
    }

    private function canManage(array $user, array $car): bool
    {
        try {
            InspectionPolicy::ensureCanManage($user, $car);
        } catch (ForbiddenException $exception) {
            return false;
        }

        return true;
    }

    /** Sama dengan detail mobil: mobil showroom yang dinonaktifkan admin tidak ditawarkan. */
    private function showroomIsActive(array $car): bool
    {
        $showroomId = (int) ($car['showroom_id'] ?? 0);
        if ($showroomId <= 0) {
            return true;
        }

        $showroom = $this->showrooms->findById($showroomId);

        return $showroom !== null && (int) ($showroom['is_active'] ?? 1) === 1;
    }

    private function forgetFile(string $filePath): void
    {
        if ($filePath === '') {
            return;
        }

        try {
            $this->storage->delete($filePath);
            $this->variants->forget($filePath);
        } catch (Throwable $exception) {
            // Barisnya sudah terhapus; berkas yang tertinggal tidak menggagalkannya.
        }
    }

    private function requireCar(int $carId): array
    {
        $car = $this->inspections->carOwner($carId);

        if (! $car) {
            throw new NotFoundException('Mobil tidak ditemukan.');
        }

        return $car;
    }
}
