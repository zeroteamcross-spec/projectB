<?php

declare(strict_types=1);

namespace App\Modules\Favorites\Services;

use App\Core\Exceptions\NotFoundException;
use App\Modules\Auth\Support\BuyerSessionShowroom;
use App\Modules\Cars\Mappers\CarMapper;
use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Favorites\Policies\FavoritePolicy;
use App\Modules\Favorites\Repositories\FavoriteRepository;

class FavoriteService
{
    private FavoriteRepository $favorites;

    private CarRepository $cars;

    private FavoritePolicy $policy;

    public function __construct(
        FavoriteRepository $favorites,
        CarRepository $cars,
        FavoritePolicy $policy
    ) {
        $this->favorites = $favorites;
        $this->cars = $cars;
        $this->policy = $policy;
    }

    public function list(array $user): array
    {
        $this->policy->ensureCanManage($user);

        return $this->currentState($user);
    }

    public function add(array $user, int $carId): array
    {
        $this->policy->ensureCanManage($user);
        $this->assertCarIsFavoritable($user, $carId);
        $this->favorites->add((int) $user['id'], $carId);

        return $this->currentState($user);
    }

    public function remove(array $user, int $carId): array
    {
        $this->policy->ensureCanManage($user);
        $car = $this->cars->findById($carId);
        if ($car && ! BuyerSessionShowroom::matches($user, $car['showroom_id'] ?? 0)) {
            throw BuyerSessionShowroom::mismatch();
        }
        $this->favorites->remove((int) $user['id'], $carId);

        return $this->currentState($user);
    }

    /**
     * Favorited car ids stay in the table even when a car leaves the catalog,
     * but only cars that are still published are returned to the buyer.
     * view_sold ikut dikembalikan: seperti di katalog, mobil itu sengaja
     * tetap tampil dengan label "Terjual" (halaman Favorit buyer).
     * Hanya mobil showroom tempat pembeli login (BuyerSessionShowroom).
     */
    private function currentState(array $user): array
    {
        $favoriteCarIds = $this->favorites->activeCarIds((int) $user['id'], BuyerSessionShowroom::id($user) ?? 0);
        $cars = $this->cars->listByIds($favoriteCarIds, [
            'listing_status' => ['published', 'view_sold'],
            // Sama seperti katalog: showroom yang dinonaktifkan disembunyikan.
            'active_showroom_only' => true,
        ]);
        $carsById = [];

        foreach ($cars as $car) {
            $carsById[(int) $car['id']] = $car;
        }

        $ordered = [];

        foreach ($favoriteCarIds as $carId) {
            if (isset($carsById[$carId])) {
                $ordered[] = $carsById[$carId];
            }
        }

        return [
            'cars' => array_map([CarMapper::class, 'withoutInternalFields'], CarMapper::many($ordered)),
            'car_ids' => $favoriteCarIds,
            'total' => count($ordered),
        ];
    }

    private function assertCarIsFavoritable(array $user, int $carId): void
    {
        $car = $this->cars->findById($carId);

        if (! $car || ($car['listing_status'] ?? null) !== 'published') {
            throw new NotFoundException('Mobil tidak ditemukan atau belum tayang.');
        }

        if (! BuyerSessionShowroom::matches($user, $car['showroom_id'] ?? 0)) {
            throw BuyerSessionShowroom::mismatch();
        }
    }
}
