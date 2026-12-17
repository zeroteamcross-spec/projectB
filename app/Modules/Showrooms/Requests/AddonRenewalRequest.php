<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Requests;

use App\Core\Validation\FormRequest;

/**
 * PATCH /api/showrooms/me/addons/{type}/renewal: rencana add-on untuk
 * perpanjangan paket berikutnya. keep = tetap, change = turun ke
 * addon_option_id, stop = berhenti.
 */
class AddonRenewalRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'action' => 'required|string|in:keep,change,stop',
            'addon_option_id' => 'nullable|string|max:64',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (! isset($errors['action']) && ($data['action'] ?? null) === 'change' && trim((string) ($data['addon_option_id'] ?? '')) === '') {
            $errors['addon_option_id'] = 'Pilih jumlah add-on untuk perpanjangan berikutnya.';
        }
    }
}
