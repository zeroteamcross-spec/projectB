<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\NotFoundException;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Support\AddonCatalog;
use App\Modules\Showrooms\Support\BillingCycle;

/**
 * Add-on di tagihan paket (perpanjangan, atau tagihan pertama paket baru
 * setelah ganti paket). Dipakai ShowroomService di setiap titik tagihan paket:
 * bukti transfer diunggah atau Virtual Account/QRIS dibuat (freeze()), paket
 * diganti (clear()), tagihan lunas (applyConfirmedCycle()).
 *
 * Satu baris per add-on aktif yang masih berlaku untuk siklus berikutnya:
 * pilihan yang dipakai = rencana perpanjangan (tetap / turun / berhenti),
 * harga = harga terbaru di Master Harga, bulan = jumlah bulan durasi paket
 * dikurangi sisa bulan penuh add-on yang sudah dibayar (period_ends_at).
 * Pada perpanjangan biasa sisa itu 0 (masanya habis bersamaan dengan paket);
 * saat ganti paket di tengah masa, sisa itu diperhitungkan.
 */
class ShowroomAddonBilling
{
    private ShowroomAddonRepository $addons;

    private MasterDataService $masterData;

    /** @var list<array<string, mixed>>|null */
    private ?array $optionsCache = null;

    /** @var list<array<string, mixed>>|null */
    private ?array $plansCache = null;

    public function __construct(ShowroomAddonRepository $addons, MasterDataService $masterData)
    {
        $this->addons = $addons;
        $this->masterData = $masterData;
    }

    /**
     * Tagihan paket sedang dibayar: bukti transfer menunggu Admin, atau
     * Virtual Account/QRIS yang masih bisa dibayar. Selama itu jumlah
     * tagihannya tidak boleh berubah, jadi rencana add-on juga tidak bisa
     * diubah. Aturan VA-nya sama dengan ShowroomService::hasWaitingSubscriptionVa().
     */
    public static function planBillInProgress(array $showroom, int $now): bool
    {
        if (($showroom['subscription_payment_status'] ?? 'unpaid') === 'pending_verification') {
            return true;
        }

        if (($showroom['subscription_payment_method'] ?? null) !== 'midtrans'
            || trim((string) ($showroom['subscription_midtrans_order_id'] ?? '')) === ''
            || ! empty($showroom['subscription_midtrans_paid_at'])) {
            return false;
        }

        $expiresAt = $showroom['subscription_midtrans_expires_at'] ?? null;

        return $expiresAt !== null && $expiresAt !== '' && strtotime((string) $expiresAt) > $now;
    }

    /**
     * Saat siklus paket berikutnya dimulai, untuk menghitung sisa bulan
     * add-on yang sudah dibayar. Paket lunas yang belum jatuh tempo baru
     * diperpanjang pada tanggal jatuh temponya (tagihan perpanjangan baru
     * bisa dibayar setelah jatuh tempo); tagihan lain -- sudah jatuh tempo,
     * atau paket baru setelah ganti paket -- dimulai sekarang.
     */
    public static function nextCycleStart(array $showroom, int $now): int
    {
        if (($showroom['subscription_payment_status'] ?? 'unpaid') !== 'paid') {
            return $now;
        }

        $dueAt = strtotime((string) ($showroom['subscription_next_due_at'] ?? ''));

        return $dueAt !== false && $dueAt > $now ? $dueAt : $now;
    }

    /** @return list<array{id: string, type: string, quantity: int, monthly_price: int, status: string}> */
    public function options(): array
    {
        if ($this->optionsCache === null) {
            try {
                $master = $this->masterData->get(AddonCatalog::MASTER_KEY);
                $this->optionsCache = AddonCatalog::options((array) ($master['data'] ?? []));
            } catch (NotFoundException $exception) {
                $this->optionsCache = [];
            }
        }

        return $this->optionsCache;
    }

    /** Paket di Master Harga dengan nama ini (aktif atau tidak); null bila tidak ada. */
    public function plan(?string $planName): ?array
    {
        $planName = trim((string) $planName);
        if ($planName === '') {
            return null;
        }

        if ($this->plansCache === null) {
            try {
                $master = $this->masterData->get('pricing.plans');
                $this->plansCache = array_values(array_filter((array) ($master['data']['plans'] ?? []), 'is_array'));
            } catch (NotFoundException $exception) {
                $this->plansCache = [];
            }
        }

        foreach ($this->plansCache as $plan) {
            if (trim((string) ($plan['name'] ?? '')) === $planName) {
                return $plan;
            }
        }

        return null;
    }

    /**
     * Data add-on untuk serializeShowroom(): rincian tagihan paket dan add-on
     * yang aktif, dari satu kali baca tabel showroom_addons.
     *
     * @return array{bill: ?array, active: list<array<string, mixed>>}
     */
    public function forShowroom(array $showroom, bool $isDue): array
    {
        $rows = $this->addons->findByShowroom((int) $showroom['id']);

        return [
            'bill' => $this->bill($showroom, $isDue, null, $rows),
            'active' => $this->activeAddons((int) $showroom['id'], $rows),
        ];
    }

    /**
     * Add-on aktif showroom ini, untuk batas yang ditampilkan halaman.
     *
     * @return list<array{addon_type: string, quantity: int, label: string, period_ends_at: ?string, renewal_action: string}>
     */
    public function activeAddons(int $showroomId, ?array $rows = null): array
    {
        $active = [];
        foreach ($rows ?? $this->addons->findByShowroom($showroomId) as $row) {
            if (($row['status'] ?? '') === 'active') {
                $active[] = [
                    'addon_type' => (string) $row['addon_type'],
                    'quantity' => (int) $row['quantity'],
                    'label' => AddonCatalog::label((string) $row['addon_type'], (int) $row['quantity']),
                    'period_ends_at' => $row['period_ends_at'] ?? null,
                    'renewal_action' => (string) ($row['renewal_action'] ?? 'keep'),
                ];
            }
        }

        return $active;
    }

    /**
     * Baris add-on untuk siklus paket berikutnya, dihitung sekarang.
     *
     * @return list<array<string, mixed>>
     */
    public function cycleLines(array $showroom, ?int $now = null, ?array $rows = null): array
    {
        $rows = array_filter(
            $rows ?? $this->addons->findByShowroom((int) $showroom['id']),
            static fn (array $row): bool => ($row['status'] ?? '') === 'active'
        );
        if ($rows === []) {
            return [];
        }

        $now = $now ?? time();
        $months = BillingCycle::months($showroom['selected_plan_billing_period'] ?? null);
        $plan = $this->plan($showroom['selected_plan_name'] ?? null);
        $options = $this->options();
        $lines = [];

        foreach ($rows as $row) {
            $type = (string) $row['addon_type'];
            $action = (string) ($row['renewal_action'] ?? 'keep');
            if ($action === 'stop' || ! AddonCatalog::planAllows($plan, $type)) {
                continue;
            }

            $optionId = $action === 'change' ? ($row['renewal_option_id'] ?? null) : ($row['addon_option_id'] ?? null);
            $option = AddonCatalog::findActive($options, $optionId !== null ? (string) $optionId : null, $type);
            if ($option === null) {
                continue;
            }

            $credit = min($months, AddonCatalog::wholeMonthsLeft($row['period_ends_at'] ?? null, $now));
            $billable = $months - $credit;

            $lines[] = [
                'addon_id' => (int) $row['id'],
                'addon_type' => $type,
                'type_label' => AddonCatalog::typeLabel($type),
                'addon_option_id' => $option['id'],
                'quantity' => $option['quantity'],
                'label' => AddonCatalog::label($type, $option['quantity']),
                'monthly_price' => $option['monthly_price'],
                'months' => $billable,
                'credited_months' => $credit,
                'amount' => $option['monthly_price'] * $billable,
            ];
        }

        return $lines;
    }

    /**
     * Baris add-on yang dibekukan untuk tagihan paket yang sedang dibayar.
     *
     * @return list<array<string, mixed>>
     */
    public function frozenLines(int $showroomId, ?array $rows = null): array
    {
        $lines = [];

        foreach ($rows ?? $this->addons->findByShowroom($showroomId) as $row) {
            if (($row['billed_at'] ?? null) === null) {
                continue;
            }

            $type = (string) $row['addon_type'];
            $quantity = (int) $row['billed_quantity'];
            $lines[] = [
                'addon_id' => (int) $row['id'],
                'addon_type' => $type,
                'type_label' => AddonCatalog::typeLabel($type),
                'addon_option_id' => (string) $row['billed_option_id'],
                'quantity' => $quantity,
                'label' => AddonCatalog::label($type, $quantity),
                'monthly_price' => (int) round((float) $row['billed_monthly_price']),
                'months' => (int) $row['billed_months'],
                'amount' => (int) round((float) $row['billed_amount']),
            ];
        }

        return $lines;
    }

    /**
     * Membekukan baris add-on untuk tagihan paket ini (bukti transfer
     * diunggah, atau Virtual Account/QRIS dibuat): sejak saat itu jumlah yang
     * ditagih tidak berubah walau Admin mengubah harga, dan baris inilah yang
     * menjadi add-on aktif saat tagihannya lunas.
     *
     * @param list<array<string, mixed>> $lines hasil cycleLines()
     */
    public function freeze(int $showroomId, array $lines): void
    {
        $now = date('Y-m-d H:i:s');
        $this->addons->clearBilled($showroomId, $now);

        foreach ($lines as $line) {
            $this->addons->setBilled(
                (int) $line['addon_id'],
                (string) $line['addon_option_id'],
                (int) $line['quantity'],
                (float) $line['monthly_price'],
                (int) $line['months'],
                (float) $line['amount'],
                $now
            );
        }
    }

    public function clear(int $showroomId): void
    {
        $this->addons->clearBilled($showroomId, date('Y-m-d H:i:s'));
    }

    /**
     * Tagihan paket lunas sampai $nextDueAt: add-on yang ikut ditagih aktif
     * sampai tanggal itu, add-on lain berhenti.
     */
    public function applyConfirmedCycle(int $showroomId, string $nextDueAt): void
    {
        $this->addons->applyBilledCycle($showroomId, $nextDueAt, date('Y-m-d H:i:s'));
    }

    /**
     * Mencatat add-on tagihan ini di baris riwayat pembayaran paket.
     *
     * @param list<array<string, mixed>> $lines
     */
    public function attachToHistory(int $historyId, array $lines): void
    {
        if ($historyId <= 0 || $lines === []) {
            return;
        }

        $this->addons->attachToSubscriptionPayment($historyId, (float) self::total($lines), (string) json_encode(array_map(
            static fn (array $line): array => [
                'addon_type' => $line['addon_type'],
                'quantity' => $line['quantity'],
                'monthly_price' => $line['monthly_price'],
                'months' => $line['months'],
                'amount' => $line['amount'],
            ],
            $lines
        ), JSON_UNESCAPED_SLASHES));
    }

    /** @param list<array<string, mixed>> $lines */
    public static function total(array $lines): int
    {
        $total = 0;
        foreach ($lines as $line) {
            $total += (int) ($line['amount'] ?? 0);
        }

        return $total;
    }

    /**
     * Baris add-on dari kolom addons_data riwayat pembayaran paket, dengan
     * label untuk ditampilkan.
     *
     * @return list<array<string, mixed>>
     */
    public static function historyLines($raw): array
    {
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        if (! is_array($decoded)) {
            return [];
        }

        $lines = [];
        foreach ($decoded as $line) {
            if (! is_array($line) || ! in_array($line['addon_type'] ?? null, AddonCatalog::TYPES, true)) {
                continue;
            }
            $type = (string) $line['addon_type'];
            $quantity = (int) ($line['quantity'] ?? 0);
            $lines[] = [
                'addon_type' => $type,
                'type_label' => AddonCatalog::typeLabel($type),
                'quantity' => $quantity,
                'label' => AddonCatalog::label($type, $quantity),
                'monthly_price' => (int) ($line['monthly_price'] ?? 0),
                'months' => (int) ($line['months'] ?? 0),
                'amount' => (int) ($line['amount'] ?? 0),
            ];
        }

        return $lines;
    }

    /**
     * Rincian tagihan paket untuk halaman: harga paket + add-on.
     *   - Tagihan yang sedang dibayar (bukti/VA/QRIS): baris yang dibekukan.
     *   - Tagihan lain: hitungan sekarang. Untuk paket yang lunas dan belum
     *     jatuh tempo, ini perkiraan tagihan perpanjangan berikutnya
     *     (is_upcoming), supaya pemilik tahu jumlahnya sebelum jatuh tempo.
     */
    public function bill(array $showroom, bool $isDue, ?int $now = null, ?array $rows = null): ?array
    {
        if (trim((string) ($showroom['selected_plan_name'] ?? '')) === '') {
            return null;
        }

        $now = $now ?? time();
        $status = (string) ($showroom['subscription_payment_status'] ?? 'unpaid');
        $frozen = self::planBillInProgress($showroom, $now);
        $lines = $frozen
            ? $this->frozenLines((int) $showroom['id'], $rows)
            : $this->cycleLines($showroom, self::nextCycleStart($showroom, $now), $rows);
        $planAmount = isset($showroom['selected_plan_price']) ? (int) round((float) $showroom['selected_plan_price']) : 0;
        // Setelah lunas, selected_plan_price sudah berisi harga perpanjangan
        // (lihat ShowroomService::confirmSubscriptionPayment()).
        $upcoming = $status === 'paid' && ! $isDue;
        $addonsAmount = self::total($lines);

        return [
            'plan_amount' => $planAmount,
            'addons' => array_map(static function (array $line): array {
                unset($line['addon_id']);

                return $line;
            }, $lines),
            'addons_amount' => $addonsAmount,
            'total_amount' => $planAmount + $addonsAmount,
            'is_frozen' => $frozen,
            'is_upcoming' => $upcoming,
        ];
    }
}
