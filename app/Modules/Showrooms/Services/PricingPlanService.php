<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\ValidationException;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Support\BillingCycle;
use App\Modules\Showrooms\Support\PlanBillingOptions;
use App\Modules\Showrooms\Support\PromoRenewalPricing;

/**
 * Master Harga (`master_data` kunci `pricing.plans`) dilihat dari showroom
 * yang memakainya.
 *
 * - usage(): "Dipakai N showroom" per paket dan per durasi, untuk Admin.
 * - validateSave(): dipanggil MasterDataService sebelum Master Harga
 *   disimpan. Showroom menyimpan nama paket dan periodenya (bukan id), jadi
 *   paket yang masih dipakai tidak boleh dihapus atau diganti namanya, dan
 *   durasinya tidak boleh dihapus atau diganti jumlah bulannya: yang bisa
 *   dilakukan adalah menonaktifkannya. Yang dicek hanya paket dan durasi
 *   yang ada di Master Harga sebelum disimpan, supaya paket yang sudah lama
 *   terhapus tidak menahan semua penyimpanan. Isian baru juga dicek.
 * - syncPromoRenewals(): setelah tersimpan, tagihan perpanjangan showroom
 *   promo yang belum mulai dibayar mengikuti diskon perpanjangan terbaru
 *   (PromoRenewalPricing).
 *
 * "Dipakai" = semua showroom (belum dihapus) yang memilih paket itu, apa
 * pun status persetujuan dan pembayarannya.
 */
final class PricingPlanService
{
    public const MAX_DESCRIPTION_LENGTH = 255;

    public const MAX_PLAN_BADGE_LENGTH = 30;

    public const MAX_DISPLAY_ORDER = 9999;

    private ShowroomRepository $showrooms;

    public function __construct(ShowroomRepository $showrooms)
    {
        $this->showrooms = $showrooms;
    }

    /**
     * @return array{plans: list<array{plan_name: string, showroom_count: int, billing_periods: list<array{months: int, billing_period: string|null, showroom_count: int}>}>}
     */
    public function usage(array $actor): array
    {
        AuthPolicy::requireAdmin($actor);

        return ['plans' => array_values($this->usageByPlan())];
    }

    /**
     * @param array $data    isi `pricing.plans` yang akan disimpan
     * @param array $current isi yang tersimpan sekarang (kosong = belum ada)
     */
    public function validateSave(array $data, array $current = []): void
    {
        $plans = is_array($data['plans'] ?? null) ? array_values($data['plans']) : [];
        $currentPlans = is_array($current['plans'] ?? null) ? array_values($current['plans']) : [];
        $errors = $this->fieldErrors($plans);

        foreach ($this->usageByPlan() as $name => $usage) {
            $before = $this->planNamed($currentPlans, $name);

            // Sudah tidak ada di Master Harga sebelum penyimpanan ini.
            if ($before === null) {
                continue;
            }

            $plan = $this->planNamed($plans, $name);

            if ($plan === null) {
                $errors['plans'] = sprintf(
                    "Paket '%s' masih dipakai %d showroom, jadi tidak bisa dihapus atau diganti namanya. Nonaktifkan paketnya saja.",
                    $name,
                    $usage['showroom_count']
                );
                break;
            }

            $months = $this->monthsOf($plan);
            $monthsBefore = $this->monthsOf($before);

            foreach ($usage['billing_periods'] as $period) {
                // Showroom lama tanpa periode memakai durasi harga normal,
                // yang selalu ikut (PlanBillingOptions).
                if ($period['billing_period'] === null || trim($period['billing_period']) === '') {
                    continue;
                }

                if (in_array($period['months'], $monthsBefore, true) && ! in_array($period['months'], $months, true)) {
                    $errors['plans'] = sprintf(
                        "Opsi harga %s paket '%s' masih dipakai %d showroom, jadi tidak bisa dihapus atau diganti durasinya. Nonaktifkan opsinya saja.",
                        $period['billing_period'] ?? ($period['months'] . ' bulan'),
                        $name,
                        $period['showroom_count']
                    );
                    break 2;
                }
            }
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }
    }

    /** @return int jumlah showroom yang tagihan perpanjangannya diganti */
    public function syncPromoRenewals(array $data): int
    {
        $plans = is_array($data['plans'] ?? null) ? array_values($data['plans']) : [];
        $now = date('Y-m-d H:i:s');
        $changed = 0;

        foreach ($this->showrooms->findPromoRenewalsAwaitingBill($now) as $showroom) {
            $target = PromoRenewalPricing::awaitingBillPrice($showroom, $plans);

            if ($target === null || abs($target - (float) ($showroom['selected_plan_price'] ?? 0)) < 0.01) {
                continue;
            }

            if ($this->showrooms->updatePromoRenewalPrice((int) $showroom['id'], $target, $now)) {
                $changed++;
            }
        }

        return $changed;
    }

    /**
     * @return array<string, array{plan_name: string, showroom_count: int, billing_periods: list<array{months: int, billing_period: string|null, showroom_count: int}>}>
     */
    private function usageByPlan(): array
    {
        $plans = [];

        foreach ($this->showrooms->countByPlan() as $row) {
            $name = $row['plan_name'];
            $months = BillingCycle::months($row['billing_period']);

            if (! isset($plans[$name])) {
                $plans[$name] = ['plan_name' => $name, 'showroom_count' => 0, 'billing_periods' => []];
            }

            $plans[$name]['showroom_count'] += $row['showroom_count'];

            if (! isset($plans[$name]['billing_periods'][$months])) {
                $plans[$name]['billing_periods'][$months] = [
                    'months' => $months,
                    'billing_period' => $row['billing_period'],
                    'showroom_count' => 0,
                ];
            }

            $plans[$name]['billing_periods'][$months]['showroom_count'] += $row['showroom_count'];
        }

        foreach ($plans as $name => $plan) {
            ksort($plan['billing_periods']);
            $plans[$name]['billing_periods'] = array_values($plan['billing_periods']);
        }

        return $plans;
    }

    /**
     * @return list<int> jumlah bulan semua durasi paket, termasuk yang
     *                   nonaktif dan yang hanya untuk perpanjangan
     */
    private function monthsOf(array $plan): array
    {
        $months = [];

        foreach (array_merge(PlanBillingOptions::all($plan, true), PlanBillingOptions::renewalOptions($plan, true)) as $option) {
            $months[$option['months']] = $option['months'];
        }

        return array_values($months);
    }

    private function planNamed(array $plans, string $name): ?array
    {
        foreach ($plans as $plan) {
            if (is_array($plan) && ($plan['name'] ?? null) === $name) {
                return $plan;
            }
        }

        return null;
    }

    /** @return array<string, string> */
    private function fieldErrors(array $plans): array
    {
        $errors = [];

        foreach ($plans as $index => $plan) {
            if (! is_array($plan)) {
                continue;
            }

            $name = trim((string) ($plan['name'] ?? ''));
            $label = $name !== '' ? "Paket '{$name}'" : 'Paket #' . ($index + 1);
            $key = 'plans.' . $index;

            if ($this->tooLong($plan['description'] ?? null, self::MAX_DESCRIPTION_LENGTH)) {
                $errors[$key . '.description'] = "{$label}: keterangan singkat maksimal " . self::MAX_DESCRIPTION_LENGTH . ' karakter.';
            }

            if ($this->tooLong($plan['badge'] ?? null, self::MAX_PLAN_BADGE_LENGTH)) {
                $errors[$key . '.badge'] = "{$label}: badge maksimal " . self::MAX_PLAN_BADGE_LENGTH . ' karakter.';
            }

            $order = $plan['display_order'] ?? 0;
            if (! is_numeric($order) || (float) $order < 0 || (float) $order > self::MAX_DISPLAY_ORDER || floor((float) $order) !== (float) $order) {
                $errors[$key . '.display_order'] = "{$label}: urutan tampil harus angka 0-" . self::MAX_DISPLAY_ORDER . '.';
            }

            $durations = array_merge(
                [[
                    'label' => $plan['billing_label'] ?? null,
                    'badge' => $plan['billing_badge'] ?? null,
                    'renewal_discount_percent' => $plan['renewal_discount_percent'] ?? 0,
                ]],
                is_array($plan['additional_billing_options'] ?? null) ? array_values($plan['additional_billing_options']) : []
            );

            // Baris pertama = kolom harga normal (paket lama tanpa opsi harga).
            if (count($durations) - 1 > PlanBillingOptions::MAX_OPTIONS) {
                $errors[$key . '.additional_billing_options'] = "{$label}: opsi harga maksimal " . PlanBillingOptions::MAX_OPTIONS . '.';
            }

            foreach ($durations as $position => $option) {
                if (! is_array($option)) {
                    continue;
                }

                $prefix = $position === 0 ? "{$label}, harga normal" : "{$label}, opsi harga " . $position;
                $field = $position === 0 ? $key : $key . '.additional_billing_options.' . ($position - 1);

                if ($this->tooLong($option['label'] ?? null, PlanBillingOptions::MAX_LABEL_LENGTH)) {
                    $errors[$field . '.label'] = "{$prefix}: label maksimal " . PlanBillingOptions::MAX_LABEL_LENGTH . ' karakter.';
                }

                if ($this->tooLong($option['badge'] ?? null, PlanBillingOptions::MAX_BADGE_LENGTH)) {
                    $errors[$field . '.badge'] = "{$prefix}: badge maksimal " . PlanBillingOptions::MAX_BADGE_LENGTH . ' karakter.';
                }

                if (! $this->isPercent($option['renewal_discount_percent'] ?? 0)) {
                    $errors[$field . '.renewal_discount_percent'] = "{$prefix}: diskon perpanjangan harus 0-100%.";
                }

                if ($position === 0) {
                    continue;
                }

                if (! in_array($option['status'] ?? PlanBillingOptions::STATUS_ACTIVE, [PlanBillingOptions::STATUS_ACTIVE, PlanBillingOptions::STATUS_INACTIVE], true)) {
                    $errors[$field . '.status'] = "{$prefix}: status harus aktif atau nonaktif.";
                }

                $renewalMode = $option['renewal_price_mode'] ?? PlanBillingOptions::PRICE_MODE_PERCENT;
                if (! in_array($renewalMode, [PlanBillingOptions::PRICE_MODE_NOMINAL, PlanBillingOptions::PRICE_MODE_PERCENT], true)) {
                    $errors[$field . '.renewal_price_mode'] = "{$prefix}: cara harga perpanjangan harus nominal atau diskon %.";
                } elseif ($renewalMode === PlanBillingOptions::PRICE_MODE_NOMINAL
                    && (bool) ($option['discount_first_payment_only'] ?? false)
                    && ! (is_numeric($option['renewal_nominal_price'] ?? null) && (float) $option['renewal_nominal_price'] >= 1)) {
                    $errors[$field . '.renewal_nominal_price'] = "{$prefix}: harga perpanjangan harus lebih dari Rp 0.";
                }

                $mode = $option['price_mode'] ?? PlanBillingOptions::PRICE_MODE_NOMINAL;
                if (! in_array($mode, [PlanBillingOptions::PRICE_MODE_NOMINAL, PlanBillingOptions::PRICE_MODE_PERCENT], true)) {
                    $errors[$field . '.price_mode'] = "{$prefix}: cara harga harus nominal atau diskon %.";
                } elseif ($mode === PlanBillingOptions::PRICE_MODE_PERCENT && ! $this->isPercent($option['discount_percent'] ?? 0)) {
                    $errors[$field . '.discount_percent'] = "{$prefix}: diskon harus 0-100%.";
                }
            }

            $errors += $this->renewalErrors($plan, $key, $label);
        }

        return $errors;
    }

    /**
     * Isian `renewal_billing_options` (opsi harga perpanjangan): durasi,
     * label, badge, status, dan harganya (harga normal, diskon %, atau
     * nominal lebih dari Rp 0). Paling banyak 12 opsi.
     *
     * @return array<string, string>
     */
    private function renewalErrors(array $plan, string $key, string $label): array
    {
        if (! array_key_exists('renewal_billing_options', $plan) || $plan['renewal_billing_options'] === null) {
            return [];
        }

        $renewals = $plan['renewal_billing_options'];
        $field = $key . '.renewal_billing_options';

        if (! is_array($renewals) || array_values($renewals) !== $renewals) {
            return [$field => "{$label}: opsi harga perpanjangan tidak valid."];
        }

        $errors = [];

        if (count($renewals) > PlanBillingOptions::MAX_OPTIONS) {
            $errors[$field] = "{$label}: opsi harga perpanjangan maksimal " . PlanBillingOptions::MAX_OPTIONS . '.';
        }

        $modes = [PlanBillingOptions::PRICE_MODE_NORMAL, PlanBillingOptions::PRICE_MODE_PERCENT, PlanBillingOptions::PRICE_MODE_NOMINAL];

        foreach ($renewals as $position => $renewal) {
            $prefix = "{$label}, opsi perpanjangan " . ($position + 1);
            $at = $field . '.' . $position;

            if (! is_array($renewal)) {
                $errors[$at] = "{$prefix}: isian tidak valid.";
                continue;
            }

            if (! is_string($renewal['billing_period'] ?? null) || trim($renewal['billing_period']) === '') {
                $errors[$at . '.billing_period'] = "{$prefix}: durasi wajib diisi.";
            }

            if ($this->tooLong($renewal['label'] ?? null, PlanBillingOptions::MAX_LABEL_LENGTH)) {
                $errors[$at . '.label'] = "{$prefix}: label maksimal " . PlanBillingOptions::MAX_LABEL_LENGTH . ' karakter.';
            }

            if ($this->tooLong($renewal['badge'] ?? null, PlanBillingOptions::MAX_BADGE_LENGTH)) {
                $errors[$at . '.badge'] = "{$prefix}: badge maksimal " . PlanBillingOptions::MAX_BADGE_LENGTH . ' karakter.';
            }

            if (! in_array($renewal['status'] ?? PlanBillingOptions::STATUS_ACTIVE, [PlanBillingOptions::STATUS_ACTIVE, PlanBillingOptions::STATUS_INACTIVE], true)) {
                $errors[$at . '.status'] = "{$prefix}: status harus aktif atau nonaktif.";
            }

            $mode = $renewal['price_mode'] ?? PlanBillingOptions::PRICE_MODE_NORMAL;
            if (! in_array($mode, $modes, true)) {
                $errors[$at . '.price_mode'] = "{$prefix}: harga perpanjangan harus harga normal, diskon %, atau nominal.";
            } elseif ($mode === PlanBillingOptions::PRICE_MODE_PERCENT && ! $this->isPercent($renewal['discount_percent'] ?? 0)) {
                $errors[$at . '.discount_percent'] = "{$prefix}: diskon perpanjangan harus 0-100%.";
            } elseif ($mode === PlanBillingOptions::PRICE_MODE_NOMINAL
                && ! (is_numeric($renewal['price'] ?? null) && (float) $renewal['price'] >= 1)) {
                $errors[$at . '.price'] = "{$prefix}: harga perpanjangan harus lebih dari Rp 0.";
            }
        }

        return $errors;
    }

    private function tooLong($value, int $maxLength): bool
    {
        if ($value === null) {
            return false;
        }

        $text = trim((string) $value);
        $length = function_exists('mb_strlen') ? mb_strlen($text) : strlen($text);

        return $length > $maxLength;
    }

    private function isPercent($value): bool
    {
        if ($value === null || $value === '') {
            return true;
        }

        return is_numeric($value) && (float) $value >= 0 && (float) $value <= 100;
    }
}
