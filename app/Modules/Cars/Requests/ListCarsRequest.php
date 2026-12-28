<?php

declare(strict_types=1);

namespace App\Modules\Cars\Requests;

use App\Core\Validation\FormRequest;

class ListCarsRequest extends FormRequest
{
    protected function data(): array
    {
        return $this->request->query();
    }

    protected function rules(): array
    {
        return [
            'page' => 'nullable|integer|min_value:1',
            'limit' => 'nullable|integer|min_value:1|max_value:100',
            'listing_status' => 'nullable|string|in:draft,published,reserved,sold,view_sold,archived',
            'seller_user_id' => 'nullable|integer',
            'showroom_id' => 'nullable|integer',
            'brand_name' => 'nullable|string|max:100',
            // Beberapa merek dipisah koma (filter Merek katalog).
            'brand_names' => 'nullable|string|max:1000',
            'model_name' => 'nullable|string|max:100',
            'location_name' => 'nullable|string|max:225',
            'transmission' => 'nullable|string|max:50',
            'document_type' => 'nullable|string|in:new,old',
            'inspection_summary_status' => 'nullable|string|in:not_checked,partial,completed',
            'min_price_cash' => 'nullable|integer',
            'max_price_cash' => 'nullable|integer',
            'keyword' => 'nullable|string|max:100',
            'body_type' => 'nullable|string|in:suv,mpv,hatchback,citycar,sedan,pickup,lainnya',
            // Tombol bahan bakar katalog (nilai sama dengan form mobil).
            'fuel_type' => 'nullable|string|in:bensin,solar,hybrid,listrik',
            // Tombol pintas harga katalog ("< 200jt"): harga di bawah angka ini.
            'price_below' => 'nullable|integer|min_value:1',
            'year' => 'nullable|integer|min_value:1900|max_value:2100',
        ];
    }
}
