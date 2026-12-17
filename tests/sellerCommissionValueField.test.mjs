import assert from "node:assert/strict";
import test from "node:test";
import { formatCommissionInput, formatCommissionTyping, parseCommissionInput } from "../public/assets/js/modules/seller/components/sellerCommissionValueField.js";

test("nilai komisi gaya Indonesia terbaca benar", () => {
  assert.equal(parseCommissionInput("50.000"), 50000);
  assert.equal(parseCommissionInput("1.250.000"), 1250000);
  assert.equal(parseCommissionInput("75000"), 75000);
  assert.equal(parseCommissionInput("2,5"), 2.5);
  assert.equal(parseCommissionInput("7.5"), 7.5);
  assert.equal(parseCommissionInput("Rp 25.000"), 25000);
  assert.equal(parseCommissionInput("0"), 0);
});

test("angka negatif dengan titik ribuan tidak terbaca sebagai pecahan", () => {
  assert.equal(parseCommissionInput("-5.000"), -5000);
});

test("kolom kosong atau bukan angka ditolak, bukan dianggap 0", () => {
  assert.equal(parseCommissionInput(""), null);
  assert.equal(parseCommissionInput("   "), null);
  assert.equal(parseCommissionInput("abc"), null);
  assert.equal(parseCommissionInput("1-2"), null);
});

test("format kolom memakai titik ribuan", () => {
  assert.equal(formatCommissionInput(50000), "50.000");
  assert.equal(formatCommissionInput(2.5), "2,5");
});

test("titik ribuan muncul saat mengetik, nilai yang dikirim tetap angka utuh", () => {
  assert.equal(formatCommissionTyping("50000"), "50.000");
  assert.equal(formatCommissionTyping("1250000"), "1.250.000");
  assert.equal(formatCommissionTyping("1234,5"), "1.234,5");
  assert.equal(formatCommissionTyping("2,567"), "2,56");
  assert.equal(formatCommissionTyping("-5000"), "-5.000");
  assert.equal(formatCommissionTyping("abc"), "");
  assert.equal(parseCommissionInput(formatCommissionTyping("1250000")), 1250000);
  assert.equal(parseCommissionInput(formatCommissionTyping("2,5")), 2.5);
});
