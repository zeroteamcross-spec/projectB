import { apiClient } from "../core/apiClient.js";

/** Data Pelanggan: isian popup "Chat dengan Showroom". */
export const customerContactsResource = {
  /**
   * Publik. Dikirim tepat saat WhatsApp dibuka, jadi memakai keepalive supaya
   * tetap sampai walau halaman langsung ditinggalkan. Nomor tujuan dan
   * marketing-nya ditentukan server dari showroom_slug + referral_code.
   */
  record({ customerName, customerPhone, showroomSlug, referralCode = "" } = {}) {
    return apiClient.post("/customer-contacts", {
      customer_name: customerName,
      customer_phone: customerPhone,
      showroom_slug: showroomSlug,
      ...(referralCode ? { referral_code: referralCode } : {}),
    }, { keepalive: true });
  },

  /** Pemilik showroom: semua data pelanggan satu cabang (pagination di frontend). */
  async listForShowroom(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/customer-contacts`, options);
    return {
      contacts: response.data?.contacts ?? [],
      meta: response.meta ?? {},
    };
  },
};
