/**
 * Bagian "Menu & Fitur" landing Carlynk.
 *
 * Kiri: satu ponsel 3D yang menempel selama daftar digulir, berisi
 * tumpukan layar contoh. Kanan: daftar fitur. Fitur yang disorot kursor,
 * atau yang sedang lewat di tengah layar, menentukan layar mana yang tampil
 * (interactions.js). Di HP ponselnya disembunyikan dan hanya daftarnya yang
 * tampil.
 *
 * Isi tiap fitur dan layar contohnya milik halaman Produk; di sini hanya
 * susunannya. Layar-layar itu pratinjau ponsel utuh dari previews.js --
 * bingkai bawaannya disembunyikan styles.js karena bingkainya di sini satu
 * untuk semua. Gradasi kilap foto mobilnya (definisiSvg) ikut dipasang di
 * sini, seperti halaman Produk memasangnya sekali untuk seluruh halamannya.
 */

import { KONTEN } from "./content.js";
import { KONTEN_PRODUK } from "../carlynkProduk/content.js";
import { LAYAR_PONSEL } from "../carlynkProduk/previews.js";
import { definisiSvg, ikon, teks } from "../carlynkProduk/ui.js";

/** Fitur halaman Produk, dicari lewat id-nya. */
export function fiturProduk(id) {
  for (const bab of KONTEN_PRODUK.bab) {
    const fitur = bab.fitur.find((f) => f.id === id);
    if (fitur) {
      return fitur;
    }
  }
  return null;
}

/** Fitur daftar "Menu & Fitur" yang lengkap: judulnya sendiri, sisanya dari Produk. */
export function daftarMenuFitur() {
  return KONTEN.menu.fitur
    .map((m) => {
      const produk = fiturProduk(m.id);
      return produk && LAYAR_PONSEL[m.layar]
        ? { ...m, deskripsi: produk.satuKalimat, ikon: produk.ikon }
        : null;
    })
    .filter(Boolean);
}

export function menuFitur(rute) {
  const m = KONTEN.menu;
  const fitur = daftarMenuFitur();
  // Urutan layar mengikuti kemunculan pertamanya di daftar; layar pertama
  // tampil lebih dulu.
  const layar = [...new Set(fitur.map((f) => f.layar))];

  return `
<section class="ck-menu" id="fitur" aria-labelledby="ck_menu_judul" data-menu>
  <div class="ck-lajur">
    <h2 id="ck_menu_judul" data-reveal>${teks(m.judul)}</h2>
    <span class="ck-menu__garis" aria-hidden="true" data-reveal></span>
    <div class="ck-menu__kisi">
      <div class="ck-menu__panggung" aria-hidden="true">
        ${definisiSvg()}
        <div class="ck-menu__apung">
          <div class="ck-menu__ponsel" data-menu-ponsel>
            <span class="ck-menu__tombol ck-menu__tombol--aksi"></span>
            <span class="ck-menu__tombol ck-menu__tombol--vol1"></span>
            <span class="ck-menu__tombol ck-menu__tombol--vol2"></span>
            <span class="ck-menu__tombol ck-menu__tombol--daya"></span>
            <div class="ck-menu__layar">
              ${layar.map((kunci, i) => `<div class="ck-menu__lapis${i === 0 ? " is-aktif" : ""}" data-layar="${kunci}">${LAYAR_PONSEL[kunci]()}</div>`).join("")}
            </div>
            <span class="ck-menu__kilap"></span>
          </div>
        </div>
        <span class="ck-menu__bayang"></span>
      </div>
      <div class="ck-menu__kanan">
        <ol class="ck-menu__daftar">
          ${fitur.map((f, i) => `<li class="ck-menu__item${i === 0 ? " is-aktif" : ""}" data-menu-layar="${f.layar}">
            <span class="ck-menu__ikon" aria-hidden="true">${ikon(f.ikon)}</span>
            <span class="ck-menu__teks"><b>${teks(f.judul)}</b><small>${teks(f.deskripsi)}</small></span>
            ${f.paket ? `<span class="ck-menu__paket">${teks(f.paket)}</span>` : ""}
            <svg class="ck-menu__panah" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>
          </li>`).join("")}
        </ol>
        ${rute?.produk ? `<div class="ck-menu__lanjut" data-reveal><a class="ck-tombol ck-tombol--teal" href="${rute.produk}">${teks(m.tombolSemua)}</a></div>` : ""}
      </div>
    </div>
  </div>
</section>`;
}
