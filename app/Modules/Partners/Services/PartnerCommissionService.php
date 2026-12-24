<?php

declare(strict_types=1);

namespace App\Modules\Partners\Services;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Partners\Repositories\PartnerCommissionRepository;
use App\Modules\Showrooms\Support\BillingCycle;
use App\Modules\Showrooms\Support\PlanBillingOptions;
use PDOException;
use Throwable;

/**
 * Komisi Mitra Carlynk (docs/RANCANGAN_MITRA_CARLYNK.md, tahap 3).
 *
 * - Aturan: satu nilai komisi (persen atau rupiah) untuk setiap pilihan
 *   harga sebuah paket, diisi admin di halaman Master Harga ("Arti 2").
 *   Pilihan harga tanpa aturan tidak memberi komisi (K4).
 * - Pencatatan: saat pembayaran paket PERTAMA showroom bawaan Mitra lunas
 *   (B2), lewat VA/QRIS Midtrans maupun lewat persetujuan admin
 *   (ShowroomService::recordSubscriptionPaymentHistory()). Dasar persen =
 *   harga paket yang dibayar, tanpa add-on (K2). Aturan disalin ke catatan
 *   komisi, jadi perubahan aturan hanya berlaku untuk pembayaran
 *   sesudahnya (B4).
 */
class PartnerCommissionService
{
    public const TYPE_PERCENT = 'percent';

    public const TYPE_FLAT = 'flat';

    private const PLANS_MASTER_KEY = 'pricing.plans';

    private const MAX_FLAT = 1000000000;

    private PartnerCommissionRepository $commissions;

    private MasterDataRepository $masters;

    private ?NotificationService $notifications;

    public function __construct(
        PartnerCommissionRepository $commissions,
        MasterDataRepository $masters,
        ?NotificationService $notifications = null
    ) {
        $this->commissions = $commissions;
        $this->masters = $masters;
        $this->notifications = $notifications;
    }

    /** Semua aturan komisi, untuk halaman Master Harga. */
    public function rules(?array $actor): array
    {
        AuthPolicy::requireAdmin($actor);

        return array_map([$this, 'serializeRule'], $this->commissions->allRules());
    }

    /**
     * Tools Mitra, "Hitung komisi": komisi yang didapat Mitra dari setiap
     * pilihan harga paket aktif, bila showroom bawaannya membayar pilihan itu
     * sebagai pembayaran pertama. Dasarnya harga pembayaran pertama pilihan
     * itu (selected_plan_price showroom baru), dihitung dengan rumus yang
     * sama seperti saat komisi dicatat (amount()). Pilihan tanpa aturan
     * dijawab tanpa komisi (K4). Urutan paket sama dengan kartu harga di
     * carlynk.id: "Urutan tampil", lalu harga opsi utama termurah.
     *
     * @return list<array{plan_id: string, plan_name: string, is_recommended: bool, options: list<array<string, mixed>>}>
     */
    public function ratesForPartner(?array $actor): array
    {
        AuthPolicy::requireRole($actor, ['partner']);

        $rules = [];
        foreach ($this->commissions->allRules() as $rule) {
            $rules[(string) $rule['plan_id'] . '|' . (int) $rule['billing_months']] = $rule;
        }

        $plans = array_values(array_filter($this->plans(), static function (array $plan): bool {
            return ($plan['status'] ?? 'active') === 'active' && trim((string) ($plan['id'] ?? '')) !== '';
        }));
        $featuredPrice = static function (array $plan): float {
            return (float) PlanBillingOptions::featured($plan)['price'];
        };
        usort($plans, static function (array $left, array $right) use ($featuredPrice): int {
            return ((int) ($left['display_order'] ?? 0) <=> (int) ($right['display_order'] ?? 0))
                ?: ($featuredPrice($left) <=> $featuredPrice($right));
        });

        return array_map(function (array $plan) use ($rules): array {
            $planId = (string) $plan['id'];

            return [
                'plan_id' => $planId,
                'plan_name' => (string) ($plan['name'] ?? ''),
                'is_recommended' => ! empty($plan['is_recommended']),
                'options' => array_map(static function (array $option) use ($planId, $rules): array {
                    $rule = $rules[$planId . '|' . $option['months']] ?? null;
                    $price = (float) $option['price'];
                    $type = $rule !== null ? (string) $rule['commission_type'] : null;
                    $value = $rule !== null ? (float) $rule['commission_value'] : null;
                    $amount = $rule !== null ? self::amount((string) $type, (float) $value, $price) : 0.0;

                    return [
                        'months' => $option['months'],
                        'billing_period' => $option['billing_period'],
                        'label' => $option['label'],
                        'is_featured' => $option['is_featured'],
                        'price' => $price,
                        'commission_type' => $amount > 0 ? $type : null,
                        'commission_value' => $amount > 0 ? $value : null,
                        'commission_amount' => $amount > 0 ? $amount : null,
                    ];
                }, PlanBillingOptions::all($plan)),
            ];
        }, $plans);
    }

    /**
     * Menyimpan komisi semua pilihan harga satu paket, bersama "Simpan Paket"
     * di Master Harga. Setiap baris: billing_months, commission_type
     * (percent|flat), commission_value. Tipe atau nilai kosong (atau 0)
     * menghapus komisi pilihan harga itu. Pilihan harga yang tidak dikirim
     * tidak diubah.
     *
     * @return list<array<string, mixed>> aturan paket ini sesudah disimpan
     */
    public function savePlanRules(?array $actor, string $planId, $rows): array
    {
        $actor = AuthPolicy::requireAdmin($actor);
        $planId = trim($planId);
        $plan = $planId !== '' ? $this->findPlanById($planId) : null;

        if ($plan === null) {
            throw new NotFoundException('Paket tidak ditemukan di Master Harga. Simpan paketnya dulu.');
        }

        if (! is_array($rows) || array_values($rows) !== $rows) {
            throw new ValidationException(['rules' => 'Daftar komisi tidak valid.']);
        }

        $knownMonths = [];
        foreach (PlanBillingOptions::all($plan, true) as $option) {
            $knownMonths[(int) $option['months']] = true;
        }

        $errors = [];
        $saves = [];
        $deletes = [];
        $seen = [];

        foreach ($rows as $index => $row) {
            $key = 'rules.' . $index;
            if (! is_array($row)) {
                $errors[$key] = 'Baris komisi tidak valid.';
                continue;
            }

            $months = filter_var($row['billing_months'] ?? null, FILTER_VALIDATE_INT);
            if ($months === false || ! isset($knownMonths[$months])) {
                $errors[$key . '.billing_months'] = 'Durasi ini tidak ada di paket.';
                continue;
            }
            if (isset($seen[$months])) {
                $errors[$key . '.billing_months'] = 'Durasi ini dikirim dua kali.';
                continue;
            }
            $seen[$months] = true;

            $type = is_string($row['commission_type'] ?? null) ? trim($row['commission_type']) : '';
            $rawValue = $row['commission_value'] ?? null;
            $valueText = is_string($rawValue) ? trim($rawValue) : (is_int($rawValue) || is_float($rawValue) ? (string) $rawValue : '');

            if ($type === '' || $valueText === '' || (is_numeric($valueText) && (float) $valueText == 0.0)) {
                $deletes[] = $months;
                continue;
            }

            if (! in_array($type, [self::TYPE_PERCENT, self::TYPE_FLAT], true)) {
                $errors[$key . '.commission_type'] = 'Pilih persen atau rupiah.';
                continue;
            }

            $message = $this->valueError($type, $valueText);
            if ($message !== null) {
                $errors[$key . '.commission_value'] = $message;
                continue;
            }

            $saves[$months] = [$type, $type === self::TYPE_FLAT ? (float) (int) $valueText : round((float) $valueText, 2)];
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        $this->commissions->applyPlanRules($planId, $saves, $deletes, (int) $actor['id'], date('Y-m-d H:i:s'));

        return array_values(array_filter(
            $this->rules($actor),
            static fn (array $rule): bool => $rule['plan_id'] === $planId
        ));
    }

    /**
     * Dipanggil sesudah satu pembayaran paket tercatat lunas. Mencatat
     * komisi bila ini pembayaran pertama showroom bawaan Mitra dan pilihan
     * harganya punya aturan komisi. Tidak pernah melempar galat: pembayaran
     * showroom tidak boleh gagal karena urusan komisi.
     *
     * @param array $showroom baris showrooms saat pembayaran itu dicatat
     */
    public function accrueForFirstPayment(array $showroom, int $paymentId, string $now): ?array
    {
        try {
            return $this->accrue($showroom, $paymentId, $now);
        } catch (Throwable $exception) {
            error_log('[partners] commission for payment ' . $paymentId . ' failed: ' . $exception->getMessage());

            return null;
        }
    }

    private function accrue(array $showroom, int $paymentId, string $now): ?array
    {
        $showroomId = (int) ($showroom['id'] ?? 0);
        if ($showroomId <= 0 || $paymentId <= 0) {
            return null;
        }

        $partnerId = $this->commissions->findShowroomPartnerId($showroomId);
        if ($partnerId === null) {
            return null;
        }

        // Hanya pembayaran pertama showroom (B2): bukan perpanjangan atau ganti paket.
        if ($this->commissions->countOtherPaidPayments($showroomId, $paymentId) > 0
            || $this->commissions->ledgerExistsForPayment($paymentId)) {
            return null;
        }

        $partner = $this->commissions->findPartnerUser($partnerId);
        if ($partner === null) {
            return null;
        }

        $base = (float) ($showroom['selected_plan_price'] ?? 0);
        if ($base <= 0) {
            return null;
        }

        $planName = trim((string) ($showroom['selected_plan_name'] ?? ''));
        $plan = $planName !== '' ? $this->findPlanByName($planName) : null;
        if ($plan === null) {
            return null;
        }

        $period = trim((string) ($showroom['selected_plan_billing_period'] ?? ''));
        $period = $period !== '' ? $period : (string) ($plan['billing_period'] ?? '');
        $months = BillingCycle::months($period);
        $planId = (string) $plan['id'];

        $rule = $this->commissions->findRule($planId, $months);
        if ($rule === null) {
            return null;
        }

        $type = (string) $rule['commission_type'];
        $value = (float) $rule['commission_value'];
        $amount = self::amount($type, $value, $base);
        if ($amount <= 0) {
            return null;
        }

        $ledger = [
            'partner_id' => $partnerId,
            'showroom_id' => $showroomId,
            'subscription_payment_id' => $paymentId,
            'plan_id' => $planId,
            'plan_name' => $planName,
            'plan_billing_period' => $period !== '' ? $period : null,
            'billing_months' => $months,
            'base_amount' => $base,
            'commission_type' => $type,
            'commission_value_snapshot' => $value,
            'commission_amount' => $amount,
            'accrued_at' => $now,
        ];

        try {
            $ledger['id'] = $this->commissions->createLedger($ledger);
        } catch (PDOException $exception) {
            // Pembayaran yang sama diproses dua kali bersamaan: yang kedua kalah
            // oleh kunci unik subscription_payment_id.
            if ($this->commissions->ledgerExistsForPayment($paymentId)) {
                return null;
            }

            throw $exception;
        }

        $this->notifyPartner($partner, $ledger, (string) ($showroom['name'] ?? ''));

        return $ledger;
    }

    /** Persen dari harga paket dibulatkan ke rupiah terdekat; rupiah apa adanya. */
    public static function amount(string $type, float $value, float $base): float
    {
        if ($type === self::TYPE_PERCENT) {
            return (float) round($base * $value / 100);
        }

        return $type === self::TYPE_FLAT ? (float) round($value) : 0.0;
    }

    private function notifyPartner(array $partner, array $ledger, string $showroomName): void
    {
        if ($this->notifications === null) {
            return;
        }

        try {
            $this->notifications->createOnce([
                'user_id' => (int) $partner['user_id'],
                'role' => PartnerService::ROLE,
                'type' => 'partner_commission_accrued',
                'title' => 'Komisi baru tercatat',
                'body' => sprintf(
                    'Showroom %s membayar paket %s. Komisi Anda %s sudah tercatat dan dicairkan setiap Senin, minimal Rp50.000.',
                    $showroomName !== '' ? $showroomName : 'bawaan Anda',
                    $ledger['plan_name'],
                    self::rupiah((float) $ledger['commission_amount'])
                ),
                'data' => [
                    'ledger_id' => $ledger['id'],
                    'showroom_id' => $ledger['showroom_id'],
                    'commission_amount' => $ledger['commission_amount'],
                ],
                'link_url' => '/mitra/komisi',
                'icon_key' => 'commission',
                'priority' => 'normal',
                'source_type' => 'partner_commission_ledger',
                'source_id' => (string) $ledger['id'],
            ]);
        } catch (Throwable $exception) {
            error_log('[partners] commission notification ' . $ledger['id'] . ' failed: ' . $exception->getMessage());
        }
    }

    private function valueError(string $type, string $value): ?string
    {
        if ($type === self::TYPE_PERCENT) {
            if (! preg_match('/^\d{1,3}(\.\d{1,2})?$/', $value)) {
                return 'Persen komisi berupa angka, paling banyak 2 angka di belakang koma.';
            }

            return (float) $value > 100 ? 'Persen komisi paling besar 100.' : null;
        }

        if (! preg_match('/^\d+$/', $value)) {
            return 'Komisi rupiah berupa angka bulat.';
        }

        return (int) $value > self::MAX_FLAT ? 'Komisi rupiah terlalu besar.' : null;
    }

    private function serializeRule(array $rule): array
    {
        $type = (string) $rule['commission_type'];
        $value = (float) $rule['commission_value'];

        return [
            'plan_id' => (string) $rule['plan_id'],
            'billing_months' => (int) $rule['billing_months'],
            'commission_type' => $type,
            'commission_value' => $type === self::TYPE_FLAT ? (int) round($value) : $value,
            'updated_at' => $rule['updated_at'] ?? null,
        ];
    }

    public static function rupiah(float $amount): string
    {
        return 'Rp' . number_format($amount, 0, ',', '.');
    }

    private function findPlanById(string $planId): ?array
    {
        foreach ($this->plans() as $plan) {
            if ((string) ($plan['id'] ?? '') === $planId) {
                return $plan;
            }
        }

        return null;
    }

    /**
     * Showroom menyimpan nama paket, bukan id (nama paket yang dipakai showroom
     * tidak bisa diganti, PricingPlanService). Paket aktif didahulukan.
     */
    private function findPlanByName(string $name): ?array
    {
        $fallback = null;

        foreach ($this->plans() as $plan) {
            if (($plan['name'] ?? null) !== $name || trim((string) ($plan['id'] ?? '')) === '') {
                continue;
            }
            if (($plan['status'] ?? 'active') === 'active') {
                return $plan;
            }
            $fallback = $fallback ?? $plan;
        }

        return $fallback;
    }

    /** @return list<array<string, mixed>> */
    private function plans(): array
    {
        $master = $this->masters->findByKey(self::PLANS_MASTER_KEY);
        $data = $master ? json_decode((string) ($master['data_json'] ?? ''), true) : null;
        $plans = is_array($data) ? ($data['plans'] ?? []) : [];

        return is_array($plans) ? array_values(array_filter($plans, 'is_array')) : [];
    }
}
