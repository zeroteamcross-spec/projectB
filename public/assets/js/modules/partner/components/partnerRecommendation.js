import { apiClient } from "../../../core/apiClient.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { partnerCodeFromSearch, storedPartnerCode } from "../services/partnerReferralStore.js";
import { whatsappTextUrl } from "../services/partnerToolsContent.js";

/**
 * Kotak "Butuh Informasi Lebih lanjut?" di carlynk.id (halaman depan dan
 * Fitur Lengkap), untuk pengunjung yang datang dari link Mitra Carlynk:
 * kepala biru kehijauan berisi pertanyaan itu, lalu nama dan kota Mitra,
 * sapaannya (gelembung chat), dan tombol "Tanya lewat WhatsApp" bila Mitra
 * menampilkan nomornya. Tools Mitra memakai kotak yang sama sebagai
 * pratinjau. docs/RANCANGAN_MITRA_CARLYNK.md bagian 11 (keputusan 5a: link
 * Mitra tetap, tidak ada alamat halaman baru).
 *
 * Kodenya dari ?sub= di alamat, atau kode tersimpan dari link yang dibuka
 * sebelumnya (link terakhir yang berlaku, A2). Kode yang tidak dikenal,
 * Mitra nonaktif, atau gangguan jaringan: kotak tidak tampil, halaman tetap
 * jalan. Ditutup: tidak tampil lagi untuk kode itu selama tab dibuka.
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
 * Memasang kotak di halaman. Mengembalikan fungsi pelepas (dipanggil saat
 * halaman ditinggal).
 */
export function mountPartnerRecommendation({
  locationRef = globalThis.window?.location,
  local = undefined,
  session = safeSession(),
  fetchPromo = fetchPartnerPromo,
  host = globalThis.document?.body,
} = {}) {
  // local kosong: localStorage browser ini (nilai bawaan storedPartnerCode).
  const code = partnerCodeFromSearch(locationRef?.search) || (local === undefined ? storedPartnerCode() : storedPartnerCode(local));
  if (!code || !host || readClosed(session) === code) {
    return () => {};
  }

  let disposed = false;
  let node = null;
  Promise.resolve(fetchPromo(code)).then((promo) => {
    if (disposed || !promo) {
      return;
    }
    host.querySelector?.(`#${PARTNER_CARD_ID}`)?.remove();
    node = partnerRecommendationCard(promo, {
      onClose: () => {
        rememberClosed(session, code);
        node?.remove();
        node = null;
      },
    });
    host.append(node);
    reveal(node);
  }).catch(() => {});

  return () => {
    disposed = true;
    node?.remove();
    node = null;
  };
}

/**
 * Kotak rekomendasi. preview: tampil di dalam halaman (Tools Mitra), bukan
 * melayang di pojok layar, dan tombolnya tidak membuka WhatsApp.
 */
export function partnerRecommendationCard(promo, { onClose = null, preview = false } = {}) {
  const name = String(promo?.full_name ?? "").trim();
  const city = String(promo?.city_name ?? "").trim();
  const greeting = String(promo?.promo_greeting ?? "").trim();
  const number = String(promo?.whatsapp_number ?? "").replace(/\D/g, "");

  const card = document.createElement("aside");
  card.id = preview ? `${PARTNER_CARD_ID}_preview` : PARTNER_CARD_ID;
  card.setAttribute("aria-label", "Butuh informasi lebih lanjut? Tanya Mitra Carlynk");
  card.className = preview
    ? "relative w-full max-w-[24rem]"
    : "fixed inset-x-3 bottom-3 z-[70] mx-auto w-auto max-w-[24rem] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:mx-0 sm:w-[24rem]";

  const box = document.createElement("div");
  box.className = "relative min-w-0 overflow-hidden rounded-[1.4rem] bg-white text-left shadow-[0_22px_50px_rgba(4,30,34,0.28)] ring-1 ring-[rgba(11,47,51,0.08)]";

  // Kepala: pertanyaan ajakan di atas gradasi biru kehijauan Carlynk.
  const head = document.createElement("div");
  head.className = "relative flex min-w-0 items-center gap-3 overflow-hidden bg-[linear-gradient(135deg,#00838c,#004a50_62%,#00363c)] py-3 pl-4 pr-12";
  const glow = document.createElement("span");
  glow.className = "pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(234,197,143,0.42),transparent_68%)]";
  glow.setAttribute("aria-hidden", "true");
  const chip = document.createElement("span");
  chip.className = "relative grid h-10 w-10 shrink-0 place-items-center rounded-[0.9rem] bg-white/15 text-[#f3d6a4] ring-1 ring-white/25";
  chip.setAttribute("aria-hidden", "true");
  chip.append(createIcon("message", { className: "h-4 w-4" }));
  const title = line("h2", "relative min-w-0 text-[0.95rem] font-extrabold leading-tight text-white", "Butuh Informasi Lebih lanjut?");
  title.id = preview ? `${PARTNER_CARD_ID}_preview_title` : `${PARTNER_CARD_ID}_title`;
  head.append(glow, chip, title);

  const close = document.createElement("button");
  close.type = "button";
  close.id = preview ? `${PARTNER_CARD_ID}_preview_close` : `${PARTNER_CARD_ID}_close`;
  close.className = "absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-xl leading-none text-white/80 transition hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/60";
  close.setAttribute("aria-label", "Tutup");
  close.textContent = "×";
  if (preview) {
    close.disabled = true;
  } else if (onClose) {
    close.addEventListener("click", onClose);
  }
  head.append(close);

  // Isi: Mitra yang bisa ditanya, sapaannya, lalu tombol WhatsApp.
  const body = document.createElement("div");
  body.className = "grid min-w-0 gap-3 px-4 pb-4 pt-3.5";

  const person = document.createElement("div");
  person.className = "flex min-w-0 items-center gap-3";
  const face = document.createElement("span");
  face.className = "relative shrink-0";
  const avatar = document.createElement("span");
  avatar.className = "grid h-11 w-11 place-items-center rounded-full bg-[linear-gradient(135deg,#00838c,#003d43)] text-sm font-extrabold text-white shadow-[0_6px_14px_-6px_rgba(0,61,67,0.7)] ring-2 ring-white";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = initials(name);
  face.append(avatar);
  if (number) {
    // Titik hijau: Mitra bisa dihubungi lewat WhatsApp.
    const dot = document.createElement("span");
    dot.className = "absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[#25d366] ring-2 ring-white";
    dot.setAttribute("aria-hidden", "true");
    face.append(dot);
  }
  const who = document.createElement("div");
  who.className = "grid min-w-0 flex-1 gap-1";
  const meta = document.createElement("p");
  meta.className = "flex min-w-0 items-center gap-1.5 text-xs text-[#5b6d6d]";
  const badge = document.createElement("span");
  badge.className = "inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fdf3e1] px-2 py-0.5 text-[10.5px] font-bold text-[#8a5a12]";
  badge.append(createIcon("circleCheck", { className: "h-2.5 w-2.5" }), line("span", "", "Mitra Carlynk"));
  meta.append(badge);
  if (city) {
    meta.append(line("span", "min-w-0 truncate", city));
  }
  who.append(line("p", "truncate text-sm font-extrabold text-[#0b2f33]", name), meta);
  person.append(face, who);
  body.append(person);

  if (greeting) {
    const quote = line("p", "rounded-[1rem] rounded-tl-[0.3rem] bg-[#eef6f6] px-3 py-2 text-xs leading-snug text-[#33474a]", `“${greeting}”`);
    quote.style.overflowWrap = "anywhere";
    body.append(quote);
  }
  if (number) {
    const firstName = name.split(/\s+/)[0] || name;
    const ask = document.createElement("a");
    ask.id = preview ? `${PARTNER_CARD_ID}_preview_whatsapp` : `${PARTNER_CARD_ID}_whatsapp`;
    ask.className = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#25d366,#1f9d55)] px-4 text-sm font-bold text-white no-underline shadow-[0_10px_22px_-8px_rgba(31,157,85,0.65)] transition hover:brightness-105 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1f9d55] focus-visible:ring-offset-2";
    ask.href = whatsappTextUrl(`Halo ${firstName}, saya membuka Carlynk dari link Anda. Saya ingin bertanya tentang Carlynk untuk showroom saya.`, number);
    ask.target = "_blank";
    ask.rel = "noopener";
    if (preview) {
      ask.addEventListener("click", (event) => event.preventDefault());
      ask.setAttribute("aria-disabled", "true");
      ask.tabIndex = -1;
    }
    ask.append(createIcon("whatsapp", { className: "h-4 w-4" }), line("span", "", "Tanya lewat WhatsApp"));
    body.append(ask);
  }

  box.append(head, body);
  card.append(box);
  return card;
}

function line(tag, className, value) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}

function initials(name) {
  const parts = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : (parts[0] ?? "M").slice(0, 2)).toUpperCase();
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
    // Browser yang menolak penyimpanan: kotak cukup hilang di halaman ini.
  }
}
