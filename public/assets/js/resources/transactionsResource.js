import { apiClient } from "../core/apiClient.js";
import { toQueryString } from "../utils/queryString.js";

export const transactionsResource = {
  async create(payload = {}, options = {}) {
    const response = await apiClient.post("/transactions", payload, options);
    return response.data?.transaction ?? null;
  },

  async list(filters = {}, options = {}) {
    const response = await apiClient.get(`/transactions${toQueryString(filters)}`, options);
    return {
      transactions: response.data?.transactions ?? [],
      meta: response.meta ?? {},
    };
  },

  /** Jumlah transaksi per kelompok status (Dashboard showroom). */
  async summary(options = {}) {
    const response = await apiClient.get("/transactions/summary", options);
    return response.data?.summary ?? null;
  },

  /** Data grafik Dashboard showroom (per bulan & per status). */
  async stats(options = {}) {
    const response = await apiClient.get("/transactions/stats", options);
    return response.data?.stats ?? null;
  },

  async detail(id, options = {}) {
    const response = await apiClient.get(`/transactions/${encodeURIComponent(id)}`, options);
    return response.data?.transaction ?? null;
  },

  async status(id, options = {}) {
    const response = await apiClient.get(`/transactions/${encodeURIComponent(id)}/status`, options);
    return response.data?.transaction ?? null;
  },

  async syncPaymentStatus(id, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/payment-status/sync`, {}, options);
    return response.data?.transaction ?? null;
  },

  async updateStatus(id, payload = {}, options = {}) {
    const response = await apiClient.patch(`/transactions/${encodeURIComponent(id)}/status`, payload, options);
    return response.data?.transaction ?? null;
  },

  async updateFulfillmentChecklist(id, payload = {}, options = {}) {
    const response = await apiClient.patch(`/transactions/${encodeURIComponent(id)}/fulfillment-checklist`, payload, options);
    return response.data?.transaction ?? null;
  },

  async completePayment(id, payload = {}, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/complete-payment`, payload, options);
    return response.data?.transaction ?? null;
  },

  /** Pembeli membatalkan tagihan VA pelunasan yang masih aktif. */
  async cancelCompletionPayment(id, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/complete-payment/cancel`, {}, options);
    return response.data?.transaction ?? null;
  },

  /** Pembeli mengirim bukti transfer pelunasan ke rekening showroom. */
  async submitCompletionTransferProof(id, file, note = "", options = {}) {
    const formData = new FormData();
    formData.append("proof", file);
    if (note) {
      formData.append("note", note);
    }

    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/completion-transfer/proof`, formData, options);
    return response.data?.transaction ?? null;
  },

  async confirmCompletionTransfer(id, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/completion-transfer/confirm`, {}, options);
    return response.data?.transaction ?? null;
  },

  async rejectCompletionTransfer(id, reason, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/completion-transfer/reject`, { reason }, options);
    return response.data?.transaction ?? null;
  },

  async cancel(id, payload = {}, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/cancel`, payload, options);
    return response.data?.transaction ?? null;
  },

  async returnTransaction(id, payload = {}, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/return`, payload, options);
    return response.data?.transaction ?? null;
  },

  /** Showroom mencatat pelunasan Cash/Kredit: dp_paid -> paid. */
  async recordCompletion(id, payload = {}, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/completion`, payload, options);
    return response.data?.transaction ?? null;
  },

  /** Showroom menandai unit sudah diserahkan: paid -> completed. Foto opsional. */
  async markDelivered(id, { delivered_at, delivery_note = "", photo = null } = {}, options = {}) {
    const formData = new FormData();
    formData.append("delivered_at", delivered_at ?? "");
    if (delivery_note) {
      formData.append("delivery_note", delivery_note);
    }
    if (photo) {
      formData.append("photo", photo);
    }

    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/delivery`, formData, options);
    return response.data?.transaction ?? null;
  },

  async submitManualTransferProof(id, file, note = "", options = {}) {
    const formData = new FormData();
    formData.append("proof", file);
    if (note) {
      formData.append("note", note);
    }

    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/manual-transfer/proof`, formData, options);
    return response.data?.transaction ?? null;
  },

  async confirmManualTransfer(id, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/manual-transfer/confirm`, {}, options);
    return response.data?.transaction ?? null;
  },

  async rejectManualTransfer(id, reason, options = {}) {
    const response = await apiClient.post(`/transactions/${encodeURIComponent(id)}/manual-transfer/reject`, { reason }, options);
    return response.data?.transaction ?? null;
  },

  async downloadPaymentQr(id, options = {}) {
    const response = await fetch(apiClient.url(`/transactions/${encodeURIComponent(id)}/payment-qr`), {
      method: "GET",
      credentials: apiClient.credentials,
      headers: {
        Accept: "image/png,image/jpeg,image/webp,image/*,application/json",
      },
      signal: options.signal ?? null,
    });

    if (!response.ok) {
      let message = "Gagal mengunduh QR pembayaran.";
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        try {
          const payload = await response.json();
          message = payload?.message || message;
        } catch {
          // ignore invalid error payload
        }
      }

      throw new Error(message);
    }

    return {
      blob: await response.blob(),
      contentType: response.headers.get("content-type") || "image/png",
    };
  },
};
