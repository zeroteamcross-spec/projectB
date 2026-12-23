<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\ShowroomSliderLimit;
use App\Modules\Sliders\Repositories\SliderRepository;

/**
 * Batas paket turun = yang aktif ikut turun (docs/TUGAS_ADDON_MASTER_HARGA.md
 * aturan 14). Dijalankan setiap tagihan paket lunas, setelah add-on siklus
 * baru diterapkan: add-on yang turun atau berhenti, dan ganti ke paket
 * dengan batas lebih kecil.
 *
 * - Listing (per showroom): kelebihan mobil diarsipkan, draf dulu, lalu
 *   yang terjual, lalu yang tayang paling baru. Mobil yang sedang dipesan
 *   pembeli tidak ikut (CarRepository::findIdsToArchiveForLimit()).
 * - Marketing (per akun pemilik, batas dari cabang utama): kelebihan
 *   marketing aktif dinonaktifkan, yang terbaru ditambahkan lebih dulu.
 * - Slider (per showroom, 1 gratis + Add-on Slider): kelebihan slider yang
 *   belum diarsipkan ikut diarsipkan, yang nonaktif dulu, lalu dari urutan
 *   paling bawah (SliderRepository::findIdsToArchiveForLimit()).
 *
 * Batas dihitung sama seperti saat menambah mobil/marketing: batas paket +
 * add-on aktif; batas paket kosong = tanpa batas.
 */
class ShowroomLimitEnforcer
{
    private ShowroomRepository $showrooms;

    private ShowroomAddonRepository $addons;

    private CarRepository $cars;

    private AffiliateRepository $affiliates;

    private ?NotificationService $notifications;

    private ?SliderRepository $sliders;

    public function __construct(
        ShowroomRepository $showrooms,
        ShowroomAddonRepository $addons,
        CarRepository $cars,
        AffiliateRepository $affiliates,
        ?NotificationService $notifications = null,
        ?SliderRepository $sliders = null
    ) {
        $this->showrooms = $showrooms;
        $this->addons = $addons;
        $this->cars = $cars;
        $this->affiliates = $affiliates;
        $this->notifications = $notifications;
        $this->sliders = $sliders;
    }

    /**
     * @return array{listing_limit: ?int, marketing_limit: ?int, slider_limit: ?int, archived_car_ids: list<int>, deactivated_affiliate_ids: list<int>, archived_slider_ids: list<int>}
     */
    public function enforce(int $showroomId): array
    {
        $result = [
            'listing_limit' => null,
            'marketing_limit' => null,
            'slider_limit' => null,
            'archived_car_ids' => [],
            'deactivated_affiliate_ids' => [],
            'archived_slider_ids' => [],
        ];
        $showroom = $this->showrooms->findById($showroomId);
        if ($showroom === null) {
            return $result;
        }

        $now = date('Y-m-d H:i:s');
        $listingLimit = $this->listingLimit($showroom);
        $result['listing_limit'] = $listingLimit;
        if ($listingLimit !== null) {
            $excess = $this->cars->countActiveByShowroom($showroomId) - $listingLimit;
            $ids = $this->cars->findIdsToArchiveForLimit($showroomId, $excess);
            if ($ids !== [] && $this->cars->archiveForLimit($showroomId, $ids, $now) > 0) {
                $result['archived_car_ids'] = $ids;
            }
        }

        $sellerUserId = (int) ($showroom['user_id'] ?? 0);
        $marketingLimit = $sellerUserId > 0 ? $this->marketingLimit($sellerUserId) : null;
        $result['marketing_limit'] = $marketingLimit;
        if ($marketingLimit !== null) {
            $excess = $this->affiliates->countActiveBySeller($sellerUserId) - $marketingLimit;
            $rows = $this->affiliates->findActiveToDeactivateForLimit($sellerUserId, $excess);
            if ($rows !== [] && $this->affiliates->deactivateForLimit($sellerUserId, $rows, $now) > 0) {
                $result['deactivated_affiliate_ids'] = array_map(static fn (array $row): int => $row['id'], $rows);
            }
        }

        if ($this->sliders !== null) {
            $sliderLimit = $this->sliderLimit($showroomId);
            $result['slider_limit'] = $sliderLimit;
            $excess = $this->sliders->countForLimit($showroomId) - $sliderLimit;
            $ids = $this->sliders->findIdsToArchiveForLimit($showroomId, $excess);
            if ($ids !== [] && $this->sliders->archiveForLimit($showroomId, $ids, $now) > 0) {
                $result['archived_slider_ids'] = $ids;
            }
        }

        if ($this->notifications !== null) {
            $this->notifications->createSubscriptionLimitReducedNotification($showroom, $result);
        }

        return $result;
    }

    /**
     * Yang terpakai sekarang: mobil yang dihitung ke batas listing showroom
     * ini, marketing aktif akun pemiliknya, dan slider showroom ini yang
     * belum diarsipkan.
     *
     * @return array{listing: int, marketing: int, slider: ?int}
     */
    public function usage(array $showroom): array
    {
        $sellerUserId = (int) ($showroom['user_id'] ?? 0);

        return [
            'listing' => $this->cars->countActiveByShowroom((int) $showroom['id']),
            'marketing' => $sellerUserId > 0 ? $this->affiliates->countActiveBySeller($sellerUserId) : 0,
            'slider' => $this->sliders !== null ? $this->sliders->countForLimit((int) $showroom['id']) : null,
        ];
    }

    /** Batas slider showroom ini: slider gratis + Add-on Slider aktif. */
    public function sliderLimit(int $showroomId): int
    {
        return ShowroomSliderLimit::total($this->addons->activeQuantity($showroomId, AddonCatalog::TYPE_SLIDER));
    }

    private function listingLimit(array $showroom): ?int
    {
        $limit = $showroom['selected_plan_listing_limit'] ?? null;
        if ($limit === null || $limit === '') {
            return null;
        }

        return (int) $limit + $this->addons->activeQuantity((int) $showroom['id'], AddonCatalog::TYPE_LISTING);
    }

    private function marketingLimit(int $sellerUserId): ?int
    {
        $limit = $this->affiliates->marketingLimitForSeller($sellerUserId);
        if ($limit === null) {
            return null;
        }

        return $limit + $this->addons->activeQuantityForSeller($sellerUserId, AddonCatalog::TYPE_MARKETING);
    }
}
