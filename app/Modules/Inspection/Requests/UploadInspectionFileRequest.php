<?php

declare(strict_types=1);

namespace App\Modules\Inspection\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

/**
 * Satu file inspeksi versi upload (multipart, field "file"): gambar JPG, PNG,
 * WebP, atau PDF, paling besar 10 MB. Jenis file dibaca dari isinya, bukan
 * dari nama atau keterangan peramban.
 */
class UploadInspectionFileRequest
{
    public const MAX_SIZE_BYTES = 10485760;

    public const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
    ];

    private Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function validate(): array
    {
        $file = $this->request->file('file');

        if (! is_array($file)) {
            throw new ValidationException(['file' => 'File inspeksi wajib diunggah.']);
        }

        $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
            throw new ValidationException(['file' => 'Ukuran file maksimal 10 MB.']);
        }
        if ($error !== UPLOAD_ERR_OK) {
            throw new ValidationException(['file' => 'File gagal diunggah. Silakan coba lagi.']);
        }

        $size = (int) ($file['size'] ?? 0);
        if ($size < 1) {
            throw new ValidationException(['file' => 'File kosong.']);
        }
        if ($size > self::MAX_SIZE_BYTES) {
            throw new ValidationException(['file' => 'Ukuran file maksimal 10 MB.']);
        }

        $mimeType = $this->detectMimeType($file);
        if (! in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            throw new ValidationException(['file' => 'File harus berupa gambar JPG, PNG, WebP, atau PDF.']);
        }

        return [
            'file' => $file,
            'mime_type' => $mimeType,
            'original_name' => self::cleanName((string) ($file['name'] ?? '')),
        ];
    }

    private function detectMimeType(array $file): string
    {
        $path = (string) ($file['tmp_name'] ?? '');
        if ($path === '' || ! is_file($path)) {
            return '';
        }

        $mimeType = (new \finfo(FILEINFO_MIME_TYPE))->file($path);

        return is_string($mimeType) ? $mimeType : '';
    }

    /** Nama file asli untuk daftar file showroom: tanpa folder dan karakter kendali. */
    private static function cleanName(string $name): ?string
    {
        $name = basename(str_replace('\\', '/', $name));
        $name = trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $name));
        if ($name === '') {
            return null;
        }

        return function_exists('mb_substr') ? mb_substr($name, 0, 120) : substr($name, 0, 120);
    }
}
