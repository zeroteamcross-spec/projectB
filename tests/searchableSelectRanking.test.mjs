// Urutan hasil cari di kolom pilihan yang bisa dicari (Lokasi, Merek, Kota showroom).
import { test } from "node:test";
import assert from "node:assert/strict";
import { saringPilihan } from "../public/assets/js/ui/primitives/searchableSelect.js";

const kota = [
  "Kabupaten Administrasi Kepulauan Seribu, DKI Jakarta",
  "Kota Administrasi Jakarta Pusat, DKI Jakarta",
  "Kota Administrasi Jakarta Utara, DKI Jakarta",
  "Kota Administrasi Jakarta Barat, DKI Jakarta",
  "Kota Administrasi Jakarta Selatan, DKI Jakarta",
  "Kota Administrasi Jakarta Timur, DKI Jakarta",
  "Kabupaten Bandung, Jawa Barat",
  "Kota Bandung, Jawa Barat",
  "Kabupaten Majalengka, Jawa Barat",
].map((label) => ({ value: label.split(", ")[0], label }));
const labels = (list) => list.map((option) => option.value);

test("mengetik Jakarta: kota Jakarta dulu, Kepulauan Seribu (hanya cocok di provinsi) paling bawah", () => {
  assert.deepEqual(labels(saringPilihan(kota, "Jakarta")), [
    "Kota Administrasi Jakarta Pusat",
    "Kota Administrasi Jakarta Utara",
    "Kota Administrasi Jakarta Barat",
    "Kota Administrasi Jakarta Selatan",
    "Kota Administrasi Jakarta Timur",
    "Kabupaten Administrasi Kepulauan Seribu",
  ]);
});

test("kecocokan di awal kata lebih dulu dari yang di tengah kata, lalu yang letaknya lebih depan", () => {
  assert.deepEqual(labels(saringPilihan(kota, "ja")), [
    "Kota Administrasi Jakarta Pusat",
    "Kota Administrasi Jakarta Utara",
    "Kota Administrasi Jakarta Barat",
    "Kota Administrasi Jakarta Selatan",
    "Kota Administrasi Jakarta Timur",
    "Kabupaten Majalengka",
    // Tiga ini hanya cocok di provinsinya (Jawa Barat, DKI Jakarta): paling bawah, menurut letak.
    "Kota Bandung",
    "Kabupaten Bandung",
    "Kabupaten Administrasi Kepulauan Seribu",
  ]);
  assert.deepEqual(labels(saringPilihan(kota, "selatan")), ["Kota Administrasi Jakarta Selatan"]);
});

test("pilihan yang tampil tetap sama dengan sebelumnya, hanya urutannya; kosong = semua dalam urutan semula", () => {
  for (const kunci of ["jakarta", "ban", "a", "barat", "xyz"]) {
    const lama = kota.filter((option) => option.label.toLowerCase().includes(kunci));
    assert.deepEqual(new Set(labels(saringPilihan(kota, kunci))), new Set(labels(lama)), kunci);
  }
  assert.deepEqual(saringPilihan(kota, "  "), kota);
  const merek = [{ value: "DAIHATSU", label: "DAIHATSU" }, { value: "TOYOTA", label: "TOYOTA" }];
  assert.deepEqual(labels(saringPilihan(merek, "toy")), ["TOYOTA"]);
});
