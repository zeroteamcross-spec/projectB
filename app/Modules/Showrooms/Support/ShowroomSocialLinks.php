<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Akun sosial media showroom (Instagram, Facebook, YouTube, TikTok) yang
 * diisi pemilik di Showroom Saya dan tampil di kartu Info Showroom pada
 * Beranda pembeli.
 *
 * Pemilik boleh mengetik nama akun ("@hakimmobil", "hakimmobil") atau link
 * lengkap ("instagram.com/hakimmobil", "https://www.tiktok.com/@hakimmobil").
 * Yang disimpan selalu link https lengkap ke situs jaringan itu, supaya
 * halaman pembeli tinggal memakainya. Link ke situs lain ditolak: tombol
 * "Instagram" tidak boleh membawa pembeli ke alamat yang bukan Instagram.
 */
final class ShowroomSocialLinks
{
    /** Kolom showrooms => jaringan, urut sesuai tampilan. */
    public const FIELDS = [
        'instagram_url' => 'instagram',
        'facebook_url' => 'facebook',
        'youtube_url' => 'youtube',
        'tiktok_url' => 'tiktok',
    ];

    public const MAX_LENGTH = 255;

    private const NETWORKS = [
        'instagram' => [
            'label' => 'Instagram',
            'domains' => ['instagram.com', 'instagr.am'],
            'profile' => 'https://www.instagram.com/%s',
            'username' => '@namaakun',
            'example' => 'instagram.com/namaakun',
        ],
        'facebook' => [
            'label' => 'Facebook',
            'domains' => ['facebook.com', 'fb.com', 'fb.me'],
            'profile' => 'https://www.facebook.com/%s',
            'username' => 'namahalaman',
            'example' => 'facebook.com/namahalaman',
        ],
        'youtube' => [
            'label' => 'YouTube',
            'domains' => ['youtube.com', 'youtu.be'],
            'profile' => 'https://www.youtube.com/@%s',
            'username' => '@namakanal',
            'example' => 'youtube.com/@namakanal',
        ],
        'tiktok' => [
            'label' => 'TikTok',
            'domains' => ['tiktok.com'],
            'profile' => 'https://www.tiktok.com/@%s',
            'username' => '@namaakun',
            'example' => 'tiktok.com/@namaakun',
        ],
    ];

    /** Nama akun: huruf, angka, titik, garis bawah, dan tanda hubung. */
    private const USERNAME_PATTERN = '/^[A-Za-z0-9._-]{1,100}$/';

    /**
     * Pesan kesalahan untuk isian satu kolom, atau null bila isiannya bisa
     * dipakai (termasuk kosong, artinya akun itu dihapus).
     */
    public static function error(string $field, mixed $value): ?string
    {
        return self::parse($field, $value)['error'];
    }

    /** Link https lengkap yang disimpan, atau null bila kosong/tidak sah. */
    public static function normalize(string $field, mixed $value): ?string
    {
        return self::parse($field, $value)['url'];
    }

    /**
     * @return array{url: ?string, error: ?string}
     */
    private static function parse(string $field, mixed $value): array
    {
        $network = self::NETWORKS[self::FIELDS[$field] ?? ''] ?? null;
        if ($network === null) {
            return ['url' => null, 'error' => 'Jenis sosial media tidak dikenal.'];
        }

        $text = trim((string) ($value ?? ''));
        if ($text === '') {
            return ['url' => null, 'error' => null];
        }

        $invalid = sprintf(
            'Isi %s dengan nama akun (contoh: %s) atau link %s.',
            $network['label'],
            $network['username'],
            $network['example']
        );

        $url = self::looksLikeLink($text)
            ? self::fromLink($text, $network['domains'])
            : self::fromUsername($text, $network['profile']);

        if ($url === null) {
            return ['url' => null, 'error' => $invalid];
        }
        if (strlen($url) > self::MAX_LENGTH) {
            return ['url' => null, 'error' => sprintf('Link %s terlalu panjang (maksimal %d karakter).', $network['label'], self::MAX_LENGTH)];
        }

        return ['url' => $url, 'error' => null];
    }

    /**
     * Link bila ada "/" atau ":" (skema), atau berupa domain salah satu
     * jaringan tanpa path ("instagram.com"). Nama akun bertitik seperti
     * "toko.jaya" tetap dianggap nama akun.
     */
    private static function looksLikeLink(string $text): bool
    {
        if (str_contains($text, '/') || str_contains($text, ':')) {
            return true;
        }
        $host = strtolower($text);
        foreach (self::NETWORKS as $network) {
            foreach ($network['domains'] as $domain) {
                if ($host === $domain || str_ends_with($host, '.' . $domain)) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Link yang diketik pemilik, dengan atau tanpa "https://". Hanya http/https
     * ke domain jaringan itu (atau subdomainnya, mis. m.facebook.com,
     * vt.tiktok.com), dan harus menunjuk ke halaman tertentu, bukan beranda
     * situsnya saja. Disimpan sebagai https.
     */
    private static function fromLink(string $text, array $domains): ?string
    {
        if (preg_match('/\s/', $text) === 1) {
            return null;
        }
        if (preg_match('#^[a-z][a-z0-9+.-]*://#i', $text) !== 1) {
            if (preg_match('#^[a-z][a-z0-9+.-]*:#i', $text) === 1) {
                // "javascript:..." dan skema lain tanpa "//".
                return null;
            }
            $text = 'https://' . ltrim($text, '/');
        }

        $parts = parse_url($text);
        if (! is_array($parts)) {
            return null;
        }
        $scheme = strtolower((string) ($parts['scheme'] ?? ''));
        $host = strtolower((string) ($parts['host'] ?? ''));
        if (! in_array($scheme, ['http', 'https'], true) || $host === '' || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) {
            return null;
        }

        $allowed = false;
        foreach ($domains as $domain) {
            if ($host === $domain || str_ends_with($host, '.' . $domain)) {
                $allowed = true;
                break;
            }
        }
        if (! $allowed) {
            return null;
        }

        $path = (string) ($parts['path'] ?? '');
        $query = (string) ($parts['query'] ?? '');
        if (trim($path, '/') === '' && $query === '') {
            return null;
        }
        // Hanya karakter yang memang boleh ada di alamat web (RFC 3986).
        if (preg_match('#^[A-Za-z0-9._~!$&()*+,;=:@%/-]*$#', $path) !== 1
            || preg_match('#^[A-Za-z0-9._~!$&()*+,;=:@%/?-]*$#', $query) !== 1) {
            return null;
        }

        return 'https://' . $host . $path . ($query !== '' ? '?' . $query : '');
    }

    private static function fromUsername(string $text, string $profile): ?string
    {
        $username = ltrim($text, '@');
        if (preg_match(self::USERNAME_PATTERN, $username) !== 1 || trim($username, '.-_') === '') {
            return null;
        }

        return sprintf($profile, $username);
    }
}
