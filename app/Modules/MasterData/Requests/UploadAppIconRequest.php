<?php

declare(strict_types=1);

namespace App\Modules\MasterData\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

class UploadAppIconRequest
{
    private const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/svg+xml',
    ];

    private Request $request;

    // Dipakai untuk logo (field "icon") dan favicon (field "favicon") di
    // Konfigurasi WEB: aturannya sama, hanya nama field dan pesannya beda.
    private string $field;

    private string $label;

    public function __construct(Request $request, string $field = 'icon', string $label = 'Icon aplikasi')
    {
        $this->request = $request;
        $this->field = $field;
        $this->label = $label;
    }

    public function validate(): array
    {
        $errors = [];
        $file = $this->request->file($this->field);
        $mimeType = '';

        if (! is_array($file)) {
            $errors[$this->field] = $this->label . ' wajib diupload.';
        } elseif (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            $errors[$this->field] = 'Upload ' . strtolower($this->label) . ' gagal.';
        } else {
            $size = (int) ($file['size'] ?? 0);
            if ($size <= 0) {
                $errors[$this->field] = 'File ' . strtolower($this->label) . ' kosong.';
            } elseif ($size > 2 * 1024 * 1024) {
                $errors[$this->field] = 'File ' . strtolower($this->label) . ' maksimal 2 MB.';
            }

            $extension = strtolower(pathinfo((string) ($file['name'] ?? ''), PATHINFO_EXTENSION));
            $mimeType = mime_content_type((string) ($file['tmp_name'] ?? '')) ?: '';
            $svg = file_get_contents((string) ($file['tmp_name'] ?? '')) ?: '';
            $isSvg = $extension === 'svg'
                || $mimeType === 'image/svg+xml'
                || ($svg !== '' && stripos($svg, '<svg') !== false);
            if ($isSvg) {
                $svg = $svg !== '' ? $svg : (file_get_contents((string) ($file['tmp_name'] ?? '')) ?: '');
                if (! $this->isSafeSvg($svg)) {
                    $errors[$this->field] = 'SVG ' . strtolower($this->label) . ' tidak valid atau mengandung konten tidak aman.';
                }
                $mimeType = 'image/svg+xml';
            } elseif (! in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
                $errors['mime_type'] = $this->label . ' harus berupa jpeg, png, webp, atau svg.';
            }

            if (! $isSvg) {
                $sizeInfo = @getimagesize((string) ($file['tmp_name'] ?? ''));
                if (! is_array($sizeInfo)) {
                    $errors[$this->field] = 'File ' . strtolower($this->label) . ' bukan gambar valid.';
                } elseif ((int) $sizeInfo[0] < 64 || (int) $sizeInfo[1] < 64) {
                    $errors['dimensions'] = 'Dimensi ' . strtolower($this->label) . ' minimal 64x64 px.';
                }
            }
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return [
            'icon' => $file,
            'mime_type' => $mimeType,
        ];
    }

    private function isSafeSvg(string $svg): bool
    {
        $content = trim($svg);
        $lower = strtolower($content);

        if ($content === '' || strpos($lower, '<svg') === false) {
            return false;
        }

        $blockedPatterns = [
            '/<\s*script\b/i',
            '/<\s*foreignobject\b/i',
            '/\son[a-z]+\s*=/i',
            '/javascript\s*:/i',
            '/data\s*:\s*text\/html/i',
            '/<\s*iframe\b/i',
            '/<\s*object\b/i',
            '/<\s*embed\b/i',
            '/<!entity/i',
        ];

        foreach ($blockedPatterns as $pattern) {
            if (preg_match($pattern, $content)) {
                return false;
            }
        }

        return true;
    }
}
