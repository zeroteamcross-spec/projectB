<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Requests;

use App\Core\Validation\FormRequest;

/**
 * POST /api/showrooms/me/addons/payments/midtrans/charge: bayar add-on lewat
 * Virtual Account (bank) atau QRIS (bank "qris"). Harganya dihitung server.
 */
class AddonMidtransChargeRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'addon_option_id' => 'required|string|max:64',
            'bank' => 'required|string|in:bca,bni,bri,mandiri,qris',
        ];
    }
}
