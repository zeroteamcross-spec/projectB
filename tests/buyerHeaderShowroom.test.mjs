import test from "node:test";
import assert from "node:assert/strict";
import { NO_SHOWROOM, nextHeaderShowroom } from "../public/assets/js/modules/buyer/components/buyerMobileHome.js";

test("header buyer: kosong selama showroom dimuat, bawaan hanya bila memang tidak ada showroom", () => {
  const sinar = { id: 5, name: "Sinar Jaya" };
  assert.equal(nextHeaderShowroom(null, sinar), sinar, "Showroom yang dimuat mengisi header kosong.");
  assert.equal(nextHeaderShowroom(null, null), NO_SHOWROOM, "Tanpa showroom: tampilan bawaan, bukan kosong selamanya.");
  assert.equal(nextHeaderShowroom(undefined, undefined), NO_SHOWROOM);
  assert.equal(nextHeaderShowroom(sinar, null), sinar, "Pemuatan yang gagal tidak menghapus showroom yang sudah tampil.");
  assert.equal(nextHeaderShowroom(sinar, { id: 5, name: "Sinar Jaya" }), sinar, "Showroom yang sama tidak digambar ulang.");
  const lain = { id: 7, name: "Lain" };
  assert.equal(nextHeaderShowroom(sinar, lain), lain);
  assert.equal(nextHeaderShowroom(NO_SHOWROOM, sinar), sinar);
});
