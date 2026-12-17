/**
 * Perakit halaman Produk. Semua kalimat datang dari content.js dan semua
 * contoh tampilan dari previews.js; berkas ini hanya menyusun bagiannya.
 * Navbar, harga, dan footer dipinjam dari landing supaya keduanya selalu sama.
 */

import { KONTEN_PRODUK, WARNA_BAB } from "./content.js";
import { PRATINJAU, pratinjauHero } from "./previews.js";
import { definisiSvg, ikon, teks } from "./ui.js";
import {
  judulMarkup as judul,
  ikonSosialMarkup as ikonSosial,
  landingFooterMarkup,
  landingNavMarkup,
  landingPricingSectionMarkup,
} from "../carlynkLanding/markup.js";

export function produkMarkup({ rute }) {
  return [
    landingNavMarkup(rute, { tautan: { label: KONTEN_PRODUK.nav.beranda, href: "/" } }),
    definisiSvg(),
    hero(rute),
    lompat(),
    ringkas(),
    ...KONTEN_PRODUK.bab.map(bab),
    sehari(),
    banding(),
    mulai(rute),
    landingPricingSectionMarkup([], rute, { loading: true }),
    tanya(),
    penutup(rute),
    landingFooterMarkup(rute),
  ].join("");
}

function hero({ daftar, demo }) {
  const h = KONTEN_PRODUK.hero;
  return `
<section class="pd-hero">
  <div class="ck-lajur pd-hero__kisi">
    <div class="pd-hero__teks">
      <span class="pd-mata" data-reveal>${teks(h.mata)}</span>
      <h1 data-reveal>${judul(h.judul)}</h1>
      <p data-reveal>${teks(h.deskripsi)}</p>
      <div class="pd-hero__aksi" data-reveal>
        <a class="ck-tombol ck-tombol--emas" href="${daftar}">${teks(h.tombolUtama)}</a>
        <a class="ck-tombol ck-tombol--abu" href="${demo}">${teks(h.tombolKedua)}</a>
      </div>
      <ul class="pd-jaminan" data-reveal>
        ${h.jaminan.map((j) => `<li>${ikon("centangBulat")}${teks(j)}</li>`).join("")}
      </ul>
    </div>
    <div class="pd-hero__visual" data-reveal>${pratinjauHero(h.melayang)}</div>
  </div>
</section>`;
}

function lompat() {
  const l = KONTEN_PRODUK.lompat;
  const chip = [
    ...KONTEN_PRODUK.bab.map((b) => [`bab-${b.id}`, b.lompat]),
    ...l.tambahan,
  ];
  return `
<nav class="pd-lompat" aria-label="${teks(l.label)}">
  <div class="ck-lajur pd-lompat__isi">
    <span class="pd-lompat__label">${teks(l.label)}</span>
    ${chip.map(([id, label]) => `<a href="#${id}" data-lompat="${id}" aria-current="false">${teks(label)}</a>`).join("")}
  </div>
</nav>`;
}

function ringkas() {
  const r = KONTEN_PRODUK.ringkas;
  let nomor = 0;
  const ubin = KONTEN_PRODUK.bab.flatMap((b) => b.fitur.map((f) => {
    nomor += 1;
    return `<a class="pd-ubin" href="#fitur-${f.id}" data-reveal>
      <em>${String(nomor).padStart(2, "0")}</em>
      <span class="pd-ubin__ikon" style="background:${WARNA_BAB[b.id]}">${ikon(f.ikon)}</span>
      <b>${teks(f.ringkas)}</b>
      <span>${teks(f.satuKalimat)}</span>
    </a>`;
  }));
  return `
<section class="pd-ringkas" id="semua-fitur" data-bab="semua-fitur">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${teks(r.mata)}</span>
      <h2 data-reveal>${judul(r.judul.replace("{jumlah}", String(nomor)))}</h2>
      <p data-reveal>${teks(r.deskripsi)}</p>
    </div>
    <div class="pd-ringkas__kisi">${ubin.join("")}</div>
  </div>
</section>`;
}

function bab(b, urutan) {
  return `
<section class="pd-bab" id="bab-${b.id}" data-bab="bab-${b.id}" aria-labelledby="bab_${b.id}_judul">
  <div class="ck-lajur">
    <header class="pd-bab__kepala" data-reveal>
      <span class="pd-bab__nomor" style="background:${WARNA_BAB[b.id]}">${String(urutan + 1).padStart(2, "0")}</span>
      <div>
        <span class="pd-mata">${teks(b.mata)}</span>
        <h2 id="bab_${b.id}_judul">${judul(b.judul)}</h2>
        <p>${teks(b.deskripsi)}</p>
      </div>
    </header>
    ${b.fitur.map((f, i) => fitur(f, i % 2 === 1)).join("")}
  </div>
</section>`;
}

function fitur(f, balik) {
  const pratinjau = PRATINJAU[f.pratinjau];
  return `
<article class="pd-fitur${balik ? " pd-fitur--balik" : ""}" id="fitur-${f.id}">
  <div class="pd-fitur__teks" data-reveal>
    <span class="pd-fitur__label">${ikon(f.ikon)}${teks(f.label)}</span>
    <h3>${judul(f.judul)}</h3>
    <p>${teks(f.deskripsi)}</p>
    <ul class="pd-poin">
      ${f.poin.map((p) => `<li>${ikon("centangBulat")}<span>${tebal(p)}</span></li>`).join("")}
    </ul>
    ${f.contoh ? `<p class="pd-contoh"><b>${teks(KONTEN_PRODUK.labelContoh)}</b>${teks(f.contoh)}</p>` : ""}
  </div>
  <figure class="pd-fitur__pratinjau" data-reveal>
    ${pratinjau ? pratinjau() : ""}
    <figcaption class="pd-keterangan">${teks(f.keterangan ?? KONTEN_PRODUK.keteranganPratinjau)}</figcaption>
  </figure>
</article>`;
}

function sehari() {
  const s = KONTEN_PRODUK.sehari;
  return `
<section class="pd-sehari">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${teks(s.mata)}</span>
      <h2 data-reveal>${judul(s.judul)}</h2>
      <p data-reveal>${teks(s.deskripsi)}</p>
    </div>
    <ol class="pd-sehari__alur">
      ${s.alur.map((a) => `<li data-reveal>
        <span class="pd-sehari__jam">${teks(a.jam)}</span>
        <h3>${teks(a.judul)}</h3>
        <p>${teks(a.teks)}</p>
      </li>`).join("")}
    </ol>
  </div>
</section>`;
}

function banding() {
  const b = KONTEN_PRODUK.banding;
  return `
<section class="pd-banding">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${teks(b.mata)}</span>
      <h2 data-reveal>${judul(b.judul)}</h2>
      <p data-reveal>${teks(b.deskripsi)}</p>
    </div>
    <div class="pd-banding__tabel" role="table" aria-label="${teks(b.judul.replace(/\*/g, ""))}">
      <div class="pd-banding__baris pd-banding__kepala" role="row">
        <span role="columnheader">${teks(b.kolomTopik)}</span>
        <span class="pd-banding__lama" role="columnheader">${teks(b.kolomLama)}</span>
        <span class="pd-banding__baru" role="columnheader">${teks(b.kolomBaru)}</span>
      </div>
      ${b.baris.map(([topik, lama, baru]) => `<div class="pd-banding__baris" role="row" data-reveal>
        <span class="pd-banding__topik" role="cell">${teks(topik)}</span>
        <span class="pd-banding__lama" role="cell">${teks(lama)}</span>
        <span class="pd-banding__baru" role="cell">${teks(baru)}</span>
      </div>`).join("")}
    </div>
  </div>
</section>`;
}

function mulai({ daftar, demo }) {
  const m = KONTEN_PRODUK.mulai;
  return `
<section class="pd-mulai" id="cara-mulai" data-bab="cara-mulai">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${teks(m.mata)}</span>
      <h2 data-reveal>${judul(m.judul)}</h2>
      <p data-reveal>${teks(m.deskripsi)}</p>
    </div>
    <ol class="pd-mulai__langkah">
      ${m.langkah.map((l) => `<li data-reveal><b>${teks(l.judul)}</b><span>${teks(l.teks)}</span></li>`).join("")}
    </ol>
    <div class="pd-mulai__aksi" data-reveal>
      <a class="ck-tombol ck-tombol--emas" href="${daftar}">${teks(m.tombolUtama)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${demo}">${teks(m.tombolKedua)}</a>
    </div>
  </div>
</section>`;
}

function tanya() {
  const t = KONTEN_PRODUK.tanya;
  return `
<section class="pd-tanya" id="tanya-jawab" data-bab="tanya-jawab">
  <div class="ck-lajur">
    <div class="pd-kepala">
      <span class="pd-mata" data-reveal>${teks(t.mata)}</span>
      <h2 data-reveal>${judul(t.judul)}</h2>
    </div>
    <div class="pd-tanya__daftar">
      ${t.daftar.map(([tanyaan, jawaban]) => `<details data-reveal>
        <summary>${teks(tanyaan)}</summary>
        <p>${teks(jawaban)}</p>
      </details>`).join("")}
    </div>
  </div>
</section>`;
}

function penutup({ daftar, konsultasi }) {
  const p = KONTEN_PRODUK.penutup;
  return `
<section class="pd-penutup">
  <div class="ck-lajur">
    <div class="pd-penutup__kotak" data-reveal>
      <h2>${judul(p.judul)}</h2>
      <p>${teks(p.deskripsi)}</p>
      <div class="pd-penutup__aksi">
        <a class="ck-tombol ck-tombol--emas" href="${daftar}">${teks(p.tombolUtama)}</a>
        ${konsultasi && konsultasi !== "#" ? `<a class="ck-tombol ck-tombol--abu" href="${konsultasi}" rel="noopener">${ikonSosial("whatsapp")}${teks(p.tombolKedua)}</a>` : ""}
      </div>
    </div>
  </div>
</section>`;
}

/** **teks** di poin manfaat dicetak tebal. */
function tebal(nilai) {
  return teks(nilai).replace(/\*\*([^*]+)\*\*/g, (_, isi) => `<b>${isi}</b>`);
}
