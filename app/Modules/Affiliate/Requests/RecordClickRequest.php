<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Validation\FormRequest;

class RecordClickRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'referral_code' => 'required|string|min:1|max:50',
            'landing_url' => 'nullable|string|max:1000',
            // Showroom di tautan marketing: URL marketing unik per showroom.
            'showroom_slug' => 'nullable|string|max:100',
        ];
    }
}
