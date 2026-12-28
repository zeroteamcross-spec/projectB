<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Validation\FormRequest;

class AffiliateSalesReportRequest extends FormRequest
{
    protected function data(): array
    {
        return $this->request->query();
    }

    protected function rules(): array
    {
        return [
            'period' => 'nullable|string|in:this_month,last_month,last_30_days,this_year,all',
            'affiliate_id' => 'nullable|integer|min_value:1',
        ];
    }
}
