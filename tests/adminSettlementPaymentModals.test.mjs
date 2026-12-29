import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

// Temuan simulasi 29 Desember 2026: "Tandai dibayar" dan "Batalkan batch"
// di Admin > Settlements langsung tersimpan sekali klik, tanpa konfirmasi
// dan tanpa bukti transfer.
test("admin settlement actions always go through a popup", () => {
  const page = read("public/assets/js/modules/admin/pages/settlementsPage.js");
  assert.match(page, /onMarkSettled: \(settlement\) => actions\.markSettled\(settlement\)/);
  assert.match(page, /onCancel: \(settlement\) => actions\.cancelBatch\(settlement\)/);
  assert.match(page, /openSettleSettlementModal\(settlement, \{/);
  assert.match(page, /openCancelSettlementModal\(settlement, \{/);
  assert.doesNotMatch(page, /settleSettlement\(settlement\.id, \{ status \}\)/, "settling must not skip the proof popup");
});

test("Tandai dibayar requires a transfer proof before sending", () => {
  const modal = read("public/assets/js/modules/admin/components/adminSettlementPaymentModals.js");
  assert.match(modal, /if \(!proof\) \{\n\s+showError\("Unggah bukti transfer dulu\."\);\n\s+return;/);
  assert.match(modal, /label: "Tidak", variant: "tidak"/);
  assert.match(modal, /label: "Ya, tandai dibayar", variant: "ya"/);
  assert.ok(modal.indexOf("buttons.append(cancel, submit)") > 0, "Tidak comes before Ya");
  assert.ok(modal.indexOf("buttons.append(no, yes)") > 0, "Tidak comes before Ya on the cancel popup");

  const service = read("public/assets/js/modules/admin/services/adminSessionService.js");
  assert.match(service, /async settleSettlement\(settlementBatchId, \{ proof, paymentReference = "", paymentNote = "" \} = \{\}, options = \{\}\) \{\n\s+const body = new FormData\(\);\n\s+body\.append\("proof", proof\);/);
});
