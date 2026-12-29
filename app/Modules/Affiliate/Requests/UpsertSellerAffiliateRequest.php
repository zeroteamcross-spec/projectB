<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Validation\BankAccountInput;
use App\Core\Validation\FormRequest;

class UpsertSellerAffiliateRequest extends FormRequest
{
    protected function rules(): array
    {
        $isCreate = $this->request->method() === 'POST';

        return [
            'name' => 'required|string|min:2|max:200',
            'email' => 'required|email|max:100',
            'phone_number' => 'required|string|max:25|phone',
            'referral_code' => 'required|string|min:1|max:50',
            'status' => 'required|string|in:active,inactive',
            'password' => ($isCreate ? 'required' : 'nullable') . '|string|min:6|max:255',
            'password_confirmation' => ($isCreate ? 'required' : 'nullable') . '|string|max:255',
            // Rekening komisi (tugas 085): opsional; bila salah satu diisi,
            // ketiganya wajib. Tidak bisa dikosongkan diperiksa di service.
            'bank_type' => 'nullable|string|max:100',
            'bank_account_number' => 'nullable|string|max:50',
            'bank_account_name' => 'nullable|string|max:225',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (isset($data['referral_code']) && ! preg_match('/^[A-Z0-9_-]+$/i', (string) $data['referral_code'])) {
            $errors['referral_code'] = 'Kode referral hanya boleh berisi huruf, angka, garis bawah, dan tanda hubung.';
        }

        [, $bankErrors] = BankAccountInput::check($data, null, null, false);
        $errors += $bankErrors;

        $password = (string) ($data['password'] ?? '');
        $confirmation = (string) ($data['password_confirmation'] ?? '');

        if ($password !== '' && $password !== $confirmation) {
            $errors['password_confirmation'] = 'Konfirmasi password tidak sama.';
        }
    }
}
