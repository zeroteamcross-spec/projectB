import { billingCycleMonths, billingCycleText } from "./billingCycle.js";

/**
 * Pilihan durasi langganan satu paket Master Harga (mis. Bulanan dan Tahunan
 * dengan harga berbeda).
 *
 * Durasi utama tetap dibaca dari kolom paket yang sudah ada (`price`,
 * `original_price`, `discount_first_payment_only`, `billing_period`), jadi
 * bagian aplikasi yang hanya mengenal satu harga tetap memakai durasi itu.
 * Durasi utama adalah "harga normal" paket: selalu dijual, harganya nominal,
 * dan harga per bulannya menjadi acuan diskon % dan harga coret otomatis
 * durasi lain. Label dan badge durasi utama ada di `billing_label` dan
 * `billing_badge`.
 *
 * Durasi tambahan ada di `additional_billing_options`, masing-masing dengan
 * `label`, `badge`, `status` (active|inactive), `price_mode` (`nominal` atau
 * `percent` dengan `discount_percent`), harga coret (`original_price`; kosong
 * = otomatis), promo masa pertama (`discount_first_payment_only`) dan
 * `renewal_discount_percent`. `featured_billing_period` di paket memilih
 * durasi yang harganya tampil paling besar di kartu paket.
 *
 * Satu durasi dikenali dari jumlah bulannya, jadi jumlah bulan yang sama tidak
 * boleh muncul dua kali: yang pertama dipakai. Aturan ini harus sama persis
 * dengan app/Modules/Showrooms/Support/PlanBillingOptions.php, yang
 * menentukan harga yang ditagihkan.
 */

export const MAX_PLAN_BILLING_OPTIONS = 12;
export const MAX_BILLING_OPTION_LABEL_LENGTH = 50;
export const MAX_BILLING_OPTION_BADGE_LENGTH = 30;

/**
 * Durasi paket, durasi utama lebih dulu. Tanpa `includeInactive` hanya durasi
 * yang masih dijual (aktif).
 */
export function planBillingOptions(plan = {}, { includeInactive = false } = {}) {
  const options = everyOption(plan ?? {});
  return includeInactive ? options : options.filter((option) => option.status === "active");
}

/** Durasi dengan jumlah bulan yang sama seperti `period`, atau null. */
export function findPlanBillingOption(plan = {}, period = "", { includeInactive = false } = {}) {
  if (!String(period ?? "").trim()) {
    return null;
  }
  const months = billingCycleMonths(period);
  return planBillingOptions(plan, { includeInactive }).find((option) => option.months === months) ?? null;
}

/** Durasi yang tampil sebagai harga utama di kartu paket. */
export function featuredBillingOption(plan = {}) {
  const options = planBillingOptions(plan);
  return options.find((option) => option.is_featured) ?? options[0] ?? null;
}

/**
 * Harga normal per bulan durasi utama, acuan diskon % dan harga coret
 * otomatis. Durasi utama dengan promo masa pertama: harga perpanjangannya.
 */
export function mainMonthlyPrice(plan = {}) {
  const main = everyOption(plan ?? {})[0];
  return main ? mainRegularPrice(main) / Math.max(1, main.months) : 0;
}

/** `base` dikurangi `percent` persen, dibulatkan ke rupiah. */
export function discountedPrice(base, percent) {
  const basis = Math.round(clampPercent(percent) * 100);
  return Math.round((Number(base) || 0) * (10000 - basis) / 10000);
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
    renewal_discount_percent: option.renewal_discount_percent,
    billing_period: option.billing_period,
  };
}

/** Nama durasi: label dari Master Harga, atau "Bulanan", "Tahunan", "3 bulan", "2 tahun". */
export function billingOptionLabel(option = {}) {
  const label = typeof option?.label === "string" ? option.label.trim() : "";
  return label || defaultBillingOptionLabel(option?.months ?? billingCycleMonths(option?.billing_period));
}

/** Nama bawaan durasi dari jumlah bulannya. */
export function defaultBillingOptionLabel(months) {
  const n = Math.max(1, Math.trunc(Number(months)) || 1);
  if (n === 1) {
    return "Bulanan";
  }
  if (n === 12) {
    return "Tahunan";
  }
  return billingCycleText(n).replace(/^./, (first) => first.toUpperCase());
}

/** Perkiraan harga per bulan untuk durasi lebih dari sebulan, atau null. */
export function monthlyEquivalent(option = {}) {
  const months = option?.months ?? 1;
  return months > 1 ? Math.round((Number(option?.price) || 0) / months) : null;
}

function everyOption(plan) {
  const candidates = [
    plan,
    ...(Array.isArray(plan?.additional_billing_options) ? plan.additional_billing_options : []),
  ];
  const seenMonths = new Set();
  const options = [];
  let main = null;

  for (let index = 0; index < candidates.length; index += 1) {
    const candidate = candidates[index];
    if (!candidate || typeof candidate !== "object") {
      continue;
    }
    const option = index === 0 ? normalizeMain(candidate) : normalizeExtra(candidate, main);
    // Durasi tambahan tanpa periode tidak bisa dibedakan dari durasi utama.
    if (index > 0 && !option.billing_period) {
      continue;
    }
    if (seenMonths.has(option.months)) {
      continue;
    }
    seenMonths.add(option.months);
    options.push(option);
    if (index === 0) {
      main = option;
    }
    if (options.length >= MAX_PLAN_BILLING_OPTIONS) {
      break;
    }
  }

  const featuredMonths = featuredMonthsOf(plan, options);
  return options.map((option) => ({ ...option, is_featured: option.months === featuredMonths }));
}

function featuredMonthsOf(plan, options) {
  const period = typeof plan?.featured_billing_period === "string" ? plan.featured_billing_period.trim() : "";
  if (period) {
    const months = billingCycleMonths(period);
    if (options.some((option) => option.months === months && option.status === "active")) {
      return months;
    }
  }
  return options[0]?.months ?? 1;
}

function normalizeMain(plan) {
  const price = Math.max(0, Number(plan.price) || 0);
  const billingPeriod = periodText(plan.billing_period);
  return finish({
    price,
    original_price: manualOriginalPrice(plan.original_price, price),
    promo: Boolean(plan.discount_first_payment_only),
    renewal_discount_percent: plan.renewal_discount_percent,
    billing_period: billingPeriod,
    months: billingCycleMonths(billingPeriod ?? ""),
    label: plan.billing_label,
    badge: plan.billing_badge,
    status: "active",
    price_mode: "nominal",
    discount_percent: 0,
    is_main: true,
  });
}

function normalizeExtra(option, main) {
  const billingPeriod = periodText(option.billing_period);
  const months = billingCycleMonths(billingPeriod ?? "");
  const mainMonths = Math.max(1, main?.months ?? 1);
  const mainRegular = main ? mainRegularPrice(main) : 0;
  // Harga durasi utama untuk jumlah bulan yang sama.
  const normal = Math.round(mainRegular * months / mainMonths);
  const percentMode = option.price_mode === "percent";
  const discountPercent = percentMode ? clampPercent(option.discount_percent) : 0;
  const price = percentMode
    ? Math.round(mainRegular * months * (10000 - Math.round(discountPercent * 100)) / (10000 * mainMonths))
    : Math.max(0, Number(option.price) || 0);
  let originalPrice = manualOriginalPrice(option.original_price, price);
  if (originalPrice === null && normal > price) {
    originalPrice = normal;
  }
  return finish({
    price,
    original_price: originalPrice,
    promo: Boolean(option.discount_first_payment_only),
    renewal_discount_percent: option.renewal_discount_percent,
    billing_period: billingPeriod,
    months,
    label: option.label,
    badge: option.badge,
    status: option.status === "inactive" ? "inactive" : "active",
    price_mode: percentMode ? "percent" : "nominal",
    discount_percent: discountPercent,
    is_main: false,
  });
}

function finish(option) {
  const promo = option.original_price !== null && option.promo;
  const renewalDiscount = promo ? clampPercent(option.renewal_discount_percent) : 0;
  return {
    price: option.price,
    original_price: option.original_price,
    discount_first_payment_only: promo,
    renewal_discount_percent: renewalDiscount,
    // Harga perpanjangan setelah masa pertama.
    renewal_price: promo ? discountedPrice(option.original_price, renewalDiscount) : option.price,
    billing_period: option.billing_period,
    months: option.months,
    label: cleanText(option.label, MAX_BILLING_OPTION_LABEL_LENGTH),
    badge: cleanText(option.badge, MAX_BILLING_OPTION_BADGE_LENGTH),
    status: option.status,
    price_mode: option.price_mode,
    discount_percent: option.discount_percent,
    is_main: option.is_main,
    is_featured: false,
  };
}

function mainRegularPrice(main) {
  return main.discount_first_payment_only && main.original_price !== null ? main.original_price : main.price;
}

/** Harga coret isian hanya berlaku kalau lebih besar dari harga bayar. */
function manualOriginalPrice(value, price) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) && n > price ? n : null;
}

function periodText(value) {
  const text = typeof value === "string" ? value.trim() : "";
  return text || null;
}

/** 0-100, dua angka desimal. */
export function normalizePercent(value) {
  return clampPercent(value);
}

/** Teks pendek tanpa tag HTML, paling banyak maxLength karakter; kosong = null. */
export function cleanPlanText(value, maxLength) {
  return cleanText(value, maxLength);
}

function clampPercent(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n)) * 100) / 100 : 0;
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") {
    return null;
  }
  const text = value.replace(/<[^>]*>/g, "").trim();
  return text ? Array.from(text).slice(0, maxLength).join("").trim() : null;
}
