<?php

declare(strict_types=1);

namespace App\Modules\Admin\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Admin\Support\HomeShareMetadata;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\MasterData\Services\MasterDataService;

class WebConfigService
{
    private const MASTER_KEY = 'design_studio.theme_config';

    private MasterDataService $masters;

    public function __construct(MasterDataService $masters)
    {
        $this->masters = $masters;
    }

    public function get(array $user): array
    {
        AuthPolicy::requireAdmin($user);

        return $this->configFromTheme($this->theme());
    }

    public function update(array $user, array $payload): array
    {
        AuthPolicy::requireAdmin($user);
        $config = $this->normalizePayload($payload, $user);
        $theme = $this->themeWithConfig($this->theme(), $config);

        $this->masters->upsert(self::MASTER_KEY, [
            'display_name' => 'Konfigurasi WEB',
            'data' => $theme,
            'bump_version' => true,
        ]);
        $this->syncStaticHtmlMetadata($theme);

        return [
            'config' => $this->configFromTheme($theme),
            'theme' => $theme,
        ];
    }

    /** Tema tersimpan ditambah isian Konfigurasi WEB yang sudah diperiksa. */
    private function themeWithConfig(array $theme, array $config): array
    {
        $theme['brand'] = array_merge($theme['brand'] ?? [], [
            'appName' => $config['app_name'],
            'tagline' => $config['tagline'],
        ]);
        $theme['contact'] = array_merge($theme['contact'] ?? [], [
            'whatsapp' => $config['whatsapp_number'],
        ]);

        if ($config['icon_url'] !== null) {
            $theme['brand']['logoIcon'] = 'brandMark';
            $theme['brand']['logoMarkAsset'] = $config['icon_url'];
            $theme['brand']['iconUrl'] = $config['icon_url'];
        }

        // Favicon terpisah dari logo. Hanya diubah bila payload memuatnya;
        // dikosongkan = kembali memakai logo sebagai favicon.
        if ($config['has_favicon']) {
            if ($config['favicon_url'] === null) {
                unset($theme['brand']['faviconUrl']);
            } else {
                $theme['brand']['faviconUrl'] = $config['favicon_url'];
            }
        }

        // Meta halaman utama (judul, deskripsi, gambar saat carlynk.id/
        // dibagikan). Hanya isian yang dikirim yang diubah; kosong = dihapus.
        if ($config['meta'] !== []) {
            $share = is_array($theme[HomeShareMetadata::THEME_KEY] ?? null) ? $theme[HomeShareMetadata::THEME_KEY] : [];
            foreach ($config['meta'] as $key => $value) {
                if ($value === null) {
                    unset($share[$key]);
                } else {
                    $share[$key] = $value;
                }
            }
            if ($share === []) {
                unset($theme[HomeShareMetadata::THEME_KEY]);
            } else {
                $theme[HomeShareMetadata::THEME_KEY] = $share;
            }
        }

        if ($config['landing_page_route_name'] !== null) {
            $theme['landingPage'] = array_merge($theme['landingPage'] ?? [], [
                'routeName' => $config['landing_page_route_name'],
            ]);
        }

        return $theme;
    }

    public function theme(): array
    {
        try {
            $master = $this->masters->get(self::MASTER_KEY);
            return is_array($master['data'] ?? null) ? $master['data'] : [];
        } catch (\Throwable $exception) {
            return [];
        }
    }

    private function normalizePayload(array $payload, array $user): array
    {
        $appName = trim((string) ($payload['app_name'] ?? ''));
        $tagline = trim((string) ($payload['tagline'] ?? ''));
        $whatsapp = trim((string) ($payload['whatsapp_number'] ?? ''));
        $iconUrl = $this->nullableString($payload['icon_url'] ?? null);
        $hasFavicon = array_key_exists('favicon_url', $payload);
        $faviconUrl = $hasFavicon ? $this->nullableString($payload['favicon_url'] ?? null) : null;
        // Meta halaman utama: hanya kunci yang dikirim (payload => kunci tema).
        $meta = [];
        foreach (['meta_title' => 'title', 'meta_description' => 'description', 'meta_image_url' => 'imageUrl'] as $field => $themeKey) {
            if (array_key_exists($field, $payload)) {
                $meta[$themeKey] = HomeShareMetadata::line($payload[$field]);
            }
        }
        $hasLandingPage = array_key_exists('landing_page_route_name', $payload);
        $landingPageRouteName = $hasLandingPage ? $this->nullableString($payload['landing_page_route_name'] ?? null) : null;

        $errors = [];
        if ($appName === '') {
            $errors['app_name'] = 'Nama Web / Aplikasi wajib diisi.';
        }
        if ($tagline === '') {
            $errors['tagline'] = 'Tagline wajib diisi.';
        }
        if ($whatsapp === '' || preg_match('/^[0-9+()\-\s]{8,25}$/', $whatsapp) !== 1) {
            $errors['whatsapp_number'] = 'Nomor Whatsapp Aplikasi tidak valid.';
        }
        if ($iconUrl !== null && ! $this->isAllowedAssetUrl($iconUrl)) {
            $errors['icon_url'] = 'Icon URL harus berupa http(s), path upload, atau asset key aman.';
        }
        if ($faviconUrl !== null && ! $this->isAllowedAssetUrl($faviconUrl)) {
            $errors['favicon_url'] = 'Path favicon harus berupa http(s), path upload, atau asset key aman.';
        }
        if (isset($meta['title']) && mb_strlen($meta['title']) > HomeShareMetadata::MAX_TITLE_LENGTH) {
            $errors['meta_title'] = 'Judul meta maksimal ' . HomeShareMetadata::MAX_TITLE_LENGTH . ' karakter.';
        }
        if (isset($meta['description']) && mb_strlen($meta['description']) > HomeShareMetadata::MAX_DESCRIPTION_LENGTH) {
            $errors['meta_description'] = 'Deskripsi meta maksimal ' . HomeShareMetadata::MAX_DESCRIPTION_LENGTH . ' karakter.';
        }
        if (isset($meta['imageUrl']) && ! HomeShareMetadata::isShareableImageUrl($meta['imageUrl'])) {
            $errors['meta_image_url'] = 'Gambar meta harus berupa gambar JPG, PNG, atau WebP (bukan SVG).';
        }
        if ($landingPageRouteName !== null && ($user['role'] ?? null) !== 'super_admin') {
            $errors['landing_page_route_name'] = 'Landing page utama hanya dapat diubah oleh superadmin.';
        }
        if ($landingPageRouteName !== null && ! in_array($landingPageRouteName, $this->allowedLandingPageRouteNames(), true)) {
            $errors['landing_page_route_name'] = 'Landing page utama tidak valid.';
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        return [
            'icon_url' => $iconUrl,
            'has_favicon' => $hasFavicon,
            'favicon_url' => $faviconUrl,
            'app_name' => substr($appName, 0, 120),
            'tagline' => substr($tagline, 0, 180),
            'whatsapp_number' => $whatsapp,
            'landing_page_route_name' => $landingPageRouteName,
            'meta' => $meta,
        ];
    }

    private function configFromTheme(array $theme): array
    {
        return HomeShareMetadata::config($theme) + [
            'icon_url' => $theme['brand']['iconUrl'] ?? $theme['brand']['logoMarkAsset'] ?? null,
            'favicon_url' => $theme['brand']['faviconUrl'] ?? null,
            'app_name' => $theme['brand']['appName'] ?? 'BeliMobil',
            'tagline' => $theme['brand']['tagline'] ?? 'Satu platform untuk manajemen Showroom Mobil',
            'whatsapp_number' => $theme['contact']['whatsapp'] ?? '',
            'landing_page_route_name' => $theme['landingPage']['routeName'] ?? 'public.carlynk-landing',
        ];
    }

    private function allowedLandingPageRouteNames(): array
    {
        return [
            'public.carlynk-landing',
            'public.saas-landing',
            'public.catalog-alias',
            'public.auth-landing',
        ];
    }

    private function nullableString($value): ?string
    {
        $value = trim((string) ($value ?? ''));

        return $value === '' ? null : $value;
    }

    private function isAllowedAssetUrl(string $url): bool
    {
        return preg_match('/^https?:\/\//i', $url) === 1
            || (preg_match('/^\/(?!\/)[A-Za-z0-9._~!$&\'()*+,;=:@\/%-]*$/', $url) === 1 && stripos($url, 'javascript:') === false)
            || preg_match('/^[a-zA-Z0-9_.-]+$/', $url) === 1;
    }

    private function syncStaticHtmlMetadata(array $theme): void
    {
        foreach ([base_path('public/index.html'), base_path('public/app.html')] as $path) {
            if (! is_file($path) || ! is_writable($path)) {
                continue;
            }

            $html = file_get_contents($path);
            if (! is_string($html) || $html === '') {
                continue;
            }

            file_put_contents($path, $this->injectHtmlMetadata($html, $theme));
        }
    }

    private function injectHtmlMetadata(string $html, array $theme): string
    {
        $config = $this->configFromTheme($theme);
        $appName = (string) $config['app_name'];
        $tagline = (string) $config['tagline'];
        $iconUrl = $this->shareableIconUrl((string) ($config['icon_url'] ?? ''));
        $absoluteIconUrl = $iconUrl !== '' ? $this->absoluteUrl($iconUrl) : '';
        // Tab browser memakai favicon; belum diunggah = logo seperti dulu.
        $faviconUrl = $this->shareableIconUrl((string) ($config['favicon_url'] ?? '')) ?: $iconUrl;

        $html = preg_replace('/<title>.*?<\/title>/is', '<title>' . $this->escapeHtml($appName) . '</title>', $html, 1) ?? $html;

        foreach ([
            ['name', 'application-name', $appName],
            ['name', 'apple-mobile-web-app-title', $appName],
            ['name', 'description', $tagline],
            ['property', 'og:site_name', $appName],
            ['property', 'og:title', $appName],
            ['property', 'og:description', $tagline],
            ['name', 'twitter:title', $appName],
            ['name', 'twitter:description', $tagline],
        ] as [$attribute, $key, $content]) {
            $html = $this->upsertHtmlMeta($html, $attribute, $key, $content);
        }

        if ($faviconUrl !== '') {
            $html = $this->upsertHtmlLink($html, 'icon', $faviconUrl);
            $html = $this->upsertHtmlLink($html, 'shortcut icon', $faviconUrl);
            $html = $this->upsertHtmlLink($html, 'apple-touch-icon', $faviconUrl);
        }

        if ($absoluteIconUrl !== '') {
            $html = $this->upsertHtmlMeta($html, 'property', 'og:image', $absoluteIconUrl);
            $html = $this->upsertHtmlMeta($html, 'name', 'twitter:image', $absoluteIconUrl);
        }

        return $html;
    }

    private function upsertHtmlMeta(string $html, string $attribute, string $key, string $content): string
    {
        $tag = '<meta ' . $attribute . '="' . $this->escapeHtml($key) . '" content="' . $this->escapeHtml($content) . '">';
        $pattern = '/<meta\s+' . preg_quote($attribute, '/') . '=["\']' . preg_quote($key, '/') . '["\'][^>]*>/i';

        return preg_match($pattern, $html) === 1
            ? (preg_replace($pattern, $tag, $html, 1) ?? $html)
            : (preg_replace('/<\/head>/i', '    ' . $tag . "\n  </head>", $html, 1) ?? $html);
    }

    private function upsertHtmlLink(string $html, string $rel, string $href): string
    {
        $type = $this->iconMimeType($href);
        $tag = '<link rel="' . $this->escapeHtml($rel) . '" href="' . $this->escapeHtml($href) . '"' . ($type !== '' ? ' type="' . $this->escapeHtml($type) . '"' : '') . '>';
        $pattern = '/<link\s+rel=["\']' . preg_quote($rel, '/') . '["\'][^>]*>/i';

        return preg_match($pattern, $html) === 1
            ? (preg_replace($pattern, $tag, $html, 1) ?? $html)
            : (preg_replace('/<\/head>/i', '    ' . $tag . "\n  </head>", $html, 1) ?? $html);
    }

    private function shareableIconUrl(string $url): string
    {
        $url = trim($url);
        if ($url === '' || strpos($url, 'brand.') === 0 || ! $this->isAllowedAssetUrl($url)) {
            return '';
        }

        return $url;
    }

    private function absoluteUrl(string $url): string
    {
        if (preg_match('/^https?:\/\//i', $url) === 1) {
            return $url;
        }

        $baseUrl = rtrim((string) env('APP_URL', ''), '/');
        if ($baseUrl === '') {
            return $url;
        }

        return $baseUrl . '/' . ltrim($url, '/');
    }

    private function iconMimeType(string $href): string
    {
        if (preg_match('/\.svg(?:[?#].*)?$/i', $href) === 1) {
            return 'image/svg+xml';
        }
        if (preg_match('/\.png(?:[?#].*)?$/i', $href) === 1) {
            return 'image/png';
        }
        if (preg_match('/\.webp(?:[?#].*)?$/i', $href) === 1) {
            return 'image/webp';
        }

        return '';
    }

    private function escapeHtml(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
