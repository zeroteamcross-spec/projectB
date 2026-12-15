import assert from "node:assert/strict";
import test from "node:test";
import { normalizeOriginalPrice, planPriceView } from "../planPrice.js";

test("paket berdiskon: price tetap harga yang dibayar, harga asli untuk dicoret", () => {
  assert.deepEqual(planPriceView({ price: 600000, original_price: 1000000 }), {
    price: 600000,
    originalPrice: 1000000,
    hasDiscount: true,
    discountPercent: 40,
  });
});

test("paket tanpa diskon atau harga asli yang tidak masuk akal", () => {
  for (const original of [undefined, null, "", 0, 600000, 500000, "abc"]) {
    const view = planPriceView({ price: 600000, original_price: original });
    assert.equal(view.hasDiscount, false, `original_price ${original}`);
    assert.equal(view.originalPrice, null);
    assert.equal(view.discountPercent, 0);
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
