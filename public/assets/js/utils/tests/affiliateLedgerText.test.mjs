import assert from "node:assert/strict";
import test from "node:test";
import { ledgerActivityNote, ledgerActivityTitle } from "../affiliateLedgerText.js";

const auto = "Accrued automatically when transaction TRX-20261215-150312-4D4B4B reached dp_paid.";

test("judul memakai jenis dan status dalam bahasa Indonesia", () => {
  assert.equal(ledgerActivityTitle({ entry_type: "accrual", ledger_status: "accrued" }), "Komisi · Belum Dibayar");
  assert.equal(ledgerActivityTitle({ entry_type: "accrual", ledger_status: "voided" }), "Komisi · Dibatalkan");
  assert.equal(ledgerActivityTitle({ entry_type: "adjustment", ledger_status: "paid_out" }), "Penyesuaian komisi · Sudah Dibayar");
  assert.equal(ledgerActivityTitle({ entry_type: "accrual" }), "Komisi");
});

test("catatan otomatis berbahasa Inggris diganti", () => {
  assert.equal(ledgerActivityNote({ ledger_status: "accrued", status_reason: "transaction_paid", notes: auto }), "Dari transaksi TRX-20261215-150312-4D4B4B.");
});

test("komisi batal menampilkan alasannya", () => {
  assert.equal(
    ledgerActivityNote({ ledger_status: "voided", status_reason: "Transaksi diretur: mobil batal dibeli", notes: auto }),
    "Transaksi diretur: mobil batal dibeli",
  );
  assert.equal(ledgerActivityNote({ ledger_status: "voided", status_reason: "returned", notes: auto }), "Dari transaksi TRX-20261215-150312-4D4B4B.");
});

test("catatan manusia dan cadangan tetap", () => {
  assert.equal(ledgerActivityNote({ ledger_status: "accrued", notes: "Bonus target Desember" }), "Bonus target Desember");
  assert.equal(ledgerActivityNote({ transaction: { transaction_code: "TRX-1" } }), "Dari transaksi TRX-1.");
  assert.equal(ledgerActivityNote({ transaction_id: 9 }), "Terkait transaksi #9");
  assert.equal(ledgerActivityNote({}), "Belum ada catatan tambahan.");
});
