import { apiClient } from "../../../core/apiClient.js";
import { normalizePartnerCode, partnerCodeError } from "./partnerReferralCode.js";

/**
 * Link Mitra Carlynk: carlynk.id/?sub={kode Mitra}.
 *
 * Kode dari link disimpan di browser tanpa batas waktu (keputusan A1), dan
 * link yang terakhir dibuka yang berlaku (A2). Daftar Showroom mengirimnya
 * lewat kolom tersembunyi partner_code; server yang memutuskan kode itu
 * masih berlaku saat "Daftarkan showroom" ditekan.
 *
 * Setiap pembukaan link dihitung sebagai klik (POST /api/partner/clicks),
 * kecuali kode yang sama dari browser yang sama dalam 5 menit, misalnya saat
 * halaman dimuat ulang. Kode yang tidak dikenal atau milik Mitra nonaktif
 * dijawab 404: kode itu tidak disimpan, jadi link Mitra sebelumnya tetap
 * berlaku.
 */
export const PARTNER_REFERRAL_PARAM = "sub";

const STORAGE_KEY = "carlynk:partner-referral";
const CLICK_LOG_KEY = "carlynk:partner-click-log";
const CLICK_TTL_MS = 5 * 60 * 1000;

/** Kode Mitra yang tersimpan di browser ini, atau "" bila tidak ada. */
export function storedPartnerCode(storage = browserStorage("localStorage")) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? "null");
    const code = normalizePartnerCode(saved?.code);
    return code && !partnerCodeError(code) ? code : "";
  } catch {
    return "";
  }
}

/** Kode Mitra di alamat halaman (?sub=), atau "" bila tidak ada atau salah bentuk. */
export function partnerCodeFromSearch(search = "") {
  try {
    const code = normalizePartnerCode(new URLSearchParams(String(search ?? "")).get(PARTNER_REFERRAL_PARAM));
    return code && !partnerCodeError(code) ? code : "";
  } catch {
    return "";
  }
}

/**
 * Dipanggil sekali saat aplikasi dibuka. Tidak pernah melempar galat:
 * pencatatan link Mitra tidak boleh mengganggu halaman yang dibuka.
 *
 * @returns {Promise<string>} kode yang sekarang tersimpan dari link ini, atau "".
 */
export async function capturePartnerReferral({
  locationRef = globalThis.window?.location,
  local = browserStorage("localStorage"),
  session = browserStorage("sessionStorage"),
  recordClick = sendClick,
  now = () => Date.now(),
} = {}) {
  try {
    const code = partnerCodeFromSearch(locationRef?.search);
    if (!code) {
      return "";
    }

    const time = now();
    if (countedRecently(session, code, time)) {
      save(local, code, time);
      return code;
    }

    let keep = true;
    try {
      await recordClick({ referral_code: code, landing_url: String(locationRef?.href ?? "") });
    } catch (error) {
      // Hanya jawaban "kode tidak berlaku" yang membuat kode tidak disimpan.
      // Gangguan jaringan atau batas klik tetap menyimpannya; server memeriksa
      // ulang kodenya saat pendaftaran.
      keep = error?.status !== 404 && error?.status !== 422;
    }

    rememberCount(session, code, time);
    if (!keep) {
      return "";
    }
    save(local, code, time);
    return code;
  } catch {
    return "";
  }
}

function sendClick(payload) {
  return apiClient.post("/partner/clicks", payload);
}

function save(storage, code, time) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ code, saved_at: new Date(time).toISOString() }));
  } catch {
    // Browser yang menolak penyimpanan: link tidak tercatat, halaman tetap jalan.
  }
}

function countedRecently(storage, code, time) {
  const at = Number(readClickLog(storage)[code] ?? 0);
  return at > 0 && time - at < CLICK_TTL_MS;
}

function rememberCount(storage, code, time) {
  const log = readClickLog(storage);
  for (const [key, at] of Object.entries(log)) {
    if (!(time - Number(at) < CLICK_TTL_MS)) {
      delete log[key];
    }
  }
  log[code] = time;
  try {
    storage?.setItem(CLICK_LOG_KEY, JSON.stringify(log));
  } catch {
    // ignore storage errors
  }
}

function readClickLog(storage) {
  try {
    const log = JSON.parse(storage?.getItem(CLICK_LOG_KEY) ?? "{}");
    return log && typeof log === "object" && !Array.isArray(log) ? log : {};
  } catch {
    return {};
  }
}

function browserStorage(name) {
  try {
    return globalThis.window?.[name] ?? null;
  } catch {
    return null;
  }
}
