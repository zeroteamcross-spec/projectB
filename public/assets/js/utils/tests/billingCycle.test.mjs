import assert from "node:assert/strict";
import test from "node:test";
import { billingCycleEvery, billingCycleMonths, billingCycleText, billingPeriodLabel } from "../billingCycle.js";

test("jumlah bulan dibaca dari teks periode Master Harga", () => {
  assert.equal(billingCycleMonths("/bulan"), 1);
  assert.equal(billingCycleMonths("/3 bulan"), 3);
  assert.equal(billingCycleMonths("/6 bulan"), 6);
  assert.equal(billingCycleMonths("/18 bulan"), 18);
  assert.equal(billingCycleMonths("/tahun"), 12);
  assert.equal(billingCycleMonths("/2 tahun"), 24);
  assert.equal(billingCycleMonths("Per 6 Bulan"), 6);
});

test("teks lama tanpa angka tetap dibaca seperti sebelumnya", () => {
  assert.equal(billingCycleMonths("per bulan"), 1);
  assert.equal(billingCycleMonths("Per tahun"), 12);
  assert.equal(billingCycleMonths("sekali bayar"), 1);
  assert.equal(billingCycleMonths("/0 bulan"), 1);
  assert.equal(billingCycleMonths(""), 1);
  assert.equal(billingCycleMonths(null), 1);
});

test("teks yang disimpan selalu dalam bentuk baku", () => {
  assert.equal(billingPeriodLabel(1), "/bulan");
  assert.equal(billingPeriodLabel(3), "/3 bulan");
  assert.equal(billingPeriodLabel(6), "/6 bulan");
  assert.equal(billingPeriodLabel(12), "/tahun");
  assert.equal(billingPeriodLabel(18), "/18 bulan");
  assert.equal(billingPeriodLabel(24), "/2 tahun");
  for (const months of [1, 2, 3, 6, 12, 18, 24, 36]) {
    assert.equal(billingCycleMonths(billingPeriodLabel(months)), months);
  }
});

test("kalimat lama dan frekuensi siklus", () => {
  assert.equal(billingCycleText(1), "1 bulan");
  assert.equal(billingCycleText(6), "6 bulan");
  assert.equal(billingCycleText(12), "1 tahun");
  assert.equal(billingCycleText(24), "2 tahun");
  assert.equal(billingCycleEvery(1), "setiap bulan");
  assert.equal(billingCycleEvery(6), "setiap 6 bulan");
  assert.equal(billingCycleEvery(12), "setiap tahun");
  assert.equal(billingCycleEvery(36), "setiap 3 tahun");
});
