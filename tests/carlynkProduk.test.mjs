import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { KONTEN_PRODUK, WARNA_BAB } from "../public/assets/js/modules/public/pages/carlynkProduk/content.js";
import { PRATINJAU, pratinjauHero } from "../public/assets/js/modules/public/pages/carlynkProduk/previews.js";
import { produkMarkup } from "../public/assets/js/modules/public/pages/carlynkProduk/markup.js";
import { bangunRute } from "../public/assets/js/modules/public/pages/carlynkLanding/content.js";
import { publicReservedRoutePrefixes } from "../public/assets/js/core/publicReservedRouteWords.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const semuaFitur = KONTEN_PRODUK.bab.flatMap((bab) => bab.fitur);

test("/produk is a public route, reserved as a showroom address, and linked from the landing", async () => {
  const routes = await read("../public/assets/js/modules/public/routes.js");
  const landingContent = await read("../public/assets/js/modules/public/pages/carlynkLanding/content.js");
  const landingMarkup = await read("../public/assets/js/modules/public/pages/carlynkLanding/markup.js");

  assert.match(routes, /name: "public\.product",\s*path: "\/produk",\s*shell: "public",\s*role: "public",\s*page: CarlynkProdukPage/);
  assert.ok(publicReservedRoutePrefixes.includes("produk"));
  assert.equal(bangunRute().produk, "/produk");
  assert.match(landingContent, /produk: "Fitur Lengkap"/);
  assert.match(landingMarkup, /tautan: \{ label: KONTEN\.nav\.produk, href: rute\.produk \}/);
});

test("every feature has a unique id, a chapter color, and a preview that renders", () => {
  const ids = semuaFitur.map((fitur) => fitur.id);
  assert.equal(new Set(ids).size, ids.length, "feature ids are unique");
  assert.ok(semuaFitur.length >= 20, "the page lists every sellable feature");

  for (const bab of KONTEN_PRODUK.bab) {
    assert.ok(WARNA_BAB[bab.id], `chapter ${bab.id} has a color`);
    assert.ok(bab.lompat && bab.judul && bab.deskripsi, `chapter ${bab.id} has its texts`);
  }

  for (const fitur of semuaFitur) {
    assert.equal(typeof PRATINJAU[fitur.pratinjau], "function", `${fitur.id} has preview ${fitur.pratinjau}`);
    const html = PRATINJAU[fitur.pratinjau]();
    assert.match(html, /class="pv /, `${fitur.id} preview uses a frame`);
    assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/, `${fitur.id} preview has no broken values`);
    assert.ok(fitur.poin.length >= 3, `${fitur.id} lists its benefits`);
  }

  assert.doesNotMatch(pratinjauHero(KONTEN_PRODUK.hero.melayang), /undefined|NaN/);
});

test("the page renders all chapters, features, jump targets, and the shared pricing section", () => {
  const rute = { ...bangunRute("https://wa.me/6281", "/login/seller"), fitur: "#semua-fitur" };
  const html = produkMarkup({ rute });

  assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/);
  assert.equal((html.match(/<article class="pd-fitur/g) ?? []).length, semuaFitur.length);
  assert.equal((html.match(/class="pd-ubin"/g) ?? []).length, semuaFitur.length);
  assert.match(html, new RegExp(`${semuaFitur.length} fitur`));

  for (const fitur of semuaFitur) {
    assert.match(html, new RegExp(`href="#fitur-${fitur.id}"`));
    assert.match(html, new RegExp(`id="fitur-${fitur.id}"`));
  }
  for (const [id] of KONTEN_PRODUK.lompat.tambahan) {
    assert.match(html, new RegExp(`id="${id}"`), `jump target #${id} exists`);
  }
  assert.match(html, /id="semua-fitur"/);
  assert.match(html, /href="\/daftar-showroom"/);
  assert.match(html, /href="\/contoh-katalog"/);
  assert.match(html, /href="https:\/\/wa\.me\/6281"/);
});
