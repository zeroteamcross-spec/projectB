<?php

declare(strict_types=1);

namespace App\Modules\Transactions\Requests;

use App\Core\Validation\FormRequest;
use App\Modules\Transactions\Services\TransactionService;

class CompleteTransactionRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'payment_method' => 'required|string|max:50',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        // Pelunasan hanya lewat Virtual Account bank (lihat TransactionService).
        if (! in_array((string) ($data['payment_method'] ?? ''), TransactionService::COMPLETION_VA_METHODS, true)) {
            $errors['payment_method'] = 'Pelunasan lewat aplikasi memakai Virtual Account BCA, BNI, BRI, atau Mandiri.';
        }
    }
}
