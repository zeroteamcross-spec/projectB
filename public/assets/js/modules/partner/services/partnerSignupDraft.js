/**
 * Isian formulir Daftar Mitra (/mitra/daftar) yang belum dikirim.
 *
 * Aturannya sama dengan Daftar Showroom: disimpan di sessionStorage, jadi
 * hanya tab ini dan hilang saat tab ditutup; berlaku 24 jam; dihapus begitu
 * pendaftaran berhasil. Isian bertahan saat halaman dimuat ulang, dan saat
 * sesi pendaftaran habis lalu Mitra login Google lagi di tab yang sama.
 *
 * Isian terikat ke email Google pendaftarnya: akun Google lain yang mendaftar
 * di tab yang sama tidak melihat data orang sebelumnya.
 */
export const PARTNER_SIGNUP_DRAFT_KEY = "pb.partnerSignup.form";
export const PARTNER_SIGNUP_DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
// Rekening tidak ada di formulir daftar (diisi di Profil), jadi tidak disimpan;
// isian lama yang masih memuatnya diabaikan.
export const PARTNER_SIGNUP_DRAFT_FIELDS = ["full_name", "phone_number", "city_name", "referral_code"];

/** Simpan isian untuk email Google ini. Tidak pernah melempar galat. */
export function savePartnerSignupDraft(email, values, { storage = sessionStore(), now = Date.now } = {}) {
  const owner = normalizeEmail(email);
  if (!owner) {
    return;
  }
  try {
    storage?.setItem(PARTNER_SIGNUP_DRAFT_KEY, JSON.stringify({ v: 1, saved_at: now(), email: owner, values: draftValues(values) }));
  } catch {
    // Penyimpanan browser tidak tersedia: isian hanya bertahan sampai dimuat ulang.
  }
}

/**
 * Isian tersimpan untuk email Google ini, atau null. Isian milik email lain,
 * yang rusak, atau yang lebih dari 24 jam dihapus.
 */
export function readPartnerSignupDraft(email, { storage = sessionStore(), now = Date.now } = {}) {
  let saved = null;
  try {
    saved = JSON.parse(storage?.getItem(PARTNER_SIGNUP_DRAFT_KEY) ?? "null");
  } catch {
    saved = null;
  }
  if (!saved) {
    return null;
  }
  const fresh = saved.v === 1 && now() - Number(saved.saved_at) < PARTNER_SIGNUP_DRAFT_MAX_AGE_MS && Number(saved.saved_at) <= now();
  if (!fresh || saved.email !== normalizeEmail(email)) {
    forgetPartnerSignupDraft({ storage });
    return null;
  }
  const values = draftValues(saved.values);
  return Object.values(values).some(Boolean) ? values : null;
}

export function forgetPartnerSignupDraft({ storage = sessionStore() } = {}) {
  try {
    storage?.removeItem(PARTNER_SIGNUP_DRAFT_KEY);
  } catch {
    // Tidak ada yang perlu dibersihkan.
  }
}

function draftValues(values) {
  const source = values && typeof values === "object" ? values : {};
  return Object.fromEntries(PARTNER_SIGNUP_DRAFT_FIELDS
    .filter((key) => typeof source[key] === "string")
    .map((key) => [key, source[key].slice(0, 500)]));
}

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

function sessionStore() {
  try {
    return globalThis.window?.sessionStorage ?? null;
  } catch {
    return null;
  }
}
