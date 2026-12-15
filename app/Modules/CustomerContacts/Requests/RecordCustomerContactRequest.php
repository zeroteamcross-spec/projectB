<?php

declare(strict_types=1);

namespace App\Modules\CustomerContacts\Requests;

use App\Core\Validation\FormRequest;
use App\Modules\CustomerContacts\Services\CustomerContactService;

class RecordCustomerContactRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'customer_name' => 'required|string|max:100',
            'customer_phone' => 'required|string|max:30',
            'showroom_slug' => 'required|string|max:80',
            'referral_code' => 'nullable|string|max:50',
        ];
    }

    /** Aturan yang sama dengan pengecekan di popup "Chat dengan Showroom". */
    protected function after(array $data, array &$errors): void
    {
        if (! isset($errors['customer_name']) && CustomerContactService::cleanName((string) ($data['customer_name'] ?? '')) === '') {
            $errors['customer_name'] = 'Nama wajib diisi.';
        }

        $digits = preg_replace('/\D+/', '', (string) ($data['customer_phone'] ?? '')) ?? '';
        if (! isset($errors['customer_phone']) && (strlen($digits) < 9 || strlen($digits) > 15)) {
            $errors['customer_phone'] = 'Nmr WA belum benar (9-15 angka).';
        }
    }
}
