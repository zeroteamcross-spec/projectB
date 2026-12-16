<?php

declare(strict_types=1);

namespace App\Core\Validation;

class Validator
{
    public function validate(array $data, array $rules): array
    {
        $errors = [];

        foreach ($rules as $field => $fieldRules) {
            $fieldRules = is_array($fieldRules) ? $fieldRules : explode('|', (string) $fieldRules);
            $value = $data[$field] ?? null;

            if ($this->isNullableAndEmpty($value, $fieldRules)) {
                continue;
            }

            foreach ($fieldRules as $rule) {
                $this->applyRule((string) $field, $value, (string) $rule, $errors);
            }
        }

        return $errors;
    }

    private function isNullableAndEmpty($value, array $rules): bool
    {
        return in_array('nullable', $rules, true) && ($value === null || $value === '');
    }

    private function applyRule(string $field, $value, string $rule, array &$errors): void
    {
        if ($rule === '' || isset($errors[$field])) {
            return;
        }

        $label = FieldLabel::for($field);
        [$name, $parameter] = array_pad(explode(':', $rule, 2), 2, null);

        if ($name === 'nullable') {
            return;
        }

        if ($name === 'required' && ($value === null || $value === '')) {
            $errors[$field] = $label . ' wajib diisi.';
            return;
        }

        if ($value === null || $value === '') {
            return;
        }

        if ($name === 'string' && ! is_string($value)) {
            $errors[$field] = $label . ' harus berupa teks.';
        }

        if ($name === 'email' && ! filter_var($value, FILTER_VALIDATE_EMAIL)) {
            $errors[$field] = $label . ' harus berupa alamat email yang benar.';
        }

        if ($name === 'phone' && ($message = ContactNumber::phoneError($label, $value)) !== null) {
            $errors[$field] = $message;
        }

        if ($name === 'account_number' && ($message = ContactNumber::accountNumberError($label, $value)) !== null) {
            $errors[$field] = $message;
        }

        if ($name === 'boolean' && ! is_bool($value) && ! in_array($value, [0, 1, '0', '1'], true)) {
            $errors[$field] = $label . ' harus bernilai ya atau tidak.';
        }

        if ($name === 'array' && ! is_array($value)) {
            $errors[$field] = $label . ' harus berupa daftar.';
        }

        if ($name === 'filled' && ($value === null || $value === '')) {
            $errors[$field] = $label . ' tidak boleh kosong.';
        }

        if ($name === 'integer' && filter_var($value, FILTER_VALIDATE_INT) === false) {
            $errors[$field] = $label . ' harus berupa angka bulat.';
        }

        if ($name === 'numeric' && ! is_numeric($value)) {
            $errors[$field] = $label . ' harus berupa angka.';
        }

        if ($name === 'date' && strtotime((string) $value) === false) {
            $errors[$field] = $label . ' harus berupa tanggal yang benar.';
        }

        if ($name === 'min' && is_string($value) && strlen($value) < (int) $parameter) {
            $errors[$field] = $label . ' minimal ' . $parameter . ' karakter.';
        }

        if ($name === 'max' && is_string($value) && strlen($value) > (int) $parameter) {
            $errors[$field] = $label . ' maksimal ' . $parameter . ' karakter.';
        }

        if ($name === 'min_value' && is_numeric($value) && (float) $value < (float) $parameter) {
            $errors[$field] = $label . ' minimal ' . $parameter . '.';
        }

        if ($name === 'max_value' && is_numeric($value) && (float) $value > (float) $parameter) {
            $errors[$field] = $label . ' maksimal ' . $parameter . '.';
        }

        if ($name === 'in' && $parameter !== null) {
            $allowed = explode(',', $parameter);

            if (! in_array((string) $value, $allowed, true)) {
                $errors[$field] = $label . ' tidak valid.';
            }
        }
    }
}
