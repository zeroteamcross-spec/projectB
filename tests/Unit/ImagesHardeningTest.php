<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Images\Policies\CarImagePolicy;
use App\Modules\Images\Jobs\PurgeDeletedCarImagesJob;
use App\Modules\Images\Repositories\CarImageRepository;
use App\Modules\Images\Requests\UploadCarImageRequest;
use App\Modules\Images\Services\CarImageService;
use App\Infrastructure\Storage\StorageServiceInterface;
use DateTimeImmutable;
use Tests\TestCase;

class ImagesHardeningTest extends TestCase
{
    public function run(): void
    {
        $this->sellerCanManageOnlyOwnedCarImages();
        $this->adminCanManageEveryCarImage();
        $this->publicCanViewPublishedCarImagesOnly();
        $this->sellerCanViewOwnedSoldCarImages();
        $this->uploadRequiresFile();
        $this->uploadRejectsOversizedFile();
        $this->cleanupPurgesOnlyExpiredSoftDeletedFiles();
        $this->firstUploadBecomesCoverWhenCarHasNone();
        $this->deletingCoverMovesItToFrontPhoto();
        $this->replacingPhotoKeepsPositionAndCover();
    }

    private function coverFixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE cars (id INTEGER PRIMARY KEY, seller_user_id INTEGER, showroom_id INTEGER, listing_status TEXT, deleted_at TEXT NULL)');
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status) VALUES (10, 7, 3, 'draft')");
        $pdo->exec('CREATE TABLE car_images (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            car_id INTEGER,
            user_id INTEGER,
            file_path TEXT,
            file_name TEXT NULL,
            file_size INTEGER NULL,
            mime_type TEXT NULL,
            sort_order INTEGER,
            is_cover INTEGER,
            created_at TEXT,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');

        $storage = new FakeUploadStorage();

        return [$pdo, new CarImageService($pdo, new CarImageRepository($pdo), $storage), $storage];
    }

    private function upload(CarImageService $service, bool $cover = false): array
    {
        return $service->upload(10, ['id' => 7, 'role' => 'seller'], [
            'image' => ['name' => 'foto.jpg', 'size' => 10],
            'is_cover' => $cover,
            'mime_type' => 'image/jpeg',
        ]);
    }

    private function coverIds(\PDO $pdo): array
    {
        return array_map('intval', $pdo->query('SELECT id FROM car_images WHERE car_id = 10 AND is_cover = 1 AND deleted_at IS NULL')->fetchAll(\PDO::FETCH_COLUMN));
    }

    private function firstUploadBecomesCoverWhenCarHasNone(): void
    {
        [$pdo, $service] = $this->coverFixture();
        $first = $this->upload($service);
        $second = $this->upload($service);

        $this->assertTrue($first['is_cover'], 'Foto pertama mobil tanpa sampul harus jadi sampul.');
        $this->assertSame(false, $second['is_cover'], 'Foto berikutnya tidak merebut sampul.');
        $this->assertSame([(int) $first['id']], $this->coverIds($pdo));

        $chosen = $this->upload($service, true);
        $this->assertSame([(int) $chosen['id']], $this->coverIds($pdo), 'Pilihan sampul seller tetap dihormati.');
    }

    private function deletingCoverMovesItToFrontPhoto(): void
    {
        [$pdo, $service] = $this->coverFixture();
        $seller = ['id' => 7, 'role' => 'seller'];
        $a = $this->upload($service);
        $b = $this->upload($service);
        $c = $this->upload($service);
        $service->setCover(10, (int) $c['id'], $seller);

        $result = $service->delete(10, (int) $c['id'], $seller);
        $this->assertSame((int) $a['id'], $result['cover_image_id'], 'Sampul pindah ke foto paling depan.');
        $this->assertSame([(int) $a['id']], $this->coverIds($pdo));

        $result = $service->delete(10, (int) $b['id'], $seller);
        $this->assertSame(null, $result['cover_image_id'], 'Menghapus foto bukan sampul tidak memindahkan sampul.');
        $this->assertSame([(int) $a['id']], $this->coverIds($pdo));

        $result = $service->delete(10, (int) $a['id'], $seller);
        $this->assertSame(null, $result['cover_image_id'], 'Foto terakhir dihapus: tidak ada sampul.');
        $this->assertSame([], $this->coverIds($pdo));
    }

    private function replacingPhotoKeepsPositionAndCover(): void
    {
        [$pdo, $service, $storage] = $this->coverFixture();
        $seller = ['id' => 7, 'role' => 'seller'];
        $cover = $this->upload($service);
        $second = $this->upload($service);
        $payload = ['image' => ['name' => 'crop.jpg', 'size' => 7], 'mime_type' => 'image/jpeg', 'is_cover' => false];

        $replaced = $service->replace(10, (int) $cover['id'], $seller, $payload);
        $this->assertSame((int) $cover['id'], (int) $replaced['id'], 'Foto hasil crop memakai id yang sama.');
        $this->assertTrue($replaced['is_cover'], 'Sampul tetap sampul setelah di-crop.');
        $this->assertSame((int) $cover['sort_order'], (int) $replaced['sort_order'], 'Urutan foto tidak berubah.');
        $this->assertSame(7, (int) $replaced['file_size']);
        $this->assertSame(true, $replaced['file_path'] !== $cover['file_path'], 'File foto diganti.');
        $this->assertSame([$cover['file_path']], $storage->deleted, 'File lama langsung dihapus.');
        $this->assertSame([(int) $cover['id']], $this->coverIds($pdo));
        $this->assertSame(2, (int) $pdo->query('SELECT COUNT(*) FROM car_images WHERE car_id = 10 AND deleted_at IS NULL')->fetchColumn(), 'Tidak ada foto baru yang bertambah.');

        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status) VALUES (11, 7, 3, 'draft')");
        $this->expectException(\App\Core\Exceptions\NotFoundException::class, static function () use ($service, $second, $seller, $payload): void {
            $service->replace(11, (int) $second['id'], $seller, $payload);
        });

        $this->expectException(ForbiddenException::class, static function () use ($service, $second, $payload): void {
            $service->replace(10, (int) $second['id'], ['id' => 8, 'role' => 'seller'], $payload);
        });
        $this->assertSame(1, count($storage->deleted), 'Penggantian yang ditolak tidak menghapus file apa pun.');
    }

    private function sellerCanManageOnlyOwnedCarImages(): void
    {
        CarImagePolicy::ensureCanManageCarImages([
            'id' => 7,
            'role' => 'seller',
        ], [
            'id' => 10,
            'seller_user_id' => 7,
            'listing_status' => 'draft',
        ]);

        $this->expectException(ForbiddenException::class, static function (): void {
            CarImagePolicy::ensureCanManageCarImages([
                'id' => 8,
                'role' => 'seller',
            ], [
                'id' => 10,
                'seller_user_id' => 7,
                'listing_status' => 'draft',
            ]);
        });
    }

    private function adminCanManageEveryCarImage(): void
    {
        CarImagePolicy::ensureCanManageCarImages([
            'id' => 1,
            'role' => 'admin',
        ], [
            'id' => 10,
            'seller_user_id' => 7,
            'listing_status' => 'draft',
        ]);

        $this->assertTrue(true);
    }

    private function publicCanViewPublishedCarImagesOnly(): void
    {
        CarImagePolicy::ensureCanViewCarImages(null, [
            'id' => 10,
            'seller_user_id' => 7,
            'listing_status' => 'published',
        ]);

        $this->expectException(ForbiddenException::class, static function (): void {
            CarImagePolicy::ensureCanViewCarImages(null, [
                'id' => 10,
                'seller_user_id' => 7,
                'listing_status' => 'draft',
            ]);
        });
    }

    private function sellerCanViewOwnedSoldCarImages(): void
    {
        CarImagePolicy::ensureCanViewCarImages([
            'id' => 7,
            'role' => 'seller',
        ], [
            'id' => 10,
            'seller_user_id' => 7,
            'listing_status' => 'sold',
        ]);

        $this->assertTrue(true);
    }

    private function uploadRequiresFile(): void
    {
        $request = new Request('POST', '/api/cars/1/images', '/api/cars/1/images');

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new UploadCarImageRequest($request))->validate();
        }, 'image');
    }

    private function uploadRejectsOversizedFile(): void
    {
        $request = new Request('POST', '/api/cars/1/images', '/api/cars/1/images', [], [], [], [
            'image' => [
                'name' => 'car.jpg',
                'type' => 'image/jpeg',
                'tmp_name' => __FILE__,
                'error' => UPLOAD_ERR_OK,
                'size' => 5242881,
            ],
        ]);

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new UploadCarImageRequest($request))->validate();
        }, 'image');
    }

    private function cleanupPurgesOnlyExpiredSoftDeletedFiles(): void
    {
        $pdo = $this->sqlite();
        $oldDeletedAt = (new DateTimeImmutable('-60 days'))->format('Y-m-d H:i:s');
        $recentDeletedAt = (new DateTimeImmutable('-5 days'))->format('Y-m-d H:i:s');
        $pdo->exec('CREATE TABLE car_images (
            id INTEGER PRIMARY KEY,
            car_id INTEGER,
            user_id INTEGER,
            file_path TEXT,
            file_name TEXT NULL,
            file_size INTEGER NULL,
            mime_type TEXT NULL,
            sort_order INTEGER,
            is_cover INTEGER,
            created_at TEXT,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO car_images
            (id, car_id, user_id, file_path, file_name, file_size, mime_type, sort_order, is_cover, created_at, updated_at, deleted_at)
            VALUES
            (1, 10, 7, '/storage/uploads/cars/10/old.jpg', 'old.jpg', 10, 'image/jpeg', 0, 0, '2026-01-01 00:00:00', NULL, '{$oldDeletedAt}'),
            (2, 10, 7, '/storage/uploads/cars/10/recent.jpg', 'recent.jpg', 10, 'image/jpeg', 1, 0, '2026-04-10 00:00:00', NULL, '{$recentDeletedAt}'),
            (3, 10, 7, '/storage/uploads/cars/10/active.jpg', 'active.jpg', 10, 'image/jpeg', 2, 0, '2026-01-01 00:00:00', NULL, NULL)");

        $logPath = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'car_images_cleanup_' . bin2hex(random_bytes(4)) . '.log';
        $storage = new FakeCleanupStorage([
            '/storage/uploads/cars/10/old.jpg' => true,
        ]);
        $job = new PurgeDeletedCarImagesJob(new CarImageRepository($pdo), $storage, $logPath, 30, 100);
        $summary = $job->run(30, 100);

        $this->assertSame(1, $summary['scanned']);
        $this->assertSame(1, $summary['purged']);
        $this->assertSame(['/storage/uploads/cars/10/old.jpg'], $storage->deleted);
        $this->assertSame(3, (int) $pdo->query('SELECT COUNT(*) AS total FROM car_images')->fetch()['total']);
        $this->assertTrue(is_file($logPath), 'Cleanup job should write a log file.');

        unlink($logPath);
    }
}

class FakeCleanupStorage implements StorageServiceInterface
{
    public array $deleted = [];

    private array $existing;

    public function __construct(array $existing)
    {
        $this->existing = $existing;
    }

    public function storeUploadedFile(array $file, string $directory): array
    {
        return [];
    }

    public function read(string $relativePath): ?string
    {
        return null;
    }

    public function delete(string $relativePath): bool
    {
        $this->deleted[] = $relativePath;

        return (bool) ($this->existing[$relativePath] ?? false);
    }
}

class FakeUploadStorage implements StorageServiceInterface
{
    private int $count = 0;

    /** @var list<string> */
    public array $deleted = [];

    public function storeUploadedFile(array $file, string $directory): array
    {
        $this->count += 1;

        return [
            'file_path' => '/storage/uploads/' . $directory . '/foto-' . $this->count . '.jpg',
            'file_name' => 'foto-' . $this->count . '.jpg',
        ];
    }

    public function read(string $relativePath): ?string
    {
        return null;
    }

    public function delete(string $relativePath): bool
    {
        $this->deleted[] = $relativePath;

        return true;
    }
}
