<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Requests;

use App\Core\Validation\FormRequest;

/** Scan barcode / ketik kode cadangan Visit (pemilik atau staf showroom). */
class CheckInDealerVisitRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'code' => 'required|string|max:40',
        ];
    }
}
