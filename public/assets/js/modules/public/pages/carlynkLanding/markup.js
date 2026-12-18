/**
 * Perakit markup landing Carlynk.
 *
 * Tidak ada satu pun kalimat di berkas ini -- semuanya datang dari content.js.
 * Tampilannya pun seluruhnya diatur styles.js lewat kelas. Keduanya disengaja:
 * landing sebelumnya mencampur kopi, warna, dan struktur di dalam satu string
 * 30 KB, dan mengubah satu kata berarti menyisir tag.
 *
 * Atribut style di sini hanya menitipkan variabel: alamat gambar latar
 * sebagai --ck-latar (bukan background-image langsung) dan posisi lapisan
 * mobil di hero. Deklarasi inline mengalahkan stylesheet, jadi properti
 * inline membuat media query tidak bisa mematikannya; variabel tidak.
 */

import { KONTEN } from "./content.js";
import { formatCurrency } from "../../../../utils/formatCurrency.js";
import { badgeStatesSaving, firstPaymentNote, planPriceView } from "../../../../utils/planPrice.js";
import { registrationPackageUrl } from "../../services/subscriptionPricing.js";
import { billingOptionLabel, featuredBillingOption, planBillingOptions, planWithBillingOption } from "../../../../utils/planBillingOptions.js";
import { recommendedLabel } from "../../../../utils/planRecommendedLabel.js";
import { menuFitur } from "./menuFitur.js";

export function landingMarkup({ rute, plans = [], pricingLoading = false, pricingError = false }) {
  return [
    nav(rute, { tautan: { label: KONTEN.nav.produk, href: rute.produk } }),
    hero(rute),
    kenapa(),
    masalah(),
    menuFitur(),
    testimoni(),
    partner(),
    pricing(plans, rute, { loading: pricingLoading, error: pricingError }),
    penutup(rute),
    footer(rute),
  ].join("");
}

/* ---------- bagian ---------- */

/**
 * @param {{ label: string, href: string }|null} [opsi.tautan] Tautan teks di
 *   kiri tombol Daftar (layar lebar saja), mis. "Fitur Lengkap" di landing
 *   dan "Beranda" di halaman Produk.
 */
function nav({ daftar, masuk }, { tautan = null } = {}) {
  const { logoTeal } = KONTEN.nav;

  return `
<header class="ck-nav" data-nav>
  <div class="ck-lajur ck-nav__isi">
    <a href="/" aria-label="Carlynk">
      <img class="ck-nav__logo" src="${logoTeal}" alt="Carlynk" width="1930" height="365">
    </a>
    <div class="ck-nav__aksi">
      ${tautan?.href ? `<a class="ck-nav__tautan" href="${tautan.href}">${teks(tautan.label)}</a>` : ""}
      <a class="ck-tombol ck-tombol--emas" href="${daftar}">${teks(KONTEN.nav.daftar)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${masuk}">${teks(KONTEN.nav.masuk)}</a>
    </div>
  </div>
</header>`;
}

function hero({ daftar, demo }) {
  const h = KONTEN.hero;

  return `
<section class="ck-hero">
  <div class="ck-lajur ck-hero__kisi">
    <div class="ck-hero__teks">
      <h1 data-reveal>${judul(h.judul)}</h1>
      <p class="ck-hero__deskripsi" data-reveal>${teks(h.deskripsi)}</p>
      <div class="ck-hero__aksi" data-reveal>
        <a class="ck-tombol ck-tombol--emas" href="${daftar}">${teks(h.tombolUtama)}</a>
        <a class="ck-tombol ck-tombol--abu" href="${demo}">${teks(h.tombolKedua)}</a>
      </div>
    </div>
    ${gambarHero(h)}
  </div>
</section>`;
}

/**
 * Ponsel dan tiga mobil yang melayang (KONTEN.hero.gambar).
 *
 * Lapisannya disusun tepat di atas satu sama lain, jadi gambar diamnya sama
 * dengan gambar utuh. Gerakannya seluruhnya di styles.js; kapan mulai dan
 * kapan berhenti diatur interactions.js.
 */
function gambarHero(h) {
  const g = h.gambar;
  const persen = (nilai, total) => `${+((nilai / total) * 100).toFixed(3)}%`;
  const mobil = g.mobil.map((m) => `
      <span class="ck-hero__mobil ck-hero__mobil--${m.kunci}" style="--ck-kiri:${persen(m.x, g.lebar)};--ck-atas:${persen(m.y, g.tinggi)};--ck-lebar:${persen(m.lebar, g.lebar)};--ck-masker:url('${m.gambar}')">
        <img src="${m.gambar}" alt="" width="${m.lebar}" height="${m.tinggi}">
        <span class="ck-hero__kilap"></span>
      </span>`).join("");

  return `
    <div class="ck-hero__gambar" role="img" aria-label="${teks(h.alt)}" data-hero-gambar>
      <img class="ck-hero__ponsel" src="${g.ponsel}" alt="" width="${g.lebar}" height="${g.tinggi}" fetchpriority="high">${mobil}
    </div>`;
}

function masalah() {
  const m = KONTEN.masalah;

  if (!m.tampil) {
    return "";
  }

  const slides = m.slides.map((slide) => slide.map(kartuMasalah).join("")).join("|");

  return `
<section class="ck-masalah" style="--ck-latar:url('${m.latar}')">
  <div class="ck-lajur">
    <h2 data-reveal>${judul(m.judul)}</h2>
    <p class="ck-masalah__subjudul" data-reveal>${teks(m.subjudul)}</p>
    ${korsel({ nama: "masalah", slides, gelap: true })}
  </div>
</section>`;
}

function kartuMasalah(kartu) {
  return `
<article class="ck-masalah__kartu" data-reveal>
  <p>${tebal(kartu.teks)}</p>
  <img class="ck-masalah__foto" src="${kartu.gambar}" alt="${teks(kartu.alt)}" loading="lazy">
</article>`;
}

function kenapa() {
  const k = KONTEN.kenapa;

  return `
<section class="ck-kenapa">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="ck_kenapa_emas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f1ddb1"/>
        <stop offset="1" stop-color="#a6875a"/>
      </linearGradient>
      <linearGradient id="ck_kenapa_teal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8fe1e6"/>
        <stop offset="1" stop-color="#21808a"/>
      </linearGradient>
    </defs>
  </svg>
  <div class="ck-lajur">
    <h2 data-reveal>${judul(k.judul)}</h2>
    <span class="ck-kenapa__garis" aria-hidden="true" data-reveal></span>
    <ul class="ck-kenapa__kisi">
      ${k.poin.map((poin) => `
      <li class="ck-kenapa__kartu" data-reveal>
        <span class="ck-kenapa__ikon" aria-hidden="true">${ikonKenapa(poin.ikon)}</span>
        <div>
          <h3>${teks(poin.judul)}</h3>
          <p>${teks(poin.deskripsi)}</p>
        </div>
      </li>`).join("")}
    </ul>
  </div>
</section>`;
}

/**
 * Ikon dua warna (emas + teal) untuk kartu "Kenapa Harus Carlynk.id?".
 * Gradiennya didefinisikan sekali di awal bagian itu.
 */
const IKON_KENAPA = {
  kilat: `
    <circle cx="24" cy="24" r="16.5" fill="url(#ck_kenapa_teal)"/>
    <path d="M27 8.5L14.5 27h9.2l-2.6 12.5L34 20.6h-9.6z" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9" stroke-linejoin="round"/>`,
  palet: `
    <path d="M24 7C14.3 7 7 14.4 7 23.6 7 32.7 14.1 40 23.2 40c2.9 0 3.9-2 2.9-4.2-1.1-2.4.6-4.5 3.1-4.5h3.9c4.4 0 7.9-3.4 7.9-7.8C41 14.3 33.4 7 24 7z" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9"/>
    <circle cx="15.5" cy="23.5" r="3.2" fill="url(#ck_kenapa_teal)"/>
    <circle cx="19.8" cy="15.4" r="3.2" fill="#f8f4ea"/>
    <circle cx="28.6" cy="14.6" r="3.2" fill="#1d5f66"/>
    <circle cx="34" cy="21.8" r="3.2" fill="url(#ck_kenapa_teal)"/>`,
  // Laptop di belakang, tablet di tengah, HP di depan.
  perangkat: `
    <rect x="4.5" y="8.5" width="27" height="18.5" rx="2.6" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9"/>
    <rect x="7.2" y="11.2" width="21.6" height="13.1" rx="1.2" fill="url(#ck_kenapa_teal)"/>
    <path d="M3.5 27.6h29l-2.2 3.6H5.7z" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9" stroke-linejoin="round"/>
    <rect x="23.5" y="15.5" width="15.5" height="21.5" rx="2.6" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.3"/>
    <rect x="25.8" y="18" width="10.9" height="16.3" rx="1" fill="url(#ck_kenapa_teal)"/>
    <rect x="33" y="22.5" width="10.5" height="19" rx="2.4" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.3"/>
    <rect x="34.8" y="25.4" width="6.9" height="12.8" rx=".8" fill="url(#ck_kenapa_teal)"/>
    <rect x="36.9" y="23.6" width="2.7" height=".9" rx=".45" fill="#6f5530"/>`,
  tim: `
    <circle cx="11.5" cy="18.5" r="4.6" fill="url(#ck_kenapa_teal)"/>
    <path d="M3.5 35c0-5.4 3.6-9 8-9s8 3.6 8 9z" fill="url(#ck_kenapa_teal)"/>
    <circle cx="36.5" cy="18.5" r="4.6" fill="url(#ck_kenapa_teal)"/>
    <path d="M28.5 35c0-5.4 3.6-9 8-9s8 3.6 8 9z" fill="url(#ck_kenapa_teal)"/>
    <circle cx="24" cy="15" r="6.2" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.4"/>
    <path d="M12.5 39c0-7.2 5.1-12 11.5-12s11.5 4.8 11.5 12z" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.4" stroke-linejoin="round"/>`,
  ponsel: `
    <rect x="12.5" y="4.5" width="23" height="39" rx="5.5" fill="url(#ck_kenapa_emas)" stroke="#6f5530" stroke-width=".9"/>
    <rect x="15.5" y="9.5" width="17" height="27" rx="2.6" fill="url(#ck_kenapa_teal)"/>
    <rect x="21" y="6.4" width="6" height="1.5" rx=".75" fill="#6f5530"/>
    <circle cx="24" cy="40" r="1.5" fill="#6f5530"/>
    <circle cx="20.6" cy="20" r="1.7" fill="#0f3033"/>
    <circle cx="27.4" cy="20" r="1.7" fill="#0f3033"/>
    <path d="M19.4 25.4c2.9 3.2 6.3 3.2 9.2 0" fill="none" stroke="#0f3033" stroke-width="2" stroke-linecap="round"/>`,
  lapisan: `
    <path d="M5.5 32L24 24.5 42.5 32 24 39.5z" fill="url(#ck_kenapa_emas)" opacity=".8" stroke="#0f3033" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5.5 24L24 16.5 42.5 24 24 31.5z" fill="url(#ck_kenapa_teal)" stroke="#0f3033" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5.5 16L24 8.5 42.5 16 24 23.5z" fill="url(#ck_kenapa_emas)" stroke="#0f3033" stroke-width="1.2" stroke-linejoin="round"/>`,
};

function ikonKenapa(nama) {
  return `<svg viewBox="3 3 42 42" focusable="false">${IKON_KENAPA[nama] ?? ""}</svg>`;
}

function testimoni() {
  const t = KONTEN.testimoni;
  const slides = t.slides.map((slide) => slide.map(kartuTestimoni).join("")).join("|");

  return `
<section class="ck-testimoni">
  ${bintangLatar()}
  <div class="ck-lajur">
    <h2 data-reveal>${teks(t.judul)}</h2>
    <div class="ck-testimoni__bintang" data-reveal aria-label="${t.bintang} dari 5">
      ${Array.from({ length: t.bintang }, bintang).join("")}
    </div>
    ${korsel({ nama: "testimoni", slides, berpanah: true })}
  </div>
</section>`;
}

function kartuTestimoni(kartu) {
  return `
<figure class="ck-testimoni__kartu" data-reveal>
  <img class="ck-testimoni__foto" src="${kartu.foto}" alt="${teks(kartu.nama)}" loading="lazy" width="310" height="310">
  <blockquote class="ck-testimoni__kutipan">&ldquo;${teks(kartu.kutipan)}&rdquo;</blockquote>
  <figcaption>
    <div class="ck-testimoni__nama">${teks(kartu.nama)}</div>
    <div class="ck-testimoni__jabatan">${teks(kartu.jabatan)}</div>
  </figcaption>
</figure>`;
}

function partner() {
  const p = KONTEN.partner;

  return `
<section class="ck-partner" style="--ck-latar:url('${p.latar}')">
  <div class="ck-lajur">
    <div class="ck-partner__label">${teks(p.label)}</div>
    <div class="ck-partner__daftar" data-reveal>
      ${p.logo.map((logo) => (logo.gambar
        ? `<img src="${logo.gambar}" alt="${teks(logo.nama)}" loading="lazy">`
        : `<div class="ck-partner__teks">${teks(logo.nama).replace(" ", "<br>")}</div>`)).join("")}
    </div>
  </div>
</section>`;
}

function penutup({ daftar, konsultasi }) {
  const p = KONTEN.penutup;

  return `
<section class="ck-penutup">
  <div class="ck-lajur">
    <h2 data-reveal>${judul(p.judul)}</h2>
    <p data-reveal>${teks(p.deskripsi)}</p>
    <div class="ck-penutup__aksi" data-reveal>
      <a class="ck-tombol ck-tombol--emas" href="${daftar}">${teks(p.tombolUtama)}</a>
      <a class="ck-tombol ck-tombol--teal" href="${konsultasi}">${ikonSosial("whatsapp")}${teks(p.tombolKedua)}</a>
    </div>
  </div>
</section>`;
}

export function landingPricingCardsMarkup(plans, rute, { loading = false, error = false } = {}) {
  if (loading) {
    return '<p class="ck-harga__belum" role="status">Memuat harga paket terbaru...</p>';
  }
  if (error) {
    return '<p class="ck-harga__belum" role="status">Harga paket belum dapat dimuat. Silakan muat ulang halaman.</p>';
  }

  return plans.length
    ? plans.map((plan) => {
        const recommended = Boolean(plan.is_recommended);
        const signupUrl = registrationPackageUrl(rute.daftar, plan);
        // Harga besar: durasi unggulan Master Harga (bawaan: durasi utama).
        const featured = featuredBillingOption(plan);
        const shown = planWithBillingOption(plan, featured);
        const tags = [
          recommended ? `<span class="ck-harga__rekomendasi">${teks(recommendedLabel(plan, "Paling diminati"))}</span>` : "",
          plan.badge ? `<span class="ck-harga__badge">${teks(plan.badge)}</span>` : "",
        ].filter(Boolean).join("");
        return `<article class="ck-harga__kartu${recommended ? " ck-harga__kartu--utama" : ""}">
          ${tags ? `<div class="ck-harga__tanda">${tags}</div>` : ""}
          <h3>${teks(plan.name)}</h3>
          ${plan.description ? `<p class="ck-harga__keterangan">${teks(plan.description)}</p>` : ""}
          ${originalPriceMarkup(shown, featured?.badge)}
          <p class="ck-harga__nominal">${teks(formatCurrency(shown.price))}</p>
          <p class="ck-harga__periode">${teks(shown.billing_period || "per bulan")}${featured.badge ? ` <span class="ck-harga__badge-durasi">${teks(featured.badge)}</span>` : ""}</p>
          ${firstPaymentMarkup(shown)}
          ${otherDurationsMarkup(plan, featured)}
          ${Array.isArray(plan.features) && plan.features.length
            ? `<ul>${plan.features.map((feature) => `<li>${teks(feature)}</li>`).join("")}</ul>`
            : '<p class="ck-harga__kosong">Fitur paket dapat dilihat saat pendaftaran.</p>'}
          <a class="ck-harga__pilih" href="${signupUrl}" aria-label="Pilih Paket ${teks(plan.name)}">Pilih Paket</a>
        </article>`;
      }).join("")
    : '<p class="ck-harga__belum">Paket aktif sedang disiapkan. Hubungi tim Carlynk untuk informasi harga terbaru.</p>';
}

/** Harga asli dicoret + "Hemat 40%" untuk paket yang punya diskon (tanpa "Hemat" kalau badge opsinya sudah menyebutnya). */
function originalPriceMarkup(plan, badge = "") {
  const view = planPriceView(plan);
  if (!view.hasDiscount) {
    return "";
  }
  const saving = view.discountPercent >= 1 && !badgeStatesSaving(badge) ? `<span class="ck-harga__hemat">Hemat ${view.discountPercent}%</span>` : "";
  return `<p class="ck-harga__asli"><span class="ck-harga__sr">Harga asli</span><s>${teks(formatCurrency(view.originalPrice))}</s>${saving}</p>`;
}

/** "Tersedia juga: Tahunan Rp 1.500.000 · ..." untuk paket dengan pilihan durasi lain; dipilih saat mendaftar. */
function otherDurationsMarkup(plan, featured = planBillingOptions(plan)[0]) {
  const others = planBillingOptions(plan).filter((option) => option.months !== featured?.months);
  if (!others.length) {
    return "";
  }
  const items = others
    .map((option) => `<span><strong>${teks(billingOptionLabel(option))}</strong> ${teks(formatCurrency(option.price))}${option.badge ? ` <span class="ck-harga__badge-durasi">${teks(option.badge)}</span>` : ""}</span>`)
    .join('<span aria-hidden="true"> · </span>');
  return `<p class="ck-harga__durasi">Tersedia juga: ${items}</p>`;
}

/** "Harga promo untuk pembayaran pertama. Perpanjangan Rp ..." untuk paket promo pembayaran pertama. */
function firstPaymentMarkup(plan) {
  const message = firstPaymentNote(plan);
  return message ? `<p class="ck-harga__promo">${teks(message)}</p>` : "";
}

function pricing(plans, rute, { loading = false, error = false } = {}) {
  const cards = landingPricingCardsMarkup(plans, rute, { loading, error });

  return `<section class="ck-harga" id="harga" aria-labelledby="ck_harga_title">
    <div class="ck-lajur">
      <div class="ck-harga__kepala">
        <p>PILIH PAKET SHOWROOM</p>
        <h2 id="ck_harga_title">Harga yang jelas untuk showroom Anda</h2>
        <span>Semua paket aktif diambil dari daftar harga Carlynk saat ini.</span>
      </div>
      <div class="ck-harga__kisi" id="ck_harga_grid" aria-live="polite" aria-busy="${loading}">${cards}</div>
    </div>
  </section>`;
}

function footer(rute) {
  const f = KONTEN.footer;

  return `
<footer class="ck-footer" style="--ck-latar:url('${f.latar}')">
  <div class="ck-lajur ck-footer__kisi">
    <div>
      <img class="ck-footer__logo" src="${KONTEN.nav.logoPutih}" alt="Carlynk" loading="lazy" width="1412" height="267">
    </div>
    ${f.kolom.map((kolom) => `
    <nav class="ck-footer__kolom">
      ${kolom.map((baris) => `<a href="${rute[baris.kunci] ?? "#"}">${teks(baris.label)}</a>`).join("")}
    </nav>`).join("")}
    <div>
      <div class="ck-footer__sosial">
        ${f.sosial.map((s) => rute[s.kunci]
          ? `<a href="${rute[s.kunci]}" aria-label="${teks(s.label)}" rel="noopener">${ikonSosial(s.ikon)}</a>`
          : `<button type="button" disabled aria-label="${teks(s.label)} — segera hadir" title="Segera hadir">${ikonSosial(s.ikon)}</button>`).join("")}
      </div>
      <div class="ck-footer__hak">${teks(f.hakCipta)}</div>
    </div>
  </div>
</footer>`;
}

/* ---------- korsel ---------- */

/**
 * Slide dikirim sebagai satu string yang dipisah "|", bukan array, supaya
 * pemanggilnya bebas menentukan bentuk kartu di dalam tiap slide.
 *
 * Titik dan panah tidak dirender sama sekali saat slidenya cuma satu. Itu
 * membuat bagian yang kontennya belum lengkap terlihat sebagai blok statis
 * biasa, bukan korsel yang macet.
 */
function korsel({ nama, slides, gelap = false, berpanah = false }) {
  const daftar = slides.split("|").filter(Boolean);
  const banyak = daftar.length > 1;
  const kelas = [
    "ck-korsel",
    gelap ? "ck-korsel--gelap" : "",
    banyak && berpanah ? "ck-korsel--berpanah" : "",
  ].filter(Boolean).join(" ");

  return `
<div class="${kelas}" data-korsel="${nama}">
  ${banyak && berpanah ? panah("kiri") : ""}
  <div class="ck-korsel__bingkai">
    <div class="ck-korsel__rel" data-korsel-rel>
      ${daftar.map((slide) => `<div class="ck-korsel__slide">${slide}</div>`).join("")}
    </div>
  </div>
  ${banyak && berpanah ? panah("kanan") : ""}
  ${banyak ? titik(daftar.length) : ""}
</div>`;
}

function titik(jumlah) {
  return `
<div class="ck-korsel__titik" role="tablist">
  ${Array.from({ length: jumlah }, (_, i) => `
  <button type="button" role="tab" data-korsel-titik="${i}"
          aria-label="Slide ${i + 1}" aria-current="${i === 0}"></button>`).join("")}
</div>`;
}

function panah(arah) {
  const putar = arah === "kiri" ? "M10 3 L4 8 L10 13" : "M6 3 L12 8 L6 13";

  return `
<button type="button" class="ck-korsel__panah ck-korsel__panah--${arah}"
        data-korsel-panah="${arah}" aria-label="${arah === "kiri" ? "Sebelumnya" : "Berikutnya"}">
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="${putar}" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
</button>`;
}

/* ---------- hiasan ---------- */

function bintang() {
  return `
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2 6 20.5l1.3-6.7-5-4.6 6.8-.8z"/>
</svg>`;
}

/** Bintang raksasa di latar bagian testimoni, sesuai desain. */
function bintangLatar() {
  const bentuk = "M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.2 6 20.5l1.3-6.7-5-4.6 6.8-.8z";

  return `
<div class="ck-testimoni__latar" aria-hidden="true">
  <svg viewBox="0 0 24 24" style="right:-6%;top:6%;width:min(34vw,420px)"><path d="${bentuk}"/></svg>
  <svg viewBox="0 0 24 24" style="left:-8%;bottom:-6%;width:min(26vw,320px)"><path d="${bentuk}"/></svg>
</div>`;
}

function ikonSosial(nama) {
  const jalur = {
    facebook: "M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H16.7V3.6A21 21 0 0 0 14.3 3.5c-2.4 0-4 1.45-4 4.1v2.3H7.6V13h2.7v8z",
    instagram: "M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1.06.42 2.23C21.8 8.4 21.8 8.8 21.8 12s0 3.6-.07 4.85c-.05 1.17-.25 1.8-.42 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.17-1.06.37-2.23.42-1.25.07-1.65.07-4.85.07s-3.6 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.42a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.17-.42-.37-1.06-.42-2.23C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.85c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1.06-.37 2.23-.42C8.4 2.2 8.8 2.2 12 2.2m0 2.15c-3.14 0-3.5.01-4.74.07-1.14.05-1.76.24-2.17.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.41-.35 1.03-.4 2.17-.06 1.24-.07 1.6-.07 4.78s.01 3.54.07 4.78c.05 1.14.24 1.76.4 2.17.21.55.47.94.88 1.35.41.41.8.67 1.35.88.41.16 1.03.35 2.17.4 1.24.06 1.6.07 4.74.07s3.5-.01 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.41.35-1.03.4-2.17.06-1.24.07-1.6.07-4.78s-.01-3.54-.07-4.78c-.05-1.14-.24-1.76-.4-2.17a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.88c-.41-.16-1.03-.35-2.17-.4-1.24-.06-1.6-.07-4.74-.07m0 3.65a5.99 5.99 0 1 1 0 11.98 5.99 5.99 0 0 1 0-11.98m0 2.15a3.84 3.84 0 1 0 0 7.68 3.84 3.84 0 0 0 0-7.68m6.24-3.87a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8",
    whatsapp: "M12.04 2.2a9.7 9.7 0 0 0-8.3 14.7L2.2 22l5.25-1.37A9.7 9.7 0 1 0 12.04 2.2m0 1.77a7.93 7.93 0 1 1-4.03 14.76l-.29-.17-3.1.81.83-3.03-.19-.3A7.93 7.93 0 0 1 12.04 3.97m-3.6 4.1c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.76 2.8 4.32 3.8 2.13.84 2.56.67 3.02.63.46-.04 1.5-.61 1.71-1.2.21-.6.21-1.1.15-1.2-.06-.11-.23-.17-.48-.29-.25-.13-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.12-.17.25-.65.82-.8.99-.14.17-.29.19-.54.06-.25-.12-1.07-.39-2.04-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.38.11-.5.11-.11.25-.29.38-.44.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.36-.77-1.86-.2-.49-.4-.42-.55-.43z",
  };

  return `
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${jalur[nama] ?? ""}"/></svg>`;
}

/* ---------- teks ---------- */

/** Satu-satunya markup yang boleh ada di dalam kopi: *ini* jadi sorotan emas. */
function judul(nilai) {
  return teks(nilai).replace(/\*([^*]+)\*/g, (_, isi) => `<span class="ck-emas">${isi}</span>`);
}

/** Di kartu masalah sorotannya tebal putih, bukan emas. */
function tebal(nilai) {
  return teks(nilai).replace(/\*([^*]+)\*/g, (_, isi) => `<b>${isi}</b>`);
}

/* ---------- dipakai halaman Produk ---------- */

export {
  nav as landingNavMarkup,
  footer as landingFooterMarkup,
  pricing as landingPricingSectionMarkup,
  judul as judulMarkup,
  ikonSosial as ikonSosialMarkup,
  teks as teksAman,
};

function teks(nilai) {
  return String(nilai ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
