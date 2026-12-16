<?php

declare(strict_types=1);

namespace App\Modules\Auth\Requests;

use App\Core\Validation\FormRequest;

/** POST /api/auth/password-reset/request: minta kode lupa password. */
class PasswordResetCodeRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'email' => 'required|email|max:100',
        ];
    }
}
