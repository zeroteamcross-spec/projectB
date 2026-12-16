<?php

declare(strict_types=1);

namespace App\Modules\Auth\Services;

use App\Core\Exceptions\HttpException;

/**
 * Membatasi percobaan login password per akun.
 *
 * Percobaan dicatat SEBELUM password diperiksa, supaya banyak permintaan yang
 * datang bersamaan tetap terhitung satu per satu. Login yang berhasil menghapus
 * catatannya.
 */
class LoginThrottle
{
    private string $directory;

    private int $maxAttempts;

    private int $lockoutSeconds;

    public function __construct(?string $directory = null, ?int $maxAttempts = null, ?int $lockoutSeconds = null)
    {
        $this->directory = $directory ?? (string) config('auth.login_throttle.path');
        $this->maxAttempts = $maxAttempts ?? (int) config('auth.login_throttle.max_attempts', 10);
        $this->lockoutSeconds = $lockoutSeconds ?? (int) config('auth.login_throttle.lockout_seconds', 900);
    }

    public function hit(string $key): void
    {
        $handle = $this->open($key);

        // Penyimpanan bermasalah tidak boleh membuat semua orang gagal login.
        if ($handle === null) {
            return;
        }

        try {
            $state = json_decode((string) stream_get_contents($handle), true);
            $now = time();
            $expiresAt = (int) ($state['expires_at'] ?? 0);
            $attempts = $expiresAt > $now ? (int) ($state['attempts'] ?? 0) : 0;

            if ($attempts >= $this->maxAttempts) {
                $wait = $expiresAt - $now;

                throw new HttpException(
                    $this->limitMessage($wait),
                    429,
                    [],
                    ['retry_after' => $wait]
                );
            }

            rewind($handle);
            ftruncate($handle, 0);
            fwrite($handle, (string) json_encode([
                'attempts' => $attempts + 1,
                'expires_at' => $now + $this->lockoutSeconds,
            ]));
            fflush($handle);
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
        }
    }

    /** Pesan saat batas tercapai; subclass untuk pemeriksaan lain menggantinya. */
    protected function limitMessage(int $waitSeconds): string
    {
        return sprintf('Terlalu banyak percobaan login. Coba lagi dalam %d menit.', (int) ceil($waitSeconds / 60));
    }

    public function clear(string $key): void
    {
        $file = $this->file($key);

        if (is_file($file)) {
            @unlink($file);
        }
    }

    /** @return resource|null */
    private function open(string $key)
    {
        if (! is_dir($this->directory) && ! @mkdir($this->directory, 0700, true) && ! is_dir($this->directory)) {
            error_log('[auth] login throttle directory is not writable.');

            return null;
        }

        if (random_int(1, 50) === 1) {
            $this->removeExpiredFiles();
        }

        $handle = @fopen($this->file($key), 'c+');

        if ($handle === false || ! flock($handle, LOCK_EX)) {
            error_log('[auth] login throttle file is not writable.');

            return null;
        }

        return $handle;
    }

    private function removeExpiredFiles(): void
    {
        foreach (glob($this->directory . DIRECTORY_SEPARATOR . '*.json') ?: [] as $file) {
            if ((int) @filemtime($file) < time() - $this->lockoutSeconds) {
                @unlink($file);
            }
        }
    }

    private function file(string $key): string
    {
        return $this->directory . DIRECTORY_SEPARATOR . hash('sha256', $key) . '.json';
    }
}
