<?php

declare(strict_types=1);

namespace App\Shared\Frontend;

/**
 * Petunjuk unduh awal (<link rel="modulepreload">) untuk file kode yang
 * langsung diimpor kode utama aplikasi (A3 audit kecepatan 2026-12-18).
 *
 * Tanpa petunjuk ini peramban baru tahu ada puluhan file kode lain setelah
 * app.js selesai diunduh dan dibaca, sehingga semuanya menunggu satu putaran
 * tambahan ke server. Dengan petunjuk ini semuanya diunduh bersamaan dengan
 * app.js dan CSS.
 *
 * Daftarnya ditulis saat build oleh scripts/release/write-modulepreload.mjs
 * ke public/assets/dist/js/modulepreload.json, karena nama file kodenya
 * berubah di setiap build. Bila daftarnya tidak ada atau rusak, halaman tetap
 * jalan seperti dulu, hanya tanpa petunjuk.
 */
final class ModulePreloadHints
{
    public const HTML_PLACEHOLDER = '<!-- __MODULE_PRELOAD__ -->';
    public const LIST_PATH = 'assets/dist/js/modulepreload.json';

    /**
     * @return list<string> jalur relatif terhadap assets/dist/js, mis. chunks/chunk-AB12.js
     */
    public static function readList(string $publicPath): array
    {
        $file = rtrim($publicPath, '/\\') . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, self::LIST_PATH);
        if (! is_file($file)) {
            return [];
        }

        $data = json_decode((string) file_get_contents($file), true);
        if (! is_array($data)) {
            return [];
        }

        $list = [];
        foreach ($data as $path) {
            if (is_string($path) && preg_match('~^chunks/[A-Za-z0-9_.-]+\.js$~', $path) === 1) {
                $list[$path] = true;
            }
        }

        return array_keys($list);
    }

    /**
     * @param list<string> $chunks
     */
    public static function injectIntoHtml(string $html, array $chunks, string $assetVersion): string
    {
        $links = [];
        foreach ($chunks as $chunk) {
            if (! is_string($chunk) || preg_match('~^chunks/[A-Za-z0-9_.-]+\.js$~', $chunk) !== 1) {
                continue;
            }

            $href = '/assets/v-' . rawurlencode($assetVersion) . '/dist/js/' . $chunk;
            $links[] = '<link rel="modulepreload" href="' . htmlspecialchars($href, ENT_QUOTES, 'UTF-8') . '">';
        }

        return str_replace(self::HTML_PLACEHOLDER, implode("\n    ", $links), $html);
    }
}
