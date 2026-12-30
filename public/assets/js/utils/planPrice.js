import { billingCycleMonths, billingCycleText } from "./billingCycle.js";
import { formatCurrency } from "./formatCurrency.js";
import { discountedPrice } from "./planBillingOptions.js";

/**
 * Harga paket Master Harga. `price` selalu harga yang DIBAYAR showroom --
 * server menyalinnya ke selected_plan_price (ShowroomService::
 * resolveSelectedPlan). `original_price` opsional: harga asli sebelum diskon,
 * ditampilkan dicoret di kartu harga. `price` hanya untuk pembayaran pertama
 * showroom yang belum pernah membayar paket apa pun; setiap tagihan
 * setelahnya `renewal_price` dari opsi harganya (utils/planBillingOptions.js:
 * harga perpanjangan khusus, atau harga normal x durasi), lihat
 * ShowroomService::planPricesFor() dan PromoRenewalPricing. Tanpa
 * `renewal_price` (paket lama): `renewal_base_price` (paket lama dengan
 * promo masa pertama: harga asli), dikurangi `renewal_discount_percent` kalau
 * `discount_first_payment_only` dicentang. Paket tanpa
 * `renewal_base_price` diperpanjang dengan `price`.
 */

/** Harga asli hanya berlaku kalau lebih besar dari harga yang dibayar. */
export function normalizeOriginalPrice(value, price) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const n = Math.trunc(Number(value));
  const paid = Math.max(0, Number(price) || 0);
  return Number.isFinite(n) && n > paid ? n : null;
}

export function planPriceView(plan = {}) {
  const price = Math.max(0, Number(plan?.price) || 0);
  const originalPrice = normalizeOriginalPrice(plan?.original_price, price);
  const hasDiscount = originalPrice !== null;
  const base = Number(plan?.renewal_base_price);
  const hasBase = plan?.renewal_base_price !== null && plan?.renewal_base_price !== undefined && plan?.renewal_base_price !== "" && Number.isFinite(base) && base > 0;
  const promo = Boolean(plan?.discount_first_payment_only);
  // Paket lama tanpa renewal_base_price: promo masa pertama diperpanjang
  // dengan harga aslinya.
  const renewalBasePrice = hasBase ? base : promo ? originalPrice : null;
  const renewalDiscountPercent = promo && renewalBasePrice !== null
    ? Math.max(0, Math.min(100, Number(plan?.renewal_discount_percent) || 0))
    : 0;
  const given = plan?.renewal_price;
  const hasGiven = given !== null && given !== undefined && given !== "" && Number.isFinite(Number(given));
  const renewalPrice = hasGiven
    ? Number(given)
    : renewalBasePrice !== null ? discountedPrice(renewalBasePrice, renewalDiscountPercent) : price;
  return {
    price,
    originalPrice,
    hasDiscount,
    // Harga ini hanya untuk pembayaran pertama: perpanjangannya berbeda.
    firstPaymentOnly: renewalPrice !== price,
    renewalBasePrice,
    renewalDiscountPercent,
    renewalPrice,
    // Dibulatkan ke bawah supaya "hemat" tidak pernah dilebih-lebihkan.
    discountPercent: hasDiscount ? Math.floor(((originalPrice - price) / originalPrice) * 100) : 0,
  };
}

/**
 * Harga yang akan ditagihkan ke showroom tertentu, mengikuti aturan server:
 * showroom yang sudah pernah membayar tidak mendapat harga pembayaran pertama
 * dan langsung membayar harga perpanjangannya.
 */
export function planPriceForShowroom(plan = {}, { hasPaidBefore = false } = {}) {
  const view = planPriceView(plan);
  const promoSkipped = view.firstPaymentOnly && hasPaidBefore;
  return {
    ...view,
    promoApplies: view.hasDiscount && !promoSkipped,
    payNow: promoSkipped ? view.renewalPrice : view.price,
  };
}

/**
 * Kalimat penjelas harga pembayaran pertama ("Harga promo untuk 1 tahun
 * pertama. Harga normal Rp 2.400.000"), atau "" kalau perpanjangannya sama
 * dengan harga ini. Lamanya dari periode opsi yang tampil (billing_period:
 * "/tahun" = 1 tahun, "/6 bulan" = 6 bulan, "/bulan" = 1 bulan). Harga
 * normal = harga normal x durasi opsi (renewal_base_price); paket lama tanpa
 * angka itu memakai harga coretnya.
 */
export function firstPaymentNote(plan = {}, { hasPaidBefore = false } = {}) {
  const view = planPriceView(plan);
  if (!view.firstPaymentOnly) {
    return "";
  }
  const promoPrice = view.price < view.renewalPrice;
  if (hasPaidBefore) {
    return `${promoPrice ? "Harga promo" : "Harga"} ${formatCurrency(view.price)} hanya untuk pembayaran pertama showroom yang belum pernah berlangganan.`;
  }
  const first = `${promoPrice ? "Harga promo" : "Harga ini"} untuk ${billingCycleText(billingCycleMonths(plan?.billing_period))} pertama.`;
  const normal = view.renewalBasePrice ?? view.originalPrice;
  return normal ? `${first} Harga normal ${formatCurrency(normal)}` : first;
}

/**
 * Badge opsi harga yang sudah menyebut hemat persen ("Hemat 10%", termasuk
 * badge otomatis Master Harga). Label "Hemat X%" bawaan di samping harga
 * coret tidak ditampilkan lagi, supaya tulisannya tidak dobel.
 */
export function badgeStatesSaving(badge) {
  return /hemat\s*\d+(?:[.,]\d+)?\s*%/i.test(String(badge ?? ""));
}

/**
 * Badge opsi harga untuk showroom tertentu. Showroom yang sudah pernah
 * membayar langsung membayar harga perpanjangan (harga normal), jadi badge
 * "Hemat 10%" milik harga opsi tidak berlaku untuknya dan tidak ditampilkan.
 * Badge lain (mis. "Terlaris") tetap tampil.
 */
export function optionBadgeForShowroom(plan = {}, badge = "", { hasPaidBefore = false } = {}) {
  const text = String(badge ?? "").trim();
  if (!text) {
    return "";
  }
  const pricing = planPriceForShowroom(plan, { hasPaidBefore });
  return pricing.payNow !== pricing.price && badgeStatesSaving(text) ? "" : text;
}
