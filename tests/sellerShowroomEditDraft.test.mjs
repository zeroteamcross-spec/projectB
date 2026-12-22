import assert from "node:assert/strict";
import test from "node:test";
import { appStore } from "../public/assets/js/state/store.js";
import { typedShowroomDraft } from "../public/assets/js/modules/seller/pages/showroomPage.js";
import { bankDisplayName, findBankRecord } from "../public/assets/js/utils/bankDisplayName.js";
import { paymentLogStatusLabel } from "../public/assets/js/modules/seller/components/sellerTransactionDetailPanel.js";
import { paymentMethodLabel } from "../public/assets/js/modules/transactions/paymentMethodSupport.js";

// appStore memanggil document saat memberi tahu pendengar.
function withDocument(run) {
  const names = ["document", "HTMLInputElement", "HTMLTextAreaElement"];
  const previous = Object.fromEntries(names.map((name) => [name, globalThis[name]]));
  globalThis.document = { activeElement: null, getElementById: () => null };
  globalThis.HTMLInputElement = class HTMLInputElement {};
  globalThis.HTMLTextAreaElement = class HTMLTextAreaElement {};
  try {
    run();
  } finally {
    names.forEach((name) => {
      if (previous[name] === undefined) delete globalThis[name];
      else globalThis[name] = previous[name];
    });
  }
}

function fakeDocument(fields) {
  const form = { querySelectorAll: () => fields };
  return { getElementById: (id) => (id === "slrsr_form_section" ? form : null) };
}

const TYPED = [
  { name: "name", value: "Uji Motor" },
  { name: "bank_type", value: "bca" },
  { name: "bank_account_number", value: "1234522122" },
  { name: "bank_account_name", value: "Uji Motor" },
  { name: "header_color", value: "#7A1F5C" },
  { name: "tab_title", value: "Judul uji" },
  { name: "unrelated", value: "x" },
];

test("typed Edit showroom values survive a redraw while the window is open", () => withDocument(() => {
  appStore.patchState("ui.modal", { key: "seller-showroom-edit-modal" });
  assert.deepEqual(typedShowroomDraft(fakeDocument(TYPED)), {
    name: "Uji Motor",
    bank_type: "bca",
    bank_account_number: "1234522122",
    bank_account_name: "Uji Motor",
    header_color: "#7A1F5C",
    tab_title: "Judul uji",
  });
  appStore.patchState("ui.modal", null);
}));

test("opening Edit showroom again starts from saved data", () => withDocument(() => {
  appStore.patchState("ui.modal", null);
  assert.equal(typedShowroomDraft(fakeDocument(TYPED)), null);
  appStore.patchState("ui.modal", { key: "another-modal" });
  assert.equal(typedShowroomDraft(fakeDocument(TYPED)), null);
  appStore.patchState("ui.modal", { key: "seller-showroom-edit-modal" });
  assert.equal(typedShowroomDraft({ getElementById: () => null }), null);
  appStore.patchState("ui.modal", null);
}));

const BANKS = [
  { id: "bank_bca", slug: "bca", bank_name: "BCA", bank_code: "014" },
  { id: "bank_cimb_niaga", slug: "cimb-niaga", bank_name: "CIMB Niaga", bank_code: "022" },
];

test("bank code shows as the Master Bank name", () => {
  assert.equal(bankDisplayName("bca", BANKS), "BCA");
  assert.equal(bankDisplayName(" BCA ", BANKS), "BCA");
  assert.equal(bankDisplayName("cimb-niaga", BANKS), "CIMB Niaga");
  assert.equal(bankDisplayName("022", BANKS), "CIMB Niaga");
  assert.equal(findBankRecord(BANKS, "bank_bca")?.slug, "bca");
});

test("unknown or empty bank keeps what was saved", () => {
  assert.equal(bankDisplayName("bank-jago", BANKS), "bank-jago");
  assert.equal(bankDisplayName("", BANKS), "");
  assert.equal(bankDisplayName(null, BANKS), "");
  assert.equal(bankDisplayName("bca", null), "bca");
});

test("payment history uses plain words", () => {
  assert.equal(paymentLogStatusLabel("pending_payment"), "Menunggu pembayaran");
  assert.equal(paymentLogStatusLabel("pending"), "Menunggu pembayaran");
  assert.equal(paymentLogStatusLabel("settlement"), "Dibayar");
  assert.equal(paymentLogStatusLabel("expire"), "Kedaluwarsa");
  assert.equal(paymentLogStatusLabel(""), "-");
  assert.equal(paymentLogStatusLabel("something_new"), "Something New");
  assert.equal(paymentMethodLabel("manual_transfer"), "Transfer Manual");
  assert.equal(paymentMethodLabel("bank_transfer"), "Virtual Account");
  assert.equal(paymentMethodLabel("echannel"), "Mandiri Virtual Account");
  assert.equal(paymentMethodLabel("offline_payment"), "Pembayaran di luar aplikasi");
  assert.equal(paymentMethodLabel("bca_va"), "BCA Virtual Account");
});
