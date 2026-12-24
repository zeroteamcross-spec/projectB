import { apiClient } from "../../../core/apiClient.js";
import { hostForRole } from "../../../core/roleHosts.js";
import { googleAuthResource } from "../../../resources/googleAuthResource.js";
import { partnerPlanLink, partnerReferralLink } from "./partnerReferralCode.js";

/** Host utama Carlynk (carlynk.id) dengan protokol halaman ini. */
function mainHost() {
  const protocol = typeof window === "undefined" ? "https:" : window.location.protocol;
  const host = hostForRole("default") || (typeof window === "undefined" ? "" : window.location.host);
  return { protocol, host };
}

export const PARTNER_ROLE = "partner";
export const PARTNER_HOME_PATH = "/mitra";
export const PARTNER_LOGIN_PATH = "/login/mitra";
export const PARTNER_SIGNUP_PATH = "/mitra/daftar";
export const PARTNER_SHOWROOMS_PATH = "/mitra/showroom";
export const PARTNER_COMMISSIONS_PATH = "/mitra/komisi";
export const PARTNER_PROFILE_PATH = "/mitra/profil";
export const PARTNER_NOTIFICATIONS_PATH = "/mitra/notifikasi";
export const PARTNER_TOOLS_PATH = "/mitra/tools";

/**
 * Data dan aksi akun Mitra Carlynk. Mitra hanya masuk dengan Google; peran
 * login ditentukan server dari host (mitra.carlynk.id), bukan dari sini.
 */
export const partnerService = {
  /** Membuka halaman Google. Kembali lewat /api/auth/google/callback di host ini. */
  async googleUrl() {
    const status = await googleAuthResource.status();
    if (!status.enabled) {
      throw new Error("Login Google belum tersedia. Coba lagi nanti.");
    }
    const result = await googleAuthResource.redirect(PARTNER_ROLE, PARTNER_HOME_PATH);
    // Server memilih jenis akun dari alamat situs, bukan dari tombol ini.
    // Di luar host Mitra, Google akan memasukkan orang sebagai akun lain.
    if (result.role !== PARTNER_ROLE) {
      throw new Error("Pendaftaran Mitra Carlynk hanya bisa lewat mitra.carlynk.id.");
    }
    if (!result.auth_url) {
      throw new Error("Login Google gagal dimulai. Coba lagi.");
    }
    return result.auth_url;
  },

  /** Email dan nama dari akun Google yang sedang mendaftar, atau null. */
  async signupContext(options = {}) {
    const response = await apiClient.get("/auth/google/partner-signup", options);
    return response.data?.signup ?? null;
  },

  /** Mengirim formulir data diri: akun Mitra dibuat dan langsung masuk. */
  async completeSignup(payload, options = {}) {
    const response = await apiClient.post("/auth/google/partner-signup", payload, options);
    return response.data ?? {};
  },

  async me(options = {}) {
    const response = await apiClient.get("/partner/me", options);
    return response.data?.partner ?? null;
  },

  /** Halaman Profil: data diri dan rekening. Kode Mitra tidak ikut berubah. */
  async updateProfile(payload, options = {}) {
    const response = await apiClient.patch("/partner/me", payload, options);
    return response.data?.partner ?? null;
  },

  /** Beranda: klik, showroom bawaan, komisi, dan perkiraan pencairan Senin. */
  async summary(options = {}) {
    const response = await apiClient.get("/partner/me/summary", options);
    return response.data?.summary ?? null;
  },

  /**
   * Grafik Beranda: { days, daily: [{ date, clicks, registered, paid }] 30 hari,
   * monthly: [{ month, accrued, paid_out, count }] 6 bulan, recent_showrooms,
   * recent_commissions }.
   */
  async stats(options = {}) {
    const response = await apiClient.get("/partner/me/stats", options);
    return response.data?.stats ?? null;
  },
  /** Showroom bawaan: nama, kota, tanggal daftar, status bayar, komisi. */
  async showrooms(options = {}) {
    const response = await apiClient.get("/partner/me/showrooms", options);
    return Array.isArray(response.data?.showrooms) ? response.data.showrooms : [];
  },

  /** { commission, next_payout, commissions: [...] } */
  async commissions(options = {}) {
    const response = await apiClient.get("/partner/me/commissions", options);
    return {
      commission: response.data?.commission ?? null,
      next_payout: response.data?.next_payout ?? null,
      commissions: Array.isArray(response.data?.commissions) ? response.data.commissions : [],
      // Transfer komisi dari admin, terbaru dulu, dengan alamat buktinya.
      payouts: Array.isArray(response.data?.payouts) ? response.data.payouts : [],
    };
  },

  /**
   * Tools Mitra: sapaan promosi ({ promo_greeting }) dan/atau pilihan
   * menampilkan nomor WhatsApp ({ is_phone_public }). Menjawab data Mitra.
   */
  async updatePromo(payload, options = {}) {
    const response = await apiClient.patch("/partner/me/promo", payload, options);
    return response.data?.partner ?? null;
  },

  /**
   * Tools Mitra, "Hitung komisi": paket aktif dengan pilihan harganya,
   * [{ plan_id, plan_name, is_recommended, options: [{ months, billing_period,
   * label, is_featured, price, commission_type, commission_value,
   * commission_amount }] }]. commission_amount null = tanpa komisi.
   */
  async commissionRates(options = {}) {
    const response = await apiClient.get("/partner/me/commission-rates", options);
    return Array.isArray(response.data?.plans) ? response.data.plans : [];
  },

  /** Link Mitra di host utama Carlynk (carlynk.id/?sub={kode}). */
  referralLink(code) {
    return partnerReferralLink(code, mainHost());
  },

  /** Link Mitra untuk satu paket: Daftar Showroom di host utama dengan paket itu terpilih. */
  planLink(code, planName) {
    return partnerPlanLink(code, planName, mainHost());
  },

  /** Pesan bagikan link Mitra, tanpa link-nya (link ditambahkan oleh tiap cara bagikan). */
  shareMessage() {
    return "Halo! Kelola showroom mobil Anda dengan Carlynk: katalog online, booking, dan tim marketing dalam satu aplikasi. Daftar lewat link ini:";
  },

  whatsappShareUrl(link) {
    return `https://wa.me/?text=${encodeURIComponent(`${this.shareMessage()} ${link}`)}`;
  },

  /** Jendela bagikan Facebook: hanya menerima link, pesannya ditulis Mitra sendiri. */
  facebookShareUrl(link) {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
  },
};
