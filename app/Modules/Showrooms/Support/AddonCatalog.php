<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

use DateTimeImmutable;

/**
 * Pilihan add-on dari Master Harga (master_data "pricing.addons") dan aturan
 * hitungnya. Lihat docs/TUGAS_ADDON_MASTER_HARGA.md.
 *
 * Bentuk data master:
 *   { schema, type, addons: [ { id, type: listing|marketing, quantity: 1-20,
 *     monthly_price, status: active|inactive } ] }
 * Paket yang boleh membeli ditandai di "pricing.plans" dengan
 * allows_listing_addon / allows_marketing_addon.
 *
 * Data master tidak divalidasi saat disimpan (MasterDataService menyimpannya
 * apa adanya), jadi semua yang dibaca di sini dinormalisasi: pilihan yang
 * jumlahnya di luar 1-20 atau harganya tidak masuk akal dibuang.
 */
final class AddonCatalog
{
    public const MASTER_KEY = 'pricing.addons';

    public const TYPE_LISTING = 'listing';

    public const TYPE_MARKETING = 'marketing';

    public const TYPES = [self::TYPE_LISTING, self::TYPE_MARKETING];

    public const MAX_QUANTITY = 20;

    /**
     * @return list<array{id: string, type: string, quantity: int, monthly_price: int, status: string}>
     */
    public static function options(array $masterData): array
    {
        $options = [];
        $seen = [];

        foreach ((array) ($masterData['addons'] ?? []) as $raw) {
            if (! is_array($raw)) {
                continue;
            }

            $id = trim((string) ($raw['id'] ?? ''));
            $type = strtolower(trim((string) ($raw['type'] ?? '')));
            $quantity = is_numeric($raw['quantity'] ?? null) ? (int) $raw['quantity'] : 0;
            $price = is_numeric($raw['monthly_price'] ?? null) ? (int) round((float) $raw['monthly_price']) : -1;

            if ($id === '' || isset($seen[$id]) || ! in_array($type, self::TYPES, true)
                || $quantity < 1 || $quantity > self::MAX_QUANTITY || $price < 0) {
                continue;
            }

            $seen[$id] = true;
            $options[] = [
                'id' => $id,
                'type' => $type,
                'quantity' => $quantity,
                'monthly_price' => $price,
                'status' => strtolower((string) ($raw['status'] ?? 'active')) === 'inactive' ? 'inactive' : 'active',
            ];
        }

        usort($options, static fn (array $a, array $b): int => [$a['type'], $a['quantity']] <=> [$b['type'], $b['quantity']]);

        return $options;
    }

    /** Pilihan dengan id ini; null bila tidak ada. Status tidak diperiksa. */
    public static function find(array $options, ?string $id): ?array
    {
        foreach ($options as $option) {
            if ($id !== null && $option['id'] === $id) {
                return $option;
            }
        }

        return null;
    }

    /** Pilihan aktif dengan id dan jenis ini; null bila tidak ada. */
    public static function findActive(array $options, ?string $id, string $type): ?array
    {
        $option = self::find($options, $id);

        return $option !== null && $option['type'] === $type && $option['status'] === 'active' ? $option : null;
    }

    public static function planAllows(?array $plan, string $type): bool
    {
        if ($plan === null || ! in_array($type, self::TYPES, true)) {
            return false;
        }

        return (bool) ($plan['allows_' . $type . '_addon'] ?? false);
    }

    /**
     * Jumlah bulan penuh dari $now sampai $endsAt, dibulatkan ke bawah
     * (7 bulan 10 hari = 7). 0 bila $endsAt sudah lewat atau kosong.
     */
    public static function wholeMonthsLeft(?string $endsAt, int $now): int
    {
        if ($endsAt === null || $endsAt === '') {
            return 0;
        }

        $end = strtotime($endsAt);
        if ($end === false || $end <= $now) {
            return 0;
        }

        $from = (new DateTimeImmutable())->setTimestamp($now);
        $to = (new DateTimeImmutable())->setTimestamp($end);
        $diff = $from->diff($to);

        return max(0, $diff->y * 12 + $diff->m);
    }

    /**
     * Bulan yang dibayar saat membeli atau naik di tengah masa paket: sisa
     * bulan penuh, paling sedikit 1.
     */
    public static function purchaseMonths(?string $periodEndsAt, int $now): int
    {
        return max(1, self::wholeMonthsLeft($periodEndsAt, $now));
    }

    /** "+20 listing" / "+2 marketing". */
    public static function label(string $type, int $quantity): string
    {
        return '+' . $quantity . ' ' . ($type === self::TYPE_MARKETING ? 'marketing' : 'listing');
    }

    /** "Add-on Listing" / "Add-on Marketing". */
    public static function typeLabel(string $type): string
    {
        return $type === self::TYPE_MARKETING ? 'Add-on Marketing' : 'Add-on Listing';
    }
}
