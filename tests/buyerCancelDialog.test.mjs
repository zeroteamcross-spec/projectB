import test from "node:test";
import assert from "node:assert/strict";
import { buyerCancelPayload, isDpPaidTransaction } from "../public/assets/js/modules/buyer/components/buyerCancelDialog.js";

test("popup batal buyer: alasan boleh kosong sebelum DP dibayar", () => {
  assert.equal(isDpPaidTransaction({ transaction_status: "pending_payment" }), false);
  assert.deepEqual(buyerCancelPayload({ cancel_reason: "  " }), { payload: { cancel_reason: "" } });
  assert.deepEqual(buyerCancelPayload({ cancel_reason: " berubah pikiran " }), { payload: { cancel_reason: "berubah pikiran" } });
});

test("popup batal buyer: DP sudah dibayar wajib mengisi rekening refund", () => {
  assert.equal(isDpPaidTransaction({ transaction_status: "DP_PAID" }), true);
  const empty = buyerCancelPayload({ refund_bank_name: "BCA" }, { isDpPaid: true });
  assert.deepEqual(Object.keys(empty.errors), ["refund_account_number", "refund_account_name"]);
  assert.equal(empty.payload, undefined);
  assert.deepEqual(buyerCancelPayload({
    cancel_reason: "",
    refund_bank_name: " BCA ",
    refund_account_number: "1234567890",
    refund_account_name: " Budi ",
  }, { isDpPaid: true }), {
    payload: { cancel_reason: "", refund_bank_name: "BCA", refund_account_number: "1234567890", refund_account_name: "Budi" },
  });
});
