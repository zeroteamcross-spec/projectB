import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { bankSelectOptions } from "../public/assets/js/utils/bankOptions.js";
import { bankAccountLine } from "../public/assets/js/utils/bankAccountLine.js";

const banks = [
  { slug: "bca", bank_name: "BCA", bank_code: "014", icon_path: "/uploads/bca.png" },
  { slug: "mandiri", bank_name: "Bank Mandiri" },
  { slug: "lama", bank_name: "Bank Lama", status: "inactive" },
];

test("pilihan bank: hanya bank aktif, bank tersimpan yang nonaktif tetap tampil", () => {
  assert.deepEqual(bankSelectOptions(banks).map((option) => option.value), ["", "bca", "mandiri"]);
  assert.equal(bankSelectOptions(banks)[1].label, "BCA (014)");
  assert.deepEqual(bankSelectOptions(banks, "lama").map((option) => option.value), ["", "bca", "mandiri", "lama"]);
  assert.deepEqual(bankSelectOptions(banks, "hilang").at(-1), { value: "hilang", label: "HILANG", icon: "" });
});

test("baris rekening: nama bank dari Master Bank, kosong bila belum lengkap", () => {
  assert.equal(
    bankAccountLine({ bank_type: "mandiri", bank_account_number: "130001234567", bank_account_name: "Budi Santoso" }, banks),
    "Bank Mandiri · 130001234567 · a.n. Budi Santoso",
  );
  assert.equal(bankAccountLine({ bank_type: "bca", bank_account_number: "123456", bank_account_name: "" }, banks), "");
  assert.equal(bankAccountLine(null, banks), "");
});

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Daftar Marketing mengirim rekening dan memeriksa ketiganya wajib", () => {
  const page = read("public/assets/js/modules/affiliate/pages/affiliateSignupPage.js");
  for (const field of ["bank_type", "bank_account_number", "bank_account_name"]) {
    assert.match(page, new RegExp(`${field}: values\\.${field}`), `${field} ikut dikirim`);
  }
  assert.match(page, /errors\.bank_type = /);
  assert.match(page, /errors\.bank_account_number = accountProblem/);
  assert.match(page, /errors\.bank_account_name = /);
  assert.match(page, /adminMasterService\.getBankMaster/);
});

test("form pemilik hanya mengirim rekening dari form Tambah/Edit, bukan dari tombol status", () => {
  const service = read("public/assets/js/modules/seller/services/sellerAffiliateService.js");
  assert.match(service, /"bank_type" in payload/);
  const page = read("public/assets/js/modules/seller/pages/affiliatesModalPage.js");
  assert.match(page, /Rekening yang sudah tersimpan tidak bisa dikosongkan/);
  assert.match(page, /stored_bank: storedBank/);
  const routes = read("public/assets/js/modules/seller/routes.js");
  assert.match(routes, /snapshot: \["showroom", "affiliates", "masterBank"\]/);
});

test("Profil marketing menyimpan rekening lewat endpoint sendiri dan dikunci saat admin masuk", () => {
  const resource = read("public/assets/js/resources/affiliateDashboardResource.js");
  assert.match(resource, /apiClient\.patch\("\/affiliate\/me\/bank-account"/);
  const view = read("public/assets/js/modules/profile/components/affiliateProfileView.js");
  assert.match(view, /!view\.locked && actions\.editBank/);
  const routes = read("app/Modules/Affiliate/Routes/api.php");
  assert.match(routes, /patch\('\/me\/bank-account'/);
});

test("pencairan admin menampilkan rekening atau peringatan belum diisi", () => {
  const list = read("public/assets/js/modules/admin/components/adminSettlementList.js");
  assert.match(list, /Rekening belum diisi/);
  const page = read("public/assets/js/modules/admin/pages/settlementsPage.js");
  assert.match(page, /adst_dp_paid_bank_/);
  assert.match(page, /\["Rekening marketing"/);
});
