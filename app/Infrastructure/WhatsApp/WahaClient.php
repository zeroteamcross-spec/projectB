<?php

declare(strict_types=1);

namespace App\Infrastructure\WhatsApp;

use App\Core\Exceptions\HttpException;

/**
 * Klien WAHA (WhatsApp HTTP API, mesin GOWS) yang berjalan di Docker server
 * ini. Alamat dan kunci dari config/whatsapp.php (WAHA_BASE_URL,
 * WAHA_API_KEY). Kunci hanya dikirim di header X-Api-Key dan tidak pernah
 * ikut pesan error. Semua kegagalan WAHA menjadi satu pesan umum, karena
 * pesan aslinya berbahasa Inggris dan tidak berguna untuk pemilik showroom.
 *
 * Satu sesi WAHA = satu nomor WhatsApp. Nama sesi dipilih pemanggil
 * (ShowroomWaGatewayService memakai "showroom-{id}").
 */
class WahaClient
{
    public const UNAVAILABLE_MESSAGE = 'Layanan WhatsApp sedang tidak bisa dihubungi. Coba lagi sebentar lagi.';

    public const NOT_CONFIGURED_MESSAGE = 'WA Gateway belum disiapkan di server Carlynk. Hubungi admin Carlynk.';

    private string $baseUrl;

    private string $apiKey;

    private int $timeout;

    public function __construct(?string $baseUrl = null, ?string $apiKey = null, ?int $timeout = null)
    {
        $this->baseUrl = rtrim((string) ($baseUrl ?? config('whatsapp.waha.base_url', '')), '/');
        $this->apiKey = (string) ($apiKey ?? config('whatsapp.waha.api_key', ''));
        $this->timeout = max(3, (int) ($timeout ?? config('whatsapp.waha.timeout', 15)));
    }

    public function isConfigured(): bool
    {
        return $this->baseUrl !== '' && $this->apiKey !== '';
    }

    /** Data sesi (name, status, me, ...); null bila sesi belum ada. */
    public function session(string $name): ?array
    {
        return $this->request('GET', '/api/sessions/' . rawurlencode($name), null, true);
    }

    /** Membuat sesi baru dan langsung menyalakannya (status menjadi SCAN_QR_CODE). */
    public function createSession(string $name, array $metadata = []): void
    {
        $body = ['name' => $name, 'start' => true];
        if ($metadata !== []) {
            $body['config'] = ['metadata' => (object) $metadata];
        }
        $this->request('POST', '/api/sessions', $body);
    }

    public function startSession(string $name): void
    {
        $this->request('POST', '/api/sessions/' . rawurlencode($name) . '/start', []);
    }

    /**
     * QR untuk dipindai, sebagai data URL gambar PNG. null bila WAHA tidak
     * memberi QR (sesi sudah tersambung atau belum siap).
     */
    public function qrDataUrl(string $name): ?string
    {
        $qr = $this->request('GET', '/api/' . rawurlencode($name) . '/auth/qr', null, true, true);
        $mimetype = (string) ($qr['mimetype'] ?? '');
        $data = (string) ($qr['data'] ?? '');
        if ($mimetype !== 'image/png' || $data === '' || preg_match('/^[A-Za-z0-9+\/=]+$/', $data) !== 1) {
            return null;
        }

        return 'data:image/png;base64,' . $data;
    }

    /** Keluar dari WhatsApp (perangkat tertaut dilepas). */
    public function logout(string $name): void
    {
        $this->request('POST', '/api/sessions/' . rawurlencode($name) . '/logout', [], true);
    }

    public function deleteSession(string $name): void
    {
        $this->request('DELETE', '/api/sessions/' . rawurlencode($name), null, true);
    }

    /**
     * Mengirim pesan teks dari sesi ini ke nomor WhatsApp (format 62...).
     * Mengembalikan id pesan dari WAHA bila ada.
     */
    public function sendText(string $session, string $phone, string $text): ?string
    {
        $response = $this->request('POST', '/api/sendText', [
            'session' => $session,
            'chatId' => preg_replace('/\D+/', '', $phone) . '@c.us',
            'text' => $text,
            'linkPreview' => false,
        ]);
        $id = $response['id'] ?? null;
        if (is_array($id)) {
            $id = $id['_serialized'] ?? $id['id'] ?? null;
        }

        return is_string($id) && $id !== '' ? $id : null;
    }

    /**
     * @param bool $allowNotFound 404 (sesi belum ada) dijawab null, bukan error.
     * @param bool $allowUnprocessable 422 (mis. QR untuk sesi yang belum ada atau sudah tersambung) dijawab null.
     */
    protected function request(string $method, string $path, ?array $body = null, bool $allowNotFound = false, bool $allowUnprocessable = false): ?array
    {
        if (! $this->isConfigured()) {
            throw new HttpException(self::NOT_CONFIGURED_MESSAGE, 503);
        }
        if (! function_exists('curl_init')) {
            throw new HttpException(self::UNAVAILABLE_MESSAGE, 502);
        }

        $headers = ['Accept: application/json', 'X-Api-Key: ' . $this->apiKey];
        $options = [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => $this->timeout,
        ];
        if ($body !== null) {
            $headers[] = 'Content-Type: application/json';
            $options[CURLOPT_POSTFIELDS] = json_encode((object) $body, JSON_UNESCAPED_SLASHES);
        }
        $options[CURLOPT_HTTPHEADER] = $headers;

        $curl = curl_init($this->baseUrl . $path);
        curl_setopt_array($curl, $options);
        $raw = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);

        if ($raw === false || $status === 0) {
            throw new HttpException(self::UNAVAILABLE_MESSAGE, 502);
        }
        if (($status === 404 && $allowNotFound) || ($status === 422 && $allowUnprocessable)) {
            return null;
        }
        if ($status < 200 || $status >= 300) {
            throw new HttpException(self::UNAVAILABLE_MESSAGE, 502);
        }

        $decoded = json_decode((string) $raw, true);

        return is_array($decoded) ? $decoded : [];
    }
}
