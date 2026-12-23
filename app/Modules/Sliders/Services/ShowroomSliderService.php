<?php

declare(strict_types=1);

namespace App\Modules\Sliders\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\PlanCustomSlider;
use App\Modules\Sliders\Mappers\SliderMapper;
use App\Modules\Sliders\Repositories\SliderRepository;

/**
 * Slider Showroom: pemilik showroom mengatur slider Beranda pembeli
 * showroomnya sendiri (menu "Slider", /seller/sliders). Isiannya sama dengan
 * slider admin (SliderService), tetapi posisinya selalu Beranda pembeli dan
 * kodenya dibuat otomatis.
 *
 * - Hanya pemilik showroom (role seller), bukan staf.
 * - Paket tanpa Slider Showroom (PlanCustomSlider): slider hanya bisa dilihat
 *   dan diarsipkan; menambah, mengubah, mengaktifkan, memulihkan, mengurutkan,
 *   dan mengunggah gambar ditolak. Slider yang ada tidak tampil di Beranda.
 * - Slider showroom tidak terbaca lewat endpoint admin, dan slider admin
 *   tidak terbaca lewat endpoint ini (SliderRepository::findById()).
 */
class ShowroomSliderService
{
    private SliderRepository $sliders;

    private ShowroomRepository $showrooms;

    private SliderService $base;

    public function __construct(SliderRepository $sliders, ShowroomRepository $showrooms, SliderService $base)
    {
        $this->sliders = $sliders;
        $this->showrooms = $showrooms;
        $this->base = $base;
    }

    public function list(array $user, int $showroomId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);

        return [
            'sliders' => SliderMapper::many($this->sliders->listForShowroom($showroomId)),
            'feature' => $this->feature($showroom),
        ];
    }

    public function create(array $user, int $showroomId, array $data): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureFeature($showroom);

        $payload = $this->base->normalizeShowroomPayload($data);
        $now = date('Y-m-d H:i:s');
        $payload['showroom_id'] = $showroomId;
        $payload['code'] = $this->base->uniqueCode('', 'showroom-' . $showroomId . '-' . $payload['title']);
        $payload['created_by'] = (int) $user['id'];
        $payload['updated_by'] = null;
        $payload['created_at'] = $now;
        $payload['updated_at'] = null;
        $payload['deleted_at'] = null;

        $id = $this->sliders->create($payload);

        return SliderMapper::toArray($this->requireSlider($showroomId, $id));
    }

    public function update(array $user, int $showroomId, int $sliderId, array $data): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureFeature($showroom);
        $current = $this->requireSlider($showroomId, $sliderId);

        // Kode, showroom, dan posisi tidak bisa diubah dari isian.
        unset($data['code'], $data['showroom_id'], $data['position'], $data['position_key']);
        $payload = $this->base->normalizeShowroomPayload(array_merge($current, $data));
        $payload['updated_by'] = (int) $user['id'];
        $payload['updated_at'] = date('Y-m-d H:i:s');

        $this->sliders->update($sliderId, $payload);

        return SliderMapper::toArray($this->requireSlider($showroomId, $sliderId));
    }

    public function toggle(array $user, int $showroomId, int $sliderId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureFeature($showroom);
        $current = $this->requireSlider($showroomId, $sliderId);

        if (! empty($current['archived_at'])) {
            throw new ValidationException(['slider' => 'Pulihkan slider ini dulu sebelum mengaktifkannya.']);
        }

        $this->sliders->update($sliderId, [
            'is_active' => (int) ! (bool) $current['is_active'],
            'updated_by' => (int) $user['id'],
            'updated_at' => date('Y-m-d H:i:s'),
        ]);

        return SliderMapper::toArray($this->requireSlider($showroomId, $sliderId));
    }

    /** Mengarsipkan selalu boleh, juga tanpa fitur paket. */
    public function archive(array $user, int $showroomId, int $sliderId): array
    {
        $this->ownedShowroom($user, $showroomId);
        $this->requireSlider($showroomId, $sliderId);
        $this->sliders->archive($sliderId, (int) $user['id']);

        return SliderMapper::toArray($this->requireSlider($showroomId, $sliderId));
    }

    public function restore(array $user, int $showroomId, int $sliderId): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureFeature($showroom);
        $this->requireSlider($showroomId, $sliderId);
        $this->sliders->restore($sliderId, (int) $user['id']);

        return SliderMapper::toArray($this->requireSlider($showroomId, $sliderId));
    }

    /**
     * @param list<array{id?: mixed, sort_order?: mixed}> $items
     */
    public function reorder(array $user, int $showroomId, array $items): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureFeature($showroom);

        if ($items === []) {
            throw new ValidationException(['items' => 'Urutan slider wajib diisi.']);
        }

        $ids = [];
        foreach ($items as $item) {
            $id = is_array($item) ? (int) ($item['id'] ?? 0) : 0;
            if ($id < 1 || isset($ids[$id])) {
                throw new ValidationException(['items' => 'Urutan slider tidak valid.']);
            }
            // Semua slider harus milik showroom ini sebelum ada yang diubah.
            $this->requireSlider($showroomId, $id);
            $ids[$id] = true;
        }

        $now = date('Y-m-d H:i:s');
        foreach (array_values($items) as $index => $item) {
            $this->sliders->update((int) $item['id'], [
                'sort_order' => array_key_exists('sort_order', $item) ? max(0, (int) $item['sort_order']) : (($index + 1) * 10),
                'updated_by' => (int) $user['id'],
                'updated_at' => $now,
            ]);
        }

        return $this->list($user, $showroomId);
    }

    public function uploadImage(array $user, int $showroomId, array $payload): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        $this->ensureFeature($showroom);

        return $this->base->storeImage($payload, 'sliders/showrooms/' . $showroomId);
    }

    /** @return array{allowed: bool, message: ?string} */
    private function feature(array $showroom): array
    {
        $allowed = PlanCustomSlider::showroomAllows($showroom);

        return [
            'allowed' => $allowed,
            'message' => $allowed ? null : PlanCustomSlider::LOCKED_MESSAGE,
        ];
    }

    private function ensureFeature(array $showroom): void
    {
        if (! PlanCustomSlider::showroomAllows($showroom)) {
            throw new ValidationException(['slider' => PlanCustomSlider::LOCKED_MESSAGE]);
        }
    }

    private function ownedShowroom(array $user, int $showroomId): array
    {
        if (($user['role'] ?? null) !== 'seller') {
            throw new ForbiddenException('Hanya pemilik showroom yang dapat mengatur slider showroom.');
        }

        $showroom = $showroomId > 0 ? $this->showrooms->findById($showroomId) : null;
        if (! $showroom) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }

        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $showroom;
    }

    private function requireSlider(int $showroomId, int $sliderId): array
    {
        $slider = $sliderId > 0 ? $this->sliders->findById($sliderId, $showroomId) : null;

        if (! $slider) {
            throw new NotFoundException('Slider tidak ditemukan.');
        }

        return $slider;
    }
}
