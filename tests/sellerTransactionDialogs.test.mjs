import test from "node:test";
import assert from "node:assert/strict";
import { sellerActionReason } from "../public/assets/js/modules/seller/components/sellerTransactionDialogs.js";

test("popup aksi seller: alasan batal boleh kosong", () => {
  assert.deepEqual(sellerActionReason("   "), { value: "" });
  assert.deepEqual(sellerActionReason(" buyer mundur "), { value: "buyer mundur" });
});

test("popup aksi seller: retur dan tolak transfer minimal 5 karakter, seperti di server", () => {
  assert.deepEqual(sellerActionReason("", { minLength: 5, label: "Alasan retur" }), { error: "Alasan retur wajib diisi." });
  assert.deepEqual(sellerActionReason(" abcd ", { minLength: 5, label: "Alasan retur" }), { error: "Alasan retur minimal 5 karakter." });
  assert.deepEqual(sellerActionReason(" abcde ", { minLength: 5, label: "Alasan penolakan" }), { value: "abcde" });
  assert.equal(sellerActionReason("x".repeat(600)).value.length, 500);
});
