<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Mappers;

/**
 * Bentuk data pendaftaran Marketing untuk halaman. Kata sandi (hash) dan
 * lokasi berkas KTP tidak pernah ikut; foto KTP hanya lewat endpoint-nya.
 */
final class AffiliateApplicationMapper
{
    public static function publicShowroom(array $showroom): array
    {
        return [
            'name' => (string) ($showroom['name'] ?? ''),
            'slug' => (string) ($showroom['slug'] ?? ''),
            'logo_url' => self::nullableString($showroom['header_logo_url'] ?? null),
            'header_color' => self::nullableString($showroom['header_color'] ?? null),
        ];
    }

    public static function forOwner(array $row): array
    {
        $id = (int) ($row['id'] ?? 0);
        $hasKtp = trim((string) ($row['ktp_path'] ?? '')) !== '';

        return [
            'id' => $id,
            'name' => (string) ($row['name'] ?? ''),
            'address' => (string) ($row['address'] ?? ''),
            'phone_number' => (string) ($row['phone_number'] ?? ''),
            'email' => (string) ($row['email'] ?? ''),
            // Rekening komisi yang diisi pendaftar (tugas 085); NULL untuk
            // pendaftaran sebelum 2026-12-29.
            'bank_type' => self::nullableString($row['bank_type'] ?? null),
            'bank_account_number' => self::nullableString($row['bank_account_number'] ?? null),
            'bank_account_name' => self::nullableString($row['bank_account_name'] ?? null),
            'status' => (string) ($row['status'] ?? 'pending'),
            'rejection_reason' => self::nullableString($row['rejection_reason'] ?? null),
            'has_ktp' => $hasKtp,
            'ktp_url' => $hasKtp ? '/api/seller/affiliate-applications/' . $id . '/ktp' : null,
            'ktp_deleted_at' => self::nullableString($row['ktp_deleted_at'] ?? null),
            'affiliate_id' => isset($row['affiliate_id']) ? (int) $row['affiliate_id'] : null,
            'created_at' => self::nullableString($row['created_at'] ?? null),
            'decided_at' => self::nullableString($row['decided_at'] ?? null),
        ];
    }

    private static function nullableString($value): ?string
    {
        $value = trim((string) ($value ?? ''));

        return $value === '' ? null : $value;
    }
}
