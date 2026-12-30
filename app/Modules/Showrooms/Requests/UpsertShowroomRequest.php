<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Requests;

use App\Core\Validation\FormRequest;
use App\Modules\Showrooms\Support\ShowroomSocialLinks;

class UpsertShowroomRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'name' => 'nullable|string|max:225',
            'address' => 'nullable|string|max:512',
            'phone_number' => 'nullable|string|max:25|phone',
            'bank_account_number' => 'nullable|string|max:50|account_number',
            'bank_type' => 'nullable|string|max:100',
            'bank_account_name' => 'nullable|string|max:225',
            'icon_url' => 'nullable|string|max:255',
            'header_logo_url' => 'nullable|string|max:255',
            // Warna header showroom (#RRGGBB); kosong = warna bawaan.
            'header_color' => 'nullable|string|max:7',
            'tab_title' => 'nullable|string|max:70',
            // Sosial media showroom: nama akun atau link, disimpan sebagai
            // link https lengkap (Support\ShowroomSocialLinks).
            'instagram_url' => 'nullable|string|max:255',
            'facebook_url' => 'nullable|string|max:255',
            'youtube_url' => 'nullable|string|max:255',
            'tiktok_url' => 'nullable|string|max:255',
            // Harga & periode tagihan sengaja TIDAK diterima dari klien --
            // keduanya selalu diambil ulang dari Master Harga berdasarkan
            // selected_plan_name (lihat ShowroomService::resolveSelectedPlan()),
            // supaya klien tidak bisa mengaku pilih paket dengan harga karangan.
            'selected_plan_name' => 'nullable|string|max:120',
            // Durasi paket yang dipilih (mis. "/tahun"), hanya berarti bersama
            // selected_plan_name. Harganya tetap diambil dari Master Harga
            // (ShowroomService::selectedBillingOption()).
            'selected_plan_billing_period' => 'nullable|string|max:50',
            // Alamat halaman baru, hanya selama pendaftaran belum selesai dan
            // tidak ada pembayaran berjalan (ShowroomService::chooseRegistrationSlug()).
            // Boleh diketik biasa; panjang setelah dinormalkan diperiksa di sana.
            'slug' => 'nullable|string|max:120',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        $allowedFields = [
            'name',
            'address',
            'phone_number',
            'bank_account_number',
            'bank_type',
            'bank_account_name',
            'icon_url',
            'header_logo_url',
            'header_color',
            'tab_title',
            'instagram_url',
            'facebook_url',
            'youtube_url',
            'tiktok_url',
            'selected_plan_name',
            'selected_plan_billing_period',
            'slug',
        ];

        if (array_key_exists('selected_plan_billing_period', $data) && ! array_key_exists('selected_plan_name', $data)) {
            $errors['selected_plan_billing_period'] = 'Pilih paket bersama durasinya.';
        }

        // Nama boleh tidak dikirim (PATCH sebagian, mis. hanya paket), tetapi
        // kalau dikirim tidak boleh kosong: nama kosong membuat showroom
        // tampil tanpa nama di katalog publik dan di panel.
        if (array_key_exists('name', $data) && ! isset($errors['name']) && trim((string) $data['name']) === '') {
            $errors['name'] = 'Nama showroom wajib diisi.';
        }

        $headerColor = $data['header_color'] ?? null;
        if ($headerColor !== null && $headerColor !== '' && preg_match('/^#[0-9a-fA-F]{6}$/', (string) $headerColor) !== 1) {
            $errors['header_color'] = 'Warna header harus berupa kode warna seperti #1f5b60.';
        }

        foreach (array_keys(ShowroomSocialLinks::FIELDS) as $field) {
            if (array_key_exists($field, $data) && ! isset($errors[$field])) {
                $message = ShowroomSocialLinks::error($field, $data[$field]);
                if ($message !== null) {
                    $errors[$field] = $message;
                }
            }
        }

        if (array_intersect(array_keys($data), $allowedFields) === []) {
            $errors['payload'] = 'Isi minimal satu data showroom yang ingin diubah.';
        }
    }
}
