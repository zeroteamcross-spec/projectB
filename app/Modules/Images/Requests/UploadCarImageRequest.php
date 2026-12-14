<?php

declare(strict_types=1);

namespace App\Modules\Images\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

class UploadCarImageRequest
{
    private const MAX_SIZE_BYTES = 5242880;

    private const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ];

    private Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function validate(): array
    {
        $errors = [];
        $file = $this->request->file('image');

        if (! is_array($file)) {
            $errors['image'] = 'Foto wajib diunggah.';
        } elseif (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            $errors['image'] = 'Foto gagal diunggah. Silakan coba lagi.';
        } else {
            $size = (int) ($file['size'] ?? 0);

            if ($size < 1) {
                $errors['image'] = 'File foto kosong.';
            }

            if ($size > self::MAX_SIZE_BYTES) {
                $errors['image'] = 'Ukuran foto maksimal 5 MB.';
            }

            $mimeType = $this->detectMimeType($file);

            if (! in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
                $errors['mime_type'] = 'Foto harus berupa jpeg, png, atau webp.';
            }
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return [
            'image' => $file,
            'mime_type' => $this->detectMimeType($file),
            'is_cover' => $this->toBoolean($this->request->input('is_cover', false)),
        ];
    }

    private function detectMimeType(array $file): string
    {
        if (isset($file['tmp_name']) && is_file((string) $file['tmp_name'])) {
            $mimeType = mime_content_type((string) $file['tmp_name']);

            if (is_string($mimeType) && $mimeType !== '') {
                return $mimeType;
            }
        }

        return (string) ($file['type'] ?? '');
    }

    private function toBoolean($value): bool
    {
        if (is_bool($value)) {
            return $value;
        }

        return in_array($value, [1, '1', 'true', 'yes', 'on'], true);
    }
}
