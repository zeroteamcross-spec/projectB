/**
 * Kode Mitra Carlynk: bagian {kode} di link carlynk.id/?sub={kode}.
 *
 * Aturan yang sama dengan server (app/Modules/Partners/Support/PartnerReferralCode.php):
 * huruf kecil, angka, dan tanda hubung; diawali dan diakhiri huruf atau angka;
 * tanpa dua tanda hubung berturut-turut; 3-30 karakter. Huruf besar
 * dijadikan huruf kecil.
 */
export const PARTNER_CODE_MIN_LENGTH = 3;
export const PARTNER_CODE_MAX_LENGTH = 30;

export function normalizePartnerCode(value) {
  return String(value ?? "").trim().toLowerCase();
}

/** Pesan galat, atau "" bila kode sesuai. */
export function partnerCodeError(value) {
  const code = normalizePartnerCode(value);
  if (!code) {
    return "Kode Mitra wajib diisi.";
  }
  if (code.length < PARTNER_CODE_MIN_LENGTH || code.length > PARTNER_CODE_MAX_LENGTH) {
    return `Kode Mitra harus ${PARTNER_CODE_MIN_LENGTH}-${PARTNER_CODE_MAX_LENGTH} karakter.`;
  }
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(code) || code.includes("--")) {
    return "Kode Mitra hanya boleh huruf kecil, angka, dan tanda hubung (-), diawali dan diakhiri huruf atau angka.";
  }
  return "";
}

/**
 * Link Mitra di host utama (carlynk.id), dengan protokol halaman ini.
 *
 * @param {string} code kode Mitra
 * @param {{ protocol?: string, host?: string }} where host utama; kosong = host halaman ini
 */
export function partnerReferralLink(code, { protocol = "https:", host = "" } = {}) {
  const target = String(host || "").trim() || "carlynk.id";
  return `${protocol}//${target}/?sub=${encodeURIComponent(normalizePartnerCode(code))}`;
}

/**
 * Link Mitra untuk satu paket (promosi per paket, 2026-12-24): Daftar Showroom
 * dengan paket itu sudah terpilih (?paket= nama paket, seperti tombol "Pilih
 * Paket" di carlynk.id). Spasi ditulis "+" supaya link yang dicetak bisa
 * diketik. Kodenya tercatat seperti link Mitra biasa (capturePartnerReferral
 * berjalan di halaman mana pun).
 */
export function partnerPlanLink(code, planName, { protocol = "https:", host = "" } = {}) {
  const target = String(host || "").trim() || "carlynk.id";
  const query = new URLSearchParams({ sub: normalizePartnerCode(code), paket: String(planName ?? "").trim() });
  return `${protocol}//${target}/daftar-showroom?${query}`;
}
