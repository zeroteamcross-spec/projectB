<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\Images\Services\CarPhotoVariantService;
use App\Modules\Inspection\Repositories\InspectionFileRepository;
use App\Modules\Inspection\Repositories\InspectionRepository;
use App\Modules\Inspection\Requests\UploadInspectionFileRequest;
use App\Modules\Inspection\Services\InspectionFileService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use Tests\TestCase;

/**
 * Upload Inspeksi (2026-12-28): showroom memilih versi input (checklist) atau
 * upload (gambar/PDF per mobil). Pembeli melihat file versi upload selama
 * iklannya tayang; paling banyak 10 file per mobil, 10 MB per file.
 */
class InspectionUploadTest extends TestCase
{
    private const OWNER = ['id' => 7, 'role' => 'seller'];

    private array $temporaryFiles = [];

    public function run(): void
    {
        try {
            $this->pdfIsStoredAsPdfWhateverItsName();
            $this->imageIsStoredAsWebp();
            $this->tenFilesAtMost();
            $this->buyerSeesFilesOnlyInUploadMode();
            $this->buyerCannotSeeUnpublishedCars();
            $this->otherSellersCannotUploadOrDelete();
            $this->deleteRemovesTheRowAndTheFile();
            $this->onlyTheOwnerChangesTheMode();
            $this->carDataCarriesModeAndCount();
            $this->requestChecksTypeBySizeAndContent();
        } finally {
            foreach ($this->temporaryFiles as $path) {
                if (is_file($path)) {
                    @unlink($path);
                }
            }
        }
    }

    private function pdfIsStoredAsPdfWhateverItsName(): void
    {
        [$service, $pdo, $storage] = $this->service();

        $file = $service->upload(1, self::OWNER, $this->payload($this->pdfFile(), 'application/pdf', 'laporan.html'));

        $this->assertSame('application/pdf', $file['mime_type']);
        $this->assertSame('pdf', $file['kind']);
        $this->assertSame('laporan.html', $file['original_name']);
        $this->assertSame('inspeksi.pdf', $storage->names[0], 'Ekstensi berkas tersimpan dari isinya, bukan dari nama kiriman.');
        $this->assertSame('inspections/cars/1', $storage->directories[0]);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM car_inspection_files')->fetchColumn());
    }

    private function imageIsStoredAsWebp(): void
    {
        if (! function_exists('imagewebp') || ! function_exists('imagepng')) {
            return;
        }

        [$service, , $storage] = $this->service();

        $file = $service->upload(1, self::OWNER, $this->payload($this->pngFile(), 'image/png', 'depan.png'));

        $this->assertSame('image/webp', $file['mime_type']);
        $this->assertSame('image', $file['kind']);
        $this->assertSame('inspeksi.webp', $storage->names[0]);
    }

    private function tenFilesAtMost(): void
    {
        [$service, $pdo] = $this->service();
        for ($index = 1; $index <= InspectionFileService::MAX_FILES; $index++) {
            $this->insertFile($pdo, $index, 1);
        }

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->upload(1, self::OWNER, $this->payload($this->pdfFile(), 'application/pdf', 'ke-11.pdf'));
        }, 'file');

        // Mobil lain tidak ikut terhitung.
        $file = $service->upload(2, self::OWNER, $this->payload($this->pdfFile(), 'application/pdf', 'lain.pdf'));
        $this->assertSame(2, $file['car_id']);
    }

    private function buyerSeesFilesOnlyInUploadMode(): void
    {
        [$service, $pdo] = $this->service();
        $this->insertFile($pdo, 1, 1);

        $input = $service->listForCar(1, null);
        $this->assertSame('input', $input['inspection_mode']);
        $this->assertSame([], $input['files'], 'Versi input: file upload tidak tampil untuk pembeli.');

        $pdo->exec("UPDATE showrooms SET inspection_mode = 'upload' WHERE id = 1");
        $upload = $service->listForCar(1, null);
        $this->assertSame('upload', $upload['inspection_mode']);
        $this->assertSame(1, count($upload['files']));
        $this->assertTrue(! array_key_exists('original_name', $upload['files'][0]), 'Nama file asli hanya untuk showroom.');
        $this->assertTrue(! array_key_exists('user_id', $upload['files'][0]));

        // Pemilik selalu melihat filenya, juga di versi input.
        $pdo->exec("UPDATE showrooms SET inspection_mode = 'input' WHERE id = 1");
        $owner = $service->listForCar(1, self::OWNER);
        $this->assertSame(1, count($owner['files']));
        $this->assertSame('depan.jpg', $owner['files'][0]['original_name']);

        // Showroom yang dinonaktifkan admin tidak ditawarkan.
        $pdo->exec("UPDATE showrooms SET inspection_mode = 'upload', is_active = 0 WHERE id = 1");
        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->listForCar(1, null);
        });
    }

    private function buyerCannotSeeUnpublishedCars(): void
    {
        [$service, $pdo] = $this->service();
        $pdo->exec("UPDATE showrooms SET inspection_mode = 'upload' WHERE id = 1");
        $pdo->exec("UPDATE cars SET listing_status = 'draft' WHERE id = 1");

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->listForCar(1, null);
        });
        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->listForCar(1, ['id' => 8, 'role' => 'seller']);
        });
        $this->assertSame([], $service->listForCar(1, self::OWNER)['files']);
        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->listForCar(99, null);
        });
    }

    private function otherSellersCannotUploadOrDelete(): void
    {
        [$service, $pdo] = $this->service();
        $this->insertFile($pdo, 1, 1);
        $other = ['id' => 8, 'role' => 'seller'];

        $this->expectException(ForbiddenException::class, function () use ($service, $other): void {
            $service->upload(1, $other, $this->payload($this->pdfFile(), 'application/pdf', 'x.pdf'));
        });
        $this->expectException(ForbiddenException::class, static function () use ($service, $other): void {
            $service->delete(1, 1, $other);
        });
        $this->expectException(ForbiddenException::class, function () use ($service): void {
            $service->upload(1, ['id' => 30, 'role' => 'buyer'], $this->payload($this->pdfFile(), 'application/pdf', 'x.pdf'));
        });

        // Admin boleh, seperti mengisi inspeksi.
        $file = $service->upload(1, ['id' => 1, 'role' => 'admin'], $this->payload($this->pdfFile(), 'application/pdf', 'admin.pdf'));
        $this->assertSame(1, $file['user_id']);
    }

    private function deleteRemovesTheRowAndTheFile(): void
    {
        [$service, $pdo, $storage] = $this->service();
        $this->insertFile($pdo, 1, 1);
        $this->insertFile($pdo, 2, 2);

        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->delete(1, 2, self::OWNER);
        });

        $result = $service->delete(1, 1, self::OWNER);
        $this->assertSame(['id' => 1, 'car_id' => 1], $result);
        $this->assertSame(['/storage/uploads/inspections/cars/1/file-1.webp'], $storage->deleted);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM car_inspection_files')->fetchColumn());
    }

    private function onlyTheOwnerChangesTheMode(): void
    {
        [$service, $pdo] = $this->service();

        $this->assertSame(['showroom_id' => 1, 'inspection_mode' => 'upload'], $service->updateMode(1, self::OWNER, 'upload'));
        $this->assertSame('upload', $pdo->query('SELECT inspection_mode FROM showrooms WHERE id = 1')->fetchColumn());

        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->updateMode(1, ['id' => 8, 'role' => 'seller'], 'input');
        });
        $this->expectException(ForbiddenException::class, static function () use ($service): void {
            $service->updateMode(1, ['id' => 40, 'role' => 'seller_staff', 'staff_showroom_id' => 1], 'input');
        });
        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->updateMode(99, self::OWNER, 'input');
        });

        $service->updateMode(1, self::OWNER, 'input');
        $this->assertSame('input', $pdo->query('SELECT inspection_mode FROM showrooms WHERE id = 1')->fetchColumn());
    }

    private function carDataCarriesModeAndCount(): void
    {
        $pdo = $this->database();
        $files = new InspectionFileRepository($pdo);
        $this->insertFile($pdo, 1, 1);
        $this->insertFile($pdo, 2, 1);
        $pdo->exec("UPDATE showrooms SET inspection_mode = 'upload' WHERE id = 1");

        $this->assertSame([1 => 2], $files->countsByCars([1, 2]));
        $this->assertSame([1 => 'upload'], $files->modesForShowrooms([1, 0]));
        $this->assertSame(['1' => 'upload', '2' => 'input'], $files->modesForOwner(7));
        $this->assertSame([1], array_keys($files->listByCars([1, 2])));
        $this->assertSame(2, count($files->listByCars([1])[1]));
    }

    private function requestChecksTypeBySizeAndContent(): void
    {
        $pdf = $this->pdfFile();
        $valid = (new UploadInspectionFileRequest($this->request([
            'file' => ['name' => 'C:\\fakepath\\Hasil Inspeksi.pdf', 'type' => 'image/png', 'tmp_name' => $pdf, 'error' => UPLOAD_ERR_OK, 'size' => filesize($pdf)],
        ])))->validate();
        $this->assertSame('application/pdf', $valid['mime_type'], 'Jenis dibaca dari isinya, bukan dari keterangan peramban.');
        $this->assertSame('Hasil Inspeksi.pdf', $valid['original_name']);

        $text = $this->temporaryFile('ini bukan gambar');
        $this->expectException(ValidationException::class, function () use ($text): void {
            (new UploadInspectionFileRequest($this->request([
                'file' => ['name' => 'a.pdf', 'type' => 'application/pdf', 'tmp_name' => $text, 'error' => UPLOAD_ERR_OK, 'size' => filesize($text)],
            ])))->validate();
        }, 'file');

        $this->expectException(ValidationException::class, function () use ($pdf): void {
            (new UploadInspectionFileRequest($this->request([
                'file' => ['name' => 'besar.pdf', 'type' => 'application/pdf', 'tmp_name' => $pdf, 'error' => UPLOAD_ERR_OK, 'size' => UploadInspectionFileRequest::MAX_SIZE_BYTES + 1],
            ])))->validate();
        }, 'file');

        $this->expectException(ValidationException::class, function (): void {
            (new UploadInspectionFileRequest($this->request([
                'file' => ['name' => 'besar.pdf', 'type' => '', 'tmp_name' => '', 'error' => UPLOAD_ERR_INI_SIZE, 'size' => 0],
            ])))->validate();
        }, 'file');

        $this->expectException(ValidationException::class, function (): void {
            (new UploadInspectionFileRequest($this->request([])))->validate();
        }, 'file');
    }

    /** @return array{0: InspectionFileService, 1: PDO, 2: RecordingInspectionStorage} */
    private function service(): array
    {
        $pdo = $this->database();
        $storage = new RecordingInspectionStorage();
        $service = new InspectionFileService(
            new InspectionRepository($pdo),
            new InspectionFileRepository($pdo),
            $storage,
            new InspectionUploadShowroomRepository($pdo),
            new CarPhotoVariantService(sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'carlynk-test-variants')
        );

        return [$service, $pdo, $storage];
    }

    private function database(): PDO
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL,
            inspection_mode TEXT NOT NULL DEFAULT \'input\',
            is_active INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE cars (
            id INTEGER PRIMARY KEY,
            seller_user_id INTEGER NOT NULL,
            showroom_id INTEGER NULL,
            listing_status TEXT NOT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE car_inspection_files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            car_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            file_path TEXT NOT NULL,
            original_name TEXT NULL,
            file_size INTEGER NOT NULL DEFAULT 0,
            mime_type TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )');
        $pdo->exec("INSERT INTO showrooms (id, user_id) VALUES (1, 7), (2, 7), (3, 8)");
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status) VALUES (1, 7, 1, 'published'), (2, 7, 2, 'published')");

        return $pdo;
    }

    private function insertFile(PDO $pdo, int $id, int $carId): void
    {
        $pdo->exec(sprintf(
            "INSERT INTO car_inspection_files (id, car_id, user_id, file_path, original_name, file_size, mime_type, sort_order, created_at)
             VALUES (%d, %d, 7, '/storage/uploads/inspections/cars/%d/file-%d.webp', 'depan.jpg', 1200, 'image/webp', %d, '2026-12-28 10:00:00')",
            $id,
            $carId,
            $carId,
            $id,
            $id
        ));
    }

    private function payload(string $path, string $mime, string $name): array
    {
        return [
            'file' => ['name' => $name, 'type' => $mime, 'tmp_name' => $path, 'error' => UPLOAD_ERR_OK, 'size' => (int) filesize($path)],
            'mime_type' => $mime,
            'original_name' => $name,
        ];
    }

    private function request(array $files): Request
    {
        return new Request('POST', '/api/cars/1/inspection-files', '/api/cars/1/inspection-files', [], [], [], $files);
    }

    private function pdfFile(): string
    {
        return $this->temporaryFile("%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n");
    }

    private function pngFile(): string
    {
        $image = imagecreatetruecolor(40, 30);
        imagefill($image, 0, 0, imagecolorallocate($image, 200, 30, 30));
        $path = $this->temporaryFile('');
        imagepng($image, $path);
        imagedestroy($image);

        return $path;
    }

    private function temporaryFile(string $contents): string
    {
        $path = (string) tempnam(sys_get_temp_dir(), 'insp');
        file_put_contents($path, $contents);
        $this->temporaryFiles[] = $path;

        return $path;
    }
}

final class RecordingInspectionStorage implements StorageServiceInterface
{
    /** @var list<string> */
    public array $names = [];

    /** @var list<string> */
    public array $directories = [];

    /** @var list<string> */
    public array $deleted = [];

    public function storeUploadedFile(array $file, string $directory): array
    {
        $this->names[] = (string) $file['name'];
        $this->directories[] = $directory;
        $name = 'file-' . count($this->names) . '.' . pathinfo((string) $file['name'], PATHINFO_EXTENSION);

        return [
            'file_path' => '/storage/uploads/' . $directory . '/' . $name,
            'storage_path' => $directory . '/' . $name,
            'file_name' => $name,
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

/** findById dari tabel uji kecil: kolom yang dipakai Upload Inspeksi saja. */
final class InspectionUploadShowroomRepository extends ShowroomRepository
{
    private PDO $database;

    public function __construct(PDO $database)
    {
        $this->database = $database;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->database->prepare('SELECT id, user_id, is_active FROM showrooms WHERE id = :id AND deleted_at IS NULL');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        return $row ?: null;
    }
}
