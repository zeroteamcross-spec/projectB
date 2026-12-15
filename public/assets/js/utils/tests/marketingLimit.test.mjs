import assert from "node:assert/strict";
import test from "node:test";
import { marketingLimitLine, marketingLimitText, MAX_MARKETING_LIMIT, normalizeMarketingLimit } from "../marketingLimit.js";

test("kosong berarti tanpa batas, 0 berarti paket tanpa marketing aktif", () => {
  for (const value of [undefined, null, "", "abc", -1]) {
    assert.equal(normalizeMarketingLimit(value), null, `value ${value}`);
  }
  assert.equal(normalizeMarketingLimit(0), 0);
  assert.equal(normalizeMarketingLimit("0"), 0);
  assert.equal(normalizeMarketingLimit("3"), 3);
  assert.equal(normalizeMarketingLimit(3.9), 3);
  assert.equal(normalizeMarketingLimit(5000), MAX_MARKETING_LIMIT);
});

test("teks batas marketing", () => {
  assert.equal(marketingLimitText(null), "Tanpa batas");
  assert.equal(marketingLimitText(0), "Tidak termasuk");
  assert.equal(marketingLimitText(3), "Maks 3 aktif");
  assert.equal(marketingLimitLine(null), "");
  assert.equal(marketingLimitLine(0), "Tidak termasuk marketing");
  assert.equal(marketingLimitLine(3), "Maks 3 marketing aktif");
});
