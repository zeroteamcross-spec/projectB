import test from "node:test";
import assert from "node:assert/strict";

const { summarizeTransactionRecap, recapPercent, RECAP_PARTS } = await import("../public/assets/js/modules/buyer/components/buyerTransactionRecap.js");

test("buyer home recap groups transactions into the five donut parts in flow order", () => {
  const now = Date.parse("2026-12-29T10:00:00+07:00");
  const summary = summarizeTransactionRecap([
    { transaction_status: "pending_payment", expires_at: "2026-12-29T12:00:00+07:00" },
    { transaction_status: "pending_payment", expires_at: "2026-12-28T12:00:00+07:00" },
    { transaction_status: "pending_payment" },
    { transaction_status: "dp_paid" },
    { transaction_status: "PAID" },
    { transaction_status: "completed" },
    { transaction_status: "completed" },
    { transaction_status: "cancelled" },
    { transaction_status: "expired" },
    { transaction_status: "returned" },
    { transaction_status: "something_new" },
    null,
  ], now);
  assert.deepEqual(summary.parts.map((part) => [part.key, part.count]), [
    ["waiting", 2],
    ["booking", 1],
    ["paid", 1],
    ["done", 2],
    ["cancel", 4],
  ]);
  assert.equal(summary.total, 10);
  assert.deepEqual(RECAP_PARTS.map((part) => part.label), ["Menunggu Pembayaran", "Menunggu Pelunasan", "Lunas", "Selesai", "Batal"]);
});

test("buyer home recap is empty without transactions and percentages stay readable", () => {
  assert.equal(summarizeTransactionRecap([]).total, 0);
  assert.equal(summarizeTransactionRecap(null).total, 0);
  assert.equal(recapPercent(0, 0), "0%");
  assert.equal(recapPercent(1, 3), "33%");
  assert.equal(recapPercent(1, 400), "<1%");
  assert.equal(recapPercent(4, 4), "100%");
});
