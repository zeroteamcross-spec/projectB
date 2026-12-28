<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Requests;

use App\Core\Validation\FormRequest;

/**
 * PUT /api/showrooms/{id}/mine/menu-labels: semua nama menu pilihan
 * showroom (labels: { kunci menu: nama }). Objek kosong = semua menu kembali
 * ke nama awal. Isi nama diperiksa ShowroomMenuLabelService::normalize().
 *
 * hidden_menus (boleh tidak dikirim): semua kunci menu yang disembunyikan;
 * daftar kosong = semua menu tampil, tidak dikirim = tidak diubah. Diperiksa
 * ShowroomMenuLabelService::normalizeHidden().
 */
class UpdateShowroomMenuLabelsRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'labels' => 'nullable|array',
            'hidden_menus' => 'nullable|array',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (! array_key_exists('labels', $this->request->input())) {
            $errors['labels'] = 'Daftar nama menu wajib dikirim.';
        }
    }
}
