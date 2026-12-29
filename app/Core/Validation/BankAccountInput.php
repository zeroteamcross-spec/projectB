<?php

declare(strict_types=1);

namespace App\Core\Validation;

/**
 * Isian rekening (Bank, Nomor rekening, Atas nama rekening) dengan aturan
 * yang sama seperti rekening Mitra: bank dari Master Bank (slug), nomor
 * rekening angka saja 5-20 angka, atas nama paling panjang 225 karakter.
 *
 * $required true: ketiganya wajib (Daftar Marketing, atau rekening yang
 * sudah tersimpan -- tidak bisa dikosongkan lagi). false: boleh kosong
 * ketiganya; bila salah satu diisi, ketiganya wajib benar.
 * $currentBank: bank yang sudah tersimpan tetap diterima walau sudah
 * dinonaktifkan di Master Bank, supaya pemiliknya tidak dipaksa ganti bank.
 * $activeBanks null: daftar bank tidak diperiksa (form request memeriksa
 * bentuk isian saja; service memeriksa lagi dengan Master Bank).
 */
final class BankAccountInput
{
    /**
     * @param list<string>|null $activeBanks slug bank aktif dari Master Bank
     * @return array{0: array{bank_type: ?string, bank_account_number: ?string, bank_account_name: ?string}, 1: array<string, string>}
     */
    public static function check(array $data, ?array $activeBanks, ?string $currentBank, bool $required): array
    {
        $bankType = strtolower(trim((string) ($data['bank_type'] ?? '')));
        $numberInput = trim((string) ($data['bank_account_number'] ?? ''));
        $accountName = trim((string) preg_replace('/\s+/u', ' ', (string) ($data['bank_account_name'] ?? '')));
        $empty = ['bank_type' => null, 'bank_account_number' => null, 'bank_account_name' => null];

        if (! $required && $bankType === '' && $numberInput === '' && $accountName === '') {
            return [$empty, []];
        }

        $errors = [];
        $current = strtolower(trim((string) $currentBank));
        if ($bankType === '') {
            $errors['bank_type'] = 'Bank wajib dipilih.';
        } elseif ($activeBanks !== null && $bankType !== $current && ! in_array($bankType, $activeBanks, true)) {
            $errors['bank_type'] = 'Pilih bank dari daftar.';
        }

        $numberError = $numberInput === ''
            ? 'Nomor rekening wajib diisi.'
            : ContactNumber::accountNumberError('Nomor rekening', $numberInput);
        if ($numberError !== null) {
            $errors['bank_account_number'] = $numberError;
        }

        if ($accountName === '') {
            $errors['bank_account_name'] = 'Atas nama rekening wajib diisi.';
        } elseif (mb_strlen($accountName) > 225) {
            $errors['bank_account_name'] = 'Atas nama rekening maksimal 225 karakter.';
        }

        if ($errors !== []) {
            return [$empty, $errors];
        }

        return [[
            'bank_type' => $bankType,
            'bank_account_number' => (string) preg_replace('/\D/', '', $numberInput),
            'bank_account_name' => $accountName,
        ], []];
    }

    /** Rekening lengkap (bank, nomor, dan atas nama terisi). */
    public static function isComplete(array $row, string $prefix = ''): bool
    {
        return trim((string) ($row[$prefix . 'bank_type'] ?? '')) !== ''
            && trim((string) ($row[$prefix . 'bank_account_number'] ?? '')) !== ''
            && trim((string) ($row[$prefix . 'bank_account_name'] ?? '')) !== '';
    }
}
