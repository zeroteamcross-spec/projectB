<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomMenuLabelRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;

/**
 * Master Menu di dasbor showroom (keputusan pemilik produk 2026-12-28):
 * pemilik showroom memberi nama sendiri untuk menu dan grup menu samping
 * dasbornya. Hanya nama: menu apa saja yang ada, urutan, dan ikonnya tetap
 * dari Master Sidebar Admin. Setiap showroom bisa berbeda.
 *
 * Kunci menu adalah kunci item Master Sidebar peran seller (seller.cars,
 * seller.group_showroom, ...). Kunci tidak dicocokkan dengan isi Master
 * Sidebar saat ini, karena Admin bisa menambah atau mengubah menu kapan saja;
 * nama untuk menu yang sudah tidak ada tidak ditampilkan di mana pun.
 */
class ShowroomMenuLabelService
{
    public const MAX_LABEL_LENGTH = 40;

    public const MAX_LABELS = 60;

    private const KEY_PATTERN = '/^seller\.[a-z0-9_]{1,60}$/';

    private ShowroomRepository $showrooms;

    private ShowroomMenuLabelRepository $labels;

    public function __construct(ShowroomRepository $showrooms, ShowroomMenuLabelRepository $labels)
    {
        $this->showrooms = $showrooms;
        $this->labels = $labels;
    }

    /**
     * @return array<string, string>
     */
    public function labelsFor(int $showroomId): array
    {
        return $showroomId > 0 ? $this->labels->forShowroom($showroomId) : [];
    }

    /**
     * Simpan dari halaman Master Menu: $rawLabels adalah semua nama pilihan
     * showroom ini (kunci => nama). Nama kosong berarti nama awal. Hanya
     * pemilik showroom (dan Admin); staf tidak.
     *
     * @return array<string, string> nama yang tersimpan
     */
    public function update(array $user, int $showroomId, mixed $rawLabels): array
    {
        $showroom = $this->showrooms->findById($showroomId);
        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        $labels = self::normalize($rawLabels);
        $this->labels->replace($showroomId, $labels, date('Y-m-d H:i:s'));

        return $this->labels->forShowroom($showroomId);
    }

    /**
     * Membersihkan isian: spasi berlebih dirapikan, nama kosong dibuang.
     * Kunci atau nama yang tidak sesuai ditolak dengan pesan per menu
     * ("labels.<kunci>").
     *
     * @return array<string, string>
     */
    public static function normalize(mixed $rawLabels): array
    {
        if (! is_array($rawLabels)) {
            throw new ValidationException(['labels' => 'Daftar nama menu tidak terbaca.']);
        }
        if (count($rawLabels) > self::MAX_LABELS) {
            throw new ValidationException(['labels' => sprintf('Paling banyak %d nama menu.', self::MAX_LABELS)]);
        }

        $labels = [];
        $errors = [];
        foreach ($rawLabels as $key => $value) {
            $key = (string) $key;
            if (! preg_match(self::KEY_PATTERN, $key)) {
                $errors['labels'] = 'Ada menu yang tidak dikenal. Muat ulang halaman, lalu coba lagi.';
                continue;
            }
            if ($value === null) {
                continue;
            }
            if (! is_string($value)) {
                $errors['labels.' . $key] = 'Nama menu harus berupa teks.';
                continue;
            }

            $label = trim((string) preg_replace('/\s+/u', ' ', (string) preg_replace('/[\x00-\x1F\x7F]/u', ' ', $value)));
            if ($label === '') {
                continue;
            }
            if (mb_strlen($label) > self::MAX_LABEL_LENGTH) {
                $errors['labels.' . $key] = sprintf('Nama menu paling panjang %d huruf.', self::MAX_LABEL_LENGTH);
                continue;
            }
            $labels[$key] = $label;
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        ksort($labels);

        return $labels;
    }
}
