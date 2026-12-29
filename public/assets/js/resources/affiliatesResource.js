import { apiClient } from "../core/apiClient.js";

export const affiliatesResource = {
  // showroomSlug: showroom di tautan marketing. URL marketing unik per
  // showroom, jadi kode yang sama bisa ada di showroom lain. Tanpa itu server
  // memakai aturan tautan lama /af/{kode}.
  async validateReferralCode(code, { showroomSlug = "", ...options } = {}) {
    const query = showroomSlug ? `?showroom_slug=${encodeURIComponent(showroomSlug)}` : "";
    const response = await apiClient.get(`/affiliate/referral-codes/${encodeURIComponent(code)}/validate${query}`, options);
    return response.data?.referral_code ?? null;
  },

  async sellerList(params = {}, options = {}) {
    const query = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, String(value));
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiClient.get(`/seller/affiliates${suffix}`, options);
    return {
      affiliates: response.data?.affiliates ?? [],
      meta: response.meta ?? {},
    };
  },

  async sellerDetail(affiliateId, options = {}) {
    const response = await apiClient.get(`/seller/affiliates/${encodeURIComponent(affiliateId)}`, options);
    return response.data?.affiliate ?? null;
  },

  async sellerCreate(payload = {}, options = {}) {
    const response = await apiClient.post("/seller/affiliates", payload, options);
    return response.data?.affiliate ?? null;
  },

  async sellerUpdate(affiliateId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/seller/affiliates/${encodeURIComponent(affiliateId)}`, payload, options);
    return response.data?.affiliate ?? null;
  },

  // Saklar "Alihkan chat ke Showroom" di menu Marketing (khusus pemilik).
  async sellerUpdateChatSettings(isChatToShowroom, options = {}) {
    const response = await apiClient.patch("/seller/affiliate-chat-settings", { is_chat_to_showroom: Boolean(isChatToShowroom) }, options);
    return response.data?.chat_settings ?? null;
  },

  async sellerCheckSlugAvailability(slug, { ignoreAffiliateId = null, ...options } = {}) {
    const query = ignoreAffiliateId ? `?ignore_affiliate_id=${encodeURIComponent(ignoreAffiliateId)}` : "";
    const response = await apiClient.get(`/seller/affiliate-slugs/${encodeURIComponent(slug)}/availability${query}`, options);
    return response.data?.availability ?? null;
  },

  async sellerCommissionRules(params = {}, options = {}) {
    const query = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, String(value));
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiClient.get(`/seller/affiliate-commission-rules${suffix}`, options);
    return {
      global_rule: response.data?.global_rule ?? null,
      overrides: response.data?.overrides ?? [],
      meta: response.meta ?? {},
    };
  },

  /** Report Penjualan Marketing: period = this_month | last_month | last_30_days | this_year | all. */
  async sellerSalesReport(params = {}, options = {}) {
    const response = await apiClient.get(`/seller/affiliate-sales-report${reportQuery(params)}`, options);
    return response.data?.report ?? null;
  },

  /** Kartu Dashboard showroom (Ringkasan Marketing) untuk satu periode + pembandingnya. */
  async sellerMarketingSummary(params = {}, options = {}) {
    const response = await apiClient.get(`/seller/marketing-summary${reportQuery(params)}`, options);
    return response.data?.summary ?? null;
  },

  /** Report Klik Marketing (pengunjung unik per hari); saringan sama dengan Report Penjualan. */
  async sellerClickReport(params = {}, options = {}) {
    const response = await apiClient.get(`/seller/affiliate-click-report${reportQuery(params)}`, options);
    return response.data?.report ?? null;
  },

  /** Tab Booking Fee, Dibagikan, Pelunasan, dan Alur di Komisi Marketing (saringan sama). */
  async sellerFlowReport(params = {}, options = {}) {
    const response = await apiClient.get(`/seller/affiliate-flow-report${reportQuery(params)}`, options);
    return response.data?.report ?? null;
  },

  async sellerUpsertGlobalCommissionRule(payload = {}, options = {}) {
    const response = await apiClient.patch("/seller/affiliate-commission-rules/global", payload, options);
    return response.data?.rule ?? null;
  },

  async sellerCreateCommissionOverride(payload = {}, options = {}) {
    const response = await apiClient.post("/seller/affiliate-commission-rules/overrides", payload, options);
    return response.data?.rule ?? null;
  },

  async sellerUpdateCommissionOverride(ruleId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/seller/affiliate-commission-rules/overrides/${encodeURIComponent(ruleId)}`, payload, options);
    return response.data?.rule ?? null;
  },

  async recordClick(payload = {}, options = {}) {
    const response = await apiClient.post("/affiliate/clicks", payload, options);
    return response.data?.click ?? null;
  },
};

function reportQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      query.set(key, String(value));
    }
  });
  const text = query.toString();
  return text ? `?${text}` : "";
}
