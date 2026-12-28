<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\NotFoundException;
use App\Infrastructure\WhatsApp\WahaClient;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\PlanWaGateway;

/**
 * WA Gateway dasbor showroom (keputusan pemilik produk 2026-12-28): setiap
 * showroom menyambungkan nomor WhatsApp-nya sendiri dengan memindai QR,
 * untuk Notifikasi WA alur transaksi (tugas 084, ShowroomWaNotifier).
 *
 * - Hanya pemilik showroom (ShowroomPolicy::ensureOwnedByUser); staf tidak.
 * - Hanya paket yang dicentang "Termasuk WA Gateway" di Master Harga,
 *   berlaku langsung (PlanWaGateway). Paket lain melihat halaman terkunci,
 *   tetapi tetap bisa memutus nomor yang sudah tersambung.
 * - Satu showroom (cabang) = satu sesi WAHA bernama "showroom-{id}". Status
 *   dan nomornya dibaca langsung dari WAHA; tidak ada tabel sendiri.
 */
final class ShowroomWaGatewayService
{
    public const SESSION_PREFIX = 'showroom-';

    public const LOCKED_MESSAGE = 'Paket showroom Anda belum termasuk WA Gateway. Ganti ke paket yang termasuk WA Gateway di halaman Langganan.';

    private const PLANS_KEY = 'pricing.plans';

    private ShowroomRepository $showrooms;

    private MasterDataRepository $masters;

    private WahaClient $waha;

    public function __construct(ShowroomRepository $showrooms, MasterDataRepository $masters, WahaClient $waha)
    {
        $this->showrooms = $showrooms;
        $this->masters = $masters;
        $this->waha = $waha;
    }

    public static function sessionName(int $showroomId): string
    {
        return self::SESSION_PREFIX . $showroomId;
    }

    /** Status WA Gateway showroom ini untuk halaman WA Gateway. */
    public function status(array $user, int $showroomId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $session = $this->waha->isConfigured() ? $this->waha->session(self::sessionName($showroomId)) : null;

        return $this->describe($showroom, $session);
    }

    /**
     * Menyiapkan sesi supaya QR bisa dipindai: sesi baru dibuat, sesi yang
     * berhenti dinyalakan lagi, dan sesi yang gagal dibuat ulang. Sesi yang
     * sudah tersambung atau sedang menunggu QR dibiarkan.
     */
    public function connect(array $user, int $showroomId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureUsable($showroom);
        $name = self::sessionName($showroomId);
        $session = $this->waha->session($name);
        $status = (string) ($session['status'] ?? '');

        if ($session === null) {
            $this->waha->createSession($name, ['showroom_id' => (string) $showroomId]);
        } elseif ($status === 'STOPPED') {
            $this->waha->startSession($name);
        } elseif ($status === 'FAILED') {
            $this->waha->deleteSession($name);
            $this->waha->createSession($name, ['showroom_id' => (string) $showroomId]);
        }

        return $this->describe($showroom, $this->waha->session($name));
    }

    /** Status dan QR terbaru (data URL PNG; null bila tidak sedang menunggu QR). */
    public function qr(array $user, int $showroomId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureUsable($showroom);
        $name = self::sessionName($showroomId);
        $session = $this->waha->session($name);
        $qr = ($session['status'] ?? null) === 'SCAN_QR_CODE' ? $this->waha->qrDataUrl($name) : null;

        return ['status' => $this->describe($showroom, $session), 'qr' => $qr];
    }

    /**
     * Memutus nomor WhatsApp showroom: keluar dari WhatsApp lalu sesinya
     * dihapus. Tetap boleh walau paketnya tidak termasuk WA Gateway, supaya
     * nomor yang sudah tersambung bisa dilepas.
     */
    public function disconnect(array $user, int $showroomId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        if (! $this->waha->isConfigured()) {
            throw new HttpException(WahaClient::NOT_CONFIGURED_MESSAGE, 503);
        }
        $name = self::sessionName($showroomId);

        if ($this->waha->session($name) !== null) {
            try {
                $this->waha->logout($name);
            } catch (HttpException $exception) {
                // Sesi yang belum tersambung bisa menolak logout; tetap dihapus.
            }
            $this->waha->deleteSession($name);
        }

        return $this->describe($showroom, null);
    }

    /** Paket showroom ini termasuk WA Gateway (centang Master Harga, berlaku langsung). */
    public function allowsShowroom(array $showroom): bool
    {
        return $this->allowed($showroom);
    }

    /**
     * Nomor WhatsApp yang sedang tersambung di sesi showroom ini (62...);
     * null bila WAHA belum disiapkan atau sesinya tidak tersambung.
     */
    public function connectedPhone(int $showroomId): ?string
    {
        if (! $this->waha->isConfigured()) {
            return null;
        }
        $session = $this->waha->session(self::sessionName($showroomId));
        if (self::statusOf($session) !== 'connected') {
            return null;
        }

        return self::phoneFrom($session['me']['id'] ?? null) ?? '';
    }

    private function ownedShowroom(array $user, int $showroomId): array
    {
        $showroom = $this->showrooms->findById($showroomId);
        if ($showroom === null) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $showroom;
    }

    private function ensureUsable(array $showroom): void
    {
        if (! $this->waha->isConfigured()) {
            throw new HttpException(WahaClient::NOT_CONFIGURED_MESSAGE, 503);
        }
        if (! $this->allowed($showroom)) {
            throw new ForbiddenException(self::LOCKED_MESSAGE);
        }
    }

    private function allowed(array $showroom): bool
    {
        return PlanWaGateway::planAllows($this->plan($showroom['selected_plan_name'] ?? null));
    }

    /** Paket Master Harga dengan nama ini (aktif atau tidak); null bila tidak ada. */
    private function plan(?string $planName): ?array
    {
        $planName = trim((string) $planName);
        if ($planName === '') {
            return null;
        }

        $master = $this->masters->findByKey(self::PLANS_KEY);
        $data = $master ? (json_decode((string) $master['data_json'], true) ?: []) : [];
        foreach ((array) ($data['plans'] ?? []) as $plan) {
            if (is_array($plan) && trim((string) ($plan['name'] ?? '')) === $planName) {
                return $plan;
            }
        }

        return null;
    }

    private function describe(array $showroom, ?array $session): array
    {
        $status = self::statusOf($session);
        $me = $status === 'connected' && is_array($session['me'] ?? null) ? $session['me'] : [];
        $planName = trim((string) ($showroom['selected_plan_name'] ?? ''));
        $name = trim((string) ($me['pushName'] ?? ''));

        return [
            'configured' => $this->waha->isConfigured(),
            'allowed' => $this->allowed($showroom),
            'plan_name' => $planName !== '' ? $planName : null,
            'status' => $status,
            'phone' => self::phoneFrom($me['id'] ?? null),
            'name' => $name !== '' ? $name : null,
        ];
    }

    /** not_connected | starting | scan_qr | connected | failed (STOPPED = not_connected). */
    private static function statusOf(?array $session): string
    {
        return match ((string) ($session['status'] ?? '')) {
            'STARTING' => 'starting',
            'SCAN_QR_CODE' => 'scan_qr',
            'WORKING' => 'connected',
            'FAILED' => 'failed',
            default => 'not_connected',
        };
    }

    /** "6281234567890@c.us" -> "6281234567890"; null bila bukan nomor telepon. */
    private static function phoneFrom($id): ?string
    {
        if (! is_string($id) || preg_match('/^(\d{6,20})@c\.us$/', $id, $match) !== 1) {
            return null;
        }

        return $match[1];
    }
}
