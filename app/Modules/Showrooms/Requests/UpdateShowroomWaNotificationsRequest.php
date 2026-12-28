<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Requests;

use App\Core\Validation\FormRequest;

/**
 * PUT /api/showrooms/{id}/mine/wa-gateway/notifications: semua pengaturan
 * Notifikasi WA showroom ini (settings: daftar { event_key, is_enabled,
 * recipients, templates }). Daftar kosong = semua kejadian mati. Isinya
 * diperiksa ShowroomWaNotificationSettingsService::update().
 */
class UpdateShowroomWaNotificationsRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'settings' => 'nullable|array',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (! array_key_exists('settings', $this->request->input())) {
            $errors['settings'] = 'Daftar pengaturan notifikasi wajib dikirim.';
        }
    }
}
