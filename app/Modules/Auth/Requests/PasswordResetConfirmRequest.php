<?php

declare(strict_types=1);

namespace App\Modules\Auth\Requests;

use App\Core\Validation\FormRequest;

/**
 * POST /api/auth/password-reset/confirm: kode dari email ditukar dengan
 * password baru. Panjang password mengikuti pendaftaran showroom
 * (RegisterRequest: 6-255 karakter).
 */
class PasswordResetConfirmRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'email' => 'required|email|max:100',
            'code' => 'required|string|max:20',
            'new_password' => 'required|string|min:6|max:255',
            'new_password_confirmation' => 'required|string|max:255',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (isset($errors['new_password']) || isset($errors['new_password_confirmation'])) {
            return;
        }

        if (($data['new_password'] ?? null) !== ($data['new_password_confirmation'] ?? null)) {
            $errors['new_password_confirmation'] = 'Konfirmasi password baru tidak sama.';
        }
    }
}
