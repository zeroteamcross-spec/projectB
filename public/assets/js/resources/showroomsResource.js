import { apiClient } from "../core/apiClient.js";

export const showroomsResource = {
  async validateSlug(slug, options = {}) {
    const response = await apiClient.get(`/showrooms/slugs/${encodeURIComponent(slug)}/validate`, options);
    return response.data?.showroom ?? null;
  },

  async mine(options = {}) {
    const response = await apiClient.get("/showrooms/me", options);
    return response.data?.showroom ?? null;
  },

  async updateMine(payload = {}, options = {}) {
    const response = await apiClient.patch("/showrooms/me", payload, options);
    return response.data?.showroom ?? null;
  },

  async uploadBrandingIcon(file, options = {}) {
    const formData = new FormData();
    formData.append("icon", file);
    const response = await apiClient.post("/showrooms/me/branding-icon", formData, options);
    return response.data?.asset ?? null;
  },

  async uploadBrandingLogo(file, options = {}) {
    const formData = new FormData();
    formData.append("icon", file);
    const response = await apiClient.post("/showrooms/me/branding-logo", formData, options);
    return response.data?.asset ?? null;
  },

  async submitSubscriptionProof(file, note = "", options = {}) {
    const formData = new FormData();
    formData.append("proof", file);
    if (note) {
      formData.append("note", note);
    }
    const response = await apiClient.post("/showrooms/me/subscription/proof", formData, options);
    return response.data?.showroom ?? null;
  },

  async deactivate(showroomId, reason, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/deactivate`, { reason }, options);
    return response.data?.showroom ?? null;
  },

  async activate(showroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/activate`, {}, options);
    return response.data?.showroom ?? null;
  },

  async confirmSubscriptionPayment(showroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/subscription/confirm`, {}, options);
    return response.data?.showroom ?? null;
  },

  async rejectSubscriptionPayment(showroomId, reason, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/subscription/reject`, { reason }, options);
    return response.data?.showroom ?? null;
  },

  async requestCustomDomain(showroomId, domain, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/custom-domain`, { domain }, options);
    return response.data?.showroom ?? null;
  },

  async checkCustomDomainAvailability(showroomId, domain, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/custom-domain/availability`, { domain }, options);
    return response.data?.availability ?? null;
  },

  async checkCustomDomainDns(showroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/custom-domain/check`, {}, options);
    return response.data?.showroom ?? null;
  },

  async removeCustomDomain(showroomId, options = {}) {
    const response = await apiClient.delete(`/showrooms/${encodeURIComponent(showroomId)}/mine/custom-domain`, options);
    return response.data?.showroom ?? null;
  },

  async activateCustomDomain(showroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/custom-domain/activate`, {}, options);
    return response.data?.showroom ?? null;
  },

  async dueSubscriptions(options = {}) {
    const response = await apiClient.get("/showrooms/subscriptions/due", options);
    return response.data?.showrooms ?? [];
  },

  /**
   * Admin, Master Harga: jumlah showroom per paket dan per durasi, lihat
   * PricingPlanService::usage().
   */
  async planUsage(options = {}) {
    const response = await apiClient.get("/showrooms/plan-usage", options);
    return response.data?.plans ?? [];
  },

  /** Transfer manual dipilih: arahan transfer (rekening + total) dikirim ke email pemilik. */
  async sendSubscriptionManualInstructions(options = {}) {
    const response = await apiClient.post("/showrooms/me/subscription/manual/instructions", {}, options);
    return Boolean(response.data?.queued);
  },

  async sendSubscriptionManualInstructionsFor(showroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/subscription/manual/instructions`, {}, options);
    return Boolean(response.data?.queued);
  },

  async createSubscriptionMidtransCharge(bank, options = {}) {
    const response = await apiClient.post("/showrooms/me/subscription/midtrans/charge", { bank }, options);
    return response.data?.showroom ?? null;
  },

  async subscriptionHistory(options = {}) {
    const response = await apiClient.get("/showrooms/me/subscription/history", options);
    return response.data?.history ?? [];
  },

  async subscriptionHistoryFor(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/subscription/history`, options);
    return response.data?.history ?? [];
  },

  // --- Fitur multi-cabang: satu akun bisa punya banyak showroom, method di
  // bawah ini semuanya menerima showroom_id eksplisit (bukan lagi menebak
  // "showroom milik akun ini" seperti method /me di atas). Method /me di
  // atas TETAP dipakai (jalur cabang pertama, kompatibilitas mundur) --
  // tidak dihapus, tidak diubah.

  async mineList(options = {}) {
    const response = await apiClient.get("/showrooms/mine", options);
    return response.data?.showrooms ?? [];
  },

  async createBranch(payload = {}, options = {}) {
    const response = await apiClient.post("/showrooms", payload, options);
    return response.data?.showroom ?? null;
  },

  async mineById(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine`, options);
    return response.data?.showroom ?? null;
  },

  async updateBranch(showroomId, payload = {}, options = {}) {
    const response = await apiClient.patch(`/showrooms/${encodeURIComponent(showroomId)}/mine`, payload, options);
    return response.data?.showroom ?? null;
  },

  // Master Menu: semua nama menu pilihan showroom ({ kunci menu: nama };
  // objek kosong = semua nama awal) dan semua kunci menu yang disembunyikan
  // (daftar kosong = semua tampil).
  async updateMenuSettings(showroomId, { labels = {}, hiddenMenus = [] } = {}, options = {}) {
    const response = await apiClient.put(
      `/showrooms/${encodeURIComponent(showroomId)}/mine/menu-labels`,
      { labels, hidden_menus: hiddenMenus },
      options,
    );
    return {
      labels: response.data?.menu_labels ?? {},
      hidden: Array.isArray(response.data?.hidden_menus) ? response.data.hidden_menus : [],
    };
  },

  // WA Gateway (ShowroomWaGatewayController): status nomor WhatsApp
  // showroom, siapkan QR, QR terbaru, dan putuskan. Status:
  // { configured, allowed, plan_name, status, phone, name }.
  async waGateway(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway`, options);
    return response.data?.wa_gateway ?? null;
  },

  async waGatewayConnect(showroomId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway/connect`, {}, options);
    return response.data?.wa_gateway ?? null;
  },

  async waGatewayQr(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway/qr`, options);
    return {
      gateway: response.data?.wa_gateway ?? null,
      qr: typeof response.data?.qr === "string" && response.data.qr.startsWith("data:image/png;base64,") ? response.data.qr : null,
    };
  },

  async waGatewayDisconnect(showroomId, options = {}) {
    const response = await apiClient.delete(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway`, options);
    return response.data?.wa_gateway ?? null;
  },

  // Notifikasi WA (tugas 084): pengaturan pemilik per kejadian dan riwayat
  // kirim. Pengaturan: { events: [...], showroom_phone, template_max }.
  async waNotifications(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway/notifications`, options);
    return response.data?.notifications ?? null;
  },

  async waNotificationsUpdate(showroomId, settings, options = {}) {
    const response = await apiClient.put(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway/notifications`, { settings }, options);
    return response.data?.notifications ?? null;
  },

  async waMessages(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/wa-gateway/messages`, options);
    return Array.isArray(response.data?.messages) ? response.data.messages : [];
  },

  async uploadBrandingIconFor(showroomId, file, options = {}) {
    const formData = new FormData();
    formData.append("icon", file);
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/branding-icon`, formData, options);
    return response.data?.asset ?? null;
  },

  async uploadBrandingLogoFor(showroomId, file, options = {}) {
    const formData = new FormData();
    formData.append("icon", file);
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/branding-logo`, formData, options);
    return response.data?.asset ?? null;
  },

  async submitSubscriptionProofFor(showroomId, file, note = "", options = {}) {
    const formData = new FormData();
    formData.append("proof", file);
    if (note) {
      formData.append("note", note);
    }
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/subscription/proof`, formData, options);
    return response.data?.showroom ?? null;
  },

  async createSubscriptionMidtransChargeFor(showroomId, bank, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/subscription/midtrans/charge`, { bank }, options);
    return response.data?.showroom ?? null;
  },

  async subscriptionHistoryForOwned(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/subscription/history`, options);
    return response.data?.history ?? [];
  },

  // --- Add-on paket (Add-on Listing / Add-on Marketing), lihat
  // ShowroomAddonController. Semua jalur /me memakai showroom pertama akun.

  async addons(options = {}) {
    const response = await apiClient.get("/showrooms/me/addons", options);
    return response.data?.addons ?? null;
  },

  async purchaseAddonWithProof(addonOptionId, file, note = "", options = {}) {
    const formData = new FormData();
    formData.append("addon_option_id", addonOptionId);
    formData.append("proof", file);
    if (note) {
      formData.append("note", note);
    }
    const response = await apiClient.post("/showrooms/me/addons/payments/proof", formData, options);
    return response.data?.addons ?? null;
  },

  /** bank: bca | bni | bri | mandiri | qris. Pilihan Rp 0 langsung aktif tanpa pembayaran. */
  /** Transfer manual dipilih untuk satu pilihan add-on: arahan transfer dikirim ke email pemilik. */
  async sendAddonManualInstructions(addonOptionId, options = {}) {
    const response = await apiClient.post("/showrooms/me/addons/payments/manual/instructions", { addon_option_id: addonOptionId }, options);
    return Boolean(response.data?.queued);
  },

  async purchaseAddonWithMidtrans(addonOptionId, bank, options = {}) {
    const response = await apiClient.post("/showrooms/me/addons/payments/midtrans/charge", { addon_option_id: addonOptionId, bank }, options);
    return response.data?.addons ?? null;
  },

  /** payload: { action: keep | change | stop, addon_option_id (untuk change) }. */
  async setAddonRenewal(type, payload = {}, options = {}) {
    const response = await apiClient.patch(`/showrooms/me/addons/${encodeURIComponent(type)}/renewal`, payload, options);
    return response.data?.addons ?? null;
  },

  async pendingAddonPayments(options = {}) {
    const response = await apiClient.get("/showrooms/addon-payments/pending", options);
    return response.data?.payments ?? [];
  },

  async confirmAddonPayment(paymentId, options = {}) {
    const response = await apiClient.post(`/showrooms/addon-payments/${encodeURIComponent(paymentId)}/confirm`, {}, options);
    return response.data?.payment ?? null;
  },

  async rejectAddonPayment(paymentId, reason, options = {}) {
    const response = await apiClient.post(`/showrooms/addon-payments/${encodeURIComponent(paymentId)}/reject`, { reason }, options);
    return response.data?.payment ?? null;
  },
};
