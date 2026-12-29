<?php

declare(strict_types=1);

namespace App\Modules\DealerVisits\Support;

/**
 * Teks waktu kunjungan untuk notifikasi dan pesan WA, mis.
 * "Sabtu, 3 Jan 2027 pukul 10.00". Waktu disimpan sebagai jam lokal
 * showroom (zona waktu aplikasi), tanpa konversi.
 */
final class DealerVisitTime
{
    private const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    private const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    public static function label(?string $dateTime): string
    {
        $value = trim((string) $dateTime);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/', $value, $match) !== 1) {
            return '';
        }
        [$year, $month, $day] = [(int) $match[1], (int) $match[2], (int) $match[3]];
        if (! checkdate($month, $day, $year)) {
            return '';
        }
        $weekday = self::DAYS[(int) date('w', mktime(12, 0, 0, $month, $day, $year))];
        $text = sprintf('%s, %d %s %d', $weekday, $day, self::MONTHS[$month - 1], $year);

        return isset($match[4]) && $match[4] !== '' ? $text . ' pukul ' . $match[4] . '.' . $match[5] : $text;
    }

    /**
     * "YYYY-MM-DD HH:MM" / "YYYY-MM-DDTHH:MM" (detik boleh ada) menjadi
     * "YYYY-MM-DD HH:MM:00"; null bila formatnya salah atau tanggalnya tidak ada.
     */
    public static function normalize(string $value): ?string
    {
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::\d{2})?$/', trim($value), $match) !== 1) {
            return null;
        }
        if (! checkdate((int) $match[2], (int) $match[3], (int) $match[1]) || (int) $match[4] > 23 || (int) $match[5] > 59) {
            return null;
        }

        return sprintf('%s-%s-%s %s:%s:00', $match[1], $match[2], $match[3], $match[4], $match[5]);
    }
}
