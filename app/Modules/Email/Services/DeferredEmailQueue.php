<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use PDO;
use Throwable;

/**
 * Menunda pengiriman email sampai request selesai.
 *
 * Perubahan status pembayaran sering terjadi di dalam transaksi database
 * yang masih bisa di-rollback. Email yang langsung dikirim di sana bisa
 * mengabarkan pembayaran yang akhirnya batal disimpan. Karena itu pemanggil
 * hanya mendaftarkan pekerjaan di sini; pekerjaan dijalankan saat shutdown,
 * setelah semua commit selesai, dan setiap pekerjaan membaca ulang datanya
 * dari database sebelum mengirim.
 *
 * Di PHP-FPM respons ke browser atau ke Midtrans dikirim lebih dulu
 * (fastcgi_finish_request), jadi lambatnya SMTP tidak menahan pengguna.
 *
 * Wajib di-bind sebagai singleton (lihat bootstrap/app.php).
 */
class DeferredEmailQueue
{
    private PDO $pdo;

    /** @var array<int, callable> */
    private array $jobs = [];

    private bool $shutdownRegistered = false;

    private bool $flushOnShutdown;

    public function __construct(PDO $pdo, bool $flushOnShutdown = true)
    {
        $this->pdo = $pdo;
        $this->flushOnShutdown = $flushOnShutdown;
    }

    public function defer(callable $job): void
    {
        $this->jobs[] = $job;

        if ($this->flushOnShutdown && ! $this->shutdownRegistered) {
            $this->shutdownRegistered = true;
            register_shutdown_function([$this, 'flushAtShutdown']);
        }
    }

    public function pendingCount(): int
    {
        return count($this->jobs);
    }

    /**
     * @internal dipanggil oleh register_shutdown_function()
     */
    public function flushAtShutdown(): void
    {
        if ($this->jobs === []) {
            return;
        }

        if (PHP_SAPI === 'fpm-fcgi' && function_exists('fastcgi_finish_request')) {
            fastcgi_finish_request();
        }

        $this->flush();
    }

    /**
     * Menjalankan semua pekerjaan yang tertunda. Tidak pernah melempar
     * exception. Mengembalikan jumlah pekerjaan yang dijalankan.
     */
    public function flush(): int
    {
        if ($this->jobs === []) {
            return 0;
        }

        $jobs = $this->jobs;
        $this->jobs = [];

        // Transaksi yang masih terbuka di titik ini tidak akan pernah
        // di-commit oleh request ini. Datanya belum pasti, jadi tidak ada
        // email yang boleh dikirim berdasarkan data tersebut.
        try {
            if ($this->pdo->inTransaction()) {
                error_log(sprintf('[email] %d email pembayaran dibatalkan: transaksi database belum di-commit.', count($jobs)));

                return 0;
            }
        } catch (Throwable $exception) {
            return 0;
        }

        foreach ($jobs as $job) {
            try {
                $job();
            } catch (Throwable $exception) {
                error_log('[email] pekerjaan email tertunda gagal: ' . $exception->getMessage());
            }
        }

        return count($jobs);
    }
}
