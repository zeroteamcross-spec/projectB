import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, apiErrorMessage } from "../public/assets/js/core/apiClient.js";

const generic = "Data belum lengkap atau belum sesuai. Periksa kembali isian Anda.";

test("a 422 shows the first field message instead of the generic one", () => {
  const error = new ApiError(generic, { errors: { dp_amount: "Booking Fee harus lebih kecil dari harga cash." } }, 422);
  assert.equal(apiErrorMessage(error, "Mobil gagal disimpan."), "Booking Fee harus lebih kecil dari harga cash.");
});

test("list-shaped field messages use their first entry", () => {
  const error = new ApiError(generic, { errors: { proof: ["Berkas bukti transfer maksimal 5 MB.", "lain"] } }, 422);
  assert.equal(apiErrorMessage(error), "Berkas bukti transfer maksimal 5 MB.");
});

test("without field messages the error message, then the fallback, is used", () => {
  assert.equal(apiErrorMessage(new ApiError("Mobil tidak ditemukan.", { errors: [] }, 404), "x"), "Mobil tidak ditemukan.");
  assert.equal(apiErrorMessage(new ApiError("", { errors: { name: "  " } }, 422), "Gagal."), "Gagal.");
  assert.equal(apiErrorMessage(null, "Gagal."), "Gagal.");
});
