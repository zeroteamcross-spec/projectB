<?php

declare(strict_types=1);

namespace App\Modules\Email\Support;

use App\Modules\Admin\Services\WebConfigService;
use Throwable;

/**
 * Tata letak bersama untuk email transaksional: versi teks dan HTML dibuat
 * dari isi yang sama, dan semua nilai dari pengguna di-escape di HTML.
 */
final class EmailLayout
{
    private string $brand;

    public function __construct(string $brand)
    {
        $this->brand = $brand;
    }

    public static function forBrand(?WebConfigService $webConfig): self
    {
        if ($webConfig !== null) {
            try {
                $name = trim((string) ($webConfig->theme()['brand']['appName'] ?? ''));

                if ($name !== '') {
                    return new self($name);
                }
            } catch (Throwable $exception) {
                // Pakai APP_NAME di bawah.
            }
        }

        return new self((string) config('app.name', 'BeliMobil'));
    }

    public function brand(): string
    {
        return $this->brand;
    }

    /**
     * @param array{
     *     greeting_name?: string,
     *     paragraphs?: array<int, string>,
     *     rows?: array<string, string>,
     *     action?: array{label: string, url: string}|null,
     *     image?: array{url: string, alt: string, caption?: string}|null,
     *     after?: array<int, string>,
     *     note?: string
     * } $content
     *
     * @return array{0: string, 1: string} [teks, html]
     */
    public function render(array $content): array
    {
        $greetingName = trim((string) ($content['greeting_name'] ?? ''));
        $greeting = 'Halo ' . ($greetingName !== '' ? $greetingName : 'Bapak/Ibu') . ',';
        $paragraphs = $content['paragraphs'] ?? [];
        $rows = $content['rows'] ?? [];
        $action = $content['action'] ?? null;
        $after = $content['after'] ?? [];
        $note = trim((string) ($content['note'] ?? ''));
        $image = self::image($content['image'] ?? null);

        return [
            $this->text($greeting, $paragraphs, $rows, $action, $after, $note, $image),
            $this->html($greeting, $paragraphs, $rows, $action, $after, $note, $image),
        ];
    }

    /**
     * Gambar dari alamat https saja (mis. kode QRIS Midtrans); selain itu
     * diabaikan supaya email tidak memuat alamat yang tidak jelas.
     *
     * @return array{url: string, alt: string, caption: string}|null
     */
    private static function image($image): ?array
    {
        if (! is_array($image)) {
            return null;
        }
        $url = trim((string) ($image['url'] ?? ''));
        if ($url === '' || stripos($url, 'https://') !== 0 || filter_var($url, FILTER_VALIDATE_URL) === false) {
            return null;
        }

        return [
            'url' => $url,
            'alt' => trim((string) ($image['alt'] ?? '')),
            'caption' => trim((string) ($image['caption'] ?? '')),
        ];
    }

    public static function rupiah($amount): string
    {
        return 'Rp ' . number_format((int) $amount, 0, ',', '.');
    }

    public static function dateTime(?string $value): string
    {
        $timestamp = $value !== null && trim($value) !== '' ? strtotime($value) : false;

        if ($timestamp === false) {
            return '-';
        }

        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $zones = ['Asia/Jakarta' => 'WIB', 'Asia/Pontianak' => 'WIB', 'Asia/Makassar' => 'WITA', 'Asia/Jayapura' => 'WIT'];
        $zone = $zones[date_default_timezone_get()] ?? '';

        return trim(sprintf(
            '%d %s %s, %s %s',
            (int) date('j', $timestamp),
            $months[(int) date('n', $timestamp) - 1],
            date('Y', $timestamp),
            date('H.i', $timestamp),
            $zone
        ));
    }

    public static function url(string $path): string
    {
        return rtrim((string) config('app.url', ''), '/') . '/' . ltrim($path, '/');
    }

    private function text(string $greeting, array $paragraphs, array $rows, ?array $action, array $after, string $note, ?array $image = null): string
    {
        $lines = [$greeting, ''];

        foreach ($paragraphs as $paragraph) {
            $lines[] = $paragraph;
            $lines[] = '';
        }

        if ($rows !== []) {
            foreach ($rows as $label => $value) {
                $lines[] = '- ' . $label . ': ' . $value;
            }
            $lines[] = '';
        }

        if ($image !== null) {
            $lines[] = ($image['alt'] !== '' ? $image['alt'] : 'Gambar') . ': ' . $image['url'];
            $lines[] = '';
        }

        if ($action !== null) {
            $lines[] = $action['label'] . ': ' . $action['url'];
            $lines[] = '';
        }

        foreach ($after as $paragraph) {
            $lines[] = $paragraph;
            $lines[] = '';
        }

        if ($note !== '') {
            $lines[] = $note;
            $lines[] = '';
        }

        $lines[] = 'Salam,';
        $lines[] = 'Tim ' . $this->brand;

        return implode("\n", $lines);
    }

    private function html(string $greeting, array $paragraphs, array $rows, ?array $action, array $after, string $note, ?array $image = null): string
    {
        $e = static function (string $value): string {
            return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        };
        $paragraphHtml = static function (array $items) use ($e): string {
            $html = '';
            foreach ($items as $item) {
                $html .= '<p style="margin:0 0 16px;">' . $e((string) $item) . '</p>';
            }

            return $html;
        };

        $table = '';
        if ($rows !== []) {
            $cells = '';
            foreach ($rows as $label => $value) {
                $cells .= '<tr><td style="padding:6px 12px 6px 0;color:#6b7280;vertical-align:top;">' . $e((string) $label) . '</td>'
                    . '<td style="padding:6px 0;color:#111827;font-weight:600;">' . $e((string) $value) . '</td></tr>';
            }
            $table = '<table role="presentation" style="border-collapse:collapse;margin:0 0 16px;">' . $cells . '</table>';
        }

        $imageHtml = '';
        if ($image !== null) {
            $imageHtml = '<p style="margin:0 0 16px;text-align:center;">'
                . '<img src="' . $e($image['url']) . '" alt="' . $e($image['alt']) . '" width="240" '
                . 'style="display:inline-block;width:240px;max-width:100%;height:auto;border:1px solid #e5e7eb;border-radius:8px;">'
                . ($image['caption'] !== '' ? '<br><span style="color:#6b7280;font-size:13px;">' . $e($image['caption']) . '</span>' : '')
                . '</p>';
        }

        $button = '';
        if ($action !== null) {
            $button = '<p style="margin:0 0 16px;"><a href="' . $e($action['url']) . '" '
                . 'style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:6px;font-weight:600;">'
                . $e($action['label']) . '</a></p>';
        }

        $noteHtml = $note !== ''
            ? '<p style="margin:0 0 16px;color:#6b7280;font-size:13px;">' . $e($note) . '</p>'
            : '';

        return '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>' . $e($this->brand) . '</title></head>'
            . '<body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#111827;">'
            . '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:28px;">'
            . '<p style="margin:0 0 16px;font-size:18px;font-weight:700;">' . $e($this->brand) . '</p>'
            . '<p style="margin:0 0 12px;">' . $e($greeting) . '</p>'
            . $paragraphHtml($paragraphs)
            . $table
            . $imageHtml
            . $button
            . $paragraphHtml($after)
            . $noteHtml
            . '<p style="margin:0;">Salam,<br>Tim ' . $e($this->brand) . '</p>'
            . '</div></body></html>';
    }
}
