import assert from "node:assert/strict";
import test from "node:test";
import { sellerCustomerService } from "../public/assets/js/modules/seller/services/sellerCustomerService.js";

// "Alihkan chat ke Showroom" (2026-12-28): chat yang dialihkan masuk ke nomor
// showroom, tetapi Data Pelanggan tetap menyebut marketing yang membawanya.
test("Data Pelanggan shows a redirected marketing chat as a chat to the showroom number", () => {
  const redirected = { affiliate: { name: "Alih", referral_code: "alih", is_chat_target: false } };
  assert.equal(sellerCustomerService.targetLabel(redirected), "Nomor showroom");
  assert.equal(sellerCustomerService.referrerLabel(redirected), "Marketing Alih");

  const unnamed = { affiliate: { name: "", referral_code: "alih", is_chat_target: false } };
  assert.equal(sellerCustomerService.referrerLabel(unnamed), "Marketing alih");
});

test("Data Pelanggan keeps the marketing label for chats to the marketing's own number", () => {
  for (const contact of [
    { affiliate: { name: "Rohim", is_chat_target: true } },
    // Server lama tanpa is_chat_target: tetap seperti sebelumnya.
    { affiliate: { name: "Rohim" } },
  ]) {
    assert.equal(sellerCustomerService.targetLabel(contact), "Marketing Rohim");
    assert.equal(sellerCustomerService.referrerLabel(contact), "");
  }

  assert.equal(sellerCustomerService.targetLabel({ affiliate: null }), "Nomor showroom");
  assert.equal(sellerCustomerService.referrerLabel({ affiliate: null }), "");
});
