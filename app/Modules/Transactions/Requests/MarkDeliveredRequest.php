<?php

declare(strict_types=1);

namespace App\Modules\Transactions\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

/**
 * Showroom menandai unit sudah diserahkan ke pembeli: tanggal serah terima,
 * catatan, dan foto serah terima (opsional, JPG/PNG/WebP maksimal 10 MB).
 */
class MarkDeliveredRequest
{
    public const MAX_PHOTO_BYTES = 10485760;

    private const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    private Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function validate(): array
    {
        $errors = [];
        $deliveredAt = trim((string) $this->request->input('delivered_at', ''));
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $deliveredAt) !== 1) {
            $errors['delivered_at'] = 'Tanggal serah terima harus berformat YYYY-MM-DD.';
        }

        $note = trim((string) $this->request->input('delivery_note', ''));
        if (mb_strlen($note) > 500) {
            $errors['delivery_note'] = 'Catatan serah terima maksimal 500 karakter.';
        }

        $photo = $this->request->file('photo');
        $mimeType = null;
        if (is_array($photo) && ($photo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $error = (int) ($photo['error'] ?? UPLOAD_ERR_NO_FILE);
            $size = (int) ($photo['size'] ?? 0);
            if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $size > self::MAX_PHOTO_BYTES) {
                $errors['photo'] = 'Foto serah terima maksimal 10 MB.';
            } elseif ($error !== UPLOAD_ERR_OK || ! is_file((string) ($photo['tmp_name'] ?? ''))) {
                $errors['photo'] = 'Foto serah terima gagal diunggah. Coba lagi.';
            } elseif ($size < 1) {
                $errors['photo'] = 'Foto serah terima kosong.';
            } else {
                $mimeType = (string) (new \finfo(FILEINFO_MIME_TYPE))->file((string) $photo['tmp_name']);
                if (! in_array($mimeType, self::PHOTO_TYPES, true)) {
                    $errors['photo'] = 'Foto serah terima harus berupa gambar JPG, PNG, atau WebP.';
                }
            }
        } else {
            $photo = null;
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return [
            'delivered_at' => $deliveredAt,
            'delivery_note' => $note,
            'photo' => $photo,
            'photo_mime_type' => $mimeType,
        ];
    }
}
