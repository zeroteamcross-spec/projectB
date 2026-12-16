import assert from "node:assert/strict";
import test from "node:test";
import { accountNumberError, phoneNumberError } from "../public/assets/js/utils/contactNumber.js";

test("phone numbers: digits with common separators, 9-15 digits", () => {
  for (const ok of ["081234567890", "0812-3456-7890", "+62 812 3456 7890", "(021) 555-1234", "", null]) {
    assert.equal(phoneNumberError("Nomor", ok), "", String(ok));
  }
  assert.equal(phoneNumberError("Nomor WA", "12"), "Nomor WA harus 9-15 angka.");
  assert.equal(phoneNumberError("Nomor WA", "abc-12"), "Nomor WA hanya boleh berisi angka.");
  assert.equal(phoneNumberError("Nomor WA", "1234567890123456"), "Nomor WA harus 9-15 angka.");
});

test("account numbers: digits, spaces or dashes, 5-20 digits", () => {
  for (const ok of ["1234567890", "123-456-7890", "000000000001", ""]) {
    assert.equal(accountNumberError("Rekening", ok), "", ok);
  }
  assert.equal(accountNumberError("Rekening", "12ab34"), "Rekening hanya boleh berisi angka.");
  assert.equal(accountNumberError("Rekening", "1234"), "Rekening harus 5-20 angka.");
});
