<?php

declare(strict_types=1);

namespace App\Modules\Auth\Requests;

use App\Core\Validation\FormRequest;

/** POST /api/auth/register/email-verification/confirm: kode dari email ditukar dengan token verifikasi. */
class RegistrationEmailCodeConfirmRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'email' => 'required|email|max:100',
            'code' => 'required|string|max:20',
        ];
    }
}
