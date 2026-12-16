import assert from "node:assert/strict";
import test from "node:test";
import { proofFileError } from "../public/assets/js/utils/proofFile.js";

const file = (name, type, size) => ({ name, type, size });

test("a transfer proof is a JPG, PNG, WEBP or PDF of at most 5 MB", () => {
  for (const ok of [file("a.jpg", "image/jpeg", 1000), file("b.png", "image/png", 1000), file("c.webp", "image/webp", 1000), file("d.pdf", "application/pdf", 5 * 1024 * 1024)]) {
    assert.equal(proofFileError(ok), "", ok.name);
  }
  // No type from the system: the extension decides.
  assert.equal(proofFileError(file("e.PDF", "", 1000)), "");
  assert.equal(proofFileError(file("f.txt", "", 1000)), "Bukti transfer harus berupa JPG, PNG, WEBP, atau PDF.");
});

test("wrong, empty, too large or missing files are refused", () => {
  assert.equal(proofFileError(file("bukan_gambar.txt", "text/plain", 20)), "Bukti transfer harus berupa JPG, PNG, WEBP, atau PDF.");
  assert.equal(proofFileError(file("foto.gif", "image/gif", 20)), "Bukti transfer harus berupa JPG, PNG, WEBP, atau PDF.");
  assert.equal(proofFileError(file("terlalu_besar.jpg", "image/jpeg", 6 * 1024 * 1024)), "Berkas bukti transfer maksimal 5 MB.");
  assert.equal(proofFileError(file("kosong.png", "image/png", 0)), "Berkas bukti transfer kosong.");
  assert.equal(proofFileError(null), "Pilih file bukti transfer terlebih dahulu.");
});
