<?php

declare(strict_types=1);

namespace App\Modules\MasterData\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

/**
 * Gambar meta halaman utama (menu Meta, Konfigurasi WEB): foto atau gambar
 * yang tampil saat carlynk.id/ dibagikan. Tanpa SVG, karena aplikasi chat
 * tidak menampilkan SVG sebagai gambar pratinjau. Ukuran minimal setengah
 * ukuran hasil (1200 x 630) supaya tidak terlalu pecah saat diperbesar.
 */
class UploadAppShareImageRequest
{
    private const FIELD = 'image';

    private const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ];

    private const MAX_BYTES = 5 * 1024 * 1024;

    private const MIN_WIDTH = 600;

    private const MIN_HEIGHT = 315;

    private Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    /**
     * @return array{image: array, mime_type: string}
     */
    public function validate(): array
    {
        $file = $this->request->file(self::FIELD);
        $error = $this->problem($file);
        if ($error !== null) {
            throw new ValidationException([self::FIELD => $error]);
        }

        return [
            'image' => $file,
            'mime_type' => (string) (mime_content_type((string) $file['tmp_name']) ?: ''),
        ];
    }

    private function problem($file): ?string
    {
        if (! is_array($file)) {
            return 'Gambar meta wajib diupload.';
        }
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            return 'Upload gambar meta gagal.';
        }

        $size = (int) ($file['size'] ?? 0);
        if ($size <= 0) {
            return 'File gambar meta kosong.';
        }
        if ($size > self::MAX_BYTES) {
            return 'File gambar meta maksimal 5 MB.';
        }

        $tmp = (string) ($file['tmp_name'] ?? '');
        $mimeType = mime_content_type($tmp) ?: '';
        if (! in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            return 'Gambar meta harus berupa JPG, PNG, atau WebP.';
        }

        $sizeInfo = @getimagesize($tmp);
        if (! is_array($sizeInfo)) {
            return 'File gambar meta bukan gambar yang valid.';
        }
        if ((int) $sizeInfo[0] < self::MIN_WIDTH || (int) $sizeInfo[1] < self::MIN_HEIGHT) {
            return 'Ukuran gambar meta minimal ' . self::MIN_WIDTH . ' x ' . self::MIN_HEIGHT . ' px.';
        }

        return null;
    }
}
