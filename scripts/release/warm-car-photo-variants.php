<?php

declare(strict_types=1);

/*
 * Membuat versi kecil (WebP 640 dan 1280 piksel) untuk foto mobil yang sudah
 * ada, supaya pengunjung pertama tidak menunggu foto dibuat satu per satu
 * (A6 audit kecepatan 2026-12-18). Foto asli tidak diubah; hasilnya ditulis
 * ke storage/cache/car-photos/. Aman dijalankan ulang: versi yang sudah ada
 * dilewati.
 *
 *   php scripts/release/warm-car-photo-variants.php [--dry-run] [--limit=N]
 *
 * Versi JPEG untuk browser lama tetap dibuat saat pertama diminta.
 */

use App\Modules\Images\Services\CarPhotoVariantService;

require_once __DIR__ . '/../../bootstrap/helpers.php';
require_once __DIR__ . '/../../bootstrap/autoload.php';

$dryRun = in_array('--dry-run', $argv, true);
$limit = 0;
foreach ($argv as $argument) {
    if (strpos($argument, '--limit=') === 0) {
        $limit = max(0, (int) substr($argument, 8));
    }
}

$uploads = base_path('storage/uploads');
$service = new CarPhotoVariantService();
$summary = ['photos' => 0, 'ready' => 0, 'kept_original' => 0, 'failed' => 0, 'original_bytes' => 0, 'variant_bytes' => 0];
$started = microtime(true);

$folders = glob($uploads . '/cars/*', GLOB_ONLYDIR) ?: [];
sort($folders, SORT_NATURAL);
foreach ($folders as $folder) {
    foreach (glob($folder . '/*') ?: [] as $file) {
        $storedPath = 'cars/' . basename($folder) . '/' . basename($file);
        if (! is_file($file) || ! CarPhotoVariantService::isCarPhoto($storedPath)) {
            continue;
        }

        if ($limit > 0 && $summary['photos'] >= $limit) {
            break 2;
        }

        $summary['photos']++;
        $summary['original_bytes'] += (int) filesize($file);
        if ($dryRun) {
            continue;
        }

        foreach (CarPhotoVariantService::WIDTHS as $width) {
            try {
                $variant = $service->variant($file, $storedPath, $width, true);
            } catch (Throwable $exception) {
                $summary['failed']++;
                fwrite(STDERR, $storedPath . ' (' . $width . '): ' . $exception->getMessage() . PHP_EOL);
                continue;
            }

            if ($variant === null) {
                $summary['kept_original']++;
                continue;
            }

            $summary['ready']++;
            $summary['variant_bytes'] += (int) filesize($variant['file']);
        }
    }
}

$summary['seconds'] = round(microtime(true) - $started, 1);
$summary['dry_run'] = $dryRun;
echo json_encode($summary, JSON_PRETTY_PRINT) . PHP_EOL;
