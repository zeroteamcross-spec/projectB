<?php

declare(strict_types=1);

namespace App\Modules\Auth\Requests;

use App\Core\Validation\FormRequest;

/** POST /api/auth/register/email-verification/send: minta kode verifikasi email pendaftaran. */
class RegistrationEmailCodeSendRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'email' => 'required|email|max:100',
        ];
    }
}
