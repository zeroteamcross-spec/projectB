import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";
import { fillSettingTile } from "./sellerAffiliateSettingTiles.js";

/**
 * Saklar "Alihkan chat ke Showroom" di menu Marketing (2026-12-28), satu petak
 * di baris pengaturan bawah Ringkasan. Menyala: pembeli yang datang dari link
 * marketing chat ke WhatsApp showroom, dan chatnya tetap tercatat atas nama
 * marketing itu di Data Pelanggan. Pengaturannya ikut di meta daftar
 * marketing (meta.chat_settings).
 */
const INPUT_ID = "slraf_chat_to_showroom_input";
let saving = false;

/** null bila server belum mengirim pengaturannya (pemilik tanpa showroom). */
export function SellerAffiliateChatTile({ settings = null } = {}) {
  if (!settings || typeof settings !== "object") {
    return null;
  }
  const on = settings.is_chat_to_showroom === true;
  const number = String(settings.showroom_whatsapp ?? "").trim();
  const status = chatStatus({ on, number });
  return fillSettingTile(document.createElement("div"), {
    id: "slraf_chat_tile",
    icon: "whatsapp",
    title: "Alihkan chat ke Showroom",
    titleId: "slraf_chat_title",
    inputId: INPUT_ID,
    checked: on,
    disabled: saving || (!on && !number),
    onChange: (checked) => save(checked),
    note: status.note,
    noteId: "slraf_chat_note",
    tone: status.tone,
  });
}

/** Satu baris keterangan di bawah saklar. */
function chatStatus({ on, number }) {
  if (!number) {
    return on
      ? { note: "Nomor WA showroom kosong, chat tetap ke marketing", tone: "warn" }
      : { note: "Isi nomor WA di Showroom Saya agar bisa dinyalakan", tone: "warn" };
  }
  return on
    ? { note: `Chat ke WA showroom ${sellerCustomerService.displayPhone(internationalNumber(number))}`, tone: "" }
    : { note: "Chat ke WA masing-masing marketing", tone: "" };
}

/** 0812..., +62 812..., 812... -> 62812..., bentuk yang dibaca displayPhone(). */
function internationalNumber(value) {
  const digits = String(value ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits.startsWith("8") ? `62${digits}` : digits;
}

async function save(enabled) {
  if (saving) {
    return;
  }
  saving = true;
  const hadFocus = document.activeElement?.id === INPUT_ID;
  const input = document.getElementById(INPUT_ID);
  if (input) {
    input.disabled = true;
  }
  try {
    const settings = await affiliatesResource.sellerUpdateChatSettings(enabled);
    saving = false;
    storeSettings(settings);
    if (hadFocus) {
      requestAnimationFrame(() => document.getElementById(INPUT_ID)?.focus());
    }
    showToast(enabled ? "Chat marketing dialihkan ke WhatsApp showroom." : "Chat marketing kembali ke WhatsApp marketing.", { type: "success" });
  } catch (error) {
    saving = false;
    const current = document.getElementById(INPUT_ID);
    if (current) {
      current.checked = !enabled;
      current.disabled = false;
    }
    showToast(apiErrorMessage(error, "Pengaturan chat gagal disimpan."), { type: "error" });
  }
}

/** Simpan ke data daftar marketing (kerja + snapshot) supaya halaman ikut berubah. */
function storeSettings(settings) {
  if (!settings) {
    return;
  }
  const working = appStore.get("working.sellerAffiliates.affiliates.data", null);
  if (working) {
    appStore.patchState("working.sellerAffiliates.affiliates", {
      data: { ...working, meta: { ...(working.meta ?? {}), chat_settings: settings } },
      hydratedAt: Date.now(),
    }, "seller-affiliates:chat-settings");
  }
  const snapshot = appStore.get("snapshot.seller.affiliates.data", null);
  if (snapshot) {
    appStore.patchState("snapshot.seller.affiliates", {
      data: { ...snapshot, meta: { ...(snapshot.meta ?? {}), chat_settings: settings } },
    }, "seller-affiliates:chat-settings-snapshot");
  }
}
