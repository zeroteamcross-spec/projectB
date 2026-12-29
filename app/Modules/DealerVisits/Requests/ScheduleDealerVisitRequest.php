<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Requests;

use App\Core\Validation\FormRequest;
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\DealerVisits\Support\DealerVisitTime;

/** Pembeli menjadwalkan Visit Dealer dari halaman mobil. */
class ScheduleDealerVisitRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'car_id' => 'required|integer|min_value:1',
            'customer_name' => 'required|string|max:100',
            'customer_phone' => 'required|string|max:30',
            'scheduled_at' => 'required|string|max:25',
            'affiliate_referral_code' => 'nullable|string|max:50',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (! isset($errors['customer_name']) && CustomerContactService::cleanName((string) ($data['customer_name'] ?? '')) === '') {
            $errors['customer_name'] = 'Nama wajib diisi.';
        }

        $digits = preg_replace('/\D+/', '', (string) ($data['customer_phone'] ?? '')) ?? '';
        if (! isset($errors['customer_phone']) && (strlen($digits) < 9 || strlen($digits) > 15)) {
            $errors['customer_phone'] = 'Nomor WA belum benar (9-15 angka).';
        }

        if (! isset($errors['scheduled_at']) && DealerVisitTime::normalize((string) ($data['scheduled_at'] ?? '')) === null) {
            $errors['scheduled_at'] = 'Pilih tanggal dan jam datang.';
        }
    }
}
