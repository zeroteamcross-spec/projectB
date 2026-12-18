import { formatCurrency } from "./formatCurrency.js";
import { discountedPrice } from "./planBillingOptions.js";

/**
 * Harga paket Master Harga. `price` selalu harga yang DIBAYAR showroom --
 * server menyalinnya ke selected_plan_price (ShowroomService::
 * resolveSelectedPlan). `original_price` opsional: harga asli sebelum diskon,
 * ditampilkan dicoret di kartu harga. `discount_first_payment_only` (opsi
 * "Pembayaran pertama"): harga diskon hanya untuk pembayaran pertama showroom
 * yang belum pernah membayar paket apa pun; perpanjangannya memakai harga asli
 * dikurangi `renewal_discount_percent` (ShowroomService::planPricesFor(),
 * PromoRenewalPricing).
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
  const firstPaymentOnly = hasDiscount && Boolean(plan?.discount_first_payment_only);
  return {
    price,
    originalPrice,
    hasDiscount,
    firstPaymentOnly,
    renewalDiscountPercent: firstPaymentOnly ? Math.max(0, Math.min(100, Number(plan?.renewal_discount_percent) || 0)) : 0,
    renewalPrice: firstPaymentOnly ? discountedPrice(originalPrice, plan?.renewal_discount_percent) : price,
    // Dibulatkan ke bawah supaya "hemat" tidak pernah dilebih-lebihkan.
    discountPercent: hasDiscount ? Math.floor(((originalPrice - price) / originalPrice) * 100) : 0,
  };
}

/**
 * Harga yang akan ditagihkan ke showroom tertentu, mengikuti aturan server:
 * showroom yang sudah pernah membayar tidak mendapat promo "Pembayaran
 * pertama" dan langsung membayar harga asli.
 */
export function planPriceForShowroom(plan = {}, { hasPaidBefore = false } = {}) {
  const view = planPriceView(plan);
  const promoApplies = view.hasDiscount && !(view.firstPaymentOnly && hasPaidBefore);
  return {
    ...view,
    promoApplies,
    payNow: promoApplies ? view.price : (view.originalPrice ?? view.price),
  };
}

/** Kalimat penjelas promo "Pembayaran pertama", atau "" untuk paket lain. */
export function firstPaymentNote(plan = {}, { hasPaidBefore = false } = {}) {
  const view = planPriceView(plan);
  if (!view.firstPaymentOnly) {
    return "";
  }
  if (hasPaidBefore) {
    return `Harga promo ${formatCurrency(view.price)} hanya untuk pembayaran pertama showroom yang belum pernah berlangganan.`;
  }
  const period = plan?.billing_period ? ` ${plan.billing_period}` : "";
  const discount = view.renewalDiscountPercent > 0 && view.renewalPrice < view.originalPrice
    ? ` (diskon ${String(view.renewalDiscountPercent).replace(".", ",")}% dari ${formatCurrency(view.originalPrice)})`
    : "";
  return `Harga promo untuk pembayaran pertama. Perpanjangan ${formatCurrency(view.renewalPrice)}${period}${discount}.`;
}
