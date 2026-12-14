<?php

declare(strict_types=1);

namespace App\Infrastructure\Storage;

interface StorageServiceInterface
{
    public function storeUploadedFile(array $file, string $directory): array;

    /** Isi berkas, atau null kalau berkasnya tidak ada. */
    public function read(string $relativePath): ?string;

    public function delete(string $relativePath): bool;
}
