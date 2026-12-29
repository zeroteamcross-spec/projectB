import { customerContactsResource } from "../../../resources/customerContactsResource.js";
import { dealerVisitsResource } from "../../../resources/dealerVisitsResource.js";
import { filterCustomerContacts } from "../../../utils/customerContactText.js";
import { listLoadFailed } from "../../../utils/pageLoadFailure.js";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Halaman Pelanggan akun Marketing (tugas 093): isian popup "Chat" dari
 * pembeli yang datang lewat link Marketing ini. Chat yang dialihkan ke
 * showroom datang tanpa nomor (customer_phone null, is_chat_target false).
 */
export const affiliateCustomerService = {
  /** Loader preload: semua pelanggan Marketing ini (pagination di frontend). */
  async load({ signal } = {}) {
    try {
      return await customerContactsResource.listForAffiliate({ signal });
    } catch {
      return listLoadFailed({ contacts: [], meta: {} });
    }
  },

  /** Loader preload tab Visit Dealer: kunjungan pelanggan Marketing ini (hanya lihat). */
  async loadVisits({ signal } = {}) {
    try {
      return { visits: await dealerVisitsResource.affiliateList({ signal }) };
    } catch {
      return listLoadFailed({ visits: [], meta: {} });
    }
  },

  filter: filterCustomerContacts,

  /** Angka kepala halaman: pelanggan, chat, chat 7 hari terakhir, dialihkan. */
  summary(contacts = [], now = Date.now()) {
    const list = Array.isArray(contacts) ? contacts : [];
    return {
      total: list.length,
      chats: list.reduce((total, contact) => total + (Number(contact?.contact_count ?? 0) || 0), 0),
      recent: list.filter((contact) => {
        const time = Date.parse(String(contact?.last_contacted_at ?? "").replace(" ", "T"));
        return Number.isFinite(time) && time >= now - WEEK_MS;
      }).length,
      redirected: list.filter((contact) => contact?.is_chat_target === false).length,
    };
  },

  /** Nama cabang hanya ditulis bila pelanggannya dari lebih dari satu showroom. */
  hasManyShowrooms(contacts = []) {
    return new Set((Array.isArray(contacts) ? contacts : []).map((contact) => contact?.showroom_id).filter(Boolean)).size > 1;
  },
};
