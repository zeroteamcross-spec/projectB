import assert from "node:assert/strict";
import test from "node:test";
import { compactRupiah, customerSummary } from "../public/assets/js/modules/affiliate/components/affiliateDashboardAnalytics.js";

test("compact rupiah keeps axis labels short", () => {
  assert.equal(compactRupiah(0), "0");
  assert.equal(compactRupiah(750000), "750 rb");
  assert.equal(compactRupiah(1250000), "1,3 jt");
  assert.equal(compactRupiah(2000000000), "2 M");
});

test("slide Data pelanggan: total, chat, chat terakhir, 14 hari, dan hari ini", () => {
  const summary = customerSummary({ total: 12, chats: 30, last_contacted_at: "2026-12-29 09:00:00", daily: [{ date: "2026-12-28", count: 2 }, { date: "2026-12-29", count: 3 }] });
  assert.deepEqual([summary.total, summary.chats, summary.last, summary.sum, summary.today], [12, 30, "2026-12-29 09:00:00", 5, 3]);
  assert.deepEqual([customerSummary(undefined).total, customerSummary({}).sum, customerSummary(null).daily, customerSummary({}).chats, customerSummary({ last_contacted_at: null }).last], [0, 0, [], 0, ""]);
});
