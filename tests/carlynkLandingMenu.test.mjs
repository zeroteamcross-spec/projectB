import assert from "node:assert/strict";
import test from "node:test";
import { KONTEN, bangunRute } from "../public/assets/js/modules/public/pages/carlynkLanding/content.js";
import { daftarMenuFitur, fiturProduk, menuFitur } from "../public/assets/js/modules/public/pages/carlynkLanding/menuFitur.js";
import { landingMarkup } from "../public/assets/js/modules/public/pages/carlynkLanding/markup.js";
import { LAYAR_PONSEL } from "../public/assets/js/modules/public/pages/carlynkProduk/previews.js";

test("every Menu & Fitur entry points at a /produk feature and a phone screen", () => {
  for (const m of KONTEN.menu.fitur) {
    const produk = fiturProduk(m.id);
    assert.ok(produk, `${m.id} exists on /produk`);
    assert.ok(produk.satuKalimat && produk.ikon, `${m.id} has a one-liner and an icon on /produk`);
    assert.equal(typeof LAYAR_PONSEL[m.layar], "function", `${m.id} has phone screen ${m.layar}`);
  }
  assert.equal(daftarMenuFitur().length, KONTEN.menu.fitur.length, "no entry is dropped");
});

test("every phone screen renders as a phone preview without broken values", () => {
  for (const [kunci, layar] of Object.entries(LAYAR_PONSEL)) {
    const html = layar();
    assert.match(html, /class="pv pv-ponsel/, `${kunci} is a phone preview`);
    assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/, `${kunci} has no broken values`);
  }
});

test("the section replaces the old feature cards, keeps the #fitur target and has no button under the list", () => {
  const rute = bangunRute("https://wa.me/6281", "/login/seller");
  const html = menuFitur();
  const layarDipakai = new Set(KONTEN.menu.fitur.map((m) => m.layar));

  assert.match(html, /<section class="ck-menu" id="fitur"/);
  assert.equal((html.match(/data-menu-layar="/g) ?? []).length, KONTEN.menu.fitur.length);
  assert.equal((html.match(/class="ck-menu__lapis/g) ?? []).length, layarDipakai.size, "each screen is stacked once");
  assert.equal((html.match(/ck-menu__lapis is-aktif/g) ?? []).length, 1, "one screen shows first");
  assert.match(html, /<div class="ck-menu__panggung" aria-hidden="true">/, "the decorative phone is hidden from screen readers");
  assert.match(html, /class="ck-menu__paket">Paket tertentu</);
  assert.doesNotMatch(html, /ck-menu__lanjut|Lihat Semua Fitur/, "the button under the list was removed");
  assert.doesNotMatch(html, /undefined|NaN/);

  const landing = landingMarkup({ rute });
  assert.equal((landing.match(/id="fitur"/g) ?? []).length, 1);
  assert.doesNotMatch(landing, /ck-fitur__kartu/);

  // Every in-page SVG reference the phone screens use is defined once.
  const ids = [...landing.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "no duplicate ids");
  for (const [, ref] of landing.matchAll(/url\(#([^)]+)\)/g)) {
    assert.ok(ids.includes(ref), `#${ref} is defined on the landing`);
  }
});

// 2026-12-28: bagian testimoni dan pita Our Partner disembunyikan atas
// permintaan pemilik produk; isinya tetap ada di content.js.
test("landing hides the testimonial section and the partner band", () => {
  const markup = landingMarkup({ rute: bangunRute(), plans: [] });
  assert.equal(KONTEN.testimoni.tampil, false);
  assert.equal(KONTEN.partner.tampil, false);
  assert.ok(!markup.includes("ck-testimoni"), "Tidak ada bagian testimoni.");
  assert.ok(!markup.includes("ck-partner"), "Tidak ada pita Our Partner.");
  assert.ok(!markup.includes(KONTEN.testimoni.judul));
  assert.ok(markup.includes("ck-hero") && markup.includes("ck-harga"), "Bagian lain tetap ada.");
  assert.ok(KONTEN.testimoni.slides.length > 0 && KONTEN.partner.logo.length > 0, "Isinya tetap tersimpan.");
});

// 2026-12-28: tombol kedua di hero ("Contoh Katalog") putih bergaris teal
// seperti "Lihat Fitur" di mymasjeed.id, bukan abu-abu lagi.
test("landing hero second button is the white outlined button", () => {
  const markup = landingMarkup({ rute: bangunRute(), plans: [] });
  assert.ok(markup.includes(`class="ck-tombol ck-tombol--garis"`));
  assert.ok(markup.includes(KONTEN.hero.tombolKedua));
  assert.ok(!markup.includes("ck-tombol--abu"));
});
