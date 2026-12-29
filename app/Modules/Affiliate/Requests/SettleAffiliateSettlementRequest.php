<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;

/**
 * "Tandai dibayar" settlement komisi Marketing (multipart). Bukti transfer
 * wajib; referensi, metode, dan catatan boleh kosong.
 */
class SettleAffiliateSettlementRequest
{
    private const MAX_SIZE_BYTES = 5242880;

    private const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
    ];

    /** Batas panjang sama dengan kolom affiliate_settlement_batches. */
    private const TEXT_LIMITS = [
        'payment_method' => 80,
        'payment_reference' => 160,
        'payment_note' => 1000,
    ];

    private const TEXT_LABELS = [
        'payment_method' => 'Metode pembayaran',
        'payment_reference' => 'Referensi pembayaran',
        'payment_note' => 'Catatan',
    ];

    private Request $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function validate(): array
    {
        $errors = [];
        $file = $this->request->file('proof');
        $mimeType = '';

        if (! is_array($file)) {
            $errors['proof'] = 'Bukti transfer wajib diunggah.';
        } elseif (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            $errors['proof'] = 'Unggah bukti transfer gagal.';
        } else {
            $size = (int) ($file['size'] ?? 0);

            if ($size < 1) {
                $errors['proof'] = 'Berkas bukti transfer kosong.';
            } elseif ($size > self::MAX_SIZE_BYTES) {
                $errors['proof'] = 'Berkas bukti transfer maksimal 5 MB.';
            }

            $mimeType = $this->detectMimeType($file);

            if (! in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
                $errors['proof'] = 'Bukti transfer harus berupa jpeg, png, webp, atau pdf.';
            }
        }

        $texts = [];
        foreach (self::TEXT_LIMITS as $field => $limit) {
            $value = trim((string) $this->request->input($field, ''));

            if (mb_strlen($value) > $limit) {
                $errors[$field] = self::TEXT_LABELS[$field] . ' maksimal ' . $limit . ' karakter.';
            }

            $texts[$field] = $value !== '' ? $value : null;
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return [
            'proof' => $file,
            'mime_type' => $mimeType,
        ] + $texts;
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
}
