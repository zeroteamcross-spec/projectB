import { apiClient } from "../../../core/apiClient.js";

/**
 * Komisi Mitra Carlynk per pilihan harga paket, diisi di halaman Master Harga
 * (PartnerCommissionService di server). Disimpan terpisah dari pricing.plans
 * karena master itu terbuka untuk publik.
 */
export const adminPartnerCommissionService = {
  async rules(options = {}) {
    const response = await apiClient.get("/admin/partner-commission-rules", options);
    return Array.isArray(response.data?.rules) ? response.data.rules : [];
  },

  /** rows: [{ billing_months, commission_type: "percent"|"flat"|"", commission_value }] */
  async savePlanRules(planId, rows, options = {}) {
    const response = await apiClient.put(`/admin/partner-commission-rules/${encodeURIComponent(planId)}`, { rules: rows }, options);
    return Array.isArray(response.data?.rules) ? response.data.rules : [];
  },
};
