<?php

declare(strict_types=1);

namespace App\Modules\Cars\Services;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Policies\StaffAccessPolicy;
use App\Modules\Cars\Mappers\CarMapper;
use App\Modules\Cars\Policies\CarPolicy;
use App\Modules\Cars\Repositories\CarRepository;
use App\Modules\Cars\Support\CarBodyTypes;
use App\Modules\Inspection\Repositories\InspectionFileRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\AddonCatalog;

class CarService
{
    private CarRepository $cars;

    private ShowroomRepository $showrooms;

    private ?NotificationService $notificationService;

    private ?CarBodyTypeService $bodyTypes;

    /** Add-on Listing menambah batas listing paket; null = tanpa add-on (tes lama). */
    private ?ShowroomAddonRepository $addons;

    private ?InspectionFileRepository $inspectionFiles;

    public function __construct(
        CarRepository $cars,
        ShowroomRepository $showrooms,
        ?NotificationService $notificationService = null,
        ?CarBodyTypeService $bodyTypes = null,
        ?ShowroomAddonRepository $addons = null,
        ?InspectionFileRepository $inspectionFiles = null
    ) {
        $this->cars = $cars;
        $this->showrooms = $showrooms;
        $this->notificationService = $notificationService;
        $this->bodyTypes = $bodyTypes;
        $this->addons = $addons;
        $this->inspectionFiles = $inspectionFiles;
    }

    public function catalog(array $filters): array
    {
        $pagination = $this->pagination($filters);
        // view_sold ikut tampil di katalog publik -- itu tujuannya, mobil
        // yang sudah laku tapi tetap ditampilkan dengan badge Sold. Beda
        // dengan `sold` biasa yang disembunyikan seperti draft/archived.
        $filters['listing_status'] = ['published', 'view_sold'];
        // Showroom yang dinonaktifkan admin diarahkan ke halaman maintenance
        // di halaman showroom-nya sendiri -- katalog publik/agregat juga
        // tidak boleh tetap menawarkan mobilnya, itu setengah-setengah dan
        // buyer masih bisa checkout dari showroom yang sudah "ditutup".
        $filters['active_showroom_only'] = true;

        // Tombol jenis bodi (SUV, MPV, ...) di katalog. Jumlah per jenis
        // dihitung dari cakupan yang sama tanpa filter jenis itu sendiri,
        // supaya tombol jenis lain tetap tahu masih ada mobilnya.
        $bodyType = isset($filters['body_type']) && $filters['body_type'] !== ''
            ? CarBodyTypes::normalize($filters['body_type'])
            : null;
        unset($filters['body_type']);

        // Pilihan Merek di filter: semua merek yang dijual di cakupan ini
        // (showroom/akun), dari seluruh mobilnya -- bukan hanya halaman
        // yang termuat -- dan tidak menyempit oleh filter lain.
        $scopeFilters = array_intersect_key($filters, array_flip([
            'listing_status', 'active_showroom_only', 'showroom_id', 'seller_user_id',
        ]));

        // Filter merek (bisa lebih dari satu, dipisah koma), tanpa
        // membedakan huruf besar-kecil.
        $brandNames = $this->brandNameList($filters['brand_names'] ?? null);
        unset($filters['brand_names']);
        if ($brandNames !== []) {
            $filters['brand_names_in'] = $brandNames;
        }

        $countFilters = $filters;

        if ($bodyType !== null && $this->bodyTypes !== null) {
            $filters += $this->bodyTypes->filtersFor($bodyType);
        }

        $result = $this->listWithMeta($filters, $pagination);
        $result['cars'] = array_map([CarMapper::class, 'withoutInternalFields'], $result['cars']);

        if ($this->bodyTypes !== null) {
            $result['meta']['body_type_counts'] = $this->bodyTypes->countByType(
                $this->cars->countByBrandModel($countFilters)
            );
            $result['meta']['brand_options'] = $this->bodyTypes->brandOptions(
                $this->cars->countByBrandModel($scopeFilters)
            );
        }

        return $result;
    }

    /**
     * @param string|list<string>|null $value
     * @return list<string> nama merek huruf kecil, unik
     */
    private function brandNameList($value): array
    {
        $parts = is_array($value) ? $value : explode(',', (string) ($value ?? ''));
        $names = [];

        foreach ($parts as $part) {
            $name = strtolower(trim((string) $part));
            if ($name !== '') {
                $names[$name] = $name;
            }
        }

        return array_values($names);
    }

    public function sellerCars(array $user, array $filters): array
    {
        CarPolicy::requireSeller($user);
        $pagination = $this->pagination($filters);

        if (($user['role'] ?? null) === 'seller_staff') {
            // Staf tidak punya seller_user_id sendiri -- katalognya disaring
            // per cabang yang ditugaskan, bukan per akun yang login.
            $filters['showroom_id'] = (int) ($user['staff_showroom_id'] ?? 0);
        } else {
            $filters['seller_user_id'] = (int) $user['id'];
        }

        return $this->listWithMeta($filters, $pagination);
    }

    /**
     * Statistik stok untuk grafik Dashboard showroom: jumlah mobil per
     * status listing (tanpa yang diarsipkan) dan 5 merek terbanyak di stok
     * yang belum terjual.
     */
    public function sellerStats(array $user): array
    {
        CarPolicy::requireSeller($user);
        $filters = [];

        if (($user['role'] ?? null) === 'seller_staff') {
            $filters['showroom_id'] = (int) ($user['staff_showroom_id'] ?? 0);
        } else {
            $filters['seller_user_id'] = (int) $user['id'];
        }

        $stats = $this->cars->sellerStats($filters, 5);
        $statusCounts = $stats['status_counts'];

        return [
            'statuses' => [
                'published' => (int) ($statusCounts['published'] ?? 0),
                'reserved' => (int) ($statusCounts['reserved'] ?? 0),
                'draft' => (int) ($statusCounts['draft'] ?? 0),
                'sold' => (int) ($statusCounts['sold'] ?? 0),
            ],
            'top_brands' => $stats['top_brands'],
        ];
    }

    public function adminCars(array $user, array $filters): array
    {
        CarPolicy::requireAdmin($user);
        $pagination = $this->pagination($filters);

        return $this->listWithMeta($filters, $pagination);
    }

    public function detail(int $id, ?array $user = null): array
    {
        $car = $this->cars->findById($id, in_array(($user['role'] ?? null), ['admin', 'super_admin'], true));

        if (! $car || (! CarPolicy::canView($car, $user))) {
            throw new NotFoundException('Mobil tidak ditemukan.');
        }

        $canManage = CarPolicy::canManage($car, $user);

        // Sama seperti katalog: mobil showroom yang dinonaktifkan admin tidak
        // ditawarkan ke pengunjung, termasuk lewat alamat mobilnya langsung.
        if (! $canManage && ! $this->belongsToActiveShowroom($car)) {
            throw new NotFoundException('Mobil tidak ditemukan.');
        }

        $mapped = CarMapper::toArray($car);
        if (! $canManage) {
            $mapped = CarMapper::withoutInternalFields($mapped);
        }

        // Jenis mobil (SUV/MPV/...) dari Master Merek, sama seperti katalog.
        if ($this->bodyTypes !== null) {
            $mapped['body_type'] = $this->bodyTypes->typeFor($mapped['brand_name'] ?? '', $mapped['model_name'] ?? '');
        }

        return $this->withInspectionInfo([$mapped])[0];
    }

    /**
     * Upload Inspeksi (2026-12-28): versi inspeksi showroom mobil
     * (inspection_mode: input|upload) dan jumlah file inspeksi versi upload
     * (inspection_file_count), untuk label "Inspeksi tersedia" dan halaman
     * mobil pembeli.
     */
    private function withInspectionInfo(array $cars): array
    {
        if ($this->inspectionFiles === null || $cars === []) {
            return $cars;
        }

        $counts = $this->inspectionFiles->countsByCars(array_map(static fn (array $car): int => (int) ($car['id'] ?? 0), $cars));
        $modes = $this->inspectionFiles->modesForShowrooms(array_map(static fn (array $car): int => (int) ($car['showroom_id'] ?? 0), $cars));

        foreach ($cars as &$car) {
            $car['inspection_mode'] = $modes[(int) ($car['showroom_id'] ?? 0)] ?? 'input';
            $car['inspection_file_count'] = $counts[(int) ($car['id'] ?? 0)] ?? 0;
        }
        unset($car);

        return $cars;
    }

    private function belongsToActiveShowroom(array $car): bool
    {
        if (! isset($car['showroom_id'])) {
            return true;
        }

        $showroom = $this->showrooms->findById((int) $car['showroom_id']);

        return $showroom !== null && (int) ($showroom['is_active'] ?? 1) === 1;
    }

    public function create(array $user, array $data): array
    {
        CarPolicy::requireSellerOrAdmin($user);
        $isStaff = ($user['role'] ?? null) === 'seller_staff';

        if ($isStaff) {
            // Staf tidak punya showroom sendiri -- mobilnya tercatat atas
            // nama pemilik cabang yang ditugaskan, showroom_id-nya dipaksa ke
            // cabang itu, tidak pernah dari body request (staf tidak boleh
            // memilih showroom sembarangan meski dia cuma punya satu).
            $showroomId = (int) ($user['staff_showroom_id'] ?? 0);
            $showroom = $this->showrooms->findById($showroomId);

            if (! $showroom) {
                throw new ForbiddenException('Showroom staf ini tidak ditemukan.');
            }

            $sellerUserId = (int) $showroom['user_id'];
        } else {
            $sellerUserId = (int) ($data['seller_user_id'] ?? $user['id']);

            if (($user['role'] ?? null) !== 'admin' && $sellerUserId !== (int) $user['id']) {
                throw new ForbiddenException('Seller hanya dapat membuat mobil miliknya sendiri.');
            }
        }

        $now = date('Y-m-d H:i:s');
        $listingStatus = $data['listing_status'] ?? 'draft';
        $payload = $this->normalizePayload($data);
        $payload['seller_user_id'] = $sellerUserId;
        $payload['showroom_id'] = $isStaff
            ? $showroomId
            : (array_key_exists('showroom_id', $data)
                ? $data['showroom_id']
                : $this->cars->showroomIdForSeller($sellerUserId));

        $this->ensureShowroomOwnership($user, $sellerUserId, $payload['showroom_id']);
        $this->enforceListingLimit($user, $payload['showroom_id']);
        $payload['listing_status'] = $listingStatus;
        $payload['inspection_summary_status'] = $data['inspection_summary_status'] ?? 'not_checked';
        $payload['published_at'] = $listingStatus === 'published' ? $now : null;
        $payload['created_at'] = $now;
        $payload['updated_at'] = null;

        $carId = $this->cars->create($payload);
        $created = $this->cars->findById($carId, true) ?? array_merge($payload, ['id' => $carId]);

        if ($this->notificationService !== null && in_array(($user['role'] ?? null), ['admin', 'super_admin'], true) && ($created['listing_status'] ?? null) === 'published') {
            $this->notificationService->createListingApprovedNotification($created);
        }

        if ($this->notificationService !== null && in_array((string) ($created['inspection_summary_status'] ?? ''), ['not_checked', 'partial'], true)) {
            $this->notificationService->createInspectionNeededNotification($created);
        }

        return $this->detail($carId, $user);
    }

    public function update(array $user, int $id, array $data): array
    {
        $car = $this->cars->findById($id, true);
        CarPolicy::ensureCanManage($car, $user);

        $payload = $this->normalizePayload(array_merge($car, $data));

        if (array_key_exists('listing_status', $data)) {
            $payload['listing_status'] = $data['listing_status'];
            $payload['published_at'] = $data['listing_status'] === 'published'
                ? ($car['published_at'] ?? date('Y-m-d H:i:s'))
                : $car['published_at'];
        } else {
            $payload['listing_status'] = $car['listing_status'];
            $payload['published_at'] = $car['published_at'];
        }

        if (in_array(($user['role'] ?? null), ['admin', 'super_admin'], true) && array_key_exists('seller_user_id', $data)) {
            $payload['seller_user_id'] = (int) $data['seller_user_id'];
        } else {
            $payload['seller_user_id'] = (int) $car['seller_user_id'];
        }

        $payload['showroom_id'] = array_key_exists('showroom_id', $data) ? $data['showroom_id'] : $car['showroom_id'];
        $this->ensureShowroomOwnership($user, $payload['seller_user_id'], $payload['showroom_id']);
        // Mobil arsip yang dimunculkan lagi ikut dihitung ke batas listing,
        // termasuk yang diarsipkan otomatis saat batas paket turun
        // (ShowroomLimitEnforcer): yang aktif tetap sesuai batasnya.
        if ($car['listing_status'] === 'archived' && $payload['listing_status'] !== 'archived') {
            $this->enforceListingLimit($user, $payload['showroom_id']);
        }
        $payload['inspection_summary_status'] = $data['inspection_summary_status'] ?? $car['inspection_summary_status'];
        $payload['updated_at'] = date('Y-m-d H:i:s');

        // Jaring pengaman untuk data yang sempat kena bug archive() lama (yang
        // ikut mengisi deleted_at): begitu status diubah keluar dari
        // 'archived', pastikan deleted_at ikut dikosongkan lagi -- kalau
        // tidak, mobilnya tetap tersembunyi dari semua query list meski
        // listing_status-nya sudah bukan archived lagi.
        if ($car['listing_status'] === 'archived' && $payload['listing_status'] !== 'archived') {
            $payload['deleted_at'] = null;
        }

        $this->cars->update($id, $payload);
        $updated = $this->cars->findById($id, true) ?? array_merge($car, $payload, ['id' => $id]);

        $this->notifyListingStatusChange($car, $updated, $user);
        $this->notifyInspectionNeeded($car, $updated);

        return $this->detail($id, $user);
    }

    public function archive(array $user, int $id): array
    {
        $car = $this->cars->findById($id, true);
        CarPolicy::ensureCanManage($car, $user);
        $this->cars->archive($id);

        return [
            'id' => $id,
            'listing_status' => 'archived',
        ];
    }

    /**
     * Mobil yang laku di luar aplikasi (WhatsApp, transaksi langsung di
     * showroom) tidak pernah lewat alur transaksi normal, jadi tidak ada
     * jejak otomatis kenapa listingnya hilang dari katalog. Ini jalur admin
     * untuk menutup listing itu dengan keterangan wajib, supaya masih ada
     * audit trail meski tanpa transaksi.
     */
    public function markSoldExternal(array $user, int $id, string $note): array
    {
        CarPolicy::requireAdmin($user);
        $car = $this->cars->findById($id, true);

        if (! $car) {
            throw new NotFoundException('Mobil tidak ditemukan.');
        }

        $trimmedNote = trim($note);

        if ($trimmedNote === '') {
            throw new ValidationException(['note' => 'Keterangan wajib diisi.']);
        }

        $this->cars->markSoldExternal($id, $trimmedNote, (int) $user['id']);

        return $this->detail($id, $user);
    }

    /**
     * showroom_id sudah lama diterima dari klien (dipakai admin untuk
     * memindahkan/menetapkan mobil ke showroom tertentu) tapi sebelumnya tidak
     * pernah diverifikasi kepemilikannya -- seller mana pun bisa menempelkan
     * listingnya ke showroom_id milik orang lain sekadar dengan mengirim id
     * itu di request. Nyaris tidak berbahaya selama satu seller cuma pernah
     * punya satu showroom (showroomIdForSeller() akan selalu balik ke id yang
     * sama persis), tapi begitu satu akun bisa punya banyak showroom (fitur
     * multi-cabang), ini jadi jalan nyata menembus batas antar showroom.
     * Admin sengaja dikecualikan -- itu mekanisme resmi admin memindahkan
     * mobil antar showroom.
     */
    private function ensureShowroomOwnership(array $user, int $sellerUserId, $showroomId): void
    {
        if (($user['role'] ?? null) === 'admin' || ($user['role'] ?? null) === 'super_admin' || $showroomId === null) {
            return;
        }

        if (StaffAccessPolicy::staffCanActOnShowroom($user, (int) $showroomId)) {
            return;
        }

        if ((int) $showroomId !== (int) $this->cars->showroomIdForSeller($sellerUserId)) {
            throw new ForbiddenException('showroom_id tidak sesuai dengan showroom milik seller ini.');
        }
    }

    /**
     * Master Harga menjanjikan batas listing per paket (mis. Basic "Sampai 10
     * listing mobil"), tapi sebelumnya tidak pernah ditegakkan di sini --
     * showroom paket mana pun bisa membuat listing tanpa batas. Hanya berlaku
     * untuk seller sendiri; Admin sengaja dikecualikan supaya tetap bisa
     * membuatkan/memperbaiki listing atas nama showroom mana pun tanpa
     * terhalang paketnya.
     */
    private function enforceListingLimit(array $user, $showroomId): void
    {
        if (! in_array(($user['role'] ?? null), ['seller', 'seller_staff'], true) || $showroomId === null) {
            return;
        }

        $showroom = $this->showrooms->findById((int) $showroomId);
        $limit = $showroom['selected_plan_listing_limit'] ?? null;

        if ($limit === null) {
            return;
        }

        // Batas paket + Add-on Listing yang aktif (paket tanpa batas tidak
        // terpengaruh add-on).
        $limit = (int) $limit + ($this->addons !== null
            ? $this->addons->activeQuantity((int) $showroomId, AddonCatalog::TYPE_LISTING)
            : 0);

        if ($this->cars->countActiveByShowroom((int) $showroomId) >= $limit) {
            throw new ValidationException([
                'listing_limit' => "Batas {$limit} listing mobil untuk paket showroom Anda sudah tercapai. Keluarkan listing lama atau upgrade paket untuk menambah lagi.",
            ]);
        }
    }

    private function listWithMeta(array $filters, array $pagination): array
    {
        $cars = $this->cars->list($filters, $pagination['limit'], $pagination['offset']);
        $total = $this->cars->count($filters);
        $mapped = $this->withInspectionInfo(CarMapper::many($cars));

        if ($this->bodyTypes !== null) {
            foreach ($mapped as &$car) {
                $car['body_type'] = $this->bodyTypes->typeFor($car['brand_name'] ?? '', $car['model_name'] ?? '');
            }
            unset($car);
        }

        return [
            'cars' => $mapped,
            'meta' => [
                'page' => $pagination['page'],
                'limit' => $pagination['limit'],
                'total' => $total,
            ],
        ];
    }

    private function pagination(array $filters): array
    {
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min((int) ($filters['limit'] ?? 20), 100));

        return [
            'page' => $page,
            'limit' => $limit,
            'offset' => ($page - 1) * $limit,
        ];
    }

    /**
     * Mobil listrik tidak punya kapasitas mesin, dan hanya mobil listrik yang
     * punya kapasitas baterai dan jarak sekali isi daya: kolom yang tidak
     * sesuai bahan bakarnya selalu disimpan kosong.
     */
    private function normalizePayload(array $data): array
    {
        $electric = ($data['fuel_type'] ?? null) === 'listrik';

        return [
            'stock' => (int) ($data['stock'] ?? 1),
            'license_plate_number' => $data['license_plate_number'] ?? null,
            'brand_name' => $data['brand_name'],
            'model_name' => $data['model_name'],
            'sub_model_name' => $data['sub_model_name'] ?? null,
            'primary_color' => $data['primary_color'] ?? null,
            'secondary_color' => $data['secondary_color'] ?? null,
            'color_variation' => $data['color_variation'] ?? null,
            'document_type' => $data['document_type'] ?? null,
            'registration_date' => $data['registration_date'] ?? null,
            'transmission' => $data['transmission'] ?? null,
            'fuel_type' => ($data['fuel_type'] ?? '') !== '' ? $data['fuel_type'] : null,
            'engine_number' => $data['engine_number'] ?? null,
            'chassis_number' => $data['chassis_number'] ?? null,
            'location_name' => $data['location_name'] ?? null,
            'engine_capacity_cc' => ! $electric && isset($data['engine_capacity_cc']) ? (int) $data['engine_capacity_cc'] : null,
            'battery_capacity_kwh' => $electric && isset($data['battery_capacity_kwh']) && $data['battery_capacity_kwh'] !== '' ? round((float) $data['battery_capacity_kwh'], 1) : null,
            'electric_range_km' => $electric && isset($data['electric_range_km']) && $data['electric_range_km'] !== '' ? (int) $data['electric_range_km'] : null,
            'mileage_km' => isset($data['mileage_km']) ? (int) $data['mileage_km'] : null,
            'seat_count' => isset($data['seat_count']) ? (int) $data['seat_count'] : null,
            'previous_owner_count' => isset($data['previous_owner_count']) ? (int) $data['previous_owner_count'] : null,
            'has_service_book' => (int) ($data['has_service_book'] ?? 0),
            'key_count' => (int) ($data['key_count'] ?? 1),
            'description' => $data['description'] ?? null,
            'youtube_url' => $data['youtube_url'] ?? null,
            'price_cash' => isset($data['price_cash']) ? (int) $data['price_cash'] : null,
            'price_discount' => isset($data['price_discount']) ? (int) $data['price_discount'] : null,
            'price_credit' => isset($data['price_credit']) ? (int) $data['price_credit'] : null,
            'dp_amount' => isset($data['dp_amount']) ? (int) $data['dp_amount'] : null,
        ];
    }

    private function notifyListingStatusChange(array $before, array $after, array $actor): void
    {
        if ($this->notificationService === null || !in_array(($actor['role'] ?? null), ['admin', 'super_admin'], true)) {
            return;
        }

        $beforeStatus = (string) ($before['listing_status'] ?? '');
        $afterStatus = (string) ($after['listing_status'] ?? '');

        if ($beforeStatus === $afterStatus) {
            return;
        }

        if ($afterStatus === 'published') {
            $this->notificationService->createListingApprovedNotification($after);
            return;
        }

        if ($afterStatus === 'archived') {
            $this->notificationService->createListingRejectedNotification($after);
        }
    }

    private function notifyInspectionNeeded(array $before, array $after): void
    {
        if ($this->notificationService === null) {
            return;
        }

        $beforeStatus = (string) ($before['inspection_summary_status'] ?? '');
        $afterStatus = (string) ($after['inspection_summary_status'] ?? '');

        if ($afterStatus === 'completed' || $afterStatus === '' || $beforeStatus === $afterStatus) {
            return;
        }

        if (in_array($afterStatus, ['not_checked', 'partial'], true)) {
            $this->notificationService->createInspectionNeededNotification($after);
        }
    }

}
