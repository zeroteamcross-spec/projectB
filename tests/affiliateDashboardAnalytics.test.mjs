import assert from "node:assert/strict";
import test from "node:test";
import { compactRupiah, describeLanding } from "../public/assets/js/modules/affiliate/components/affiliateDashboardAnalytics.js";

test("popular links get readable names", () => {
  const base = "/sinar-jaya/budi01";
  assert.deepEqual(describeLanding("https://carlynk.id/sinar-jaya/budi01", base), { label: "Katalog (link utama)", detail: "/sinar-jaya/budi01" });
  assert.deepEqual(describeLanding("https://carlynk.id/sinar-jaya/budi01/?utm=wa", base), { label: "Katalog (link utama)", detail: "/sinar-jaya/budi01" });
  assert.deepEqual(describeLanding("https://carlynk.id/sinar-jaya/budi01/cars/107", base), { label: "Detail mobil #107", detail: "/sinar-jaya/budi01/cars/107" });
  assert.deepEqual(describeLanding("https://carlynk.id/af/budi01/promo", base), { label: "/af/budi01/promo", detail: "" });
});

test("compact rupiah keeps axis labels short", () => {
  assert.equal(compactRupiah(0), "0");
  assert.equal(compactRupiah(750000), "750 rb");
  assert.equal(compactRupiah(1250000), "1,3 jt");
  assert.equal(compactRupiah(2000000000), "2 M");
});

test("the same link with different parameters is counted once", async () => {
  const { mergeLandings } = await import("../public/assets/js/modules/affiliate/components/affiliateDashboardAnalytics.js");
  const rows = mergeLandings([
    { landing_url: "https://carlynk.id/sinar-jaya/budi01", clicks: 10 },
    { landing_url: "https://carlynk.id/sinar-jaya/budi01/cars/9", clicks: 12 },
    { landing_url: "https://carlynk.id/sinar-jaya/budi01?utm=wa", clicks: 5 },
  ], "/sinar-jaya/budi01");
  assert.deepEqual(rows.map((row) => [row.meta.label, row.clicks]), [["Katalog (link utama)", 15], ["Detail mobil #9", 12]]);
});
