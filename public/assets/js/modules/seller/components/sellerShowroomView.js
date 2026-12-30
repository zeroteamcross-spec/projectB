import { Button } from "../../../ui/primitives/button.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { hostForRole } from "../../../core/roleHosts.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";
import { bankDisplayName } from "../../../utils/bankDisplayName.js";
import { SHOWROOM_SOCIAL_NETWORKS, showroomSocialLinks } from "../../../utils/showroomSocialLinks.js";
import { SHOWROOM_HEADER_COLOR_PRESETS, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";

const STYLE_ID = "slrs_showroom_style";

/**
 * Isi halaman "Showroom Saya": kartu utama showroom lalu kartu-kartu data.
 *
 * Hanya tampilan. Aksi Edit dan semua penyimpanan tetap di showroomPage.js.
 * Gayanya sama dengan "Profil Saya" (showroomProfileView.js) dan mengikuti
 * warna header showroom (--slr-header-*, lihat theme/showroomHeaderColor.js);
 * showroom yang belum memilih warna memakai biru bawaan.
 *
 * extraCards: kartu tambahan dari halaman (Domain Custom) yang ikut masuk
 * grid kartu data, supaya tata letaknya satu alur.
 */
export function SellerShowroomView({ showroom = null, onEdit = null, extraCards = [], bankOptions = [] } = {}) {
  ensureShowroomPageStyle();

  if (!showroom) {
    return emptyView(onEdit);
  }

  const view = document.createElement("section");
  view.id = "slrsr_view_section";
  view.className = "slrs-view";
  view.dataset.ds = "seller.showroom.view";

  if (showroom.is_active === false) {
    view.append(deactivatedNotice(showroom));
  }

  const grid = document.createElement("section");
  grid.id = "slrsr_detail_grid";
  grid.className = "slrs-grid";
  grid.append(contactCard(showroom), socialCard(showroom), bankCard(showroom, bankOptions), brandingCard(showroom), ...extraCards.filter(Boolean));

  view.append(heroCard(showroom, onEdit), grid);
  return view;
}

/** Judul halaman. "Home" membawa kembali ke dasbor showroom. */
export function ShowroomPageHeader({ onHome = null } = {}) {
  ensureShowroomPageStyle();

  const header = document.createElement("header");
  header.id = "slrsr_page_header";
  header.className = "slrs-head";

  const crumb = document.createElement("p");
  crumb.className = "slrs-crumb";
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrsr_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", () => onHome?.());
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", "seller.showroom", "Showroom Saya"));

  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", "seller.showroom", "Showroom Saya"),
  );
  return header;
}

/**
 * Kerangka kartu bagian (ikon, judul, catatan, isi). Dipakai juga oleh kartu
 * Domain Custom dan Cabang Showroom supaya semuanya satu gaya.
 */
export function ShowroomSectionCard({ id, icon, title, note = "", aside = null } = {}) {
  ensureShowroomPageStyle();

  const card = document.createElement("section");
  card.id = id;
  card.className = "slrs-card slrs-sec";

  const head = document.createElement("header");
  head.className = "slrs-sec-head";
  const tile = document.createElement("span");
  tile.className = "slrs-sec-icon";
  tile.append(createIcon(icon));
  const copy = document.createElement("div");
  copy.className = "slrs-sec-copy";
  copy.append(text("h2", "slrs-sec-title", title));
  if (note) {
    copy.append(text("p", "slrs-sec-note", note));
  }
  head.append(tile, copy);
  if (aside) {
    aside.classList.add("slrs-sec-aside");
    head.append(aside);
  }

  const body = document.createElement("div");
  body.className = "slrs-sec-body";

  card.append(head, body);
  return { card, body };
}

/** Label kecil berbentuk pil (status, jumlah cabang). tone: ok | warn | bad | info. */
export function ShowroomPill(label, tone = "info") {
  const pill = document.createElement("span");
  pill.className = `slrs-pill is-${tone}`;
  if (tone !== "info") {
    pill.append(text("span", "slrs-dot", ""));
  }
  pill.append(document.createTextNode(label));
  return pill;
}

function emptyView(onEdit) {
  const wrap = document.createElement("section");
  wrap.id = "slrsr_empty_section";
  wrap.className = "slrs-card slrs-empty";
  wrap.dataset.ds = "seller.showroom.view";

  const action = document.createElement("section");
  action.id = "slrsr_empty_actions_section";
  action.className = "slrs-empty-actions";
  const createButton = Button({ label: "Buat showroom", onClick: onEdit });
  createButton.id = "slrsr_create_showroom_button";
  createButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
  action.append(createButton);

  wrap.append(
    EmptyState({
      title: "Showroom belum tersedia",
      description: "Lengkapi profil showroom agar showroom bisa mengelola listing dan transaksi dengan jelas.",
    }),
    action,
  );
  return wrap;
}

function deactivatedNotice(showroom) {
  const warning = document.createElement("section");
  warning.id = "slrsr_deactivated_notice_section";
  warning.className = "slrs-alert";

  const icon = document.createElement("span");
  icon.className = "slrs-alert-icon";
  icon.append(createIcon("triangleWarning"));

  const copy = document.createElement("div");
  copy.className = "slrs-alert-copy";
  copy.append(text("p", "slrs-alert-title", "Showroom Anda dinonaktifkan admin"));
  if (showroom.deactivated_reason) {
    copy.append(text("p", "", `Alasan: ${showroom.deactivated_reason}`));
  }
  copy.append(text("p", "", "Halaman showroom publik dan katalog mobil Anda untuk sementara menampilkan halaman maintenance ke buyer. Hubungi admin untuk mengaktifkannya kembali."));

  warning.append(icon, copy);
  return warning;
}

function heroCard(showroom, onEdit) {
  const card = document.createElement("section");
  card.id = "slrsr_hero_section";
  card.className = "slrs-card";
  card.dataset.ds = "seller.showroom.hero";

  const cover = document.createElement("div");
  cover.className = "slrs-cover";

  const body = document.createElement("div");
  body.className = "slrs-hero";

  const identity = document.createElement("div");
  identity.className = "slrs-id";
  identity.append(text("h2", "slrs-name", showroom.name || "Showroom"));

  const publicUrl = showroomPublicUrl(showroom);
  if (publicUrl) {
    const link = document.createElement("a");
    link.id = "slrsr_public_url_link";
    link.className = "slrs-url";
    link.href = publicUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.append(createIcon("link"), text("span", "", publicUrl.replace(/^https?:\/\//, "")));
    identity.append(link, shareRow(showroom, publicUrl));
  }

  const badges = document.createElement("div");
  badges.className = "slrs-badges";
  badges.append(showroom.is_active === false ? ShowroomPill("Dinonaktifkan", "bad") : ShowroomPill("Aktif", "ok"));
  if (!showroom.phone_number) {
    badges.append(ShowroomPill("Kontak belum lengkap", "warn"));
  }
  identity.append(badges);

  const actions = document.createElement("div");
  actions.id = "slrsr_view_actions_section";
  actions.className = "slrs-actions";
  const editButton = Button({ label: "Edit Showroom", onClick: onEdit, designHook: "shared.button.primary" });
  editButton.id = "slrsr_edit_showroom_button";
  editButton.prepend(createIcon("edit", { className: "block h-4 w-4 leading-none" }));
  actions.append(editButton);

  // Tombolnya hanya muncul kalau slug-nya ada -- tanpa slug tidak ada
  // halaman publik untuk dituju.
  if (publicUrl) {
    const openButton = Button({
      label: "Lihat Halaman Showroom",
      variant: "ghost",
      onClick: () => window.open(publicUrl, "_blank", "noopener"),
      designHook: "shared.button.secondary",
    });
    openButton.id = "slrsr_open_public_page_button";
    openButton.classList.add("slrs-btn-quiet");
    openButton.prepend(createIcon("eye", { className: "block h-4 w-4 leading-none" }));
    actions.append(openButton);
  }

  body.append(logoTile(showroom), identity, actions);
  card.append(cover, body);
  return card;
}

/**
 * Salin link dan Bagikan ke WhatsApp, tepat di bawah alamat showroom: dua hal
 * yang paling sering dilakukan pemilik dengan link katalognya.
 */
function shareRow(showroom, publicUrl) {
  const row = document.createElement("div");
  row.id = "slrsr_share_section";
  row.className = "slrs-share";

  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.id = "slrsr_copy_public_url_button";
  copyButton.className = "slrs-share-btn";
  const copyLabel = text("span", "", "Salin link");
  copyButton.append(createIcon("link"), copyLabel);
  let resetTimer = 0;
  copyButton.addEventListener("click", async () => {
    const copied = await copyTextToClipboard(publicUrl);
    copyLabel.textContent = copied ? "Link tersalin" : "Gagal menyalin";
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      copyLabel.textContent = "Salin link";
    }, 2000);
  });

  const message = `Lihat katalog mobil ${showroom.name || "showroom kami"}: ${publicUrl}`;
  const whatsapp = document.createElement("a");
  whatsapp.id = "slrsr_share_whatsapp_link";
  whatsapp.className = "slrs-share-btn";
  whatsapp.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener";
  // Label pendek supaya muat di HP kecil; nama lengkapnya untuk pembaca layar.
  whatsapp.setAttribute("aria-label", "Bagikan ke WhatsApp");
  whatsapp.title = "Bagikan ke WhatsApp";
  whatsapp.append(createIcon("whatsapp"), text("span", "", "Bagikan ke WA"));

  // Status salin diumumkan ke pembaca layar tanpa memindahkan fokus.
  copyLabel.setAttribute("aria-live", "polite");
  row.append(copyButton, whatsapp);
  return row;
}

function logoTile(showroom) {
  const tile = document.createElement("div");
  tile.className = "slrs-logo";
  // Favicon sudah persegi, jadi paling pas di kotak ini; logo header (lebar)
  // dipakai kalau favicon belum diunggah.
  const src = imageUrl(showroom.icon_url || showroom.header_logo_url);
  if (src) {
    const image = document.createElement("img");
    image.src = src;
    image.alt = `Logo ${showroom.name || "showroom"}`;
    image.addEventListener("error", () => {
      image.remove();
      tile.append(createIcon("showroom"));
    }, { once: true });
    tile.append(image);
  } else {
    tile.append(createIcon("showroom"));
  }
  return tile;
}

function contactCard(showroom) {
  const { card, body } = ShowroomSectionCard({
    id: "slrsr_contact_card",
    icon: "location",
    title: "Kontak & Lokasi",
  });
  body.append(rows([
    ["Kota", showroom.city_name, "city_name"],
    ["Nomor telepon", phoneDisplay(showroom.phone_number), "phone_number", "slrs-num"],
    ["Alamat", showroom.address, "address"],
  ]));
  return card;
}

/** Sosial media yang tampil di kartu Info Showroom halaman pembeli. */
function socialCard(showroom) {
  const { card, body } = ShowroomSectionCard({
    id: "slrsr_social_card",
    icon: "shareNodes",
    title: "Sosial Media",
    note: "Tampil sebagai tombol di kartu Info Showroom halaman pembeli.",
  });
  const filled = new Map(showroomSocialLinks(showroom).map((item) => [item.key, item]));
  body.append(rows(SHOWROOM_SOCIAL_NETWORKS.map((network) => {
    const item = filled.get(network.key);
    let value = "";
    if (item) {
      const link = document.createElement("a");
      link.className = "slrs-social-link";
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.append(createIcon(network.icon, { className: "h-3.5 w-3.5 shrink-0" }), text("span", "", item.display));
      value = link;
    }
    return [network.label, value, network.field];
  })));
  return card;
}

function bankCard(showroom, bankOptions = []) {
  const { card, body } = ShowroomSectionCard({
    id: "slrsr_bank_card",
    icon: "bank",
    title: "Rekening Bank",
  });
  body.append(rows([
    ["Bank", bankDisplayName(showroom.bank_type, bankOptions), "bank_type"],
    ["Nomor rekening", showroom.bank_account_number, "bank_account_number", "slrs-num"],
    ["Atas nama rekening", showroom.bank_account_name, "bank_account_name"],
  ]));
  return card;
}

function brandingCard(showroom) {
  const { card, body } = ShowroomSectionCard({
    id: "slrsr_branding_card",
    icon: "image",
    title: "Branding Showroom",
    note: "Logo, warna, dan judul tab di halaman showroom Anda.",
  });

  const images = document.createElement("div");
  images.className = "slrs-brand-images";
  images.append(
    brandImage("Logo header", showroom.header_logo_url, "is-wide", "slrsr_fact_header_logo_section"),
    brandImage("Favicon", showroom.icon_url, "is-square", "slrsr_fact_icon_section"),
  );

  const color = normalizeHeaderColor(showroom.header_color);
  const colorValue = document.createElement("span");
  colorValue.className = "slrs-swatch-row";
  const swatch = document.createElement("span");
  swatch.className = "slrs-swatch";
  if (color) {
    swatch.style.background = color;
  }
  const preset = SHOWROOM_HEADER_COLOR_PRESETS.find((item) => item.value === color);
  colorValue.append(swatch, document.createTextNode(color ? (preset ? `${preset.label} (${color})` : color) : "Bawaan Carlynk"));

  const list = rows([
    ["Warna header", colorValue, "header_color"],
    ["Judul tab browser", showroom.tab_title, "tab_title"],
  ]);

  body.append(images, list);
  return card;
}

function brandImage(label, url, shape, id) {
  const item = document.createElement("figure");
  item.id = id;
  item.className = "slrs-brand-item";

  const frame = document.createElement("span");
  frame.className = `slrs-brand-frame ${shape}`;
  const src = imageUrl(url);
  if (src) {
    const image = document.createElement("img");
    image.src = src;
    image.alt = label;
    image.addEventListener("error", () => {
      image.remove();
      frame.classList.add("is-empty");
      frame.append(text("span", "slrs-brand-empty", "Gagal dimuat"));
    }, { once: true });
    frame.append(image);
  } else {
    frame.classList.add("is-empty");
    frame.append(text("span", "slrs-brand-empty", "Belum diunggah"));
  }

  item.append(frame, text("figcaption", "slrs-label", label));
  return item;
}

/** items: [label, nilai, kunci id, kelas tambahan untuk nilai yang terisi]. */
function rows(items) {
  const list = document.createElement("dl");
  list.className = "slrs-rows";
  items.forEach(([label, value, key, valueClass = ""]) => {
    const item = document.createElement("div");
    item.id = `slrsr_fact_${key}_section`;
    item.className = "slrs-row";

    const detail = document.createElement("dd");
    if (value instanceof Node) {
      detail.className = "slrs-value";
      detail.append(value);
    } else if (value) {
      detail.className = valueClass ? `slrs-value ${valueClass}` : "slrs-value";
      detail.textContent = value;
    } else {
      detail.className = "slrs-value is-empty";
      detail.textContent = "Belum diisi";
    }

    item.append(text("dt", "slrs-label", label), detail);
    list.append(item);
  });
  return list;
}

/**
 * Hanya tampilan: nomor HP "089900000006" ditulis "0899-0000-0006". Nomor
 * dengan bentuk lain (+62..., telepon rumah, berisi huruf) ditampilkan apa
 * adanya. Nilai yang tersimpan tidak berubah.
 */
function phoneDisplay(value) {
  const raw = String(value ?? "").trim();
  const digits = raw.replace(/[\s.()-]/g, "");
  if (!/^08\d{8,11}$/.test(digits)) {
    return raw;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
}

function showroomPublicUrl(showroom = {}) {
  const slug = String(showroom?.slug ?? "").trim();

  if (!slug) {
    return "";
  }

  // Host publik (default) diambil dari roleHosts() -- sama seperti
  // sellerAffiliateService.absoluteUrl() -- supaya link ini benar dibuat dari
  // subdomain seller (showroom.carlynk.id) manapun tanpa perlu ditambal lagi
  // kalau nama subdomain berubah.
  const host = hostForRole("default") || window.location.host;
  const origin = `${window.location.protocol}//${host}`;

  // Showroom hidup langsung di root sejak URL-nya disederhanakan --
  // carlynk.id/<slug> -- bukan lagi di bawah /s/ atau /showrooms/.
  return `${origin}/${encodeURIComponent(slug)}`;
}

function imageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) {
    return "";
  }
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) {
    return value;
  }
  return `/${value}`;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}

export function ensureShowroomPageStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrs {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-c2: var(--slr-header-end, #0a5f9e);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
      --slrs-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
      display: grid; gap: 1rem; width: 100%; min-width: 0; max-width: 1080px; margin: 0 auto;
      padding-bottom: 5.5rem; color: var(--pb-text, #1c1917);
      container: slrs / inline-size;
    }
    .slrs i { line-height: 1; }
    .slrs-view { display: grid; gap: 1rem; min-width: 0; }
    .slrs-head { display: grid; gap: 0.25rem; }
    /* Teks "Home / ..." di atas judul disembunyikan di semua halaman showroom. */
    .slrs-crumb { display: none; }
    .slrs-crumb-link {
      padding: 0; border: 0; background: none; cursor: pointer; font: inherit; color: var(--slrs-ink);
    }
    .slrs-crumb-link:hover { text-decoration: underline; text-underline-offset: 2px; }
    .slrs-crumb-link:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.25rem; }
    .slrs-title { font-size: 1.5rem; line-height: 1.2; font-weight: 600; }
    .slrs-sub { font-size: 0.8125rem; font-weight: 400; color: var(--slrs-muted); }
    .slrs-card {
      min-width: 0; overflow: hidden; border: 1px solid var(--slrs-line); border-radius: 1.25rem;
      background: var(--pb-surface-card, #ffffff);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 28px -22px rgba(15, 23, 42, 0.28);
    }
    /* Nomor (telepon, rekening) memakai angka sama lebar. */
    .slrs-num { font-variant-numeric: tabular-nums; }

    .slrs-cover {
      height: 6.5rem;
      background: linear-gradient(120deg, var(--slrs-c) 0%, color-mix(in srgb, var(--slrs-c) 80%, #000000) 60%, var(--slrs-c2) 100%);
    }
    .slrs-hero { display: grid; gap: 0.75rem; padding: 0 1.25rem 1.25rem; }
    .slrs-logo {
      display: grid; place-items: center; width: 6rem; height: 6rem; margin-top: -3rem; overflow: hidden;
      border-radius: 1.5rem; border: 4px solid var(--pb-surface-card, #ffffff); background: #ffffff;
      color: var(--slrs-ink); font-size: 2rem; box-shadow: 0 8px 20px -10px rgba(15, 23, 42, 0.45);
    }
    .slrs-logo img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .slrs-id { display: grid; gap: 0.25rem; min-width: 0; justify-items: start; }
    .slrs-name { font-size: 1.25rem; line-height: 1.25; font-weight: 600; overflow-wrap: anywhere; }
    /* Alamat dan slug ditulis mono di seluruh halaman ini. */
    .slrs-url {
      display: inline-flex; align-items: center; gap: 0.5rem; max-width: 100%;
      font-family: var(--slrs-mono); font-size: 0.75rem; font-weight: 500; color: var(--slrs-ink); text-decoration: none;
    }
    .slrs-url span { overflow-wrap: anywhere; }
    .slrs-url i { flex: none; font-size: 0.75rem; }
    .slrs-url:hover span { text-decoration: underline; text-underline-offset: 2px; }
    .slrs-share { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin-top: 0.25rem; }
    .slrs-share-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; min-height: 2.5rem; min-width: 0;
      padding: 0.4rem 0.75rem; border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      font-size: 0.75rem; font-weight: 700; color: var(--slrs-ink); text-decoration: none; cursor: pointer;
    }
    .slrs-share-btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .slrs-share-btn:hover { background: var(--slrs-soft); }
    .slrs-share-btn:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrs-share-btn .fa-whatsapp { color: #128c4b; }
    .slrs-url:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.25rem; }
    .slrs-badges { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem; }
    .slrs-pill {
      display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.25rem 0.625rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.6875rem; line-height: 1rem; font-weight: 600; white-space: nowrap;
    }
    .slrs-pill.is-ok { background: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 85%, #000000); }
    .slrs-pill.is-warn { background: color-mix(in srgb, var(--pb-warning, #b45309) 14%, #ffffff); color: color-mix(in srgb, var(--pb-warning, #b45309) 80%, #000000); }
    .slrs-pill.is-bad { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 12%, #ffffff); color: var(--pb-danger, #b91c1c); }
    .slrs-dot { flex: none; width: 0.375rem; height: 0.375rem; border-radius: 999px; background: currentColor; }
    .slrs-actions { display: grid; gap: 0.5rem; }
    .slrs-actions > * { width: 100%; }
    /* Tombol kedua di satu kartu: garis tipis tanpa isi warna, supaya hanya
       ada satu tombol utama per kartu. */
    .slrs .slrs-btn-quiet { border-color: var(--slrs-line); background-color: var(--pb-surface-card, #ffffff); box-shadow: none; }
    .slrs .slrs-btn-quiet:hover { background-color: var(--slrs-soft); }

    .slrs-alert {
      display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.75rem 1rem; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--pb-danger, #b91c1c) 26%, #ffffff);
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 7%, #ffffff);
      color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000); font-size: 0.75rem; font-weight: 500; line-height: 1.5;
    }
    .slrs-alert-icon { flex: none; margin-top: 0.125rem; font-size: 1rem; }
    .slrs-alert-copy { display: grid; gap: 0.25rem; min-width: 0; }
    .slrs-alert-title { font-size: 0.8125rem; font-weight: 600; }

    .slrs-grid { display: grid; gap: 1rem; min-width: 0; align-items: start; }
    .slrs-sec { display: grid; align-content: start; gap: 0.25rem; padding: 1.25rem 1.25rem 0.5rem; container: slrs-sec / inline-size; }
    .slrs-sec-head { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.5rem; padding-bottom: 0.5rem; }
    .slrs-sec-icon {
      flex: none; display: grid; place-items: center; width: 1.25rem; height: 1.25rem;
      color: var(--slrs-muted); font-size: 1rem;
    }
    .slrs-sec-copy { display: grid; gap: 0.25rem; min-width: 0; flex: 1 1 11rem; }
    .slrs-sec-title { font-size: 1rem; line-height: 1.25rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrs-sec-note { font-size: 0.75rem; font-weight: 400; line-height: 1.4; color: var(--slrs-muted); }
    .slrs-sec-aside { flex: 0 1 auto; max-width: 100%; margin-left: auto; white-space: normal; }
    .slrs-count { font-size: 0.75rem; line-height: 1.25rem; font-weight: 500; color: var(--slrs-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .slrs-sec-body { display: grid; gap: 0.75rem; min-width: 0; padding-bottom: 0.75rem; }
    .slrs-sec-body > .slrs-rows:last-child { margin-bottom: -0.75rem; }

    .slrs-rows { display: grid; margin: 0; }
    .slrs-row { display: grid; gap: 0.25rem; min-width: 0; padding: 0.75rem 0; border-top: 1px solid var(--slrs-line); }
    .slrs-label { font-size: 0.75rem; font-weight: 500; color: var(--slrs-muted); }
    .slrs-value { margin: 0; font-size: 0.875rem; line-height: 1.4; font-weight: 500; overflow-wrap: anywhere; }
    .slrs-value.is-empty { font-weight: 400; color: var(--slrs-muted); }
    .slrs-social-link { display: inline-flex; max-width: 100%; align-items: center; gap: 0.45rem; color: var(--slrs-c); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
    .slrs-social-link:hover { text-decoration: underline; }
    .slrs-social-link:focus-visible { outline: 2px solid var(--slrs-c); outline-offset: 2px; border-radius: 0.25rem; }

    .slrs-brand-images { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrs-brand-item { display: grid; gap: 0.5rem; margin: 0; min-width: 0; }
    .slrs-brand-frame {
      display: grid; place-items: center; height: 4.5rem; overflow: hidden; padding: 0.5rem;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--slrs-soft);
    }
    /* Garis putus-putus hanya untuk tempat yang belum berisi gambar. */
    .slrs-brand-frame.is-empty { border-style: dashed; }
    .slrs-brand-frame.is-square { width: 4.5rem; }
    .slrs-brand-frame img { display: block; width: 100%; height: 3.5rem; object-fit: contain; }
    .slrs-brand-empty { font-size: 0.6875rem; font-weight: 400; color: var(--slrs-muted); text-align: center; }
    .slrs-swatch-row { display: inline-flex; align-items: center; gap: 0.5rem; }
    .slrs-swatch {
      flex: none; width: 1rem; height: 1rem; border-radius: 0.25rem; border: 1px solid rgba(15, 23, 42, 0.12);
      background: linear-gradient(120deg, var(--slrs-c), var(--slrs-c2));
    }

    .slrs-empty { display: grid; gap: 1rem; padding: 1.5rem 1.25rem; }
    .slrs-empty-actions { display: flex; justify-content: center; }

    /* Cabang Showroom (sellerBranchSwitcher.js) */
    .slrs-branches { display: grid; gap: 0.5rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrs-branch {
      display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0.25rem 0.75rem;
      width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--slrs-line); border-radius: 1rem;
      background: var(--pb-surface-card, #ffffff); color: inherit; text-align: left; cursor: pointer;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .slrs-branch:hover { border-color: color-mix(in srgb, var(--slrs-c) 40%, var(--slrs-line)); }
    .slrs-branch:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrs-branch.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); cursor: default; }
    .slrs-branch-name { font-size: 0.875rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrs-branch-slug { grid-column: 1; font-family: var(--slrs-mono); font-size: 0.75rem; font-weight: 400; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrs-branch > .slrs-pill, .slrs-branch > .slrs-branch-go { grid-column: 2; grid-row: 1 / span 2; }
    .slrs-branch-go { color: var(--slrs-muted); font-size: 0.75rem; }
    .slrs-branch-add { display: grid; gap: 0.5rem; }
    .slrs-branch-add > button { width: 100%; }
    .slrs-hint { font-size: 0.75rem; font-weight: 400; line-height: 1.4; color: var(--slrs-muted); }

    /* Domain Custom (showroomPage.js) */
    .slrs-domain-form { display: grid; gap: 0.75rem; }
    .slrs-domain-form > button { width: 100%; }
    .slrs-domain-name {
      display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 1rem;
      background: var(--slrs-soft); font-family: var(--slrs-mono); font-size: 0.8125rem; font-weight: 500; overflow-wrap: anywhere;
    }
    .slrs-domain-name i { flex: none; color: var(--slrs-muted); }
    .slrs-domain-actions { display: grid; gap: 0.5rem; }
    .slrs-domain-actions > * { width: 100%; }
    .slrs-error {
      padding: 0.75rem 1rem; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 500;
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 10%, #ffffff); color: color-mix(in srgb, var(--pb-danger, #b91c1c) 84%, #000000);
    }
    .slrs-availability {
      display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem;
      border: 1px solid var(--slrs-line); border-radius: 0.75rem; font-size: 0.75rem; font-weight: 500;
    }

    /* Tata letak mengikuti lebar area konten (sidebar bisa tampil atau
       disembunyikan), bukan lebar layar. */
    @container slrs (min-width: 560px) {
      .slrs-actions { display: flex; flex-wrap: wrap; }
      .slrs-actions > * { width: auto; }
      .slrs-branches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .slrs-branch-add { grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: 0.75rem; }
      .slrs-branch-add > button { width: auto; }
    }
    @container slrs-sec (min-width: 400px) {
      .slrs-domain-actions { display: flex; flex-wrap: wrap; }
      .slrs-domain-actions > * { width: auto; }
      .slrs-domain-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .slrs-domain-form > :first-child { grid-column: 1 / -1; }
    }
    @container slrs-sec (min-width: 640px) {
      .slrs-domain-form { grid-template-columns: minmax(0, 1fr) auto auto; align-items: end; }
      .slrs-domain-form > :first-child { grid-column: auto; }
      .slrs-domain-form > button { width: auto; }
    }
    @media (min-width: 768px) {
      .slrs { gap: 1.25rem; padding-bottom: 1.5rem; }
    }
    @container slrs (min-width: 640px) {
      .slrs-cover { height: 8rem; }
      .slrs-hero { grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; column-gap: 1.25rem; padding: 0 1.5rem 1.5rem; }
      .slrs-logo { width: 7.5rem; height: 7.5rem; margin-top: -3.75rem; }
      .slrs-id, .slrs-actions { padding-top: 1rem; }
      .slrs-actions { justify-content: flex-end; }
    }
    @container slrs (min-width: 860px) {
      .slrs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
      .slrs-grid > .slrs-wide { grid-column: 1 / -1; }
    }
  `;
  document.head.append(style);
}
