<?php

declare(strict_types=1);

namespace App\Modules\Admin\Support;

/**
 * Menu Meta di Konfigurasi WEB (2026-12-28): judul, deskripsi, dan gambar
 * yang tampil saat halaman utama carlynk.id/ dibagikan (WhatsApp dan
 * sejenisnya). Hanya halaman utama; halaman lain tetap memakai Nama Web,
 * Tagline, dan logo, dan halaman showroom serta mobil memakai datanya
 * sendiri.
 *
 * Tersimpan di tema (master data design_studio.theme_config) pada kunci
 * THEME_KEY: { title, description, imageUrl }; isian kosong tidak disimpan.
 */
final class HomeShareMetadata
{
    public const THEME_KEY = 'homeShare';

    public const MAX_TITLE_LENGTH = 100;

    public const MAX_DESCRIPTION_LENGTH = 300;

    // Ukuran gambar hasil unggah (MasterAssetService::storeAppShareImage()):
    // ukuran umum pratinjau link yang melebar, supaya tampil besar.
    public const IMAGE_WIDTH = 1200;

    public const IMAGE_HEIGHT = 630;

    // Awalan berkas hasil unggah; hanya gambar ini yang ukurannya pasti.
    public const UPLOAD_PATH_PREFIX = '/uploads/master/apps/app-share-';

    /**
     * Isian tersimpan untuk API Konfigurasi WEB (null = belum diisi).
     *
     * @return array{meta_title: ?string, meta_description: ?string, meta_image_url: ?string}
     */
    public static function config(array $theme): array
    {
        $share = is_array($theme[self::THEME_KEY] ?? null) ? $theme[self::THEME_KEY] : [];

        return [
            'meta_title' => self::line($share['title'] ?? null),
            'meta_description' => self::line($share['description'] ?? null),
            'meta_image_url' => self::line($share['imageUrl'] ?? null),
        ];
    }

    /**
     * Nilai untuk shell halaman utama (public/index.php): hanya yang diisi,
     * dengan kunci share_* yang dibaca injectPublicMetadata(). Yang kosong
     * tetap memakai Nama Web, Tagline, dan logo seperti sebelumnya.
     *
     * @return array<string, string>
     */
    public static function forPage(array $theme): array
    {
        $config = self::config($theme);
        $page = [];
        if ($config['meta_title'] !== null) {
            $page['share_title'] = $config['meta_title'];
        }
        if ($config['meta_description'] !== null) {
            $page['share_description'] = $config['meta_description'];
        }

        $image = $config['meta_image_url'];
        if ($image !== null && self::isShareableImageUrl($image)) {
            $page['share_image_url'] = $image;
            if (strpos($image, self::UPLOAD_PATH_PREFIX) === 0) {
                $page['share_image_width'] = (string) self::IMAGE_WIDTH;
                $page['share_image_height'] = (string) self::IMAGE_HEIGHT;
            }
        }

        return $page;
    }

    /**
     * Alamat gambar yang boleh dipakai: http(s) atau path di situs ini, bukan
     * SVG (aplikasi chat tidak menampilkan SVG sebagai gambar pratinjau).
     */
    public static function isShareableImageUrl(string $url): bool
    {
        $url = trim($url);
        if ($url === '' || preg_match('/\.svg(?:[?#].*)?$/i', $url) === 1) {
            return false;
        }

        return preg_match('/^https?:\/\/[^\s"\'<>]+$/i', $url) === 1
            || preg_match('/^\/(?!\/)[A-Za-z0-9._~!$&\'()*+,;=:@\/%-]+$/', $url) === 1;
    }

    /** Satu baris teks: spasi dan baris baru dirapatkan, kosong = null. */
    public static function line($value): ?string
    {
        if (! is_string($value) && ! is_numeric($value)) {
            return null;
        }
        $text = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string) $value) ?? (string) $value;
        $text = trim(preg_replace('/\s+/u', ' ', $text) ?? $text);

        return $text === '' ? null : $text;
    }
}
