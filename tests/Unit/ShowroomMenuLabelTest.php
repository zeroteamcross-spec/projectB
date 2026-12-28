<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Showrooms\Repositories\ShowroomMenuLabelRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomMenuLabelService;
use PDO;
use Tests\TestCase;

/**
 * Master Menu (2026-12-28): pemilik showroom memberi nama sendiri untuk menu
 * dan grup menu samping dasbornya. Setiap showroom menyimpan namanya
 * sendiri; simpan mengganti semua nama showroom itu. Sejak tugas 077 menu
 * juga bisa disembunyikan, kecuali Master Menu.
 */
class ShowroomMenuLabelTest extends TestCase
{
    private const OWNER = ['id' => 1, 'role' => 'seller'];

    public function run(): void
    {
        $this->theOwnerSavesTidiedNamesForTheirShowroom();
        $this->savingReplacesAllNamesAndAnEmptyListResets();
        $this->eachShowroomKeepsItsOwnNames();
        $this->onlyTheOwnerOrAdminCanSave();
        $this->badNamesAreRejectedPerMenu();
        $this->theOwnerHidesMenusAndShowsThemAgain();
        $this->savingNamesOnlyKeepsHiddenMenus();
        $this->masterMenuAndBadHiddenListsAreRejected();
    }

    private function theOwnerHidesMenusAndShowsThemAgain(): void
    {
        [$pdo, $service] = $this->services();

        $service->update(self::OWNER, 100, ['seller.cars' => 'Mobil Kami'], ['seller.master_inspection', 'seller.inspection', 'seller.inspection']);
        $this->assertSame(['seller.inspection', 'seller.master_inspection'], $service->hiddenFor(100), 'Kunci kembar dibuang, diurutkan.');
        $this->assertSame(['seller.cars' => 'Mobil Kami'], $service->labelsFor(100), 'Nama tersimpan bersama.');
        $this->assertSame([], $service->hiddenFor(101), 'Cabang lain tetap menampilkan semua menu.');
        $this->assertSame([], $service->hiddenFor(0));

        $service->update(self::OWNER, 100, ['seller.cars' => 'Mobil Kami'], ['seller.cars']);
        $this->assertSame(['seller.cars'], $service->hiddenFor(100), 'Simpan mengganti semua menu yang disembunyikan.');

        $service->update(self::OWNER, 100, [], ['seller.inspection']);
        $this->assertSame(['seller.inspection', 'seller.master_inspection'], $service->hiddenFor(100), 'Inspeksi disembunyikan: Master Inspeksi ikut.');
        $service->update(self::OWNER, 100, [], ['seller.master_inspection']);
        $this->assertSame(['seller.master_inspection'], $service->hiddenFor(100), 'Master Inspeksi bisa disembunyikan sendiri.');

        $service->update(self::OWNER, 100, [], []);
        $this->assertSame([], $service->hiddenFor(100), 'Daftar kosong = semua menu tampil lagi.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_hidden_menus')->fetchColumn());
    }

    private function savingNamesOnlyKeepsHiddenMenus(): void
    {
        [, $service] = $this->services();

        $service->update(self::OWNER, 100, [], ['seller.inspection']);
        $service->update(self::OWNER, 100, ['seller.cars' => 'Stok']);
        $this->assertSame(['seller.inspection', 'seller.master_inspection'], $service->hiddenFor(100), 'Tanpa daftar menu tersembunyi = tidak diubah.');

        $this->expectException(ForbiddenException::class, fn () => $service->update(['id' => 2, 'role' => 'seller'], 100, [], []));
        $this->expectException(ForbiddenException::class, fn () => $service->update(['id' => 7, 'role' => 'seller_staff', 'staff_showroom_id' => 100], 100, [], []));
        $this->assertSame(['seller.inspection', 'seller.master_inspection'], $service->hiddenFor(100), 'Bukan pemilik: tidak berubah.');
    }

    private function masterMenuAndBadHiddenListsAreRejected(): void
    {
        [, $service] = $this->services();

        $service->update(self::OWNER, 100, ['seller.cars' => 'Stok'], ['seller.inspection']);
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, [], ['seller.master_menu']), 'hidden_menus');
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, [], ['admin.users']), 'hidden_menus');
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, [], [['seller.cars']]), 'hidden_menus');
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, [], ['a' => 'seller.cars']), 'hidden_menus');
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, [], 'seller.cars'), 'hidden_menus');

        $tooMany = [];
        for ($index = 0; $index <= ShowroomMenuLabelService::MAX_HIDDEN; $index++) {
            $tooMany[] = 'seller.menu_' . $index;
        }
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, [], $tooMany), 'hidden_menus');

        $this->assertSame(['seller.inspection', 'seller.master_inspection'], $service->hiddenFor(100), 'Simpan yang ditolak tidak mengubah apa pun.');
        $this->assertSame(['seller.cars' => 'Stok'], $service->labelsFor(100));
    }

    private function theOwnerSavesTidiedNamesForTheirShowroom(): void
    {
        [, $service] = $this->services();

        $saved = $service->update(self::OWNER, 100, [
            'seller.cars' => '  Mobil   Kami ',
            'seller.group_showroom' => "Kelola\tShowroom",
            'seller.transactions' => '',
            'seller.customers' => null,
        ]);

        $this->assertSame(
            ['seller.cars' => 'Mobil Kami', 'seller.group_showroom' => 'Kelola Showroom'],
            $saved,
            'Spasi berlebih dirapikan, nama kosong berarti nama awal (tidak disimpan).'
        );
        $this->assertSame($saved, $service->labelsFor(100));
        $this->assertSame([], $service->labelsFor(0));
    }

    private function savingReplacesAllNamesAndAnEmptyListResets(): void
    {
        [$pdo, $service] = $this->services();

        $service->update(self::OWNER, 100, ['seller.cars' => 'Mobil Kami', 'seller.billing' => 'Tagihan']);
        $saved = $service->update(self::OWNER, 100, ['seller.cars' => 'Stok Mobil']);
        $this->assertSame(['seller.cars' => 'Stok Mobil'], $saved, 'Nama yang tidak dikirim lagi kembali ke nama awal.');

        $this->assertSame([], $service->update(self::OWNER, 100, []), 'Kembalikan semua: daftar kosong.');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_menu_labels WHERE showroom_id = 100')->fetchColumn());
    }

    private function eachShowroomKeepsItsOwnNames(): void
    {
        [, $service] = $this->services();

        $service->update(self::OWNER, 100, ['seller.cars' => 'Mobil Kami']);
        $service->update(self::OWNER, 101, ['seller.cars' => 'Unit Cabang Dua']);
        $service->update(['id' => 2, 'role' => 'seller'], 200, ['seller.cars' => 'Garasi']);

        $this->assertSame(['seller.cars' => 'Mobil Kami'], $service->labelsFor(100));
        $this->assertSame(['seller.cars' => 'Unit Cabang Dua'], $service->labelsFor(101), 'Cabang kedua punya nama sendiri.');
        $this->assertSame(['seller.cars' => 'Garasi'], $service->labelsFor(200));
    }

    private function onlyTheOwnerOrAdminCanSave(): void
    {
        [, $service] = $this->services();

        $this->expectException(ForbiddenException::class, fn () => $service->update(['id' => 2, 'role' => 'seller'], 100, ['seller.cars' => 'Curian']));
        $this->expectException(
            ForbiddenException::class,
            fn () => $service->update(['id' => 7, 'role' => 'seller_staff', 'staff_showroom_id' => 100], 100, ['seller.cars' => 'Staf']),
            null
        );
        $this->assertSame([], $service->labelsFor(100), 'Penolakan tidak menyimpan apa pun.');

        $this->assertSame(['seller.cars' => 'Oleh Admin'], $service->update(['id' => 9, 'role' => 'admin'], 100, ['seller.cars' => 'Oleh Admin']));
        $this->expectException(NotFoundException::class, fn () => $service->update(self::OWNER, 999, []));
    }

    private function badNamesAreRejectedPerMenu(): void
    {
        [, $service] = $this->services();

        $this->expectException(
            ValidationException::class,
            fn () => $service->update(self::OWNER, 100, ['seller.cars' => str_repeat('a', ShowroomMenuLabelService::MAX_LABEL_LENGTH + 1)]),
            'labels.seller.cars'
        );
        $this->assertSame(
            ['seller.cars' => str_repeat('é', ShowroomMenuLabelService::MAX_LABEL_LENGTH)],
            $service->update(self::OWNER, 100, ['seller.cars' => str_repeat('é', ShowroomMenuLabelService::MAX_LABEL_LENGTH)]),
            'Batas dihitung per huruf, bukan per byte.'
        );
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, ['admin.users' => 'Bukan menu showroom']), 'labels');
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, ['seller.cars' => ['bukan teks']]), 'labels.seller.cars');
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, 'seller.cars'), 'labels');

        $tooMany = [];
        for ($index = 0; $index <= ShowroomMenuLabelService::MAX_LABELS; $index++) {
            $tooMany['seller.menu_' . $index] = 'Menu ' . $index;
        }
        $this->expectException(ValidationException::class, fn () => $service->update(self::OWNER, 100, $tooMany), 'labels');

        $this->assertSame(
            ['seller.cars' => str_repeat('é', ShowroomMenuLabelService::MAX_LABEL_LENGTH)],
            $service->labelsFor(100),
            'Simpan yang ditolak tidak mengubah nama yang sudah ada.'
        );
    }

    /**
     * Showroom #100 dan #101 milik pemilik #1 (dua cabang), #200 milik
     * pemilik #2.
     *
     * @return array{0: PDO, 1: ShowroomMenuLabelService}
     */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE showroom_menu_labels (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, menu_key TEXT NOT NULL,
            label TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL,
            UNIQUE (showroom_id, menu_key)
        )');
        $pdo->exec('CREATE TABLE showroom_hidden_menus (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, menu_key TEXT NOT NULL,
            created_at TEXT NOT NULL, UNIQUE (showroom_id, menu_key)
        )');

        $showrooms = new class ($pdo) extends ShowroomRepository {
            public function findById(int $id): ?array
            {
                $owners = [100 => 1, 101 => 1, 200 => 2];

                return isset($owners[$id]) ? ['id' => $id, 'user_id' => $owners[$id]] : null;
            }
        };

        return [$pdo, new ShowroomMenuLabelService($showrooms, new ShowroomMenuLabelRepository($pdo))];
    }
}
