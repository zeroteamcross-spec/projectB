<?php

declare(strict_types=1);

namespace App\Modules\Affiliate\Support;

use DateTimeImmutable;
use DateTimeZone;
use Throwable;

/**
 * Komisi Marketing paling lambat dicairkan 14 hari kerja sejak pelunasan
 * (tugas 092). Hari kerja = Senin-Jumat; tanggal merah belum dihitung.
 */
final class CommissionPayoutDeadline
{
    public const WORKING_DAYS = 14;

    /** Tanggal batas cair (YYYY-MM-DD) dari tanggal komisi tercatat. */
    public static function dueDate(?string $accruedAt): ?string
    {
        $accruedAt = trim((string) $accruedAt);
        if ($accruedAt === '') {
            return null;
        }

        try {
            $date = new DateTimeImmutable(substr($accruedAt, 0, 10), new DateTimeZone('Asia/Jakarta'));
        } catch (Throwable) {
            return null;
        }

        $left = self::WORKING_DAYS;
        while ($left > 0) {
            $date = $date->modify('+1 day');
            if ((int) $date->format('N') <= 5) {
                $left--;
            }
        }

        return $date->format('Y-m-d');
    }
}
