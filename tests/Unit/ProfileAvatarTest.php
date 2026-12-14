<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\Users\Repositories\UserRepository;
use App\Modules\Users\Requests\UploadAvatarRequest;
use App\Modules\Users\Services\ProfileAvatarService;
use PDO;
use Tests\TestCase;

/**
 * Foto profil showroom: hanya gambar asli jpg/png/webp <= 2 MB yang diterima,
 * hanya akun showroom yang boleh mengatur, dan file lama milik user itu
 * sendiri yang dihapus.
 */
class ProfileAvatarTest extends TestCase
{
    private const PNG_64 = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAeklEQVR4nO3PUQkAIBTAwJfErjYyoiH8OITBAtxm7fN1wwUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWNKAFDWhBA1rQgBY0oAUNaEEDWtCAFjSgBQ1oQQNa0IAWPHYBqi7xLdVO3okAAAAASUVORK5CYII=';

    public function run(): void
    {
        $png = $this->tempFile(base64_decode(self::PNG_64));
        $valid = (new UploadAvatarRequest($this->request($png, 'foto saya.PNG')))->validate();
        $this->assertSame('image/png', $valid['mime_type']);
        $this->assertSame('avatar.png', $valid['avatar']['name']);

        // File teks yang diberi nama .jpg ditolak (isi file diperiksa).
        $this->assertRejected($this->request($this->tempFile('<?php echo 1; ?>'), 'avatar.jpg'));
        // Ekstensi lain ditolak walau isinya gambar.
        $this->assertRejected($this->request($png, 'avatar.gif'));
        // Tidak ada file.
        $this->assertRejected(new Request('POST', '/api/profile/avatar', '/api/profile/avatar'));

        $pdo = new PDO('sqlite::memory:');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, phone_number TEXT NULL, email TEXT NULL, address TEXT NULL,
            avatar_url TEXT NULL, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE user_oauth_identities (id INTEGER PRIMARY KEY, user_id INTEGER, provider TEXT, deleted_at TEXT NULL)');
        $pdo->exec("INSERT INTO users (id, role, name, account_status, is_approved, created_at, avatar_url)
            VALUES (7, 'seller', 'Seller', 'active', 1, '2026-12-01 00:00:00', '/storage/uploads/users/9/avatar/other.png')");
        $pdo->exec("INSERT INTO users (id, role, name, account_status, is_approved, created_at) VALUES (8, 'buyer', 'Buyer', 'active', 1, '2026-12-01 00:00:00')");

        $storage = new class implements StorageServiceInterface {
            public array $deleted = [];
            private int $counter = 0;

            public function storeUploadedFile(array $file, string $directory): array
            {
                $this->counter++;
                $path = '/storage/uploads/' . $directory . '/f' . $this->counter . '.png';

                return ['file_path' => $path, 'storage_path' => $directory, 'file_name' => 'f' . $this->counter . '.png'];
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
        };

        $repo = new UserRepository($pdo);
        $service = new ProfileAvatarService($repo, $storage);
        $seller = ['id' => 7, 'role' => 'seller'];

        $first = $service->upload($seller, $valid);
        $this->assertSame('/storage/uploads/users/7/avatar/f1.png', $first);
        // Path lama yang bukan milik user ini tidak ikut dihapus.
        $this->assertSame([], $storage->deleted);

        $second = $service->upload($seller, $valid);
        $this->assertSame('/storage/uploads/users/7/avatar/f2.png', $second);
        $this->assertSame(['/storage/uploads/users/7/avatar/f1.png'], $storage->deleted);
        $this->assertSame($second, $repo->findById(7)['avatar_url']);

        $service->remove($seller);
        $this->assertSame(null, $repo->findById(7)['avatar_url']);
        $this->assertSame('/storage/uploads/users/7/avatar/f2.png', $storage->deleted[1] ?? null);

        $forbidden = false;
        try {
            $service->upload(['id' => 8, 'role' => 'buyer'], $valid);
        } catch (ForbiddenException $exception) {
            $forbidden = true;
        }
        $this->assertTrue($forbidden, 'Buyer tidak boleh mengatur foto profil showroom.');
    }

    private function assertRejected(Request $request): void
    {
        $rejected = false;
        try {
            (new UploadAvatarRequest($request))->validate();
        } catch (ValidationException $exception) {
            $rejected = true;
        }
        $this->assertTrue($rejected, 'Upload yang tidak valid harus ditolak.');
    }

    private function request(string $path, string $name): Request
    {
        return new Request('POST', '/api/profile/avatar', '/api/profile/avatar', [], [], [], [
            'avatar' => ['name' => $name, 'tmp_name' => $path, 'size' => filesize($path), 'error' => UPLOAD_ERR_OK, 'type' => 'image/png'],
        ]);
    }

    private function tempFile(string $content): string
    {
        $path = tempnam(sys_get_temp_dir(), 'avt');
        file_put_contents($path, $content);

        return $path;
    }
}
