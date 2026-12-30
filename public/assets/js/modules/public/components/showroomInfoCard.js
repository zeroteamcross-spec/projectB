import { createIcon } from "../../../theme/iconRegistry.js";
import { showroomSocialLinks } from "../../../utils/showroomSocialLinks.js";
import { DEFAULT_SHOWROOM_HEADER_COLOR, headerColorGradient, headerColorText, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";

/*
 * Kartu info showroom berwarna rancangan showroom (Showroom Saya): warna
 * header, logo header, ikon persegi, nama, lalu kotak Pemilik, Telepon, dan
 * Alamat. Dipakai di Dashboard akun Marketing ("Showroom Anda", dengan
 * Pemilik) dan Beranda buyer ("Info Showroom", tanpa Pemilik).
 *
 * showroom: { name, address, city_name, header_color, header_logo_url, icon_url }.
 * ownerName null = kotak Pemilik tidak tampil; phone kosong = kotak Telepon
 * tidak tampil. socials (Beranda buyer saja): { instagram_url, facebook_url,
 * youtube_url, tiktok_url }; yang terisi tampil sebagai tombol di bawah
 * Alamat, kosong semua = tidak ada baris tombol. id dipakai sebagai awalan id
 * elemen (`${id}_name`, ...).
 */

const STYLE_ID = "pb-showroom-info-card-style";

export function ShowroomInfoCard({ id = "showroom_info", title = "Info Showroom", showroom = null, ownerName = null, phone = "", socials = null, emptyName = "Belum ada showroom", className = "" } = {}) {
  ensureStyle();
  // Kosong = hijau tua bawaan, sama dengan header katalog showroom.
  const color = normalizeHeaderColor(showroom?.header_color) || DEFAULT_SHOWROOM_HEADER_COLOR;
  const section = document.createElement("section");
  section.id = id;
  section.className = `sic${className ? ` ${className}` : ""}`;
  section.style.setProperty("--sic", color);
  section.style.setProperty("--sic-bg", headerColorGradient(color, "135deg"));
  section.style.setProperty("--sic-fg", headerColorText(color));

  const band = document.createElement("div");
  band.id = `${id}_band`;
  band.className = "sic-band";
  const top = document.createElement("div");
  top.className = "sic-top";
  top.append(textNode("h2", "sic-label", title));
  const logoUrl = imageUrl(showroom?.header_logo_url);
  if (logoUrl) {
    const logo = document.createElement("img");
    logo.id = `${id}_logo`;
    logo.className = "sic-logo";
    logo.src = logoUrl;
    logo.alt = "";
    logo.loading = "lazy";
    logo.addEventListener("error", () => logo.remove(), { once: true });
    top.append(logo);
  }

  const row = document.createElement("div");
  row.className = "sic-row";
  const name = textNode("p", "sic-name", String(showroom?.name ?? "").trim() || emptyName);
  name.id = `${id}_name`;
  row.append(showroomAvatar(id, showroom), name);
  band.append(top, row);
  section.append(band);

  const facts = document.createElement("dl");
  facts.id = `${id}_facts`;
  facts.className = "sic-facts";
  const cells = [];
  if (ownerName !== null) {
    cells.push(["pemilik", "Pemilik", String(ownerName).trim() || "-"]);
  }
  const phoneText = String(phone ?? "").trim();
  if (phoneText) {
    cells.push(["telepon", "Telepon", phoneText]);
  }
  cells.push(["alamat", "Alamat", showroomAddress(showroom) || "Alamat showroom belum diisi."]);
  // Satu kotak kecil saja (mis. Telepon tanpa Pemilik) dibuat selebar kartu.
  const alone = cells.length === 2;
  cells.forEach(([key, label, value]) => {
    const cell = document.createElement("div");
    cell.id = `${id}_${key}`;
    if (alone && key !== "alamat") {
      cell.className = "sic-full";
    }
    if (key === "alamat") {
      cell.className = "sic-wide";
      const head = document.createElement("dt");
      head.append(createIcon("location", { className: "h-3 w-3 shrink-0" }), document.createTextNode(label));
      cell.append(head, textNode("dd", "", value));
    } else {
      cell.append(textNode("dt", "", label), textNode("dd", "", value));
    }
    facts.append(cell);
  });
  section.append(facts);
  const socialRow = socialLinks(id, socials);
  if (socialRow) {
    section.append(socialRow);
  }
  return section;
}

/** Tombol sosial media showroom (dibuka di tab baru); null bila tidak ada. */
function socialLinks(id, socials) {
  const items = showroomSocialLinks(socials);
  if (!items.length) {
    return null;
  }
  const list = document.createElement("ul");
  list.id = `${id}_socials`;
  list.className = "sic-socials";
  list.setAttribute("aria-label", "Sosial media showroom");
  if (items.length === 1) {
    list.classList.add("is-single");
  }
  items.forEach((item) => {
    const entry = document.createElement("li");
    const link = document.createElement("a");
    link.id = `${id}_social_${item.key}`;
    link.className = `sic-social is-${item.key}`;
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = item.display;
    link.setAttribute("aria-label", `${item.label} showroom (buka di tab baru)`);
    const mark = document.createElement("span");
    mark.className = "sic-social-mark";
    mark.append(createIcon(item.icon, { className: "h-3.5 w-3.5" }));
    link.append(mark, textNode("span", "sic-social-name", item.label));
    entry.append(link);
    list.append(entry);
  });
  return list;
}

/** Alamat + kota: "Sidoarjo" + "Kabupaten Sidoarjo" -> "Sidoarjo, Kabupaten Sidoarjo". */
export function showroomAddress(showroom) {
  const address = String(showroom?.address ?? "").trim();
  const city = String(showroom?.city_name ?? "").trim();
  if (!city || address.toLowerCase().includes(city.toLowerCase())) {
    return address;
  }
  return address ? `${address}, ${city}` : city;
}

/** Ikon persegi showroom (favicon) bila ada, selain itu ikon showroom. */
function showroomAvatar(id, showroom) {
  const box = document.createElement("span");
  box.id = `${id}_avatar`;
  box.className = "sic-avatar";
  box.setAttribute("aria-hidden", "true");
  const fallback = () => createIcon("showroom", { className: "h-5 w-5" });
  const iconUrl = imageUrl(showroom?.icon_url);
  if (iconUrl) {
    const image = document.createElement("img");
    image.src = iconUrl;
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", () => image.replaceWith(fallback()), { once: true });
    box.append(image);
  } else {
    box.append(fallback());
  }
  return box;
}

function imageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) {
    return "";
  }
  return /^(https?:|data:|blob:)/.test(value) || value.startsWith("/") ? value : `/${value}`;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .sic { display: grid; min-width: 0; overflow: hidden; border: 1px solid #e8ebf0; border-radius: 1.25rem; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -18px rgba(15, 23, 42, 0.25); }
    .sic-band { position: relative; isolation: isolate; overflow: hidden; display: grid; gap: 0.85rem; padding: 1rem; color: var(--sic-fg); background: var(--sic-bg); }
    .sic-band::after { content: ""; position: absolute; right: -2.5rem; bottom: -3.5rem; z-index: -1; width: 9rem; height: 9rem; border-radius: 999px; background: color-mix(in srgb, var(--sic-fg) 9%, transparent); }
    .sic-top { display: flex; min-width: 0; align-items: center; justify-content: space-between; gap: 0.75rem; }
    .sic-label { margin: 0; font-size: 0.8rem; font-weight: 700; opacity: 0.85; }
    .sic-logo { display: block; max-width: 45%; height: 1.6rem; object-fit: contain; object-position: right center; }
    .sic-row { display: flex; min-width: 0; align-items: center; gap: 0.75rem; }
    .sic-avatar { display: grid; flex-shrink: 0; place-items: center; overflow: hidden; width: 3rem; height: 3rem; border-radius: 0.95rem; color: var(--sic); background: #ffffff; box-shadow: 0 6px 14px -8px rgba(0, 0, 0, 0.45); }
    .sic-avatar img { width: 100%; height: 100%; object-fit: cover; }
    .sic-name { display: -webkit-box; overflow: hidden; margin: 0; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: 1rem; font-weight: 800; line-height: 1.3rem; overflow-wrap: anywhere; }
    .sic-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: 0; padding: 0.85rem 1rem 1rem; }
    .sic-facts > div { display: grid; gap: 0.1rem; min-width: 0; border-radius: 0.85rem; padding: 0.55rem 0.7rem; background: color-mix(in srgb, var(--sic) 7%, white); }
    .sic-facts dt { font-size: 10.5px; font-weight: 600; color: color-mix(in srgb, var(--sic) 45%, #4b5563); }
    .sic-facts dd { overflow: hidden; margin: 0; text-overflow: ellipsis; white-space: nowrap; font-size: 0.82rem; font-weight: 700; color: #111827; }
    .sic-facts > .sic-wide, .sic-facts > .sic-full { grid-column: 1 / -1; }
    .sic-wide dt { display: flex; align-items: center; gap: 0.3rem; }
    .sic-wide dd { overflow: visible; white-space: normal; line-height: 1.15rem; overflow-wrap: anywhere; }
    .sic-socials { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: -0.35rem 0 0; padding: 0 1rem 1rem; list-style: none; }
    .sic-socials.is-single { grid-template-columns: minmax(0, 1fr); }
    .sic-socials li { min-width: 0; }
    .sic-social { display: flex; min-width: 0; min-height: 2.75rem; align-items: center; gap: 0.45rem; border: 1px solid color-mix(in srgb, var(--sic) 14%, #e8ebf0); border-radius: 0.85rem; padding: 0.4rem 0.5rem; color: #111827; background: #ffffff; text-decoration: none; font-size: 0.8rem; font-weight: 700; transition: border-color 150ms ease, background-color 150ms ease; }
    .sic-social:hover { border-color: color-mix(in srgb, var(--sic) 40%, #e8ebf0); background: color-mix(in srgb, var(--sic) 5%, white); }
    .sic-social:focus-visible { outline: 2px solid var(--sic); outline-offset: 2px; }
    .sic-social-mark { display: grid; flex-shrink: 0; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 0.5rem; color: #ffffff; background: #111827; }
    .sic-social.is-instagram .sic-social-mark { background: linear-gradient(45deg, #f9a33b, #e1306c 55%, #833ab4); }
    .sic-social.is-facebook .sic-social-mark { background: #1877f2; }
    .sic-social.is-youtube .sic-social-mark { background: #ff0000; }
    .sic-social.is-tiktok .sic-social-mark { background: #111111; }
    .sic-social-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (min-width: 400px) { .sic-socials:not(.is-single) { grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr)); } }
  `;
  document.head.append(style);
}
