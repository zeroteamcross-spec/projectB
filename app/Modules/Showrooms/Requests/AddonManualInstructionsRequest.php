<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Requests;

use App\Core\Validation\FormRequest;

/**
 * POST /api/showrooms/me/addons/payments/manual/instructions: pemilik memilih
 * transfer manual untuk satu pilihan add-on; arahan transfernya dikirim ke
 * email. Jumlahnya dihitung server.
 */
class AddonManualInstructionsRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'addon_option_id' => 'required|string|max:64',
        ];
    }
}
