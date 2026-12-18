import { brandConfig } from "../../../theme/brandConfig.js";
import { getAsset } from "../../../theme/assetRegistry.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { currentHost, hostForRole } from "../../../core/roleHosts.js";
import { DEFAULT_SHOWROOM_HEADER_COLOR, headerColorText, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";
import { carlynkLoginPoster, silhouetteCarVideo } from "../../../ui/composites/backgroundVideo.js";
import { createLoginPhoneScene } from "./loginPhoneScene.js";
import { desktopRules, matchesDesktopLayout, watchLayout } from "../../../layout/mobileFrame.js";

const STYLE_ID = "pbauth_style";

/**
 * Tata letak semua halaman login: panel bergambar di kiri (merek) dan
 * formulir di kanan. Di bawah 1024px panel kiri hilang dan halaman hanya
 * berisi kartu login selebar layar.
 *
 * @param {object} options
 * @param {string} options.id id elemen terluar (dipakai skrip uji).
 * @param {?{loading?: boolean, logoUrl?: string, name?: string, headerColor?: string}} options.brand
 *   null = merek Carlynk. Isi = showroom asal pembeli (warna dan logo header
 *   showroom itu, lihat layout/buyerLoginBranding.js). loading = data
 *   showroom masih diambil: logo ditahan supaya tidak berganti di depan mata.
 * @param {?{label: string, onClick: Function, id?: string}} options.back tautan kembali di atas formulir.
 * @param {Node[]} options.content isi formulir (judul, form, pesan).
 * @param {boolean} options.enter animasi masuk; hanya untuk gambar pertama,
 *   bukan setiap kali halaman digambar ulang (mis. saat "Memproses...").
 *
 * Semua login (juga login pembeli dari showroom) memakai poster Carlynk
 * sebagai latar panel kiri, dengan adegan ponsel dan mobil melayang di sisi
 * kanannya. Alamat dengan ?r=1 (mis. /login/seller?r=1) memakai video mobil
 * siluet; lihat wantsLoginPoster().
 */
export function AuthSplitLayout({ id = "", brand = null, back = null, content = [], enter = false } = {}) {
  ensureAuthStyle();
  const look = brandLook(brand);

  const root = document.createElement("div");
  if (id) {
    root.id = id;
  }
  root.className = enter ? "pbauth is-enter" : "pbauth";
  root.dataset.brand = look.kind;
  if (look.kind !== "app") {
    root.style.setProperty("--pbauth-c", look.color);
    root.style.setProperty("--pbauth-on-c", look.fg);
  }

  root.append(artPanel(look), formPanel(look, back, content));
  return root;
}

/** Judul dan kalimat pembuka di atas formulir. */
// hidden: judul tetap ada untuk pembaca layar, tetapi tidak tampil. Form
// login cukup logo dan kolomnya; teks "Login ..." dan sapaan dibuang.
export function authHeading({ id = "", title, subtitle = "", hidden = false }) {
  const header = document.createElement("header");
  header.className = hidden ? "pbauth-head is-hidden" : "pbauth-head";
  const heading = element("h1", "pbauth-title", title);
  if (id) {
    heading.id = id;
  }
  header.append(heading);
  if (subtitle) {
    header.append(element("p", "pbauth-sub", subtitle));
  }
  return header;
}

/**
 * Kolom isian dengan ikon di kiri. Kolom password mendapat tombol mata untuk
 * menampilkan isinya. Pesan penolakan dari server tampil tepat di bawahnya.
 */
export function authField({ id, name, label, type = "text", icon = "user", placeholder = "", value = "", error = "", autocomplete = "" }) {
  const wrap = document.createElement("div");
  wrap.className = "pbauth-field";

  const labelNode = element("label", "pbauth-label", label);
  labelNode.htmlFor = id;

  const box = document.createElement("div");
  box.className = "pbauth-input";

  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.type = type;
  input.required = true;
  input.placeholder = placeholder;
  input.value = value;
  if (autocomplete) {
    input.autocomplete = autocomplete;
  }
  if (type === "email") {
    input.inputMode = "email";
    input.spellcheck = false;
  }

  const iconNode = createIcon(icon, { className: "pbauth-input-icon" });
  iconNode.setAttribute("aria-hidden", "true");
  box.append(iconNode, input);

  if (type === "password") {
    box.classList.add("has-toggle");
    box.append(passwordToggle(input));
  }

  wrap.append(labelNode, box);

  if (error) {
    const message = element("p", "pbauth-field-error", error);
    message.id = `${id}_error`;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", message.id);
    wrap.append(message);
  }

  return wrap;
}

/** Tombol utama formulir: label di tengah, panah di kanan. */
export function authSubmitButton({ id, label, busy = false, type = "submit", onClick = null }) {
  const button = document.createElement("button");
  button.type = type;
  if (id) {
    button.id = id;
  }
  button.className = "pbauth-submit";
  button.disabled = busy;
  if (busy) {
    button.setAttribute("aria-busy", "true");
  }
  button.append(element("span", "", label));
  if (!busy) {
    const arrow = createIcon("arrowRight", { className: "pbauth-submit-arrow" });
    arrow.setAttribute("aria-hidden", "true");
    button.append(arrow);
  }
  if (onClick) {
    button.addEventListener("click", onClick);
  }
  return button;
}

/** Tombol kedua (bergaris), mis. "Login sebagai Marketing". */
export function authSecondaryButton({ id = "", label, onClick, leading = null }) {
  const button = document.createElement("button");
  button.type = "button";
  if (id) {
    button.id = id;
  }
  button.className = "pbauth-alt";
  if (leading) {
    button.append(leading);
  }
  button.append(element("span", "", label));
  button.addEventListener("click", onClick);
  return button;
}

/** Garis pemisah "atau" di antara dua cara masuk. */
export function authDivider(text = "atau") {
  const divider = element("p", "pbauth-or", text);
  divider.setAttribute("role", "separator");
  return divider;
}

/** Kotak pesan: "error" atau "info". */
export function authMessage(message, type = "info", id = "") {
  const box = element("p", `pbauth-msg is-${type === "error" ? "error" : "info"}`, message);
  if (id) {
    box.id = id;
  }
  if (type === "error") {
    box.setAttribute("role", "alert");
  }
  return box;
}

function brandLook(brand) {
  const appLogo = getAsset(brandConfig.uploadedLogoUrl);
  if (!brand) {
    return { kind: "app", logo: appLogo, name: brandConfig.appName, tagline: brandConfig.appTagline };
  }

  const color = normalizeHeaderColor(brand.headerColor) || DEFAULT_SHOWROOM_HEADER_COLOR;
  return {
    kind: brand.loading ? "loading" : "showroom",
    color,
    fg: headerColorText(color),
    logo: brand.loading ? "" : String(brand.logoUrl ?? "").trim(),
    name: brand.loading ? "" : String(brand.name ?? "").trim(),
    tagline: "",
  };
}

function artPanel(look) {
  const art = document.createElement("div");
  art.className = "pbauth-art";
  art.setAttribute("aria-hidden", "true");
  art.innerHTML = ART_SVG;
  const photo = wantsLoginPoster() ? artPhoto() : null;
  const video = photo ? null : artVideo();
  if (photo) {
    // Di depan SVG: selama poster tampil, SVG dan logo disembunyikan; kalau
    // poster gagal dimuat keduanya tampil lagi (lihat ensureAuthStyle).
    // photo = panggung poster + adegan ponsel (createArtPhoto).
    art.classList.add("has-photo");
    art.prepend(photo);
  } else if (video) {
    art.classList.add("has-video");
    art.append(video, element("div", "pbauth-art-shade", ""));
  }

  const mark = document.createElement("div");
  mark.className = "pbauth-art-brand";
  if (look.logo) {
    const image = document.createElement("img");
    image.src = look.logo;
    image.alt = "";
    image.className = "pbauth-art-logo";
    mark.append(image);
  } else if (look.name) {
    mark.append(element("p", "pbauth-art-name", look.name));
  }
  if (look.tagline) {
    mark.append(element("p", "pbauth-art-tagline", look.tagline));
  }
  art.append(mark);
  return art;
}

/**
 * Latar panel kiri: poster Carlynk untuk semua login, termasuk login pembeli
 * dari showroom (diminta 2026-12-18: sama persis dengan Carlynk; logo
 * showroom tetap di atas formulir). Alamat dengan ?r=1 memakai video mobil
 * siluet, di login pembeli dari showroom dengan warna showroom itu. Kalau
 * poster gagal dimuat, latar gambar dan logo panel (Carlynk atau showroom)
 * tampil lagi.
 */
function wantsLoginPoster() {
  return new URLSearchParams(window.location.search).get("r") !== "1";
}

/**
 * Poster di panel kiri, di atas "panggung" seukuran gambar posternya:
 * adegan ponsel dan mobil melayang (loginPhoneScene.js) diletakkan di
 * bagian kanan poster yang kosong, dalam koordinat posternya, jadi tetap
 * sejajar dengan tulisan poster berapa pun ukuran panelnya.
 *
 * Sama seperti videonya: satu elemen dipakai bersama setiap gambar ulang
 * (tidak berkedip, animasi tidak mulai dari awal saat "Memproses..."), dan
 * sumbernya baru dipasang saat panel kiri tampil (mulai 1024px), jadi HP
 * tidak mengunduhnya.
 */
let sharedArtPhoto = null;

function artPhoto() {
  sharedArtPhoto ??= createArtPhoto();
  return sharedArtPhoto;
}

function createArtPhoto() {
  const { src, srcset } = carlynkLoginPoster();
  const stage = document.createElement("div");
  stage.className = "pbauth-art-stage";
  const image = document.createElement("img");
  image.className = "pbauth-art-photo";
  image.alt = "";
  image.decoding = "async";
  image.setAttribute("fetchpriority", "high");
  image.addEventListener("load", () => stage.classList.add("is-ready"), { once: true });
  image.addEventListener("error", () => stage.classList.add("is-error"), { once: true });
  const scene = createLoginPhoneScene();
  stage.append(image, scene.element);

  const attach = () => {
    // Lebar panel kiri: layar dikurangi kolom formulir (clamp 25-32rem).
    image.sizes = "calc(100vw - 32rem)";
    image.srcset = srcset;
    image.src = src;
    scene.attach();
  };
  whenArtPanelShows(attach);
  return stage;
}

/**
 * Video mobil siluet di panel kiri, di atas gambar SVG-nya.
 *
 * - Satu elemen dipakai bersama semua halaman login dan setiap gambar ulang,
 *   jadi videonya tidak mulai dari awal saat formulir digambar ulang (mis.
 *   saat "Memproses..." atau pesan salah password).
 * - Sumbernya baru dipasang saat panel kiri tampil (mulai 1024px), jadi HP
 *   tidak mengunduhnya. Selama belum dipasang, atau kalau gagal dimuat,
 *   video disembunyikan dan gambar SVG yang tampil.
 * - Dengan "kurangi gerakan" tidak ada video; panel tetap memakai SVG-nya.
 */
let sharedArtVideo = null;
const ART_VIDEO_QUERY = "(min-width: 1024px)";

/**
 * Menjalankan attach sekali, begitu panel kiri tampil: layar mulai 1024px
 * dan bukan login pembeli, yang memakai kolom HP (layout/mobileFrame.js).
 */
function whenArtPanelShows(attach) {
  if (typeof window.matchMedia !== "function" || matchesDesktopLayout(ART_VIDEO_QUERY)) {
    attach();
    return;
  }
  const stop = watchLayout(ART_VIDEO_QUERY, () => {
    if (matchesDesktopLayout(ART_VIDEO_QUERY)) {
      stop();
      attach();
    }
  });
}

function artVideo() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return null;
  }
  sharedArtVideo ??= createArtVideo();
  const video = sharedArtVideo;
  // Elemen yang dipindah ke panel baru bisa terhenti: putar lagi setelah
  // panelnya terpasang di halaman.
  window.requestAnimationFrame(() => {
    if (video.isConnected && video.classList.contains("is-ready")) {
      video.play?.().catch(() => {});
    }
  });
  return video;
}

function createArtVideo() {
  const { src, poster } = silhouetteCarVideo();
  const video = document.createElement("video");
  video.className = "pbauth-art-video";
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.preload = "none";
  video.tabIndex = -1;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("aria-hidden", "true");

  const ready = () => {
    video.classList.add("is-ready");
    if (video.isConnected) {
      video.play?.().catch(() => {});
    }
  };
  video.addEventListener("loadeddata", ready);
  video.addEventListener("canplay", ready);
  video.addEventListener("error", () => video.classList.add("is-error"));

  const attach = () => {
    video.poster = poster;
    video.src = src;
    video.load();
  };
  whenArtPanelShows(attach);
  return video;
}

function formPanel(look, back, content) {
  const panel = document.createElement("div");
  panel.className = "pbauth-panel";

  const inner = document.createElement("div");
  inner.className = "pbauth-inner";

  if (back?.onClick) {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "pbauth-back";
    if (back.id) {
      link.id = back.id;
    }
    const arrow = createIcon("arrowLeft", { className: "pbauth-back-icon" });
    arrow.setAttribute("aria-hidden", "true");
    link.append(arrow, element("span", "", back.label || "Kembali"));
    link.addEventListener("click", () => back.onClick());
    inner.append(link);
  }

  inner.append(formLogo(look), ...content.filter(Boolean), footerLinks());
  panel.append(inner);
  return panel;
}

/**
 * Logo di atas formulir. Logo Carlynk tampil apa adanya. Logo showroom dibuat
 * untuk warna header showroom itu (sering putih), jadi diberi alas warna itu.
 */
function formLogo(look) {
  const wrap = document.createElement("div");
  if (look.kind === "loading") {
    wrap.className = "pbauth-logo is-placeholder";
    return wrap;
  }

  wrap.className = look.kind === "app" ? "pbauth-logo" : "pbauth-logo is-chip";
  if (look.logo) {
    const image = document.createElement("img");
    image.src = look.logo;
    image.alt = look.kind === "app" ? look.name : "Logo showroom";
    if (look.kind !== "app") {
      image.dataset.brandLogo = "showroom";
    }
    // Gambar gagal dimuat: tampilkan namanya saja.
    image.addEventListener("error", () => {
      image.replaceWith(element("span", "pbauth-logo-name", look.name || brandConfig.appName));
    }, { once: true });
    wrap.append(image);
  } else {
    wrap.append(element("span", "pbauth-logo-name", look.name || brandConfig.appName));
  }
  return wrap;
}

/**
 * Tautan dokumen hukum. Halamannya ada di domain utama; dari host peran
 * (showroom., admin., marketing.) atau domain showroom tautannya pindah ke
 * sana, karena host itu tidak melayani halaman publik.
 */
function footerLinks() {
  const footer = document.createElement("footer");
  footer.className = "pbauth-foot";
  footer.append(
    legalLink("/kebijakan-privasi", "Kebijakan Privasi"),
    legalLink("/syarat-ketentuan", "Syarat & Ketentuan"),
  );
  return footer;
}

function legalLink(path, label) {
  const link = document.createElement("a");
  const defaultHost = hostForRole("default");
  link.href = defaultHost && defaultHost !== currentHost()
    ? `${window.location.protocol}//${defaultHost}${path}`
    : path;
  link.textContent = label;
  return link;
}

function passwordToggle(input) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pbauth-eye";
  const sync = () => {
    const shown = input.type === "text";
    button.setAttribute("aria-label", shown ? "Sembunyikan password" : "Tampilkan password");
    button.setAttribute("aria-pressed", shown ? "true" : "false");
    button.replaceChildren(createIcon(shown ? "eyeSlash" : "eye"));
  };
  button.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    sync();
    input.focus();
  });
  sync();
  return button;
}

function element(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}

/*
 * Gambar latar panel kiri: gradasi warna merek, pola titik halus, dua pita
 * melengkung di sudut, dan jalan dengan marka putus-putus -- jalur yang
 * dilalui mobil. Warnanya dari variabel CSS (lihat ensureAuthStyle), jadi
 * gambar yang sama dipakai Carlynk dan showroom mana pun.
 */
const ART_SVG = `
<svg class="pbauth-art-bg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
  <defs>
    <linearGradient id="pbauth_base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style="stop-color: var(--pbauth-b1)" />
      <stop offset="0.55" style="stop-color: var(--pbauth-b2)" />
      <stop offset="1" style="stop-color: var(--pbauth-b3)" />
    </linearGradient>
    <radialGradient id="pbauth_glow" cx="0.46" cy="0.5" r="0.46">
      <stop offset="0" style="stop-color: var(--pbauth-glow); stop-opacity: 0.6" />
      <stop offset="1" style="stop-color: var(--pbauth-glow); stop-opacity: 0" />
    </radialGradient>
    <linearGradient id="pbauth_ribbon_a" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" style="stop-color: var(--pbauth-r3)" />
      <stop offset="0.45" style="stop-color: var(--pbauth-r2)" />
      <stop offset="1" style="stop-color: var(--pbauth-r1)" />
    </linearGradient>
    <linearGradient id="pbauth_ribbon_b" x1="1" y1="1" x2="0" y2="0.4">
      <stop offset="0" style="stop-color: var(--pbauth-r3)" />
      <stop offset="0.5" style="stop-color: var(--pbauth-r2)" />
      <stop offset="1" style="stop-color: var(--pbauth-r1)" />
    </linearGradient>
    <pattern id="pbauth_dots" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.3" fill="#ffffff" fill-opacity="0.09" />
    </pattern>
    <filter id="pbauth_shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000000" flood-opacity="0.32" />
    </filter>
  </defs>
  <rect width="1000" height="1000" fill="url(#pbauth_base)" />
  <rect width="1000" height="1000" fill="url(#pbauth_dots)" />
  <rect width="1000" height="1000" fill="url(#pbauth_glow)" />

  <g class="pbauth-road">
    <path d="M-80 842 C 170 760 340 912 570 828 S 900 650 1090 712" fill="none" style="stroke: var(--pbauth-road)" stroke-opacity="0.42" stroke-width="104" stroke-linecap="round" />
    <path d="M-80 842 C 170 760 340 912 570 828 S 900 650 1090 712" fill="none" style="stroke: var(--pbauth-r1)" stroke-opacity="0.6" stroke-width="4" stroke-dasharray="30 26" stroke-linecap="round" />
  </g>

  <g filter="url(#pbauth_shadow)">
    <path d="M0 0 H620 C 540 62 498 150 414 204 C 312 268 200 246 116 328 C 74 368 40 418 0 462 Z" fill="url(#pbauth_ribbon_a)" />
    <path d="M1000 1000 H470 C 560 950 610 862 694 806 C 798 738 906 770 962 696 C 980 672 992 648 1000 624 Z" fill="url(#pbauth_ribbon_b)" />
  </g>
  <path d="M0 0 H470 C 404 58 366 118 296 160 C 214 208 122 204 42 274 C 26 288 12 302 0 316 Z" style="fill: var(--pbauth-r1)" fill-opacity="0.38" />
  <path d="M1000 1000 H640 C 700 960 734 902 790 864 C 860 816 936 830 976 776 C 988 760 996 744 1000 730 Z" style="fill: var(--pbauth-r1)" fill-opacity="0.32" />
  <path d="M620 0 C 540 62 498 150 414 204 C 312 268 200 246 116 328 C 74 368 40 418 0 462" fill="none" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2" />
  <path d="M470 1000 C 560 950 610 862 694 806 C 798 738 906 770 962 696 C 980 672 992 648 1000 624" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" />
</svg>`;

function ensureAuthStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pbauth {
      /* Carlynk: hijau tua logo (#006069) dengan pita emas warna aksen merek. */
      --pbauth-accent: #006069;
      --pbauth-on-accent: #ffffff;
      --pbauth-b1: #002f35;
      --pbauth-b2: #005861;
      --pbauth-b3: #003c43;
      --pbauth-glow: #138c95;
      --pbauth-r1: #f7dfb4;
      --pbauth-r2: #eab676;
      --pbauth-r3: #b3803f;
      --pbauth-road: #00161a;
      --pbauth-ink: #11201f;
      --pbauth-muted: #5a6a6b;
      --pbauth-line: #dbe3e4;
      display: grid; min-height: 100vh; min-height: 100dvh; background: #ffffff; color: var(--pbauth-ink);
    }
    /* Showroom asal pembeli: warna header showroom itu, pita putih tembus. */
    .pbauth[data-brand="showroom"], .pbauth[data-brand="loading"] {
      --pbauth-accent: var(--pbauth-c);
      --pbauth-on-accent: var(--pbauth-on-c);
      --pbauth-b1: color-mix(in srgb, var(--pbauth-c) 62%, #000000);
      --pbauth-b2: var(--pbauth-c);
      --pbauth-b3: color-mix(in srgb, var(--pbauth-c) 55%, #000000);
      --pbauth-glow: color-mix(in srgb, var(--pbauth-c) 55%, #ffffff);
      --pbauth-r1: rgba(255, 255, 255, 0.62);
      --pbauth-r2: rgba(255, 255, 255, 0.3);
      --pbauth-r3: rgba(255, 255, 255, 0.12);
      --pbauth-road: #000000;
    }

    .pbauth-art { display: none; }
    .pbauth-art-bg { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
    .pbauth-art-brand { display: grid; justify-items: center; gap: 1.25rem; width: min(72%, 30rem); text-align: center; }
    .pbauth-art-logo { display: block; width: 100%; max-height: 11rem; object-fit: contain; filter: drop-shadow(0 10px 28px rgba(0, 0, 0, 0.28)); }
    /* Logo Carlynk berwarna hijau tua: diputihkan di atas latar gelap.
       Logo showroom sudah dibuat untuk warna headernya, jadi apa adanya. */
    /* Logo showroom yang berlatar penuh (tidak transparan) tidak tampil
       sebagai kotak bersudut tajam. */
    .pbauth[data-brand="showroom"] .pbauth-art-logo { border-radius: 1rem; }
    .pbauth-logo.is-chip img { border-radius: 0.375rem; }
    .pbauth[data-brand="app"] .pbauth-art-logo { filter: brightness(0) invert(1) drop-shadow(0 10px 28px rgba(0, 0, 0, 0.28)); }
    .pbauth-art-name { color: var(--pbauth-on-c, #ffffff); font-size: clamp(2rem, 3.4vw, 3.25rem); line-height: 1.1; font-weight: 800; letter-spacing: -0.02em; overflow-wrap: anywhere; }
    .pbauth-art-tagline { color: #e9d3ad; font-size: 1.125rem; line-height: 1.5; font-weight: 500; letter-spacing: 0.01em; }

    /* Video mobil siluet (artVideo): latar gelap studio menutupi SVG. Di
       atasnya lapisan hitam rata yang menggelapkan seluruh video, ditambah
       bayangan di bagian atas supaya logo terbaca. Belum dipasang atau gagal
       dimuat = video dan lapisannya hilang, SVG tampil lagi. */
    .pbauth-art-video {
      position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%;
      object-fit: cover; object-position: 58% center; background: #04080a;
    }
    .pbauth-art-shade { position: absolute; inset: 0; z-index: -1; pointer-events: none;
      background: linear-gradient(rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.42)), linear-gradient(180deg, rgba(0, 10, 12, 0.66) 0%, rgba(0, 10, 12, 0.22) 38%, rgba(0, 0, 0, 0) 58%, rgba(0, 0, 0, 0.32) 100%);
    }
    /* Showroom asal pembeli: bayangan atasnya memakai warna header showroom. */
    .pbauth[data-brand="showroom"] .pbauth-art-shade, .pbauth[data-brand="loading"] .pbauth-art-shade {
      background: linear-gradient(rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.42)), linear-gradient(180deg, color-mix(in srgb, var(--pbauth-c) 80%, transparent) 0%, color-mix(in srgb, var(--pbauth-c) 32%, transparent) 38%, rgba(0, 0, 0, 0) 60%, rgba(0, 0, 0, 0.32) 100%);
    }
    .pbauth-art-video:not([src]), .pbauth-art-video.is-error,
    .pbauth-art-video:not([src]) + .pbauth-art-shade, .pbauth-art-video.is-error + .pbauth-art-shade { display: none; }

    /* Poster Carlynk (artPhoto; ?r=1 = video): logo dan tulisan sudah ada di
       gambarnya, jadi milik panel disembunyikan. Latar panel = warna tepi
       tepi atas dan bawah poster dari kiri ke kanan (gelap di kiri, paling
       terang di dua pertiga lebarnya), jadi selama dimuat dan di sisa ruang
       saat poster dikecilkan tidak terlihat sambungan.

       Panggung (.pbauth-art-stage) = kotak poster yang tampil: selebar
       cover (menutupi panel, sisanya terpotong rata di tengah), atau utuh
       selebar panel saat panel lebih tinggi daripada lebarnya, supaya
       tulisannya tidak terpotong di sisi. Adegan ponsel di kanan poster
       yang kosong: kiri 53%, lebar 44%, tengahnya sejajar tengah tulisan.
       Saat cover memotong sisi poster (panel sedikit lebih lebar daripada
       tinggi), adegannya dikecilkan supaya ujung kanannya tetap 3cqw di
       dalam panel: tepi kanan panel di panggung = 50% + 50cqw. */
    .pbauth-art.has-photo { background: linear-gradient(90deg, #00444a 0%, #004c52 25%, #00565c 50%, #00585f 67%, #005258 100%); }
    .pbauth-art.has-photo .pbauth-art-bg, .pbauth-art.has-photo .pbauth-art-brand { display: none; }
    .pbauth-art-stage {
      position: absolute; left: 50%; top: 50%; z-index: -1; width: max(100cqw, 125cqh); aspect-ratio: 4050 / 3240;
      transform: translate(-50%, -50%); opacity: 0;
    }
    .pbauth-art-stage.is-ready { opacity: 1; }
    .pbauth-art-stage.is-error { display: none; }
    .pbauth-art-photo { display: block; width: 100%; height: 100%; }
    .pbauth-art-stage .pbauth-scene { position: absolute; left: 53%; top: 50.5%; width: min(44%, calc(47cqw - 3%)); translate: 0 -50%; }
    .pbauth-art.has-photo .pbauth-art-stage.is-error ~ .pbauth-art-bg { display: block; }
    .pbauth-art.has-photo .pbauth-art-stage.is-error ~ .pbauth-art-brand { display: grid; }
    @media (prefers-reduced-motion: no-preference) {
      .pbauth-art-stage { transition: opacity 0.35s ease; }
    }

    .pbauth-panel {
      display: grid; align-items: center; justify-items: center; min-width: 0;
      padding: max(1.5rem, env(safe-area-inset-top)) 1.25rem max(1.5rem, env(safe-area-inset-bottom));
    }
    .pbauth-inner { display: grid; gap: 1.375rem; width: 100%; max-width: 27.5rem; min-width: 0; }
    .pbauth-back {
      justify-self: start; display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.5rem; margin: -0.5rem 0 -0.25rem -0.5rem;
      padding: 0 0.5rem; border: 0; border-radius: 0.625rem; background: none; color: var(--pbauth-muted);
      font: inherit; font-size: 0.8125rem; font-weight: 500; cursor: pointer;
    }
    .pbauth-back:hover { color: var(--pbauth-ink); background: #f0f4f4; }
    .pbauth-back-icon { font-size: 0.75rem; }

    .pbauth-logo { justify-self: center; display: flex; align-items: center; justify-content: center; min-height: 2.75rem; }
    .pbauth-logo img { display: block; height: 2.75rem; width: auto; max-width: 15rem; object-fit: contain; }
    .pbauth-logo.is-chip { padding: 0.625rem 1rem; border-radius: 0.875rem; background: var(--pbauth-c); color: var(--pbauth-on-c); }
    .pbauth-logo.is-chip img { height: 2.25rem; max-width: 13rem; }
    .pbauth-logo.is-placeholder { width: 10rem; border-radius: 0.875rem; background: #eef2f2; }
    .pbauth-logo-name { font-size: 1.25rem; font-weight: 800; letter-spacing: -0.01em; color: inherit; }
    .pbauth-logo:not(.is-chip) .pbauth-logo-name { color: var(--pbauth-accent); }

    .pbauth-head { display: grid; gap: 0.5rem; text-align: center; }
    .pbauth-head.is-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
    .pbauth-title { font-size: 1.75rem; line-height: 1.15; font-weight: 800; letter-spacing: -0.025em; color: var(--pbauth-ink); }
    .pbauth-sub { font-size: 0.9375rem; line-height: 1.55; font-weight: 400; color: var(--pbauth-muted); }

    .pbauth-form { display: grid; gap: 1.125rem; min-width: 0; }
    .pbauth-actions { display: grid; gap: 0.875rem; min-width: 0; }
    .pbauth-field { display: grid; gap: 0.5rem; min-width: 0; }
    .pbauth-label { font-size: 0.875rem; line-height: 1.3; font-weight: 600; color: var(--pbauth-ink); }
    .pbauth-input { position: relative; min-width: 0; }
    .pbauth-input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #8b9a9b; font-size: 0.9375rem; pointer-events: none; }
    .pbauth-input input {
      width: 100%; min-width: 0; min-height: 3.25rem; padding: 0 1rem 0 2.875rem; border: 1px solid var(--pbauth-line); border-radius: 0.75rem;
      background: #ffffff; color: var(--pbauth-ink); font: inherit; font-size: 0.9375rem; font-weight: 500; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .pbauth-input.has-toggle input { padding-right: 3.25rem; }
    .pbauth-input.no-icon input { padding-left: 1rem; }
    .pbauth-input input:read-only { background: #f4f7f7; color: var(--pbauth-muted); }
    .pbauth-input input::placeholder { color: #98a5a6; font-weight: 400; }
    .pbauth-input input:hover { border-color: #c5d0d1; }
    .pbauth-input input:focus { border-color: var(--pbauth-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pbauth-accent) 15%, transparent); }
    .pbauth-input input[aria-invalid="true"] { border-color: #c93b3b; }
    .pbauth-input input[aria-invalid="true"]:focus { box-shadow: 0 0 0 4px rgba(201, 59, 59, 0.14); }
    .pbauth-eye {
      position: absolute; right: 0.375rem; top: 50%; transform: translateY(-50%); display: grid; place-items: center;
      width: 2.5rem; height: 2.5rem; border: 0; border-radius: 0.625rem; background: none; color: #667677; cursor: pointer;
    }
    .pbauth-eye:hover { background: #f0f4f4; color: var(--pbauth-ink); }
    .pbauth-field-error { font-size: 0.8125rem; line-height: 1.4; font-weight: 500; color: #b42318; }

    .pbauth-submit, .pbauth-alt {
      position: relative; display: flex; align-items: center; justify-content: center; gap: 0.75rem; width: 100%; min-height: 3.25rem;
      padding: 0 3rem; border-radius: 0.75rem; font: inherit; font-size: 0.9375rem; font-weight: 700; cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
    }
    .pbauth-submit {
      margin-top: 0.25rem; border: 0; background: var(--pbauth-accent); color: var(--pbauth-on-accent);
      box-shadow: 0 12px 24px -14px color-mix(in srgb, var(--pbauth-accent) 80%, #000000);
    }
    .pbauth-submit:hover { background: color-mix(in srgb, var(--pbauth-accent) 86%, #000000); }
    .pbauth-submit:active { transform: translateY(1px); }
    .pbauth-submit:disabled { cursor: wait; opacity: 0.78; }
    .pbauth-submit-arrow { position: absolute; right: 1.25rem; top: 50%; transform: translateY(-50%); font-size: 0.875rem; }
    .pbauth-alt { border: 1px solid var(--pbauth-line); background: #ffffff; color: var(--pbauth-ink); font-weight: 600; }
    .pbauth-alt:hover { border-color: #c5d0d1; background: #f7f9f9; }
    .pbauth-alt:disabled { cursor: wait; opacity: 0.7; }
    /* Login Google = cara masuk utama pembeli: tombol putih yang lebih tegas.
       Tombol kedua di bawahnya (mis. Marketing) dibuat lebih tenang. */
    .pbauth-alt.is-google { border-color: #c9d4d5; font-weight: 700; box-shadow: 0 8px 18px -12px rgba(15, 35, 38, 0.45); }
    .pbauth-alt.is-quiet { border-color: transparent; background: #eef3f3; color: #2a3a3b; }
    .pbauth-alt.is-quiet:hover { border-color: transparent; background: #e4ebeb; }
    .pbauth-submit:focus-visible, .pbauth-alt:focus-visible, .pbauth-eye:focus-visible, .pbauth-back:focus-visible, .pbauth-foot a:focus-visible {
      outline: 2px solid var(--pbauth-accent); outline-offset: 2px;
    }
    .pbauth-google {
      display: grid; place-items: center; width: 1.5rem; height: 1.5rem; font-size: 1.375rem; font-weight: 900; line-height: 1;
      background: conic-gradient(from -45deg, #4285f4 0 25%, #34a853 0 50%, #fbbc05 0 75%, #ea4335 0 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }

    .pbauth-or { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 0.75rem; color: #8b9a9b; font-size: 0.8125rem; }
    .pbauth-or::before, .pbauth-or::after { content: ""; height: 1px; background: var(--pbauth-line); }
    .pbauth-msg { padding: 0.75rem 0.875rem; border-radius: 0.75rem; font-size: 0.8125rem; line-height: 1.5; font-weight: 500; }
    .pbauth-msg.is-error { border: 1px solid #f3c7c3; background: #fdeeec; color: #9a1f14; }
    .pbauth-msg.is-info { border: 1px solid #cfe3e5; background: #ecf5f6; color: #0b4d53; }
    .pbauth-session { display: grid; gap: 0.25rem; padding: 1rem; border: 1px solid var(--pbauth-line); border-radius: 0.875rem; background: #f8fafa; }
    .pbauth-session-eyebrow { font-size: 0.75rem; font-weight: 600; color: var(--pbauth-accent); }
    .pbauth-session-name { font-size: 1rem; font-weight: 700; overflow-wrap: anywhere; }
    .pbauth-session-text { font-size: 0.8125rem; line-height: 1.5; color: var(--pbauth-muted); }

    .pbauth-foot { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.25rem 1.25rem; padding-top: 0.5rem; font-size: 0.8125rem; }
    .pbauth-foot a { display: inline-flex; align-items: center; min-height: 2rem; color: var(--pbauth-muted); text-decoration: none; }
    .pbauth-foot a:hover { color: var(--pbauth-ink); text-decoration: underline; text-underline-offset: 3px; }

    ${desktopRules("(min-width: 640px)", `
      .pbauth-title { font-size: 2rem; }
    `)}
    /* Desktop: latar bergambar mengambil sebagian besar layar (sekitar dua
       pertiga), kartu login kolom ramping di kanan dengan bayangan halus di
       tepinya, seolah diletakkan di atas latar. */
    ${desktopRules("(min-width: 1024px)", `
      .pbauth { grid-template-columns: minmax(0, 1fr) clamp(25rem, 32vw, 32rem); background: #f4f7f7; }
      .pbauth-art {
        position: sticky; top: 0; display: grid; place-items: center; height: 100vh; height: 100dvh;
        overflow: hidden; isolation: isolate;
      }
      .pbauth-art-brand { width: min(60%, 34rem); }
      .pbauth-art.has-photo { container: pbauth-art / size; }
      /* Dengan video: logo naik ke bagian atas yang gelap dan sedikit lebih
         kecil, supaya mobilnya terlihat di tengah dan bawah. */
      .pbauth-art.has-video { align-content: start; padding-top: clamp(3rem, 10vh, 6.5rem); }
      .pbauth-art.has-video .pbauth-art-brand { width: min(46%, 26rem); gap: 0.875rem; }
      /* Tulisan dibagi rata per baris, supaya tidak tersisa satu kata
         sendirian di baris kedua yang membuatnya tampak tidak di tengah. */
      .pbauth-art.has-video .pbauth-art-tagline { text-wrap: balance; }
      .pbauth-panel {
        position: relative; z-index: 1; padding: 2.5rem clamp(1.75rem, 3vw, 3rem);
        background: #f4f7f7; box-shadow: -28px 0 56px -36px rgba(0, 20, 24, 0.55);
      }
      .pbauth-inner { max-width: 23rem; gap: 1.25rem; }
      .pbauth-title { font-size: 1.875rem; }
    `)}
    /* Panel lebih tinggi daripada lebarnya: poster utuh selebar panel di
       tengah, tepi atas dan bawahnya memudar ke warna latar panel supaya
       tidak tampak garis sambungan. */
    @container pbauth-art (max-aspect-ratio: 1 / 1) {
      .pbauth-art-stage { width: 100cqw; }
      .pbauth-art-photo {
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 10%, #000000 90%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000000 10%, #000000 90%, transparent 100%);
      }
    }
    @media (prefers-reduced-motion: no-preference) {
      .pbauth.is-enter .pbauth-inner { animation: pbauth-in 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
    }
    @keyframes pbauth-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  `;
  document.head.append(style);
}
