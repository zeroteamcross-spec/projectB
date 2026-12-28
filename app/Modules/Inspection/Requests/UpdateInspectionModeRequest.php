<?php

declare(strict_types=1);

namespace App\Modules\Inspection\Requests;

use App\Core\Validation\FormRequest;

class UpdateInspectionModeRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'inspection_mode' => 'required|string|in:input,upload',
        ];
    }
}
