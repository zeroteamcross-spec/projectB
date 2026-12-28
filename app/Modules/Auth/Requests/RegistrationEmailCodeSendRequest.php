<?php

declare(strict_types=1);

namespace App\Modules\Auth\Requests;

use App\Core\Validation\FormRequest;

/**
 * POST /api/auth/register/email-verification/send: minta kode verifikasi
 * email pendaftaran. reuse_valid_code (tombol "Verifikasi"): kode terakhir
 * yang masih berlaku dipakai lagi, tanpa email baru. purpose memilih
 * kata-kata emailnya: showroom (bawaan) atau marketing (Daftar Marketing).
 */
class RegistrationEmailCodeSendRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'email' => 'required|email|max:100',
            'reuse_valid_code' => 'nullable|boolean',
            'purpose' => 'nullable|string|in:showroom,marketing',
        ];
    }
}
