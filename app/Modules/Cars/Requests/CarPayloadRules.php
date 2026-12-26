<?php

declare(strict_types=1);

namespace App\Modules\Cars\Requests;

use App\Core\Validation\FieldLabel;

trait CarPayloadRules
{
    private const REGISTRATION_YEAR_MIN = 1950;

    protected function carRules(bool $creating): array
    {
        $required = $creating ? 'required' : 'nullable';

        return [
            'seller_user_id' => 'nullable|integer',
            'showroom_id' => 'nullable|integer',
            'listing_status' => 'nullable|string|in:draft,published,reserved,sold,view_sold,archived',
            'stock' => 'nullable|integer|min_value:0',
            'license_plate_number' => 'nullable|string|max:100',
            'brand_name' => $required . '|string|max:100',
            'model_name' => $required . '|string|max:100',
            'sub_model_name' => 'nullable|string|max:100',
            'primary_color' => 'nullable|string|max:50',
            'secondary_color' => 'nullable|string|max:50',
            'color_variation' => 'nullable|string|max:50',
            'document_type' => 'nullable|string|in:new,old',
            'registration_date' => 'nullable|date|max:10',
            'transmission' => 'nullable|string|max:50',
            // Bahan bakar wajib untuk mobil baru; mobil lama boleh kosong
            // sampai diedit (form seller mewajibkannya).
            'fuel_type' => $required . '|string|in:bensin,solar,hybrid,listrik',
            'engine_number' => 'nullable|string|max:100',
            'chassis_number' => 'nullable|string|max:100',
            'location_name' => 'nullable|string|max:225',
            'engine_capacity_cc' => 'nullable|integer|min_value:0',
            // Khusus mobil listrik; untuk bahan bakar lain disimpan kosong
            // (CarService::normalizePayload()). Batas atas = DECIMAL(5,1).
            'battery_capacity_kwh' => 'nullable|numeric|min_value:0|max_value:9999.9',
            'electric_range_km' => 'nullable|integer|min_value:0',
            'mileage_km' => 'nullable|integer|min_value:0',
            'seat_count' => 'nullable|integer|min_value:0',
            'previous_owner_count' => 'nullable|integer|min_value:0',
            'has_service_book' => 'nullable|boolean',
            'key_count' => 'nullable|integer|min_value:0',
            'description' => 'nullable|string',
            'youtube_url' => 'nullable|string|max:300',
            'price_cash' => 'nullable|integer|min_value:0',
            'price_discount' => 'nullable|integer|min_value:0',
            'price_credit' => 'nullable|integer|min_value:0',
            // Booking Fee. Wajib saat membuat mobil karena tanpa ini mobil
            // tidak bisa ditransaksikan sama sekali.
            'dp_amount' => $required . '|integer|min_value:1',
            'inspection_summary_status' => 'nullable|string|in:not_checked,partial,completed',
        ];
    }

    protected function validateCarPayload(array $data, array &$errors, bool $creating): void
    {
        if (! empty($data['registration_date']) && ! preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $data['registration_date'])) {
            $errors['registration_date'] = 'Tanggal registrasi harus memakai format TTTT-BB-HH, contoh 2021-05-30.';
        }

        // Tahun registrasi tidak mungkin di masa depan, dan mobil sebelum 1950
        // bukan barang yang dijual di katalog ini.
        if (! isset($errors['registration_date']) && ! empty($data['registration_date'])) {
            $year = (int) substr((string) $data['registration_date'], 0, 4);
            $maxYear = (int) date('Y');
            if ($year < self::REGISTRATION_YEAR_MIN || $year > $maxYear) {
                $errors['registration_date'] = sprintf('Tahun registrasi harus antara %d dan %d.', self::REGISTRATION_YEAR_MIN, $maxYear);
            }
        }

        // Plat nomor Indonesia: 1-2 huruf kode wilayah, 1-4 angka, lalu 0-3
        // huruf, mis. "B 1234 ABC" atau "D 12 A". Spasi boleh dilewati.
        $plate = isset($data['license_plate_number']) ? preg_replace('/\s+/', ' ', strtoupper(trim((string) $data['license_plate_number']))) : '';
        if (! isset($errors['license_plate_number']) && $plate !== '' && preg_match('/^[A-Z]{1,2} ?\d{1,4} ?[A-Z]{0,3}$/', $plate) !== 1) {
            $errors['license_plate_number'] = 'Format nomor polisi belum sesuai. Contoh: B 1234 ABC.';
        }

        foreach (['stock', 'engine_capacity_cc', 'electric_range_km', 'mileage_km', 'seat_count', 'previous_owner_count', 'key_count'] as $field) {
            if (isset($data[$field]) && (int) $data[$field] < 0) {
                $errors[$field] = FieldLabel::for($field) . ' tidak boleh negatif.';
            }
        }

        foreach (['price_cash', 'price_discount', 'price_credit'] as $field) {
            if (isset($data[$field]) && (int) $data[$field] < 0) {
                $errors[$field] = FieldLabel::for($field) . ' tidak boleh negatif.';
            }
        }

        foreach (['brand_name', 'model_name', 'fuel_type'] as $field) {
            if (! $creating && array_key_exists($field, $data) && ($data[$field] === null || $data[$field] === '')) {
                $errors[$field] = FieldLabel::for($field) . ' tidak boleh kosong.';
            }
        }

        $this->validatePromoPrice($data, $errors);
        $this->validateBookingFee($data, $errors, $creating);

        if (! $creating) {
            $allowed = array_keys($this->carRules(false));
            if (array_intersect(array_keys($data), $allowed) === []) {
                $errors['payload'] = 'Isi minimal satu data mobil yang ingin diubah.';
            }
        }
    }

    /**
     * Harga diskon adalah harga promo yang tampil di katalog menggantikan
     * harga cash (kartu mobil menghitung "Promo x%" dari selisihnya), jadi
     * harus lebih kecil dari harga cash. Harga diskon yang sama atau lebih
     * tinggi akan tampil sebagai harga jual yang lebih mahal dari harga cash.
     */
    private function validatePromoPrice(array $data, array &$errors): void
    {
        if (isset($errors['price_discount'])) {
            return;
        }

        $hargaDiskon = isset($data['price_discount']) && $data['price_discount'] !== '' ? (int) $data['price_discount'] : 0;
        $hargaCash = isset($data['price_cash']) && $data['price_cash'] !== '' ? (int) $data['price_cash'] : 0;

        if ($hargaDiskon > 0 && $hargaCash > 0 && $hargaDiskon >= $hargaCash) {
            $errors['price_discount'] = 'Harga diskon harus lebih kecil dari harga cash.';
        }
    }

    /**
     * Booking Fee harus masuk akal terhadap harga: lebih dari nol, dan lebih
     * kecil dari harga cash. Booking Fee yang sama atau melebihi harga berarti
     * pelunasan, bukan pengikat unit.
     */
    private function validateBookingFee(array $data, array &$errors, bool $creating): void
    {
        $diisi = array_key_exists('dp_amount', $data) && $data['dp_amount'] !== null && $data['dp_amount'] !== '';

        if (! $diisi) {
            if ($creating) {
                $errors['dp_amount'] = 'Booking Fee wajib diisi.';
            }

            return;
        }

        $bookingFee = (int) $data['dp_amount'];

        if ($bookingFee <= 0) {
            $errors['dp_amount'] = 'Booking Fee harus lebih besar dari 0.';
            return;
        }

        $hargaCash = array_key_exists('price_cash', $data) && $data['price_cash'] !== null && $data['price_cash'] !== ''
            ? (int) $data['price_cash']
            : null;

        if ($hargaCash !== null && $hargaCash > 0 && $bookingFee >= $hargaCash) {
            $errors['dp_amount'] = 'Booking Fee harus lebih kecil dari harga cash.';
        }
    }
}
