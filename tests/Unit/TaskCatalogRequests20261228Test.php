<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Tasks\Repositories\TaskRepository;
use App\Modules\Tasks\Support\TaskCatalog;
use ReflectionMethod;
use Tests\TestCase;

/**
 * Daftar tugas baru 28 Desember 2026: satu baris dari daftar pemilik produk
 * = satu tugas (077-099), urutannya sama, dan kuncinya tidak bentrok dengan
 * tugas lama (setiap kunci ditambahkan ulang saat daftar dibuka).
 */
class TaskCatalogRequests20261228Test extends TestCase
{
    public function run(): void
    {
        $repository = new TaskRepository($this->sqlite());
        $catalog = (new ReflectionMethod($repository, 'taskCatalog'))->invoke($repository);
        $keys = array_column($catalog, 'task_key');

        $this->assertSame(count($keys), count(array_unique($keys)), 'Kunci tugas tidak boleh kembar.');
        $this->assertSame(99, count($catalog));

        $new = array_slice($catalog, -23);
        $this->assertSame(23, count(TaskCatalog::REQUESTS_2026_12_28));
        foreach ($new as $index => $task) {
            $number = str_pad((string) (77 + $index), 3, '0', STR_PAD_LEFT);
            $this->assertTrue(strpos($task['task_key'], 'request-' . $number . '-') === 0, $task['task_key']);
            $this->assertSame('open', $task['status']);
            $this->assertSame('2026-12-28 00:00:00', $task['created_at']);
            $this->assertSame('done', $task['work_status'] ?? null, 'Semua tugas 077 sampai 099 sudah dikerjakan.');
            $this->assertTrue($task['title'] !== '' && mb_strlen($task['title']) <= 200, $task['task_key']);
        }

        $this->assertSame('Menu Inspeksi dihilangkan.', $new[0]['title']);
        $this->assertTrue(strpos($new[0]['description'], 'Sudah dikerjakan: di halaman Master Menu') !== false);
        $this->assertSame('Menu Report: Report Penjualan dari Affiliate.', $new[1]['title']);
        $this->assertTrue(strpos($new[1]['description'], 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: ') === 0);
        foreach ([2, 3, 4, 5, 6] as $index) {
            $this->assertTrue(strpos($new[$index]['description'], 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: ') === 0, $new[$index]['task_key']);
        }
        $this->assertTrue(strpos($new[6]['description'], 'Visit berarti pelanggan datang ke dealer') !== false);
        foreach ([8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 22] as $index) {
            $this->assertTrue(strpos($new[$index]['description'], 'Permintaan 28 Desember 2026. Sudah dikerjakan: ') === 0, $new[$index]['task_key']);
        }
        $this->assertSame('Semua WA diarahkan ke WA Showroom.', $new[22]['title']);
        $this->assertSame('Tambah alur visit pilihan saat booking mobil.', $new[19]['title']);
        foreach ([11, 19] as $index) {
            $this->assertSame('Permintaan 28 Desember 2026. Ditandai sudah dikerjakan oleh pemilik pada 29 Desember 2026.', $new[$index]['description'], $new[$index]['task_key']);
        }
        $this->assertTrue(strpos($new[13]['description'], 'Visit dealer') !== false && strpos($new[16]['description'], 'Tab Visit Dealer') !== false);
    }
}
