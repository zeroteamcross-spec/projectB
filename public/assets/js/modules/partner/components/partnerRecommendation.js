import { apiClient } from "../../../core/apiClient.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { partnerCodeFromSearch, storedPartnerCode } from "../services/partnerReferralStore.js";
import { whatsappTextUrl } from "../services/partnerToolsContent.js";

/**
 * Tombol WhatsApp melayang di carlynk.id (halaman depan dan Fitur Lengkap),
 * untuk pengunjung yang datang dari link Mitra Carlynk: ikon WhatsApp hijau
 * di pojok kanan bawah dengan teks melayang "Butuh info lebih lanjut?".
 * Ikon dan teksnya langsung membuka chat WhatsApp ke Mitra (keputusan
 * pemilik produk 2026-12-24). Mitra yang menyembunyikan nomornya: tombol
 * tidak tampil. Tools Mitra memakai tombol yang sama sebagai pratinjau.
 * docs/RANCANGAN_MITRA_CARLYNK.md bagian 11 (keputusan 5a: link Mitra
 * tetap, tidak ada alamat halaman baru).
 *
 * × tidak menghilangkannya: tombol bergeser ke tepi kanan layar dan hanya
 * tab hijau kecil (ikon WhatsApp dan panah) yang menonjol; ketuk tab itu
 * untuk memunculkannya utuh lagi. Keadaan tersembunyi diingat untuk kode
 * itu selama tab browser dibuka (sessionStorage), tab baru mulai utuh.
 *
 * Kodenya dari ?sub= di alamat, atau kode tersimpan dari link yang dibuka
 * sebelumnya (link terakhir yang berlaku, A2). Kode yang tidak dikenal,
 * Mitra nonaktif, atau gangguan jaringan: tombol tidak tampil, halaman tetap
 * jalan.
 */
const CLOSED_KEY = "carlynk:partner-promo-closed";

export const PARTNER_CARD_ID = "carlynk_partner_recommendation";

/** Data publik Mitra, atau null bila tidak ada. */
export async function fetchPartnerPromo(code, { get = (path) => apiClient.get(path) } = {}) {
  try {
    const response = await get(`/partner/promo/${encodeURIComponent(code)}`);
    const partner = response?.data?.partner;
    return partner?.full_name ? partner : null;
  } catch {
    return null;
  }
}

/**
 * Memasang tombol di halaman. Mengembalikan fungsi pelepas (dipanggil saat
 * halaman ditinggal). onActiveChange(true) begitu ada kode Mitra (sebelum
 * datanya dimuat, supaya WA Admin tidak sempat tampil lalu hilang), lalu
 * onActiveChange(false) bila tombol ternyata tidak tampil (kode tidak
 * dikenal, Mitra tanpa nomor, gangguan jaringan) dan saat dilepas.
 */
export function mountPartnerRecommendation({
  locationRef = globalThis.window?.location,
  local = undefined,
  session = safeSession(),
  fetchPromo = fetchPartnerPromo,
  host = globalThis.document?.body,
  onActiveChange = null,
} = {}) {
  // local kosong: localStorage browser ini (nilai bawaan storedPartnerCode).
  const code = partnerCodeFromSearch(locationRef?.search) || (local === undefined ? storedPartnerCode() : storedPartnerCode(local));
  if (!code || !host) {
    return () => {};
  }

  let disposed = false;
  let node = null;
  const setActive = (active) => {
    try {
      onActiveChange?.(active);
    } catch {
      // Penanda halaman gagal: tombol Mitra tetap jalan.
    }
  };
  setActive(true);
  Promise.resolve(fetchPromo(code)).then((promo) => {
    if (disposed) {
      return;
    }
    // Tanpa nomor WhatsApp tidak ada chat yang bisa dibuka: tombol tidak tampil.
    if (!promo || !whatsappNumber(promo)) {
      setActive(false);
      return;
    }
    host.querySelector?.(`#${PARTNER_CARD_ID}`)?.remove();
    node = partnerRecommendationCard(promo, {
      collapsed: readClosed(session) === code,
      onToggle: (collapsed) => (collapsed ? rememberClosed(session, code) : forgetClosed(session)),
    });
    host.append(node);
    reveal(node);
  }).catch(() => {
    if (!disposed) {
      setActive(false);
    }
  });

  return () => {
    disposed = true;
    node?.remove();
    node = null;
    setActive(false);
  };
}

/**
 * Tombol melayang: teks "Butuh info lebih lanjut?" dan ikon WhatsApp, satu
 * link ke chat Mitra, dengan × kecil di pojok teks; plus tab di tepi kanan
 * untuk keadaan tersembunyi. collapsed: mulai tersembunyi. onToggle(true |
 * false) dipanggil saat disembunyikan / dimunculkan lagi. preview: tampil di
 * dalam halaman (Tools Mitra), bukan melayang, tanpa tab, dan tidak membuka
 * WhatsApp; tanpa nomor, pratinjaunya pudar (di carlynk.id tidak tampil).
 */
export function partnerRecommendationCard(promo, { collapsed = false, onToggle = null, preview = false } = {}) {
  const name = String(promo?.full_name ?? "").trim();
  const number = whatsappNumber(promo);

  const card = document.createElement("aside");
  card.id = preview ? `${PARTNER_CARD_ID}_preview` : PARTNER_CARD_ID;
  card.setAttribute("aria-label", "Butuh info lebih lanjut?");
  card.className = preview
    ? `relative inline-flex max-w-full${number ? "" : " opacity-45"}`
    : "fixed bottom-4 right-0 z-[70] flex sm:bottom-6";

  // Tombol utuh: teks + ikon (satu link) dan ×.
  const panel = document.createElement("div");
  panel.className = preview
    ? "relative flex min-w-0"
    : "relative mr-4 flex min-w-0 max-w-[calc(100vw-2rem)] transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none sm:mr-6";

  const link = document.createElement(number ? "a" : "div");
  link.className = "group flex min-w-0 items-center gap-2.5 no-underline focus:outline-none";
  if (number) {
    const firstName = name.split(/\s+/)[0] || name;
    link.id = preview ? `${PARTNER_CARD_ID}_preview_whatsapp` : `${PARTNER_CARD_ID}_whatsapp`;
    link.href = whatsappTextUrl(`Halo ${firstName}, saya membuka Carlynk dari link Anda. Saya ingin bertanya tentang Carlynk untuk showroom saya.`, number);
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", name ? `Butuh info lebih lanjut? Tanya ${name} lewat WhatsApp` : "Butuh info lebih lanjut? Tanya lewat WhatsApp");
    if (preview) {
      link.addEventListener("click", (event) => event.preventDefault());
      link.setAttribute("aria-disabled", "true");
      link.tabIndex = -1;
    }
  }

  // Teks melayang dengan ekor kecil ke arah ikon.
  const bubble = document.createElement("span");
  bubble.className = "relative min-w-0 rounded-[1.1rem] bg-white px-4 py-2.5 text-[13px] font-extrabold leading-tight text-[#0b2f33] shadow-[0_10px_28px_rgba(4,30,34,0.2)] ring-1 ring-[rgba(11,47,51,0.08)] transition group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-[#1f9d55]";
  const title = line("span", "relative block truncate", "Butuh info lebih lanjut?");
  title.id = preview ? `${PARTNER_CARD_ID}_preview_title` : `${PARTNER_CARD_ID}_title`;
  const tail = document.createElement("span");
  tail.className = "absolute -right-1 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 rounded-[2px] bg-white";
  tail.setAttribute("aria-hidden", "true");
  bubble.append(tail, title);

  const icon = document.createElement("span");
  icon.className = "grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#2fe07c,#1fa855)] text-white shadow-[0_12px_26px_-6px_rgba(31,157,85,0.7)] ring-4 ring-white/80 transition group-hover:scale-105 group-active:scale-95";
  icon.setAttribute("aria-hidden", "true");
  icon.append(createIcon("whatsapp", { className: "text-[1.65rem] leading-none" }));
  link.append(bubble, icon);

  const close = document.createElement("button");
  close.type = "button";
  close.id = preview ? `${PARTNER_CARD_ID}_preview_close` : `${PARTNER_CARD_ID}_close`;
  close.className = "absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-white text-base leading-none text-[#5b6d6d] shadow-[0_4px_12px_rgba(4,30,34,0.2)] ring-1 ring-[rgba(11,47,51,0.1)] transition hover:text-[#0b2f33] focus:outline-none focus:ring-2 focus:ring-[#00737c]";
  close.setAttribute("aria-label", "Sembunyikan ke tepi");
  close.textContent = "×";
  panel.append(link, close);
  card.append(panel);

  if (preview) {
    close.disabled = true;
    return card;
  }

  // Tab di tepi kanan: tampil saat tombol disembunyikan.
  const tab = document.createElement("button");
  tab.type = "button";
  tab.id = `${PARTNER_CARD_ID}_tab`;
  tab.className = "absolute right-0 top-1/2 -mt-[1.375rem] flex h-11 items-center gap-1 rounded-l-full bg-[linear-gradient(145deg,#2fe07c,#1fa855)] py-0 pl-2.5 pr-2 text-white shadow-[0_8px_20px_-6px_rgba(31,157,85,0.75)] ring-2 ring-white/80 transition-[transform,opacity] duration-300 ease-out focus:outline-none focus-visible:ring-[#0b2f33] motion-reduce:transition-none";
  tab.setAttribute("aria-label", "Tampilkan tombol WhatsApp Mitra");
  tab.append(line("span", "text-lg font-black leading-none", "‹"), createIcon("whatsapp", { className: "text-lg leading-none" }));
  card.append(tab);

  const hiddenPanel = ["translate-x-[calc(100%+2rem)]", "opacity-0", "pointer-events-none"];
  const hiddenTab = ["translate-x-full", "opacity-0", "pointer-events-none"];
  const paint = (isCollapsed, { focus = false } = {}) => {
    hiddenPanel.forEach((name) => panel.classList.toggle(name, isCollapsed));
    hiddenTab.forEach((name) => tab.classList.toggle(name, !isCollapsed));
    setHidden(panel, isCollapsed);
    setHidden(tab, !isCollapsed);
    card.dataset.state = isCollapsed ? "collapsed" : "open";
    if (focus) {
      (isCollapsed ? tab : link).focus?.({ preventScroll: true });
    }
  };
  close.addEventListener("click", () => {
    paint(true, { focus: true });
    onToggle?.(true);
  });
  tab.addEventListener("click", () => {
    paint(false, { focus: true });
    onToggle?.(false);
  });
  paint(Boolean(collapsed));
  return card;
}

/** Bagian yang sedang disembunyikan tidak bisa dijangkau Tab maupun pembaca layar. */
function setHidden(node, hidden) {
  node.inert = hidden;
  if (hidden) {
    node.setAttribute("aria-hidden", "true");
  } else {
    node.removeAttribute("aria-hidden");
  }
}

/** Nomor WhatsApp Mitra (angka saja), kosong bila disembunyikan. */
function whatsappNumber(promo) {
  return String(promo?.whatsapp_number ?? "").replace(/\D/g, "");
}

function line(tag, className, value) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}

/** Muncul dari bawah, kecuali perangkat meminta gerakan dikurangi. */
function reveal(node) {
  const reduce = globalThis.window?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduce || typeof globalThis.requestAnimationFrame !== "function") {
    return;
  }
  node.style.opacity = "0";
  node.style.transform = "translateY(16px)";
  node.style.transition = "opacity 260ms ease, transform 260ms ease";
  globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(() => {
    node.style.opacity = "1";
    node.style.transform = "translateY(0)";
  }));
}

function safeSession() {
  try {
    return globalThis.window?.sessionStorage ?? null;
  } catch {
    return null;
  }
}

function readClosed(storage) {
  try {
    return String(storage?.getItem(CLOSED_KEY) ?? "");
  } catch {
    return "";
  }
}

function rememberClosed(storage, code) {
  try {
    storage?.setItem(CLOSED_KEY, code);
  } catch {
    // Browser yang menolak penyimpanan: tombol cukup tersembunyi di halaman ini.
  }
}

function forgetClosed(storage) {
  try {
    storage?.removeItem(CLOSED_KEY);
  } catch {
    // Tidak bisa dihapus: halaman berikutnya mulai tersembunyi, tab tetap bisa diketuk.
  }
}
