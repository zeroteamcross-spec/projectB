<?php

declare(strict_types=1);

namespace App\Modules\Partners\Requests;

use App\Core\Validation\FormRequest;

/** POST /api/partner/clicks: satu pembukaan link Mitra (carlynk.id/?sub={kode}). */
class RecordPartnerClickRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'referral_code' => 'required|string|min:1|max:50',
            'landing_url' => 'nullable|string|max:2000',
        ];
    }
}
