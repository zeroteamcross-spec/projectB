import { apiClient } from "../../../core/apiClient.js";
import { hostForRole } from "../../../core/roleHosts.js";

/**
 * Pendaftaran Marketing mandiri (docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md,
 * AffiliateApplicationService di server).
 *
 * - Halaman Daftar Marketing (tamu): data showroom dan kirim formulir.
 * - Menu Marketing pemilik showroom: pendaftar, Setujui/Tolak, dan saklar
 *   buka/tutup pendaftaran.
 */
export const AFFILIATE_SIGNUP_PATH_PREFIX = "/affiliate/daftar/";

export const AFFILIATE_APPLICATION_STATUSES = Object.freeze(["pending", "approved", "rejected"]);

export const affiliateApplicationService = {
  async showroom(slug, { signal } = {}) {
    const response = await apiClient.get(`/affiliate-applications/showrooms/${encodeURIComponent(slug)}`, { signal });

    return response.data ?? null;
  },

  /** fields: isian formulir; ktp: berkas foto KTP. */
  async submit(fields, ktp) {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => body.append(key, value ?? ""));
    body.append("ktp", ktp);
    const response = await apiClient.post("/affiliate-applications", body);

    return response.data?.application ?? null;
  },

  async sellerList({ status = "pending", limit = 50 } = {}, { signal = null, fresh = false } = {}) {
    const response = await apiClient.get(`/seller/affiliate-applications?status=${encodeURIComponent(status)}&limit=${limit}`, { signal, fresh });

    return {
      applications: response.data?.applications ?? [],
      counts: response.data?.counts ?? { pending: 0, approved: 0, rejected: 0 },
      settings: response.data?.settings ?? null,
    };
  },

  async approve(applicationId, referralCode) {
    const response = await apiClient.post(`/seller/affiliate-applications/${applicationId}/approve`, { referral_code: referralCode });

    return response.data ?? null;
  },

  async reject(applicationId, reason = "") {
    const response = await apiClient.post(`/seller/affiliate-applications/${applicationId}/reject`, { reason });

    return response.data ?? null;
  },

  async updateSettings(isOpen) {
    const response = await apiClient.patch("/seller/affiliate-application-settings", { is_open: Boolean(isOpen) });

    return response.data?.settings ?? null;
  },

  /**
   * Link pendaftaran untuk dibagikan pemilik showroom: di host Marketing
   * (marketing.carlynk.id) bila sudah diatur, selain itu di alamat ini.
   */
  signupUrl(linkPath = "") {
    const path = String(linkPath || "");
    if (!path) {
      return "";
    }
    if (typeof window === "undefined") {
      return path;
    }
    const host = hostForRole("affiliate") || window.location.host;

    return `${window.location.protocol}//${host}${path}`;
  },
};
