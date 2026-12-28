<?php

declare(strict_types=1);

namespace App\Modules\Transactions\Requests;

use App\Core\Validation\FormRequest;

/**
 * Showroom mencatat pelunasan yang sudah diterima di luar aplikasi:
 * Cash (tunai/transfer penuh) atau Kredit (DP pembeli + pencairan leasing).
 */
class RecordCompletionRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'completion_method' => 'required|string|in:cash,credit',
            'completion_amount' => 'required|integer|min_value:1|max_value:100000000000',
            'completion_paid_at' => 'required|string',
            'completion_note' => 'nullable|string|max:500',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (! isset($errors['completion_paid_at'])
            && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) ($data['completion_paid_at'] ?? '')) !== 1) {
            $errors['completion_paid_at'] = 'Tanggal pelunasan harus berformat YYYY-MM-DD.';
        }
    }
}
