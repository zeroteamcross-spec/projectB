import { billingCycleMonths, billingCycleText } from "./billingCycle.js";
import { normalizeOriginalPrice } from "./planPrice.js";

/**
 * Pilihan durasi langganan satu paket Master Harga (mis. Bulanan dan Tahunan
 * dengan harga berbeda).
 *
 * Durasi utama tetap dibaca dari kolom paket yang sudah ada (`price`,
 * `original_price`, `discount_first_payment_only`, `billing_period`), jadi
 * bagian aplikasi yang hanya mengenal satu harga tetap memakai durasi itu.
 * Durasi tambahan ada di `additional_billing_options`. Satu durasi dikenali
 * dari jumlah bulannya, jadi jumlah bulan yang sama tidak boleh muncul dua
 * kali: yang pertama dipakai. Aturan ini harus sama persis dengan
 * app/Modules/Showrooms/Support/PlanBillingOptions.php, yang menentukan harga
 * yang ditagihkan.
 */

/** Semua durasi paket, durasi utama lebih dulu. */
export function planBillingOptions(plan = {}) {
  const candidates = [
    plan ?? {},
    ...(Array.isArray(plan?.additional_billing_options) ? plan.additional_billing_options : []),
  ];
  const seenMonths = new Set();
  const options = [];

  candidates.forEach((candidate, index) => {
    if (!candidate || typeof candidate !== "object") {
      return;
    }
    const option = normalizeBillingOption(candidate);
    // Durasi tambahan tanpa periode tidak bisa dibedakan dari durasi utama.
    if (index > 0 && !option.billing_period) {
      return;
    }
    if (seenMonths.has(option.months)) {
      return;
    }
    seenMonths.add(option.months);
    options.push({ ...option, is_main: index === 0 });
  });

  return options;
}

/** Durasi dengan jumlah bulan yang sama seperti `period`, atau null. */
export function findPlanBillingOption(plan = {}, period = "") {
  if (!String(period ?? "").trim()) {
    return null;
  }
  const months = billingCycleMonths(period);
  return planBillingOptions(plan).find((option) => option.months === months) ?? null;
}

/**
 * Paket dengan harga dan periode durasi tertentu, untuk dipakai komponen yang
 * membaca harga dari paket (PlanOriginalPrice, PlanFirstPaymentNote,
 * planPriceForShowroom).
 */
export function planWithBillingOption(plan = {}, option = null) {
  if (!option) {
    return plan;
  }
  return {
    ...plan,
    price: option.price,
    original_price: option.original_price,
    discount_first_payment_only: option.discount_first_payment_only,
    billing_period: option.billing_period,
  };
}

/** Nama singkat durasi: "Bulanan", "Tahunan", "3 bulan", "2 tahun". */
export function billingOptionLabel(option = {}) {
  const months = option?.months ?? billingCycleMonths(option?.billing_period);
  if (months === 1) {
    return "Bulanan";
  }
  if (months === 12) {
    return "Tahunan";
  }
  return billingCycleText(months).replace(/^./, (first) => first.toUpperCase());
}

/** Perkiraan harga per bulan untuk durasi lebih dari sebulan, atau null. */
export function monthlyEquivalent(option = {}) {
  const months = option?.months ?? 1;
  return months > 1 ? Math.round((Number(option?.price) || 0) / months) : null;
}

function normalizeBillingOption(option) {
  const price = Math.max(0, Number(option.price) || 0);
  const originalPrice = normalizeOriginalPrice(option.original_price, price);
  const billingPeriod = typeof option.billing_period === "string" ? option.billing_period.trim() : "";
  return {
    price,
    original_price: originalPrice,
    discount_first_payment_only: originalPrice !== null && Boolean(option.discount_first_payment_only),
    billing_period: billingPeriod || null,
    months: billingCycleMonths(billingPeriod),
  };
}
