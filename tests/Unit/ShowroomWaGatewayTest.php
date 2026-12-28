<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\NotFoundException;
use App\Infrastructure\WhatsApp\WahaClient;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomWaGatewayService;
use App\Modules\Showrooms\Support\PlanWaGateway;
use Tests\TestCase;

/**
 * WA Gateway (2026-12-28): setiap showroom menyambungkan nomor WhatsApp-nya
 * sendiri lewat QR WAHA. Hanya pemilik, hanya paket yang dicentang
 * "Termasuk WA Gateway" (berlaku langsung), satu sesi WAHA per showroom.
 * WAHA diganti tiruan yang menyimpan sesi di memori.
 */
class ShowroomWaGatewayTest extends TestCase
{
    private const OWNER = ['id' => 1, 'role' => 'seller'];

    public function run(): void
    {
        $this->planFlagIsOffUnlessTicked();
        $this->ownerSeesPlanAndNotConnected();
        $this->connectMakesOneSessionPerShowroomWithQr();
        $this->connectedSessionShowsPhoneAndName();
        $this->stoppedSessionStartsAndFailedSessionIsRemade();
        $this->planWithoutWaGatewayIsLockedButCanDisconnect();
        $this->onlyTheOwnerOrAdminCanUseIt();
        $this->notConfiguredServerSaysSoWithoutCallingWaha();
    }

    private function planFlagIsOffUnlessTicked(): void
    {
        $this->assertTrue(! PlanWaGateway::planAllows(null));
        $this->assertTrue(! PlanWaGateway::planAllows(['name' => 'Lama']), 'Paket tanpa kolom ini tidak termasuk.');
        $this->assertTrue(! PlanWaGateway::planAllows(['allows_wa_gateway' => false]));
        $this->assertTrue(PlanWaGateway::planAllows(['allows_wa_gateway' => true]));
        $this->assertTrue(PlanWaGateway::planAllows(['allows_wa_gateway' => '1']));
    }

    private function ownerSeesPlanAndNotConnected(): void
    {
        [$service] = $this->services();
        $status = $service->status(self::OWNER, 100);

        $this->assertSame([
            'configured' => true,
            'allowed' => true,
            'plan_name' => 'Paket Pro',
            'status' => 'not_connected',
            'phone' => null,
            'name' => null,
        ], $status);
    }

    private function connectMakesOneSessionPerShowroomWithQr(): void
    {
        [$service, $waha] = $this->services();

        $this->assertSame('scan_qr', $service->connect(self::OWNER, 100)['status']);
        $this->assertSame('scan_qr', $service->connect(self::OWNER, 100)['status'], 'Menekan lagi tidak membuat sesi kedua.');
        $this->assertSame(1, count(array_filter($waha->calls, static fn (string $call): bool => $call === 'POST /api/sessions')));
        $this->assertSame(['showroom-100'], array_keys($waha->sessions));
        $this->assertSame('100', $waha->sessions['showroom-100']['config']['metadata']['showroom_id']);

        $result = $service->qr(self::OWNER, 100);
        $this->assertSame('data:image/png;base64,iVBORw0KGgo=', $result['qr']);
        $this->assertSame('scan_qr', $result['status']['status']);

        // Cabang lain milik pemilik yang sama punya sesinya sendiri.
        $service->connect(self::OWNER, 102);
        $this->assertSame(['showroom-100', 'showroom-102'], array_keys($waha->sessions));
    }

    private function connectedSessionShowsPhoneAndName(): void
    {
        [$service, $waha] = $this->services();
        $waha->sessions['showroom-100'] = [
            'name' => 'showroom-100',
            'status' => 'WORKING',
            'me' => ['id' => '6281234567890@c.us', 'pushName' => 'Focus Motor'],
        ];

        $status = $service->status(self::OWNER, 100);
        $this->assertSame('connected', $status['status']);
        $this->assertSame('6281234567890', $status['phone']);
        $this->assertSame('Focus Motor', $status['name']);
        $this->assertNull($service->qr(self::OWNER, 100)['qr'], 'Tidak ada QR setelah tersambung.');
        $this->assertSame('connected', $service->connect(self::OWNER, 100)['status'], 'Hubungkan lagi tidak mengganggu sesi yang tersambung.');

        $after = $service->disconnect(self::OWNER, 100);
        $this->assertSame('not_connected', $after['status']);
        $this->assertSame([], $waha->sessions);
        $this->assertTrue(in_array('POST /api/sessions/showroom-100/logout', $waha->calls, true), 'Keluar dari WhatsApp sebelum dihapus.');
    }

    private function stoppedSessionStartsAndFailedSessionIsRemade(): void
    {
        [$service, $waha] = $this->services();
        $waha->sessions['showroom-100'] = ['name' => 'showroom-100', 'status' => 'STOPPED', 'me' => null];
        $this->assertSame('not_connected', $service->status(self::OWNER, 100)['status'], 'Sesi berhenti = belum tersambung.');
        $this->assertSame('scan_qr', $service->connect(self::OWNER, 100)['status']);
        $this->assertTrue(in_array('POST /api/sessions/showroom-100/start', $waha->calls, true));

        $waha->sessions['showroom-100']['status'] = 'FAILED';
        $this->assertSame('failed', $service->status(self::OWNER, 100)['status']);
        $this->assertSame('scan_qr', $service->connect(self::OWNER, 100)['status']);
        $this->assertTrue(in_array('DELETE /api/sessions/showroom-100', $waha->calls, true), 'Sesi gagal dibuat ulang.');
    }

    private function planWithoutWaGatewayIsLockedButCanDisconnect(): void
    {
        [$service, $waha] = $this->services();
        $status = $service->status(self::OWNER, 101);
        $this->assertSame(false, $status['allowed']);
        $this->assertSame('Paket Basic', $status['plan_name']);

        $this->expectException(ForbiddenException::class, fn () => $service->connect(self::OWNER, 101));
        $this->expectException(ForbiddenException::class, fn () => $service->qr(self::OWNER, 101));
        $this->assertSame([], $waha->sessions, 'Paket terkunci tidak membuat sesi.');

        // Nomor yang tersambung sebelum centangnya dilepas tetap bisa diputus.
        $waha->sessions['showroom-101'] = ['name' => 'showroom-101', 'status' => 'WORKING', 'me' => ['id' => '628111@c.us']];
        $this->assertSame('connected', $service->status(self::OWNER, 101)['status']);
        $service->disconnect(self::OWNER, 101);
        $this->assertSame([], $waha->sessions);

        // Paket yang tidak ada di Master Harga juga terkunci.
        $this->assertSame(false, $service->status(self::OWNER, 103)['allowed']);
    }

    private function onlyTheOwnerOrAdminCanUseIt(): void
    {
        [$service, $waha] = $this->services();
        $this->expectException(ForbiddenException::class, fn () => $service->status(['id' => 2, 'role' => 'seller'], 100));
        $this->expectException(ForbiddenException::class, fn () => $service->connect(['id' => 7, 'role' => 'seller_staff', 'staff_showroom_id' => 100], 100));
        $this->expectException(ForbiddenException::class, fn () => $service->disconnect(['id' => 2, 'role' => 'seller'], 100));
        $this->assertSame([], $waha->sessions, 'Penolakan tidak membuat sesi.');
        $this->expectException(NotFoundException::class, fn () => $service->status(self::OWNER, 999));

        $this->assertSame('scan_qr', $service->connect(['id' => 9, 'role' => 'admin'], 100)['status']);
    }

    private function notConfiguredServerSaysSoWithoutCallingWaha(): void
    {
        [$service, $waha] = $this->services(false);
        $status = $service->status(self::OWNER, 100);
        $this->assertSame(false, $status['configured']);
        $this->assertSame('not_connected', $status['status']);
        $this->assertSame([], $waha->calls);
        $this->expectException(HttpException::class, fn () => $service->connect(self::OWNER, 100));
        $this->expectException(HttpException::class, fn () => $service->disconnect(self::OWNER, 100));
    }

    /** @return array{0: ShowroomWaGatewayService, 1: object} */
    private function services(bool $configured = true): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE master_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT, master_key TEXT NOT NULL, data_json TEXT NOT NULL,
            api_version_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE api_versions (
            id INTEGER PRIMARY KEY AUTOINCREMENT, resource_name TEXT NOT NULL, display_name TEXT NULL,
            version_number INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');
        $plans = json_encode(['plans' => [
            ['name' => 'Paket Pro', 'allows_wa_gateway' => true],
            ['name' => 'Paket Basic'],
            ['name' => 'Paket Lama', 'allows_wa_gateway' => false],
        ]]);
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('pricing.plans', :json, '2026-01-01 00:00:00')");
        $stmt->execute(['json' => $plans]);

        $showrooms = new class ($pdo) extends ShowroomRepository {
            public function findById(int $id): ?array
            {
                $rows = [
                    100 => ['user_id' => 1, 'selected_plan_name' => 'Paket Pro'],
                    101 => ['user_id' => 1, 'selected_plan_name' => 'Paket Basic'],
                    102 => ['user_id' => 1, 'selected_plan_name' => 'Paket Pro'],
                    103 => ['user_id' => 1, 'selected_plan_name' => 'Paket Hilang'],
                ];

                return isset($rows[$id]) ? ['id' => $id] + $rows[$id] : null;
            }
        };

        $waha = new class ($configured) extends WahaClient {
            /** @var array<string, array> */
            public array $sessions = [];

            /** @var list<string> */
            public array $calls = [];

            public function __construct(bool $configured)
            {
                parent::__construct($configured ? 'http://waha.test' : '', $configured ? 'kunci-uji' : '');
            }

            protected function request(string $method, string $path, ?array $body = null, bool $allowNotFound = false, bool $allowUnprocessable = false): ?array
            {
                if (! $this->isConfigured()) {
                    throw new HttpException(self::NOT_CONFIGURED_MESSAGE, 503);
                }
                $this->calls[] = $method . ' ' . $path;

                if ($method === 'POST' && $path === '/api/sessions') {
                    $name = (string) $body['name'];
                    $config = json_decode(json_encode($body['config'] ?? []), true);
                    $this->sessions[$name] = ['name' => $name, 'status' => 'SCAN_QR_CODE', 'me' => null, 'config' => $config];

                    return $this->sessions[$name];
                }
                if (preg_match('#^/api/sessions/([^/]+)(?:/(start|logout))?$#', $path, $m) === 1) {
                    $name = rawurldecode($m[1]);
                    $action = $m[2] ?? '';
                    if (! isset($this->sessions[$name])) {
                        if ($allowNotFound) {
                            return null;
                        }
                        throw new HttpException(self::UNAVAILABLE_MESSAGE, 502);
                    }
                    if ($method === 'DELETE') {
                        unset($this->sessions[$name]);

                        return [];
                    }
                    if ($action === 'start') {
                        $this->sessions[$name]['status'] = 'SCAN_QR_CODE';
                    } elseif ($action === 'logout') {
                        $this->sessions[$name]['status'] = 'STOPPED';
                        $this->sessions[$name]['me'] = null;
                    }

                    return $this->sessions[$name];
                }
                if (preg_match('#^/api/([^/]+)/auth/qr$#', $path, $m) === 1) {
                    $session = $this->sessions[rawurldecode($m[1])] ?? null;
                    if (($session['status'] ?? '') !== 'SCAN_QR_CODE') {
                        return null;
                    }

                    return ['mimetype' => 'image/png', 'data' => 'iVBORw0KGgo='];
                }

                throw new HttpException('Jalur tiruan tidak dikenal: ' . $method . ' ' . $path, 500);
            }
        };

        return [new ShowroomWaGatewayService($showrooms, new MasterDataRepository($pdo), $waha), $waha];
    }
}
