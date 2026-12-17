<?php

declare(strict_types=1);

namespace App\Modules\Auth\Requests;

use App\Core\Validation\ContactNumber;
use App\Core\Validation\FieldLabel;
use App\Core\Validation\FormRequest;

class RegisterRequest extends FormRequest
{
    protected function rules(): array
    {
        return [
            'role' => 'required|string|in:buyer,seller',
            'name' => 'required|string|max:200',
            'phone_number' => 'nullable|string|max:25',
            'email' => 'required|email|max:100',
            'password' => 'required|string|min:6|max:255',
            'address' => 'nullable|string|max:512',
            'showroom' => 'nullable|array',
            // Dari tombol "Verifikasi" email di formulir Daftar Showroom
            // (AuthService::register()); tanpa token, kode dikirim setelah mendaftar.
            'email_verification_token' => 'nullable|string|max:128',
        ];
    }

    protected function after(array $data, array &$errors): void
    {
        if (($data['role'] ?? null) === 'buyer') {
            $errors['role'] = 'Akun pembeli dibuat lewat Masuk dengan Google.';
            return;
        }

        if (($data['role'] ?? null) !== 'seller') {
            return;
        }

        // Kolom jebakan bot: tersembunyi di formulir Daftar Showroom, jadi
        // orang tidak pernah mengisinya. Program pengisi formulir otomatis
        // biasanya mengisi kolom bernama "website".
        $website = $data['website'] ?? null;
        if ($website !== null && (! is_string($website) || trim($website) !== '')) {
            $errors['payload'] = 'Pendaftaran tidak dapat diproses. Muat ulang halaman lalu coba lagi.';
            return;
        }

        if (! isset($data['showroom']) || ! is_array($data['showroom'])) {
            $errors['showroom'] = 'Data showroom wajib diisi untuk pendaftaran seller.';
            return;
        }

        if (empty($data['showroom']['name']) || ! is_string($data['showroom']['name'])) {
            $errors['showroom.name'] = 'Nama showroom wajib diisi.';
        }

        if (isset($data['showroom']['name']) && strlen((string) $data['showroom']['name']) > 225) {
            $errors['showroom.name'] = 'Nama showroom maksimal 225 karakter.';
        }

        if (empty($data['showroom']['slug']) || ! is_string($data['showroom']['slug'])) {
            $errors['showroom.slug'] = 'Slug showroom wajib diisi.';
        }

        if (empty($data['showroom']['city_name']) || ! is_string($data['showroom']['city_name'])) {
            $errors['showroom.city_name'] = 'Kota showroom wajib dipilih.';
        }

        // Nomor WA wajib: tombol WhatsApp di katalog dan detail mobil memakai
        // nomor ini, jadi showroom tanpa nomor tidak bisa dihubungi pembeli.
        $phone = $data['showroom']['phone_number'] ?? null;
        if (! is_string($phone) || trim($phone) === '') {
            $errors['showroom.phone_number'] = 'Nomor WA showroom wajib diisi.';
        }

        $this->validateOptionalShowroomString($data, 'slug', 80, $errors);
        $this->validateOptionalShowroomString($data, 'city_name', 100, $errors);
        $this->validateOptionalShowroomString($data, 'address', 512, $errors);
        $this->validateOptionalShowroomString($data, 'phone_number', 25, $errors);
        $this->validateOptionalShowroomString($data, 'bank_type', 100, $errors);
        $this->validateOptionalShowroomString($data, 'bank_account_number', 50, $errors);
        $this->validateOptionalShowroomString($data, 'bank_account_name', 225, $errors);

        foreach (['phone_number' => 'phoneError', 'bank_account_number' => 'accountNumberError'] as $field => $check) {
            $key = 'showroom.' . $field;
            if (! isset($errors[$key]) && isset($data['showroom'][$field]) && is_string($data['showroom'][$field])) {
                $message = ContactNumber::$check(FieldLabel::for($key), $data['showroom'][$field]);
                if ($message !== null) {
                    $errors[$key] = $message;
                }
            }
        }
    }

    private function validateOptionalShowroomString(array $data, string $field, int $maxLength, array &$errors): void
    {
        $key = 'showroom.' . $field;

        if (isset($errors[$key]) || ! isset($data['showroom'][$field])) {
            return;
        }

        $value = $data['showroom'][$field];

        if ($value === null || $value === '') {
            return;
        }

        if (! is_string($value)) {
            $errors[$key] = FieldLabel::for($key) . ' harus berupa teks.';
            return;
        }

        if (strlen($value) > $maxLength) {
            $errors[$key] = FieldLabel::for($key) . ' maksimal ' . $maxLength . ' karakter.';
        }
    }
}
