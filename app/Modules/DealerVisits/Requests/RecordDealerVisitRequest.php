<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\DealerVisits\Support\DealerVisitTime;

/**
 * Pemilik showroom mencatat kedatangan pelanggan (multipart):
 * - walkIn = true : pelanggan datang langsung (nama wajib; nomor WA, mobil,
 *                   dan Marketing boleh kosong);
 * - walkIn = false: jadwal pembeli ditandai sudah datang (nama dan nomor
 *                   tetap dari jadwalnya).
 * Keduanya: waktu datang wajib, catatan maks. 500 karakter, foto bukti
 * opsional (JPG/PNG/WebP maks. 10 MB).
 */
class RecordDealerVisitRequest
{
    public const MAX_PHOTO_BYTES = 10485760;

    private const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    private Request $request;

    private bool $walkIn;

    public function __construct(Request $request, bool $walkIn)
    {
        $this->request = $request;
        $this->walkIn = $walkIn;
    }

    public function validate(): array
    {
        $errors = [];
        $result = [];

        $visitedAt = DealerVisitTime::normalize((string) $this->request->input('visited_at', ''));
        if ($visitedAt === null) {
            $errors['visited_at'] = 'Isi tanggal dan jam pelanggan datang.';
        }
        $result['visited_at'] = $visitedAt;

        $note = trim((string) $this->request->input('note', ''));
        if (mb_strlen($note) > 500) {
            $errors['note'] = 'Catatan maksimal 500 karakter.';
        }
        $result['note'] = $note;

        if ($this->walkIn) {
            $name = CustomerContactService::cleanName((string) $this->request->input('customer_name', ''));
            if ($name === '') {
                $errors['customer_name'] = 'Nama pelanggan wajib diisi.';
            } elseif (mb_strlen($name) > 100) {
                $errors['customer_name'] = 'Nama pelanggan maksimal 100 karakter.';
            }
            $phone = trim((string) $this->request->input('customer_phone', ''));
            $digits = preg_replace('/\D+/', '', $phone) ?? '';
            if ($phone !== '' && (strlen($digits) < 9 || strlen($digits) > 15)) {
                $errors['customer_phone'] = 'Nomor WA belum benar (9-15 angka).';
            }
            $result['customer_name'] = $name;
            $result['customer_phone'] = $phone !== '' ? CustomerContactService::normalizePhone($phone) : null;
            $result['car_id'] = self::optionalId($this->request->input('car_id', ''), 'car_id', 'Pilihan mobil tidak valid.', $errors);
            $result['affiliate_id'] = self::optionalId($this->request->input('affiliate_id', ''), 'affiliate_id', 'Pilihan Marketing tidak valid.', $errors);
        }

        $photo = $this->request->file('photo');
        $mimeType = null;
        if (is_array($photo) && ($photo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $error = (int) ($photo['error'] ?? UPLOAD_ERR_NO_FILE);
            $size = (int) ($photo['size'] ?? 0);
            if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $size > self::MAX_PHOTO_BYTES) {
                $errors['photo'] = 'Foto bukti maksimal 10 MB.';
            } elseif ($error !== UPLOAD_ERR_OK || ! is_file((string) ($photo['tmp_name'] ?? ''))) {
                $errors['photo'] = 'Foto bukti gagal diunggah. Coba lagi.';
            } elseif ($size < 1) {
                $errors['photo'] = 'Foto bukti kosong.';
            } else {
                $mimeType = (string) (new \finfo(FILEINFO_MIME_TYPE))->file((string) $photo['tmp_name']);
                if (! in_array($mimeType, self::PHOTO_TYPES, true)) {
                    $errors['photo'] = 'Foto bukti harus berupa gambar JPG, PNG, atau WebP.';
                }
            }
        } else {
            $photo = null;
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return $result + ['photo' => $photo, 'photo_mime_type' => $mimeType];
    }

    private static function optionalId(mixed $value, string $field, string $message, array &$errors): ?int
    {
        $text = trim((string) $value);
        if ($text === '' || $text === '0') {
            return null;
        }
        if (preg_match('/^\d{1,18}$/', $text) !== 1) {
            $errors[$field] = $message;

            return null;
        }

        return (int) $text;
    }
}
