import { apiClient } from "../core/apiClient.js";

export const affiliateDashboardResource = {
  async me(options = {}) {
    const response = await apiClient.get("/affiliate/me", options);
    return response.data?.affiliate ?? null;
  },

  // Profil marketing: simpan rekening komisi sendiri (tugas 085).
  async updateBankAccount(payload = {}, options = {}) {
    const response = await apiClient.patch("/affiliate/me/bank-account", payload, options);
    return response.data?.affiliate ?? null;
  },

  // Data grafik Dashboard marketing (GET /affiliate/me/stats).
  async stats(options = {}) {
    const response = await apiClient.get("/affiliate/me/stats", options);
    return response.data?.stats ?? null;
  },

  async clicks(params = {}, options = {}) {
    const query = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, String(value));
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiClient.get(`/affiliate/me/clicks${suffix}`, options);
    return {
      clicks: response.data?.clicks ?? [],
      summary: response.data?.summary ?? {},
      meta: response.meta ?? {},
    };
  },

  async ledgers(params = {}, options = {}) {
    const query = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, String(value));
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiClient.get(`/affiliate/me/ledgers${suffix}`, options);
    return {
      ledgers: response.data?.ledgers ?? [],
      summary: response.data?.summary ?? {},
      meta: response.meta ?? {},
    };
  },

  async settlements(params = {}, options = {}) {
    const query = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, String(value));
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const response = await apiClient.get(`/affiliate/me/settlements${suffix}`, options);
    return {
      summary: response.data?.summary ?? {},
      eligible_ledgers: response.data?.eligible_ledgers ?? [],
      settlements: response.data?.settlements ?? [],
      meta: response.meta ?? {},
    };
  },
};
