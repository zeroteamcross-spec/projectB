import { customerContactsResource } from "../../../resources/customerContactsResource.js";
import { customerWhatsappUrl, displayCustomerPhone, filterCustomerContacts, formatContactTime } from "../../../utils/customerContactText.js";
import { listLoadFailed } from "../../../utils/pageLoadFailure.js";
import { activeShowroom } from "../state/activeShowroom.js";

/** Data Pelanggan pemilik showroom (isian popup "Chat dengan Showroom"). */
export const sellerCustomerService = {
  /** Loader preload: semua data pelanggan cabang yang sedang dikelola. */
  async load({ signal } = {}) {
    try {
      const showroom = await activeShowroom.resolveMine({ signal });
      if (!showroom?.id) {
        return { contacts: [], meta: { total: 0 } };
      }
      return await customerContactsResource.listForShowroom(showroom.id, { signal });
    } catch {
      return listLoadFailed({ contacts: [], meta: {} });
    }
  },

  /** Cari nama atau nomor; 0812... juga cocok dengan nomor tersimpan 62812... */
  filter: filterCustomerContacts,

  /** 6281234567890 -> 0812-3456-7890; nomor luar negeri ditulis +kode negara. */
  displayPhone: displayCustomerPhone,

  whatsappUrl: customerWhatsappUrl,

  /** Waktu server (YYYY-MM-DD HH:MM:SS) dibaca sebagai waktu lokal di semua browser. */
  formatDateTime: formatContactTime,

  /** Tujuan chat: marketing (bila lewat link marketing) atau nomor showroom. */
  targetLabel(contact) {
    // is_chat_target false: datang dari link marketing, tetapi chatnya
    // dialihkan ke nomor showroom ("Alihkan chat ke Showroom").
    if (contact?.affiliate && contact.affiliate.is_chat_target !== false) {
      const name = String(contact.affiliate.name ?? "").trim() || String(contact.affiliate.referral_code ?? "").trim();
      return name ? `Marketing ${name}` : "Marketing";
    }
    return "Nomor showroom";
  },

  /** Marketing yang membawa pembeli bila chatnya dialihkan ke showroom, atau "". */
  referrerLabel(contact) {
    if (!contact?.affiliate || contact.affiliate.is_chat_target !== false) {
      return "";
    }
    const name = String(contact.affiliate.name ?? "").trim() || String(contact.affiliate.referral_code ?? "").trim();
    return name ? `Marketing ${name}` : "Marketing";
  },
};
