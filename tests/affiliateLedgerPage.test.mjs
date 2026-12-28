import assert from "node:assert/strict";
import test from "node:test";
import { groupLedgersByMonth, ledgerDateParts } from "../public/assets/js/modules/affiliate/components/affiliateLedgerView.js";
import { affiliateLedgerService } from "../public/assets/js/modules/affiliate/services/affiliateLedgerService.js";
import { ledgerCarLabel } from "../public/assets/js/utils/affiliateLedgerText.js";

const nbsp = (text) => text.replace(/ /g, " ");
const auto = "Accrued automatically when transaction TRX-20261219-0089 reached dp_paid.";

test("baris komisi penjualan memakai nama mobil dan label bahasa Indonesia", () => {
  const row = affiliateLedgerService.normalizeLedger({
    id: 41, entry_type: "accrual", rule_source: "global", commission_type: "percent", commission_value_snapshot: 2.5,
    base_amount: 185000000, commission_amount: 4625000, amount: 4625000, ledger_status: "accrued", notes: auto, transaction_id: 89,
    // Komisi terbit saat pelunasan: transaksinya sudah lunas (paid).
    transaction: { transaction_code: "TRX-20261219-0089", payment_type: "dp", transaction_status: "paid" },
    car: { brand_name: "Honda", model_name: "Jazz", sub_model_name: "RS CVT" }, showroom: { name: "Sinar Jaya" },
    payout_due_date: "2027-01-15",
  });
  assert.equal(row.titleLabel, "Honda Jazz RS CVT");
  assert.equal(row.metaLabel, "TRX-20261219-0089", "Satu showroom saja: namanya sudah ada di header.");
  assert.equal(nbsp(row.amountLabel), "Rp 4.625.000");
  assert.equal(row.statusLabel, "Belum Dibayar");
  assert.equal(nbsp(row.ruleLabel), "2,5% dari Rp 185.000.000");
  assert.equal(row.paymentLabel, "Booking Fee · Lunas");
  assert.equal(row.dueLabel, "Cair paling lambat 15 Jan 2027");
  assert.equal(row.noteLabel, "", "Catatan otomatis hanya mengulang kode transaksi, jadi tidak ditampilkan.");
  assert.equal(row.isCarRule, false);
});

test("komisi batal menampilkan alasannya, penyesuaian admin punya judul sendiri", () => {
  const voided = affiliateLedgerService.normalizeLedger({
    id: 37, entry_type: "accrual", rule_source: "car_override", commission_type: "flat", commission_amount: 500000, ledger_status: "voided",
    status_reason: "Transaksi diretur: pembeli batal", notes: auto, transaction: { transaction_code: "TRX-1", payment_type: "full", transaction_status: "returned" },
  });
  assert.equal(voided.isVoided, true);
  assert.equal(voided.noteLabel, "Transaksi diretur: pembeli batal");
  assert.equal(voided.ruleLabel, "Komisi tetap");
  assert.equal(voided.isCarRule, true);
  assert.equal(voided.paymentLabel, "Bayar penuh · Diretur");
  assert.equal(voided.titleLabel, "Komisi penjualan", "Mobil yang sudah dihapus tetap punya judul.");

  const adjustment = affiliateLedgerService.normalizeLedger({ id: 39, entry_type: "adjustment", amount: 250000, ledger_status: "accrued", notes: "Bonus target" });
  assert.equal(adjustment.titleLabel, "Penyesuaian komisi");
  assert.equal(adjustment.noteLabel, "Bonus target");
  assert.equal(adjustment.metaLabel, "");
  assert.equal(adjustment.paymentLabel, "");

  const payout = affiliateLedgerService.normalizeLedger({ id: 2, entry_type: "payout", amount: 100000, ledger_status: "paid_out" });
  assert.equal(nbsp(payout.amountLabel), "-Rp 100.000");
});

test("rincian status: tiga status aktif, Dibatalkan hanya bila ada", () => {
  const payload = { summary: { total_commission: 900, total_transactions: 3, status_totals: {
    accrued: { count: 1, amount: 300 }, pending: { count: 1, amount: 200 }, paid_out: { count: 1, amount: 400 }, voided: { count: 0, amount: 0 },
  } } };
  const summary = affiliateLedgerService.summary(payload);
  assert.deepEqual(affiliateLedgerService.statusRows(summary).map((row) => row.key), ["accrued", "pending", "paid_out"]);
  assert.deepEqual(affiliateLedgerService.activeAmounts(summary), { accrued: 300, pending: 200, paidOut: 400, total: 900 });

  payload.summary.status_totals.voided = { count: 2, amount: 50 };
  assert.deepEqual(affiliateLedgerService.statusRows(affiliateLedgerService.summary(payload)).map((row) => row.key), ["accrued", "pending", "paid_out", "voided"]);

  const old = affiliateLedgerService.summary({ summary: { total_commission: 5 } });
  assert.equal(old.statusTotals, null, "Server lama tanpa status_totals: rincian disembunyikan.");
  assert.deepEqual(affiliateLedgerService.statusRows(old), []);
  assert.equal(affiliateLedgerService.activeAmounts(old), null);
});

test("nama showroom ditulis bila komisinya dari beberapa showroom", () => {
  const rows = (names) => names.map((name, i) => ({ id: i + 1, transaction: { transaction_code: `TRX-${i + 1}` }, showroom: { name } }));
  assert.deepEqual(affiliateLedgerService.normalizedLedgers(rows(["Sinar", "Sinar"])).map((row) => row.metaLabel), ["TRX-1", "TRX-2"]);
  assert.deepEqual(affiliateLedgerService.normalizedLedgers(rows(["Sinar", "Maju"])).map((row) => row.metaLabel), ["TRX-1 · Sinar", "TRX-2 · Maju"]);
});

test("nama mobil untuk judul komisi, kosong bila mobil tidak ada", () => {
  assert.equal(ledgerCarLabel({ car: { brand_name: "Honda", model_name: "Jazz", sub_model_name: "RS CVT" } }), "Honda Jazz RS CVT");
  assert.equal(ledgerCarLabel({ car: { brand_name: "Toyota", model_name: "Avanza", sub_model_name: null } }), "Toyota Avanza");
  assert.equal(ledgerCarLabel({ car: null }), "");
  assert.equal(ledgerCarLabel(null), "");
});

test("halaman berikutnya digabung tanpa baris ganda", () => {
  const merged = affiliateLedgerService.mergeLedgers([{ id: 3 }, { id: 2 }], [{ id: 2 }, { id: 1 }], [{ id: null }]);
  assert.deepEqual(merged.map((row) => row.id), [3, 2, 1]);
});

test("tanggal dibaca apa adanya dan riwayat dikelompokkan per bulan", () => {
  assert.deepEqual(ledgerDateParts("2026-12-19 14:20:00"), { key: "2026-12", month: "Desember 2026", date: "19 Des 2026, 14.20" });
  assert.deepEqual(ledgerDateParts("2026-11-05"), { key: "2026-11", month: "November 2026", date: "5 Nov 2026" });
  assert.deepEqual(ledgerDateParts(null), { key: "", month: "Tanpa tanggal", date: "" });

  const groups = groupLedgersByMonth([
    { id: 3, created_at: "2026-12-19 10:00:00" },
    { id: 2, created_at: "2026-12-01 10:00:00" },
    { id: 1, created_at: "2026-11-28 10:00:00" },
  ]);
  assert.deepEqual(groups.map((group) => [group.label, group.items.map((item) => item.id)]), [["Desember 2026", [3, 2]], ["November 2026", [1]]]);
});
