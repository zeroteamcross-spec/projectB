<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Shared\Frontend\ModulePreloadHints;
use Tests\TestCase;

/**
 * Petunjuk unduh awal file kode (A3 audit kecepatan 2026-12-18): halaman
 * utama menyebut file kode yang langsung diimpor app.js, dengan versi aset
 * yang sama, dan tidak pernah menyisipkan apa pun selain jalur chunks/ yang
 * sah dari daftar hasil build.
 */
class ModulePreloadHintsTest extends TestCase
{
    public function run(): void
    {
        $this->shellsCarryThePlaceholderInTheHead();
        $this->injectsVersionedModulePreloadLinks();
        $this->ignoresAnythingThatIsNotABuiltChunk();
        $this->missingOrBrokenListLeavesThePageWithoutHints();
        $this->buildListMatchesTheEntryImports();
    }

    private function shellsCarryThePlaceholderInTheHead(): void
    {
        foreach (['public/index.html', 'public/app.html'] as $page) {
            $html = (string) file_get_contents(dirname(__DIR__, 2) . '/' . $page);
            $at = strpos($html, ModulePreloadHints::HTML_PLACEHOLDER);
            $this->assertTrue($at !== false, $page . ' harus memuat penanda ' . ModulePreloadHints::HTML_PLACEHOLDER . '.');
            $this->assertTrue($at < (int) strpos($html, '</head>'), $page . ': penanda harus di dalam <head>, supaya unduhan dimulai sedini mungkin.');
        }
    }

    private function injectsVersionedModulePreloadLinks(): void
    {
        $html = "<head>\n    " . ModulePreloadHints::HTML_PLACEHOLDER . "\n</head>";
        $out = ModulePreloadHints::injectIntoHtml($html, ['chunks/chunk-AB12.js', 'chunks/chunk-CD34.js'], 'tqdibs');

        $this->assertTrue(strpos($out, '<link rel="modulepreload" href="/assets/v-tqdibs/dist/js/chunks/chunk-AB12.js">') !== false, 'Tautan pertama harus memakai versi aset.');
        $this->assertTrue(strpos($out, '<link rel="modulepreload" href="/assets/v-tqdibs/dist/js/chunks/chunk-CD34.js">') !== false, 'Tautan kedua harus ikut.');
        $this->assertTrue(strpos($out, ModulePreloadHints::HTML_PLACEHOLDER) === false, 'Penanda harus diganti.');
    }

    private function ignoresAnythingThatIsNotABuiltChunk(): void
    {
        $out = ModulePreloadHints::injectIntoHtml(
            ModulePreloadHints::HTML_PLACEHOLDER,
            ['../../.env', 'chunks/"><script>alert(1)</script>.js', 'https://evil.example/x.js', 'chunks/ok-1.js'],
            'v1'
        );

        $this->assertSame('<link rel="modulepreload" href="/assets/v-v1/dist/js/chunks/ok-1.js">', $out, 'Hanya jalur chunks/ yang sah yang boleh disisipkan.');
    }

    private function missingOrBrokenListLeavesThePageWithoutHints(): void
    {
        $dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'pb-modulepreload-' . bin2hex(random_bytes(4));
        $this->assertSame([], ModulePreloadHints::readList($dir), 'Tanpa daftar, tidak ada petunjuk.');

        $listDir = $dir . '/assets/dist/js';
        mkdir($listDir, 0777, true);
        file_put_contents($listDir . '/modulepreload.json', '{rusak');
        $this->assertSame([], ModulePreloadHints::readList($dir), 'Daftar rusak diabaikan.');

        file_put_contents($listDir . '/modulepreload.json', json_encode(['chunks/a-1.js', 'chunks/a-1.js', '../x.js', 5]));
        $this->assertSame(['chunks/a-1.js'], ModulePreloadHints::readList($dir), 'Isi daftar disaring dan tidak ganda.');

        $out = ModulePreloadHints::injectIntoHtml('<head>' . ModulePreloadHints::HTML_PLACEHOLDER . '</head>', [], 'v1');
        $this->assertSame('<head></head>', $out, 'Daftar kosong hanya menghapus penanda.');

        unlink($listDir . '/modulepreload.json');
        rmdir($listDir);
        rmdir($dir . '/assets/dist');
        rmdir($dir . '/assets');
        rmdir($dir);
    }

    private function buildListMatchesTheEntryImports(): void
    {
        $public = dirname(__DIR__, 2) . '/public';
        $list = ModulePreloadHints::readList($public);
        $this->assertTrue(count($list) >= 5, 'public/assets/dist/js/modulepreload.json harus ada dan berisi file kode -- hasil `npm run build:js`.');

        $entry = (string) file_get_contents($public . '/assets/dist/js/app.js');
        foreach ($list as $chunk) {
            $this->assertTrue(is_file($public . '/assets/dist/js/' . $chunk), 'Daftar menyebut ' . $chunk . ' yang tidak ada; jalankan ulang `npm run build:js`.');
        }
        preg_match_all('~(?:^|;)import\s*(?:[^"\'();]*?from\s*)?"\./(chunks/[^"]+\.js)"~', $entry, $direct);
        foreach ($direct[1] ?? [] as $chunk) {
            $this->assertTrue(in_array($chunk, $list, true), 'app.js mengimpor ' . $chunk . ' tapi daftar tidak menyebutnya; jalankan ulang `npm run build:js`.');
        }
    }
}
