<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Validation\BankAccountInput;
use App\Core\Validation\FormRequest;

/**
 * Formulir Daftar Marketing (publik, multipart): data diri, rekening komisi
 * (wajib, tugas 085), kata sandi, token verifikasi email dari tombol
 * "Verifikasi", persetujuan pemakaian data, dan foto KTP.
 */
class SubmitAffiliateApplicationRequest extends FormRequest
{
    private const KTP_MAX_BYTES = 5242880;

    private const KTP_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    protected function rules(): array
    {
        return [
            'showroom_slug' => 'required|string|max:80',
            'name' => 'required|string|min:2|max:200',
            'address' => 'required|string|min:5|max:255',
            'phone_number' => 'required|string|max:25|phone',
            'email' => 'required|email|max:100',
            'password' => 'required|string|min:6|max:255',
            'email_verification_token' => 'required|string|max:128',
        ];
    }

    protected function data(): array
    {
        $input = $this->request->input();
        foreach (['showroom_slug', 'name', 'address', 'phone_number', 'email'] as $field) {
            if (isset($input[$field]) && is_string($input[$field])) {
                $input[$field] = trim($input[$field]);
            }
        }
        if (isset($input['email']) && is_string($input['email'])) {
            $input['email'] = strtolower($input['email']);
        }
        $input['ktp'] = $this->request->file('ktp');

        return $input;
    }

    protected function after(array $data, array &$errors): void
    {
        // Bentuk isian rekening; bank dari Master Bank diperiksa di service.
        [, $bankErrors] = BankAccountInput::check($data, null, null, true);
        $errors += $bankErrors;

        if (! in_array($data['consent'] ?? null, [true, 1, '1', 'true', 'on'], true)) {
            $errors['consent'] = 'Centang persetujuan pemakaian data untuk melanjutkan.';
        }

        if (isset($data['email_verification_token']) && ! isset($errors['email_verification_token'])
            && trim((string) $data['email_verification_token']) === '') {
            $errors['email'] = 'Verifikasi email dulu dengan tombol "Verifikasi".';
        }
        if (isset($errors['email_verification_token'])) {
            unset($errors['email_verification_token']);
            $errors['email'] ??= 'Verifikasi email dulu dengan tombol "Verifikasi".';
        }

        $file = $data['ktp'] ?? null;
        if (! is_array($file)) {
            $errors['ktp'] = 'Foto KTP wajib diunggah.';
        } elseif (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            $errors['ktp'] = in_array($file['error'] ?? null, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)
                ? 'Foto KTP maksimal 5 MB.'
                : 'Foto KTP gagal diunggah. Coba lagi.';
        } else {
            $size = (int) ($file['size'] ?? 0);
            $mime = self::detectMimeType($file);
            if ($size < 1) {
                $errors['ktp'] = 'Foto KTP kosong. Pilih foto lain.';
            } elseif ($size > self::KTP_MAX_BYTES) {
                $errors['ktp'] = 'Foto KTP maksimal 5 MB.';
            } elseif (! in_array($mime, self::KTP_MIME_TYPES, true)) {
                $errors['ktp'] = 'Foto KTP harus berupa gambar JPG, PNG, atau WebP.';
            }
        }
    }

    public static function detectMimeType(array $file): string
    {
        $path = (string) ($file['tmp_name'] ?? '');
        if ($path === '' || ! is_file($path)) {
            return '';
        }
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);

        return is_string($mime) ? $mime : '';
    }
}
