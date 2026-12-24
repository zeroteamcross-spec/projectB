import { apiClient } from "../../../core/apiClient.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { partnerCodeFromSearch, storedPartnerCode } from "../services/partnerReferralStore.js";
import { whatsappTextUrl } from "../services/partnerToolsContent.js";

/**
 * Kotak "Direkomendasikan oleh" di carlynk.id (halaman depan dan Fitur
 * Lengkap), untuk pengunjung yang datang dari link Mitra Carlynk: nama dan
 * kota Mitra, sapaannya, dan tombol "Tanya lewat WhatsApp" bila Mitra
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
  card.setAttribute("aria-label", "Mitra Carlynk yang merekomendasikan");
  card.className = preview
    ? "relative w-full max-w-[24rem]"
    : "fixed inset-x-3 bottom-3 z-[70] mx-auto w-auto max-w-[24rem] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:mx-0 sm:w-[24rem]";

  const box = document.createElement("div");
  box.className = "relative flex min-w-0 items-start gap-3 rounded-[1.25rem] bg-white p-4 pr-11 text-left shadow-[0_18px_44px_rgba(4,30,34,0.24)] ring-1 ring-[rgba(11,47,51,0.08)]";

  const avatar = document.createElement("span");
  avatar.className = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#00737c,#003d43)] text-sm font-extrabold text-white";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = initials(name);

  const body = document.createElement("div");
  body.className = "grid min-w-0 flex-1 gap-0.5";
  body.append(
    line("p", "text-[11px] font-semibold text-[#5b6d6d]", "Direkomendasikan oleh"),
    line("p", "truncate text-sm font-extrabold text-[#0b2f33]", name),
    line("p", "truncate text-xs text-[#5b6d6d]", city ? `Mitra Carlynk · ${city}` : "Mitra Carlynk"),
  );
  if (greeting) {
    const quote = line("p", "mt-1.5 text-xs leading-snug text-[#33474a]", `“${greeting}”`);
    quote.style.overflowWrap = "anywhere";
    body.append(quote);
  }
  if (number) {
    const firstName = name.split(/\s+/)[0] || name;
    const ask = document.createElement("a");
    ask.id = preview ? `${PARTNER_CARD_ID}_preview_whatsapp` : `${PARTNER_CARD_ID}_whatsapp`;
    ask.className = "mt-2.5 inline-flex min-h-10 w-fit items-center gap-2 rounded-full bg-[#1f9d55] px-4 text-xs font-bold text-white no-underline shadow-[0_6px_16px_rgba(31,157,85,0.3)] transition hover:bg-[#178a49] focus:outline-none focus:ring-2 focus:ring-[#1f9d55] focus:ring-offset-2";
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

  const close = document.createElement("button");
  close.type = "button";
  close.id = preview ? `${PARTNER_CARD_ID}_preview_close` : `${PARTNER_CARD_ID}_close`;
  close.className = "absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-lg leading-none text-[#5b6d6d] transition hover:bg-[#eef4f4] focus:outline-none focus:ring-2 focus:ring-[#00737c]";
  close.setAttribute("aria-label", "Tutup");
  close.textContent = "×";
  if (preview) {
    close.disabled = true;
  } else if (onClose) {
    close.addEventListener("click", onClose);
  }

  box.append(avatar, body, close);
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
