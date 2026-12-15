import assert from "node:assert/strict";
import test from "node:test";
import { ApiError } from "../../core/apiClient.js";
import { apiErrorMessage } from "../apiErrorMessage.js";

const GENERIC = "Data belum lengkap atau belum sesuai. Periksa kembali isian Anda.";

test("pesan kolom dari respons validasi dipakai, bukan pesan umum", () => {
  const error = new ApiError(GENERIC, { success: false, message: GENERIC, errors: { email: "Email sudah terdaftar." } }, 422);
  assert.equal(apiErrorMessage(error, "Marketing gagal disimpan."), "Email sudah terdaftar.");
});

test("kolom berisi daftar pesan memakai pesan pertama", () => {
  const error = new ApiError(GENERIC, { errors: { commission_value: ["Nilai komisi persen harus antara 0 dan 100."] } }, 422);
  assert.equal(apiErrorMessage(error), "Nilai komisi persen harus antara 0 dan 100.");
});

test("tanpa pesan kolom memakai pesan API, lalu fallback", () => {
  assert.equal(apiErrorMessage(new ApiError("Akses affiliate tidak diizinkan.", { errors: [] }, 403), "x"), "Akses affiliate tidak diizinkan.");
  assert.equal(apiErrorMessage(new ApiError("", { errors: {} }, 500), "Marketing gagal disimpan."), "Marketing gagal disimpan.");
  assert.equal(apiErrorMessage(null, "Marketing gagal disimpan."), "Marketing gagal disimpan.");
});
