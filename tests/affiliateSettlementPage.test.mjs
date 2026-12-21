import assert from "node:assert/strict";
import test from "node:test";
import { groupSettlementsByMonth } from "../public/assets/js/modules/affiliate/components/affiliateSettlementView.js";
import { affiliateSettlementService } from "../public/assets/js/modules/affiliate/services/affiliateSettlementService.js";

const nbsp = (text) => text.replace(/\u00a0/g, " ");

test("ringkasan: belum dicairkan = belum dibayar dikurangi yang sedang diproses", () => {
  const summary = affiliateSettlementService.summary({ summary: {
    total_settled_commission: 12315000, total_unsettled_commission: 8375000, pending_settlement_total: 1500000, eligible_ledger_count: 2,
  } });
  assert.deepEqual(summary, { settledTotal: 12315000, pendingTotal: 1500000, waitingTotal: 6875000, waitingCount: 2 });
  assert.deepEqual(affiliateSettlementService.summary(null), { settledTotal: 0, pendingTotal: 0, waitingTotal: 0, waitingCount: 0 });
});

test("pembayaran memakai kata status komisi dan cara bayar yang mudah dibaca", () => {
  const paid = affiliateSettlementService.normalizeSettlement({
    id: 6, status: "settled", requested_amount: 2940000, ledger_count: 1, payment_method: "bank_transfer",
    payment_reference: " BCA 0012938 ", payment_note: "Sudah ditransfer", notes: "Sudah ditransfer", proof_file_url: "/api/affiliate/settlements/6/proof",
  });
  assert.equal(paid.statusLabel, "Sudah Dibayar");
  assert.equal(paid.tone, "paid_out");
  assert.equal(nbsp(paid.amountLabel), "Rp 2.940.000");
  assert.equal(paid.countLabel, "1 komisi");
  assert.equal(paid.methodLabel, "Transfer bank");
  assert.equal(paid.referenceLabel, "BCA 0012938");
  assert.deepEqual(paid.noteLines, ["Sudah ditransfer"], "Catatan yang sama tidak ditulis dua kali.");
  assert.equal(paid.proofUrl, "/api/affiliate/settlements/6/proof");

  const pending = affiliateSettlementService.normalizeSettlement({ id: 7, status: "pending", requested_amount: 100, ledger_count: 0, payment_method: "Transfer Bank" });
  assert.equal(pending.statusLabel, "Menunggu Pembayaran");
  assert.equal(pending.methodLabel, "Transfer bank");
  assert.equal(pending.countLabel, "");
  assert.deepEqual(pending.noteLines, []);

  assert.equal(affiliateSettlementService.normalizeSettlement({ status: "cancelled" }).statusLabel, "Dibatalkan");
  assert.equal(affiliateSettlementService.methodLabel("OVO"), "OVO", "Cara bayar lain ditulis apa adanya.");
});

test("hanya bukti transfer yang bisa dibuka yang diberi tautan", () => {
  assert.equal(affiliateSettlementService.proofUrl("/api/affiliate/settlements/12/proof"), "/api/affiliate/settlements/12/proof");
  assert.equal(affiliateSettlementService.proofUrl("https://contoh.test/bukti.jpg"), "https://contoh.test/bukti.jpg");
  assert.equal(affiliateSettlementService.proofUrl("storage/private/bukti.jpg"), "");
  assert.equal(affiliateSettlementService.proofUrl("javascript:alert(1)"), "");
  assert.equal(affiliateSettlementService.proofUrl(null), "");
});

test("riwayat dikelompokkan per bulan diajukan", () => {
  const groups = groupSettlementsByMonth([
    { id: 7, requested_at: "2026-12-18 10:15:00" },
    { id: 5, requested_at: "2026-12-01 09:00:00" },
    { id: 4, requested_at: null, created_at: "2026-11-25 08:00:00" },
  ]);
  assert.deepEqual(groups.map((group) => [group.label, group.items.map((item) => item.id)]), [["Desember 2026", [7, 5]], ["November 2026", [4]]]);
});
