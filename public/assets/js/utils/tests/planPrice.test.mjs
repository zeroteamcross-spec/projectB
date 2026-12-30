import assert from "node:assert/strict";
import test from "node:test";
import { firstPaymentNote, normalizeOriginalPrice, planPriceForShowroom, planPriceView } from "../planPrice.js";

// formatCurrency memakai spasi tak putus setelah "Rp".
const rp = (text) => text.replace(/ /g, " ");

test("paket berdiskon: price tetap harga yang dibayar, harga asli untuk dicoret", () => {
  assert.deepEqual(planPriceView({ price: 600000, original_price: 1000000 }), {
    price: 600000,
    originalPrice: 1000000,
    hasDiscount: true,
    firstPaymentOnly: false,
    renewalBasePrice: null,
    renewalDiscountPercent: 0,
    renewalPrice: 600000,
    discountPercent: 40,
  });
});

test("paket tanpa diskon atau harga asli yang tidak masuk akal", () => {
  for (const original of [undefined, null, "", 0, 600000, 500000, "abc"]) {
    const view = planPriceView({ price: 600000, original_price: original, discount_first_payment_only: true });
    assert.equal(view.hasDiscount, false, `original_price ${original}`);
    assert.equal(view.originalPrice, null);
    assert.equal(view.discountPercent, 0);
    assert.equal(view.firstPaymentOnly, false, "Tanpa diskon, opsi pembayaran pertama tidak berarti.");
    assert.equal(view.renewalPrice, 600000);
  }
});

test("persentase hemat dibulatkan ke bawah", () => {
  assert.equal(planPriceView({ price: 499000, original_price: 1000000 }).discountPercent, 50);
  assert.equal(planPriceView({ price: 999000, original_price: 1000000 }).discountPercent, 0);
  assert.equal(planPriceView({ price: 0, original_price: 1000000 }).discountPercent, 100);
});

test("normalisasi harga asli", () => {
  assert.equal(normalizeOriginalPrice("1000000", 600000), 1000000);
  assert.equal(normalizeOriginalPrice(1000000.9, 600000), 1000000);
  assert.equal(normalizeOriginalPrice(600000, 600000), null);
  assert.equal(normalizeOriginalPrice(null, 600000), null);
});

test("promo pembayaran pertama: perpanjangan memakai harga asli", () => {
  const plan = { price: 600000, original_price: 1000000, discount_first_payment_only: true, billing_period: "/6 bulan" };
  const view = planPriceView(plan);
  assert.equal(view.firstPaymentOnly, true);
  assert.equal(view.renewalPrice, 1000000);

  const fresh = planPriceForShowroom(plan);
  assert.equal(fresh.promoApplies, true);
  assert.equal(fresh.payNow, 600000);

  const paidBefore = planPriceForShowroom(plan, { hasPaidBefore: true });
  assert.equal(paidBefore.promoApplies, false, "Showroom yang sudah pernah membayar tidak mendapat promo lagi.");
  assert.equal(paidBefore.payNow, 1000000);
});

test("diskon untuk semua pembayaran tetap berlaku untuk showroom lama", () => {
  const plan = { price: 600000, original_price: 1000000, discount_first_payment_only: false };
  const pricing = planPriceForShowroom(plan, { hasPaidBefore: true });
  assert.equal(pricing.promoApplies, true);
  assert.equal(pricing.payNow, 600000);
  assert.equal(planPriceForShowroom({ price: 500000 }, { hasPaidBefore: true }).payNow, 500000);
});

test("keterangan promo pembayaran pertama", () => {
  const plan = { price: 600000, original_price: 1000000, discount_first_payment_only: true, billing_period: "/6 bulan" };
  assert.equal(rp(firstPaymentNote(plan)), "Harga promo untuk 6 bulan pertama. Harga normal Rp 1.000.000");
  assert.equal(rp(firstPaymentNote(plan, { hasPaidBefore: true })), "Harga promo Rp 600.000 hanya untuk pembayaran pertama showroom yang belum pernah berlangganan.");
  assert.equal(firstPaymentNote({ ...plan, discount_first_payment_only: false }), "");
  assert.equal(firstPaymentNote({ price: 500000 }), "");
});

test("keterangan promo menyebut lama opsi yang tampil", () => {
  const yearly = { price: 1000000, original_price: 2400000, discount_first_payment_only: true, renewal_base_price: 2400000, billing_period: "/tahun" };
  assert.equal(rp(firstPaymentNote(yearly)), "Harga promo untuk 1 tahun pertama. Harga normal Rp 2.400.000");
  assert.equal(rp(firstPaymentNote({ ...yearly, billing_period: "/2 tahun" })), "Harga promo untuk 2 tahun pertama. Harga normal Rp 2.400.000");
  assert.equal(rp(firstPaymentNote({ ...yearly, billing_period: "/18 bulan" })), "Harga promo untuk 18 bulan pertama. Harga normal Rp 2.400.000");
  assert.equal(rp(firstPaymentNote({ price: 150000, original_price: 200000, discount_first_payment_only: true, renewal_base_price: 200000, billing_period: "/bulan" })), "Harga promo untuk 1 bulan pertama. Harga normal Rp 200.000");
  // Harga pembayaran pertama lebih mahal dari perpanjangannya: bukan promo.
  assert.equal(rp(firstPaymentNote({ price: 700000, renewal_price: 600000, billing_period: "/6 bulan" })), "Harga ini untuk 6 bulan pertama.");
});

test("keterangan promo dengan diskon perpanjangan", () => {
  const plan = { price: 600000, original_price: 1000000, discount_first_payment_only: true, renewal_discount_percent: 12.5, billing_period: "/6 bulan" };
  assert.equal(planPriceView(plan).renewalPrice, 875000);
  assert.equal(rp(firstPaymentNote(plan)), "Harga promo untuk 6 bulan pertama. Harga normal Rp 1.000.000");
});

test("promo perpanjangan opsi harga: perpanjangan dari harga normal x durasi, bukan harga coret", () => {
  const plan = { price: 1500000, original_price: 2800000, discount_first_payment_only: true, renewal_base_price: 3000000, renewal_discount_percent: 10, billing_period: "/6 bulan" };
  const view = planPriceView(plan);
  assert.equal(view.firstPaymentOnly, true);
  assert.equal(view.renewalBasePrice, 3000000);
  assert.equal(view.renewalPrice, 2700000);
  // Harga normal = harga normal x durasi, bukan harga coret opsi.
  assert.equal(rp(firstPaymentNote(plan)), "Harga promo untuk 6 bulan pertama. Harga normal Rp 3.000.000");
  // Showroom yang sudah pernah membayar langsung membayar harga perpanjangannya.
  assert.equal(planPriceForShowroom(plan, { hasPaidBefore: true }).payNow, 2700000);
  // Promo tanpa harga coret pun tetap promo kalau ada harga normal perpanjangan.
  assert.equal(planPriceView({ price: 3000000, discount_first_payment_only: true, renewal_base_price: 3000000, renewal_discount_percent: 20 }).renewalPrice, 2400000);
});

test("opsi tanpa centang Promo: harga opsi sekali, perpanjangan harga normal", () => {
  const plan = { price: 540000, original_price: 600000, discount_first_payment_only: false, renewal_base_price: 600000, renewal_discount_percent: 0, billing_period: "/6 bulan" };
  const view = planPriceView(plan);
  assert.equal(view.firstPaymentOnly, true);
  assert.equal(view.renewalPrice, 600000);
  assert.equal(rp(firstPaymentNote(plan)), "Harga promo untuk 6 bulan pertama. Harga normal Rp 600.000");
  assert.equal(planPriceForShowroom(plan, { hasPaidBefore: true }).payNow, 600000, "A showroom that paid before pays the renewal price.");
  // Diskon perpanjangan tidak berlaku tanpa centang, walau angkanya masih ada.
  assert.equal(planPriceView({ ...plan, renewal_discount_percent: 10 }).renewalPrice, 600000);
  // Harga opsi sama dengan harga normal: tidak ada keterangan.
  assert.equal(firstPaymentNote({ price: 100000, renewal_base_price: 100000, billing_period: "/bulan" }), "");
});

test("badge yang sudah menyebut hemat persen menggantikan label Hemat bawaan", async () => {
  const { badgeStatesSaving } = await import("../planPrice.js");
  for (const badge of ["Hemat 10%", "hemat 12,5%", "HEMAT 20 %", "Promo Hemat 25%"]) {
    assert.equal(badgeStatesSaving(badge), true, badge);
  }
  for (const badge of ["", null, undefined, "Hemat", "Hemat 2 bulan", "Terlaris", "Diskon 10%"]) {
    assert.equal(badgeStatesSaving(badge), false, String(badge));
  }
});

test("badge hemat tidak tampil untuk showroom yang membayar harga perpanjangan", async () => {
  const { optionBadgeForShowroom } = await import("../planPrice.js");
  const sixMonths = { price: 540000, original_price: 600000, renewal_base_price: 600000, billing_period: "/6 bulan" };
  assert.equal(optionBadgeForShowroom(sixMonths, "Hemat 10%"), "Hemat 10%", "A new showroom pays the option price.");
  assert.equal(optionBadgeForShowroom(sixMonths, "Hemat 10%", { hasPaidBefore: true }), "", "A showroom that paid before pays the normal price.");
  assert.equal(optionBadgeForShowroom(sixMonths, "Terlaris", { hasPaidBefore: true }), "Terlaris");
  // Harga opsi = harga perpanjangan: badge tetap benar.
  assert.equal(optionBadgeForShowroom({ price: 100000, renewal_base_price: 100000 }, "Hemat 5%", { hasPaidBefore: true }), "Hemat 5%");
  assert.equal(optionBadgeForShowroom(sixMonths, ""), "");
});
