import { billingCycleMonths, billingCycleText } from "./billingCycle.js";

/**
 * Opsi harga satu paket Master Harga, seperti Master Paket appdigital.
 *
 * Kolom paket `price` + `billing_period` adalah HARGA NORMAL: acuan dasar,
 * tidak tampil dan tidak dijual selama paket punya opsi harga aktif. Harga
 * normal per bulannya menjadi acuan diskon %, harga coret otomatis, dan
 * harga perpanjangan promo. Paket tanpa opsi harga aktif (juga paket lama)
 * menjual harga normal itu apa adanya.
 *
 * Opsi harga ada di `additional_billing_options`, masing-masing dengan
 * `label`, `badge`, `status` (active|inactive), `price_mode` (`percent`
 * dengan `discount_percent`, atau `nominal`), harga coret (`original_price`;
 * kosong = harga normal x durasi), dan harga perpanjangannya (bagian "Opsi
 * harga perpanjangan" di Master Harga): `discount_first_payment_only`
 * dicentang = harga perpanjangan khusus, berupa diskon %
 * (`renewal_price_mode` `percent` + `renewal_discount_percent`) atau
 * nominal total untuk durasinya (`nominal` + `renewal_nominal_price`).
 * Harga opsi hanya untuk pembayaran pertama; setiap tagihan setelahnya =
 * harga perpanjangan itu, atau harga normal x durasi (`renewal_base_price`)
 * kalau tidak dicentang (`renewal_price`), menurut Master Harga saat
 * tagihan dibuat. Showroom yang memakai
 * durasi harga normal tetap berjalan: harga normal ikut sebagai opsi
 * nonaktif selama tidak ada opsi dengan durasi yang sama.
 * `featured_billing_period` di paket = opsi utama, yang tampil di kartu paket.
 *
 * Opsi harga perpanjangan (planRenewalOptions()) berdiri sendiri di
 * `renewal_billing_options`: durasi, label, badge, status, dan harganya
 * (`price_mode` `normal` = harga normal x durasi, `percent` +
 * `discount_percent`, atau `nominal` + `price`). Bawaannya satu per opsi
 * harga (durasi opsi harga yang tidak ada di daftar itu memakai kolom
 * perpanjangan opsi harganya sendiri), dan boleh berisi durasi yang hanya
 * untuk perpanjangan. Showroom yang sudah pernah membayar memilih dari opsi
 * perpanjangan aktif. Harga perpanjangan opsi harga mengikuti opsi
 * perpanjangan dengan jumlah bulan yang sama.
 *
 * Satu durasi dikenali dari jumlah bulannya, jadi jumlah bulan yang sama tidak
 * boleh muncul dua kali: yang pertama dipakai. Aturan ini harus sama persis
 * dengan app/Modules/Showrooms/Support/PlanBillingOptions.php, yang
 * menentukan harga yang ditagihkan.
 */

export const MAX_PLAN_BILLING_OPTIONS = 12;
// Badge yang menyebut hemat persen ("Hemat 10%"), sama dengan
// badgeStatesSaving() di planPrice.js.
const SAVING_BADGE = /hemat\s*\d+(?:[.,]\d+)?\s*%/i;
export const MAX_BILLING_OPTION_LABEL_LENGTH = 50;
export const MAX_BILLING_OPTION_BADGE_LENGTH = 30;

/**
 * Durasi yang dijual paket: opsi harga, atau harga normal kalau tidak ada
 * opsi aktif. Dengan `includeInactive` juga opsi nonaktif (dan harga normal
 * untuk showroom yang sudah memakainya). `is_main` = baris harga normal.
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

/** Opsi utama: harganya tampil di kartu paket. */
export function featuredBillingOption(plan = {}) {
  const options = planBillingOptions(plan);
  return options.find((option) => option.is_featured) ?? options[0] ?? null;
}

/**
 * Opsi harga perpanjangan: `renewal_billing_options`, lalu satu opsi untuk
 * setiap durasi opsi harga yang belum ada di sana (`is_derived`, dengan
 * harga perpanjangan dan status opsi harga itu). Badge opsi turunan tidak
 * memakai badge hemat milik harga pembayaran pertama.
 */
export function planRenewalOptions(plan = {}, { includeInactive = false } = {}) {
  const packages = packageOptions(plan ?? {});
  const renewals = explicitRenewals(plan ?? {}, packages) ?? [];
  const seen = new Set(renewals.map((renewal) => renewal.months));
  for (const option of packages) {
    if (seen.has(option.months)) {
      continue;
    }
    seen.add(option.months);
    renewals.push({
      billing_period: option.billing_period,
      months: option.months,
      label: option.label,
      badge: option.badge && !SAVING_BADGE.test(option.badge) ? option.badge : null,
      status: option.status,
      price_mode: option.discount_first_payment_only ? option.renewal_price_mode : "normal",
      discount_percent: option.renewal_discount_percent,
      nominal_price: option.renewal_nominal_price,
      renewal_base_price: option.renewal_base_price,
      renewal_price: option.renewal_price,
      is_derived: true,
    });
  }
  return includeInactive ? renewals : renewals.filter((renewal) => renewal.status === "active");
}

/** Opsi perpanjangan dengan jumlah bulan yang sama seperti `period`, atau null. */
export function findPlanRenewalOption(plan = {}, period = "", { includeInactive = false } = {}) {
  if (!String(period ?? "").trim()) {
    return null;
  }
  const months = billingCycleMonths(period);
  return planRenewalOptions(plan, { includeInactive }).find((renewal) => renewal.months === months) ?? null;
}

/**
 * Opsi perpanjangan bawaan: durasi opsi utama kalau perpanjangannya aktif,
 * selain itu opsi perpanjangan aktif pertama (PlanBillingOptions::
 * featuredRenewal()).
 */
export function featuredRenewalOption(plan = {}) {
  const active = planRenewalOptions(plan);
  const months = featuredBillingOption(plan)?.months;
  return active.find((renewal) => renewal.months === months) ?? active[0] ?? null;
}

/**
 * Opsi perpanjangan dalam bentuk opsi harga, untuk showroom yang sudah pernah
 * membayar: harganya harga perpanjangan, dan harga normal x durasi tampil
 * dicoret kalau lebih mahal.
 */
export function renewalAsBillingOption(renewal = null) {
  if (!renewal) {
    return null;
  }
  const base = renewal.renewal_base_price;
  return {
    price: renewal.renewal_price,
    original_price: base !== null && base > renewal.renewal_price ? base : null,
    discount_first_payment_only: false,
    renewal_price_mode: "percent",
    renewal_discount_percent: 0,
    renewal_nominal_price: null,
    renewal_base_price: base,
    renewal_price: renewal.renewal_price,
    billing_period: renewal.billing_period,
    months: renewal.months,
    label: renewal.label,
    badge: renewal.badge,
    status: renewal.status,
    price_mode: "nominal",
    discount_percent: 0,
    is_main: false,
    is_featured: false,
    is_renewal: true,
  };
}

/**
 * Harga normal per bulan, acuan diskon %, harga coret otomatis, dan
 * perpanjangan promo.
 */
export function mainMonthlyPrice(plan = {}) {
  const main = normalizeMain(plan ?? {});
  return mainRegularPrice(main) / Math.max(1, main.months);
}

/** Harga normal untuk sejumlah bulan, dibulatkan ke rupiah. */
export function normalPriceFor(plan = {}, months = 1) {
  const main = normalizeMain(plan ?? {});
  return Math.round(mainRegularPrice(main) * (Math.max(1, Math.trunc(Number(months)) || 1)) / Math.max(1, main.months));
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
    renewal_base_price: option.renewal_base_price,
    renewal_price_mode: option.renewal_price_mode,
    renewal_price: option.renewal_price,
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

/** Opsi harga dengan harga perpanjangan dari opsi perpanjangan yang jumlah bulannya sama. */
function everyOption(plan) {
  const options = packageOptions(plan);
  const renewals = explicitRenewals(plan, options);
  if (!renewals) {
    return options;
  }
  const byMonths = new Map(renewals.map((renewal) => [renewal.months, renewal]));
  return options.map((option) => {
    const renewal = byMonths.get(option.months);
    return renewal
      ? {
        ...option,
        discount_first_payment_only: renewal.price_mode !== "normal",
        renewal_price_mode: renewal.price_mode === "nominal" ? "nominal" : "percent",
        renewal_discount_percent: renewal.discount_percent,
        renewal_nominal_price: renewal.nominal_price,
        renewal_price: renewal.renewal_price,
      }
      : option;
  });
}

/**
 * `renewal_billing_options` yang sudah dibaca, atau null kalau paket tidak
 * punya daftar itu. Durasi kosong dilewati; jumlah bulan kembar: yang
 * pertama dipakai.
 */
function explicitRenewals(plan, packages) {
  if (!Array.isArray(plan?.renewal_billing_options)) {
    return null;
  }
  const main = normalizeMain(plan);
  const mainRegular = mainRegularPrice(main);
  const mainMonths = Math.max(1, main.months);
  const renewals = [];
  const seen = new Set();
  for (const candidate of plan.renewal_billing_options) {
    if (!candidate || typeof candidate !== "object") {
      continue;
    }
    const billingPeriod = periodText(candidate.billing_period);
    const months = billingCycleMonths(billingPeriod ?? "");
    if (!billingPeriod || seen.has(months)) {
      continue;
    }
    seen.add(months);
    const normal = Math.round(mainRegular * months / mainMonths);
    const base = normal > 0 ? normal : null;
    const nominal = candidate.price_mode === "nominal" ? positiveRupiah(candidate.price) : null;
    const percentMode = candidate.price_mode === "percent" && base !== null;
    const discount = percentMode ? clampPercent(candidate.discount_percent) : 0;
    // Harga normal Rp 0 tanpa nominal: harga perpanjangan opsi harga dengan
    // durasi yang sama (aturan lama), selain itu Rp 0.
    const fallback = packages.find((option) => option.months === months)?.renewal_price ?? 0;
    renewals.push({
      billing_period: billingPeriod,
      months,
      label: cleanText(candidate.label, MAX_BILLING_OPTION_LABEL_LENGTH),
      badge: cleanText(candidate.badge, MAX_BILLING_OPTION_BADGE_LENGTH),
      status: candidate.status === "inactive" ? "inactive" : "active",
      price_mode: nominal !== null ? "nominal" : percentMode ? "percent" : "normal",
      discount_percent: discount,
      nominal_price: nominal,
      renewal_base_price: base,
      renewal_price: nominal ?? (base !== null ? discountedPrice(base, discount) : fallback),
      is_derived: false,
    });
    if (renewals.length >= MAX_PLAN_BILLING_OPTIONS) {
      break;
    }
  }
  return renewals;
}

/** Opsi harga paket apa adanya (harga perpanjangan dari kolom opsi itu). */
function packageOptions(plan) {
  const main = normalizeMain(plan);
  const extras = [];
  const seenMonths = new Set();

  for (const candidate of Array.isArray(plan?.additional_billing_options) ? plan.additional_billing_options : []) {
    if (!candidate || typeof candidate !== "object") {
      continue;
    }
    const option = normalizeExtra(candidate, main);
    // Opsi tanpa durasi dilewati; durasi kembar: yang pertama dipakai.
    if (!option.billing_period || seenMonths.has(option.months)) {
      continue;
    }
    seenMonths.add(option.months);
    extras.push(option);
    if (extras.length >= MAX_PLAN_BILLING_OPTIONS) {
      break;
    }
  }

  let options;
  if (!extras.some((option) => option.status === "active")) {
    // Tanpa opsi harga aktif: harga normal yang dijual.
    options = [main, ...extras.filter((option) => option.months !== main.months)];
  } else {
    options = seenMonths.has(main.months) ? extras : [...extras, { ...main, status: "inactive" }];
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
  return options.find((option) => option.status === "active")?.months ?? options[0]?.months ?? 1;
}

function normalizeMain(plan) {
  const price = Math.max(0, Number(plan.price) || 0);
  const billingPeriod = periodText(plan.billing_period);
  const originalPrice = manualOriginalPrice(plan.original_price, price);
  const promo = originalPrice !== null && Boolean(plan.discount_first_payment_only);
  // Harga normal satu periode. Aturan lama harga normal: promo masa pertama
  // diperpanjang dengan harga aslinya.
  const regular = promo ? originalPrice : price;
  return finish({
    price,
    original_price: originalPrice,
    promo,
    renewal_base_price: regular > 0 ? regular : null,
    renewal_discount_percent: plan.renewal_discount_percent,
    // Harga normal lama hanya mengenal diskon perpanjangan %.
    renewal_price_mode: "percent",
    renewal_nominal_price: null,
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
  const promo = Boolean(option.discount_first_payment_only) && normal > 0;
  return finish({
    price,
    original_price: originalPrice,
    promo,
    // Perpanjangan = harga normal x durasi, atau harga perpanjangan khusus.
    renewal_base_price: normal > 0 ? normal : null,
    renewal_discount_percent: option.renewal_discount_percent,
    renewal_price_mode: option.renewal_price_mode,
    renewal_nominal_price: option.renewal_nominal_price,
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
  const base = option.renewal_base_price;
  const promo = Boolean(option.promo) && base !== null;
  // Harga perpanjangan nominal: total untuk durasinya, harus lebih dari Rp 0.
  const nominal = promo && option.renewal_price_mode === "nominal" ? positiveRupiah(option.renewal_nominal_price) : null;
  const renewalDiscount = promo && nominal === null ? clampPercent(option.renewal_discount_percent) : 0;
  return {
    price: option.price,
    original_price: option.original_price,
    // Harga perpanjangan khusus dicentang (nama kolom lama: "Promo
    // perpanjangan paket").
    discount_first_payment_only: promo,
    renewal_price_mode: nominal !== null ? "nominal" : "percent",
    renewal_discount_percent: renewalDiscount,
    renewal_nominal_price: nominal,
    // Harga normal perpanjangan (harga normal x durasi); null hanya kalau
    // harga normalnya Rp 0.
    renewal_base_price: base,
    // Harga setiap tagihan setelah pembayaran pertama.
    renewal_price: nominal ?? (base !== null ? discountedPrice(base, renewalDiscount) : option.price),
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
  return main.renewal_base_price !== null ? main.renewal_base_price : main.price;
}

/** Rupiah bulat lebih dari 0, atau null. */
function positiveRupiah(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? n : null;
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
