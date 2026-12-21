// Halaman Foto dan Inspeksi tetap bisa membuka mobil yang dikeluarkan dari listing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadSellerCar } from "../public/assets/js/modules/public/services/carPreviewService.js";

const notFound = () => Object.assign(new Error("Mobil tidak ditemukan."), { status: 404 });

test("mobil aktif: dipakai jawaban detail seller", async () => {
  const cars = { sellerDetail: async (id) => ({ id: Number(id), listing_status: "draft" }), sellerList: async () => assert.fail("tidak perlu daftar arsip") };
  assert.deepEqual(await loadSellerCar("7", { cars }), { id: 7, listing_status: "draft" });
});

test("mobil diarsip (detail 404): dicari di daftar arsip seller, juga di halaman berikutnya", async () => {
  const asked = [];
  const cars = {
    sellerDetail: async () => { throw notFound(); },
    sellerList: async (filters) => {
      asked.push(filters);
      const cars = filters.page === 1
        ? Array.from({ length: 100 }, (_, i) => ({ id: 1000 + i, listing_status: "archived" }))
        : [{ id: 111, listing_status: "archived" }];
      return { cars, meta: { total: 101 } };
    },
  };
  assert.deepEqual(await loadSellerCar("111", { cars }), { id: 111, listing_status: "archived" });
  assert.deepEqual(asked.map((f) => [f.listing_status, f.page]), [["archived", 1], ["archived", 2]]);
});

test("tidak ada di arsip: null (halaman menampilkan Mobil tidak ditemukan); galat lain diteruskan", async () => {
  const empty = { sellerDetail: async () => { throw notFound(); }, sellerList: async () => ({ cars: [], meta: { total: 0 } }) };
  assert.equal(await loadSellerCar("5", { cars: empty }), null);
  const down = { sellerDetail: async () => { throw Object.assign(new Error("Server"), { status: 500 }); }, sellerList: async () => assert.fail("bukan 404") };
  await assert.rejects(loadSellerCar("5", { cars: down }), /Server/);
});

test("rute Foto dan Inspeksi seller memakai loadSellerCar", () => {
  const source = readFileSync(new URL("../public/assets/js/modules/seller/routes.js", import.meta.url), "utf8");
  for (const path of ["/seller/cars/:id/images", "/seller/cars/:id/inspection"]) {
    const block = source.slice(source.indexOf(`path: "${path}"`), source.indexOf(`path: "${path}"`) + 900);
    assert.match(block, /key: "car",\s*loader: \(\{ params, signal \}\) => loadSellerCar\(params\.id, \{ signal \}\)/, path);
  }
});
