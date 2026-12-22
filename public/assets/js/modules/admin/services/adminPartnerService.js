import { apiClient } from "../../../core/apiClient.js";

/**
 * Menu admin "Mitra Carlynk" (PartnerAdminService di server): Daftar Mitra,
 * Komisi, dan Pencairan.
 */
export const ADMIN_PARTNERS_PATH = "/admin/mitra";
export const ADMIN_PARTNER_COMMISSIONS_PATH = "/admin/mitra/komisi";
export const ADMIN_PARTNER_PAYOUTS_PATH = "/admin/mitra/pencairan";

function withQuery(path, filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export const adminPartnerService = {
  /** filters: { search, status: ""|"active"|"inactive" } */
  async partners(filters = {}, options = {}) {
    const response = await apiClient.get(withQuery("/admin/partners", filters), options);
    return Array.isArray(response.data?.partners) ? response.data.partners : [];
  },

  async partner(partnerId, options = {}) {
    const response = await apiClient.get(`/admin/partners/${encodeURIComponent(partnerId)}`, options);
    return response.data?.partner ?? null;
  },

  async setStatus(partnerId, status, options = {}) {
    const response = await apiClient.patch(`/admin/partners/${encodeURIComponent(partnerId)}/status`, { status }, options);
    return response.data?.partner ?? null;
  },

  /** filters: { search, status: ""|"accrued"|"paid_out", partner_id } */
  async commissions(filters = {}, options = {}) {
    const response = await apiClient.get(withQuery("/admin/partner-commissions", filters), options);
    return Array.isArray(response.data?.commissions) ? response.data.commissions : [];
  },

  /** { cutoff_at, period_end, minimum, ready: [], below_minimum: [] } */
  async pendingPayouts(options = {}) {
    const response = await apiClient.get("/admin/partner-payouts/pending", options);
    return response.data ?? null;
  },

  async payouts(options = {}) {
    const response = await apiClient.get("/admin/partner-payouts", options);
    return Array.isArray(response.data?.payouts) ? response.data.payouts : [];
  },

  /** "Sudah ditransfer": bukti transfer wajib, catatan boleh kosong. */
  async createPayout({ partnerId, expectedAmount, proof, note = "" }, options = {}) {
    const body = new FormData();
    body.append("partner_id", String(partnerId));
    body.append("expected_amount", String(expectedAmount));
    body.append("proof", proof);
    body.append("note", note);
    const response = await apiClient.post("/admin/partner-payouts", body, options);
    return response.data?.payout ?? null;
  },
};
