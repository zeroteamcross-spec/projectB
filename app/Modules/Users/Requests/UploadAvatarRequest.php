<?php

declare(strict_types=1);

namespace App\Modules\Users\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

/**
 * Validasi upload foto profil: wajib gambar asli (dicek isi file, bukan hanya
 * nama/ekstensi), format jpg/png/webp, maksimal 2 MB.
 */
class UploadAvatarRequest
{
    private const MAX_SIZE_BYTES = 2097152;

    private const MIN_DIMENSION = 64;

    private const MAX_DIMENSION = 6000;

    private const MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    private const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

    private Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function validate(): array
    {
        $file = $this->request->file('avatar');

        if (! is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            throw new ValidationException(['avatar' => 'Pilih foto profil terlebih dahulu.']);
        }

        if (in_array(($file['error'] ?? null), [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
            throw new ValidationException(['avatar' => 'Ukuran foto profil maksimal 2 MB.']);
        }

        if (($file['error'] ?? null) !== UPLOAD_ERR_OK || ! $this->isUploadedFile($file)) {
            throw new ValidationException(['avatar' => 'Upload foto profil gagal. Silakan coba lagi.']);
        }

        $size = (int) ($file['size'] ?? 0);
        if ($size < 1) {
            throw new ValidationException(['avatar' => 'File foto profil kosong.']);
        }

        if ($size > self::MAX_SIZE_BYTES) {
            throw new ValidationException(['avatar' => 'Ukuran foto profil maksimal 2 MB.']);
        }

        $extension = strtolower(pathinfo((string) ($file['name'] ?? ''), PATHINFO_EXTENSION));
        if (! in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            throw new ValidationException(['avatar' => 'Foto profil harus berformat JPG, PNG, atau WEBP.']);
        }

        $mimeType = $this->detectMimeType((string) $file['tmp_name']);
        if (! isset(self::MIME_EXTENSIONS[$mimeType])) {
            throw new ValidationException(['avatar' => 'Foto profil harus berformat JPG, PNG, atau WEBP.']);
        }

        $dimensions = @getimagesize((string) $file['tmp_name']);
        if (! is_array($dimensions) || (int) ($dimensions[0] ?? 0) < 1 || (int) ($dimensions[1] ?? 0) < 1) {
            throw new ValidationException(['avatar' => 'File foto profil tidak bisa dibaca sebagai gambar.']);
        }

        [$width, $height] = [(int) $dimensions[0], (int) $dimensions[1]];
        if ($width < self::MIN_DIMENSION || $height < self::MIN_DIMENSION) {
            throw new ValidationException(['avatar' => 'Foto profil terlalu kecil. Minimal 64 x 64 piksel.']);
        }

        if ($width > self::MAX_DIMENSION || $height > self::MAX_DIMENSION) {
            throw new ValidationException(['avatar' => 'Foto profil terlalu besar. Maksimal 6000 x 6000 piksel.']);
        }

        // Nama file asli tidak dipakai: ekstensi disimpan menurut isi file.
        $file['name'] = 'avatar.' . self::MIME_EXTENSIONS[$mimeType];

        return [
            'avatar' => $file,
            'mime_type' => $mimeType,
        ];
    }

    private function detectMimeType(string $path): string
    {
        if ($path === '' || ! is_file($path)) {
            return '';
        }

        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo === false) {
            return '';
        }

        $mimeType = (string) finfo_file($finfo, $path);
        finfo_close($finfo);

        return strtolower($mimeType);
    }

    /**
     * tmp_name harus benar-benar file sementara hasil upload (atau file uji di
     * lingkungan CLI), bukan path sembarang dari input.
     */
    private function isUploadedFile(array $file): bool
    {
        $tmp = (string) ($file['tmp_name'] ?? '');
        if ($tmp === '' || ! is_file($tmp)) {
            return false;
        }

        return PHP_SAPI === "cli" || is_uploaded_file($tmp);
    }
}
