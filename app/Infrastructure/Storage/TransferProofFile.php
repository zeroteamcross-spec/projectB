<?php

declare(strict_types=1);

namespace App\Infrastructure\Storage;

use App\Core\Exceptions\NotFoundException;
use App\Core\Response;

/**
 * Foto/PDF bukti transfer. Bukan berkas publik: pemanggil wajib memeriksa hak
 * akses dulu, baru meminta isinya di sini.
 */
final class TransferProofFile
{
    private const EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'application/pdf' => 'pdf',
    ];

    public static function read(
        StorageServiceInterface $storage,
        ?string $path,
        string $name,
        string $missingMessage = 'Bukti transfer tidak ditemukan.'
    ): array
    {
        $path = trim((string) $path);
        $body = $path !== '' ? $storage->read($path) : null;
        $contentType = $body !== null ? (string) (new \finfo(FILEINFO_MIME_TYPE))->buffer($body) : '';

        if (! isset(self::EXTENSIONS[$contentType])) {
            throw new NotFoundException($missingMessage);
        }

        return [
            'body' => $body,
            'content_type' => $contentType,
            'filename' => $name . '.' . self::EXTENSIONS[$contentType],
        ];
    }

    public static function response(array $file): Response
    {
        return new Response($file['body'], 200, [
            'Content-Type' => $file['content_type'],
            'Content-Disposition' => 'inline; filename="' . $file['filename'] . '"',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
