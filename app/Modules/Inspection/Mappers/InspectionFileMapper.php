<?php

declare(strict_types=1);

namespace App\Modules\Inspection\Mappers;

class InspectionFileMapper
{
    /**
     * @param bool $forOwner true = showroom/admin (ikut nama file asli dan
     *                       pengunggah); false = pembeli
     */
    public static function toArray(array $file, bool $forOwner = true): array
    {
        $mime = (string) ($file['mime_type'] ?? '');
        $mapped = [
            'id' => (int) $file['id'],
            'car_id' => (int) $file['car_id'],
            'file_path' => (string) $file['file_path'],
            'mime_type' => $mime,
            'kind' => $mime === 'application/pdf' ? 'pdf' : 'image',
            'file_size' => (int) ($file['file_size'] ?? 0),
            'sort_order' => (int) ($file['sort_order'] ?? 0),
            'created_at' => $file['created_at'] ?? null,
        ];

        if ($forOwner) {
            $mapped['original_name'] = $file['original_name'] ?? null;
            $mapped['user_id'] = (int) ($file['user_id'] ?? 0);
        }

        return $mapped;
    }

    public static function many(array $files, bool $forOwner = true): array
    {
        return array_map(static fn (array $file): array => self::toArray($file, $forOwner), $files);
    }
}
