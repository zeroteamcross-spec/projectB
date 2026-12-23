import test from "node:test";
import assert from "node:assert/strict";

import { partnerBankOptions } from "../public/assets/js/modules/partner/services/partnerProfileFields.js";
import { safeBankLogoPath } from "../public/assets/js/ui/primitives/bankLogo.js";

test("pilihan bank Mitra membawa logo Master Bank", () => {
  const options = partnerBankOptions([
    { slug: "bca", bank_name: "BCA", bank_code: "014", status: "active", icon_path: " /uploads/master/banks/bca.svg " },
    { slug: "bank-jago", bank_name: "Bank Jago", bank_code: "542", status: "active" },
    { slug: "btn", bank_name: "BTN", bank_code: "200", status: "inactive", icon_path: "/uploads/master/banks/btn.svg" },
  ]);

  assert.deepEqual(options, [
    { value: "", label: "Ketik nama bank" },
    { value: "bca", label: "BCA (014)", icon: "/uploads/master/banks/bca.svg" },
    { value: "bank-jago", label: "Bank Jago (542)", icon: "" },
  ]);
});

test("bank tersimpan yang tidak ada di Master Bank tetap tampil tanpa logo", () => {
  const options = partnerBankOptions([], "bank-lama");
  assert.deepEqual(options.at(-1), { value: "bank-lama", label: "BANK-LAMA", icon: "" });
});

test("logo bank hanya dari situs sendiri atau https", () => {
  assert.equal(safeBankLogoPath(" /uploads/master/banks/bca.svg "), "/uploads/master/banks/bca.svg");
  assert.equal(safeBankLogoPath("https://carlynk.id/uploads/master/banks/bca.svg"), "https://carlynk.id/uploads/master/banks/bca.svg");
  assert.equal(safeBankLogoPath("//evil.example/logo.svg"), "");
  assert.equal(safeBankLogoPath("javascript:alert(1)"), "");
  assert.equal(safeBankLogoPath("http://carlynk.id/logo.svg"), "");
  assert.equal(safeBankLogoPath(null), "");
});
