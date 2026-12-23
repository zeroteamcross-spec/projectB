<?php

declare(strict_types=1);

namespace App\Modules\Sliders\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\ShowroomSliderLimit;
use App\Modules\Sliders\Mappers\SliderMapper;
use App\Modules\Sliders\Repositories\SliderRepository;

/**
 * Slider Showroom: pemilik showroom mengatur slider Beranda pembeli
 * showroomnya sendiri (menu "Slider", /seller/sliders). Isiannya sama dengan
 * slider admin (SliderService), tetapi posisinya selalu Beranda pembeli dan
 * kodenya dibuat otomatis.
 *
 * - Hanya pemilik showroom (role seller), bukan staf.
 * - Setiap showroom boleh punya 1 slider, ditambah Add-on Slider yang aktif
 *   (ShowroomSliderLimit). Slider yang belum diarsipkan dihitung; menambah
 *   dan memulihkan ditolak bila batasnya sudah terpakai.
 * - Slider showroom tidak terbaca lewat endpoint admin, dan slider admin
 *   tidak terbaca lewat endpoint ini (SliderRepository::findById()).
 */
class ShowroomSliderService
{
    private SliderRepository $sliders;

    private ShowroomRepository $showrooms;

    private SliderService $base;

    private ShowroomAddonRepository $addons;

    public function __construct(SliderRepository $sliders, ShowroomRepository $showrooms, SliderService $base, ShowroomAddonRepository $addons)
    {
        $this->sliders = $sliders;
        $this->showrooms = $showrooms;
        $this->base = $base;
        $this->addons = $addons;
    }

    public function list(array $user, int $showroomId): array
    {
        $this->ownedShowroom($user, $showroomId);

        return [
            'sliders' => SliderMapper::many($this->sliders->listForShowroom($showroomId)),
            'limit' => $this->limit($showroomId),
        ];
    }

    public function create(array $user, int $showroomId, array $data): array
    {
        $this->ownedShowroom($user, $showroomId);
        $this->ensureRoom($showroomId);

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
        $this->ownedShowroom($user, $showroomId);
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
        $this->ownedShowroom($user, $showroomId);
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

    /** Mengarsipkan selalu boleh; slider arsip tidak dihitung ke batas. */
    public function archive(array $user, int $showroomId, int $sliderId): array
    {
        $this->ownedShowroom($user, $showroomId);
        $this->requireSlider($showroomId, $sliderId);
        $this->sliders->archive($sliderId, (int) $user['id']);

        return SliderMapper::toArray($this->requireSlider($showroomId, $sliderId));
    }

    public function restore(array $user, int $showroomId, int $sliderId): array
    {
        $this->ownedShowroom($user, $showroomId);
        $current = $this->requireSlider($showroomId, $sliderId);
        if (empty($current['archived_at'])) {
            return SliderMapper::toArray($current);
        }
        $this->ensureRoom($showroomId);
        $this->sliders->restore($sliderId, (int) $user['id']);

        return SliderMapper::toArray($this->requireSlider($showroomId, $sliderId));
    }

    /**
     * @param list<array{id?: mixed, sort_order?: mixed}> $items
     */
    public function reorder(array $user, int $showroomId, array $items): array
    {
        $this->ownedShowroom($user, $showroomId);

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
        $this->ownedShowroom($user, $showroomId);

        return $this->base->storeImage($payload, 'sliders/showrooms/' . $showroomId);
    }

    /**
     * Batas slider showroom ini dan yang sudah terpakai.
     *
     * @return array{max: int, used: int, free: int, addon_quantity: int, remaining: int}
     */
    private function limit(int $showroomId): array
    {
        $addonQuantity = $this->addons->activeQuantity($showroomId, AddonCatalog::TYPE_SLIDER);
        $max = ShowroomSliderLimit::total($addonQuantity);
        $used = $this->sliders->countForLimit($showroomId);

        return [
            'max' => $max,
            'used' => $used,
            'free' => ShowroomSliderLimit::FREE,
            'addon_quantity' => $addonQuantity,
            'remaining' => max(0, $max - $used),
        ];
    }

    private function ensureRoom(int $showroomId): void
    {
        $limit = $this->limit($showroomId);
        if ($limit['remaining'] <= 0) {
            throw new ValidationException(['slider' => ShowroomSliderLimit::reachedMessage($limit['max'])]);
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
