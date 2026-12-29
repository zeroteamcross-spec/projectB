<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Requests;

use App\Core\Validation\BankAccountInput;
use App\Core\Validation\FormRequest;

/**
 * Rekening komisi di Profil marketing (tugas 085): Bank (slug Master Bank),
 * Nomor rekening, Atas nama rekening -- ketiganya wajib. Bank dari Master
 * Bank diperiksa lagi di AffiliateService::updateOwnBankAccount().
 */
class UpdateAffiliateBankAccountRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'bank_type' => 'nullable|string|max:100',
            'bank_account_number' => 'nullable|string|max:50',
            'bank_account_name' => 'nullable|string|max:225',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        [, $bankErrors] = BankAccountInput::check($data, null, null, true);
        $errors = $bankErrors + $errors;
    }
}
