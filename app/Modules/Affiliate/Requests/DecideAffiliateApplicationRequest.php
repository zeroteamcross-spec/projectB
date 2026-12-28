<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Validation\FormRequest;

/**
 * Keputusan pemilik showroom atas pendaftar Marketing. Setujui membawa URL
 * marketing yang dipakai (referral_code); Tolak boleh membawa alasan.
 */
class DecideAffiliateApplicationRequest extends FormRequest
{
    protected function rules(): array
    {
        return str_ends_with((string) $this->request->path(), '/approve')
            ? ['referral_code' => 'required|string|min:1|max:50']
            : ['reason' => 'nullable|string|max:255'];
    }

    protected function data(): array
    {
        $input = $this->request->input();
        foreach (['referral_code', 'reason'] as $field) {
            if (isset($input[$field]) && is_string($input[$field])) {
                $input[$field] = trim($input[$field]);
            }
        }

        return $input;
    }

    protected function after(array $data, array &$errors): void
    {
        if (isset($data['referral_code']) && $data['referral_code'] !== '' && ! preg_match('/^[A-Z0-9_-]+$/i', (string) $data['referral_code'])) {
            $errors['referral_code'] = 'URL marketing hanya boleh berisi huruf, angka, garis bawah, dan tanda hubung.';
        }
        if (isset($data['reason']) && is_string($data['reason']) && mb_strlen($data['reason']) > 255) {
            $errors['reason'] = 'Alasan maksimal 255 karakter.';
        }
    }
}
