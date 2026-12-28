import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { appStore } from "../../../state/store.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";
import { ShowroomSectionCard } from "./sellerShowroomView.js";

/**
 * Saklar "Alihkan chat ke Showroom" di menu Marketing (2026-12-28). Menyala:
 * pembeli yang datang dari link marketing chat ke WhatsApp showroom, dan
 * chatnya tetap tercatat atas nama marketing itu di Data Pelanggan.
 * Pengaturannya ikut di meta daftar marketing (meta.chat_settings).
 */
const STYLE_ID = "slraf-chat-style";
const INPUT_ID = "slraf_chat_to_showroom_input";
let saving = false;

/** null bila server belum mengirim pengaturannya (pemilik tanpa showroom). */
export function SellerAffiliateChatSection({ settings = null } = {}) {
  if (!settings || typeof settings !== "object") {
    return null;
  }
  ensureStyle();

  const on = settings.is_chat_to_showroom === true;
  const number = String(settings.showroom_whatsapp ?? "").trim();
  const { card, body } = ShowroomSectionCard({
    id: "slraf_chat_section",
    icon: "whatsapp",
    title: "Alihkan chat ke Showroom",
    aside: chatSwitch({ on, disabled: saving || (!on && !number) }),
  });
  const title = card.querySelector(".slrs-sec-title");
  if (title) {
    title.id = "slraf_chat_title";
  }

  const note = document.createElement("p");
  note.id = "slraf_chat_note";
  note.className = "slrafchat-note";
  note.textContent = on
    ? `Pembeli dari link marketing chat ke WhatsApp showroom ${sellerCustomerService.displayPhone(internationalNumber(number))}. Chatnya tetap tercatat atas nama marketing di Data Pelanggan.`
    : "Pembeli dari link marketing chat ke WhatsApp marketing masing-masing.";
  body.append(note);

  if (!number) {
    const warn = document.createElement("p");
    warn.id = "slraf_chat_number_notice";
    warn.className = "slraf-msg is-warn";
    warn.setAttribute("role", "status");
    warn.textContent = "Nomor WhatsApp showroom belum diisi. Isi dulu di Showroom Saya supaya chat bisa dialihkan.";
    body.append(warn);
  }
  return card;
}

/** 0812..., +62 812..., 812... -> 62812..., bentuk yang dibaca displayPhone(). */
function internationalNumber(value) {
  const digits = String(value ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits.startsWith("8") ? `62${digits}` : digits;
}

function chatSwitch({ on, disabled }) {
  const label = document.createElement("label");
  label.className = "slrafchat-switch";
  label.htmlFor = INPUT_ID;
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = INPUT_ID;
  input.checked = on;
  input.disabled = disabled;
  input.setAttribute("role", "switch");
  input.setAttribute("aria-labelledby", "slraf_chat_title");
  input.addEventListener("change", () => save(input.checked));
  const track = document.createElement("span");
  track.className = "slrafchat-track";
  track.setAttribute("aria-hidden", "true");
  label.append(input, track);
  return label;
}

async function save(enabled) {
  if (saving) {
    return;
  }
  saving = true;
  const input = document.getElementById(INPUT_ID);
  if (input) {
    input.disabled = true;
  }
  try {
    const settings = await affiliatesResource.sellerUpdateChatSettings(enabled);
    saving = false;
    storeSettings(settings);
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

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrafchat-note { margin: 0; font-size: 0.8125rem; line-height: 1.5; color: var(--slrs-muted, #475569); }
    #slraf_chat_number_notice { margin-top: 0.625rem; }
    .slrafchat-switch { position: relative; display: inline-flex; align-items: center; flex: none; min-width: 44px; min-height: 44px; margin-block: -0.625rem; justify-content: flex-end; cursor: pointer; }
    .slrafchat-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
    .slrafchat-track { position: relative; flex: none; width: 2.75rem; height: 1.5rem; border-radius: 999px; background: #cbd5e1; transition: background 0.15s ease; }
    .slrafchat-track::after { content: ""; position: absolute; top: 0.1875rem; left: 0.1875rem; width: 1.125rem; height: 1.125rem; border-radius: 999px; background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25); transition: transform 0.15s ease; }
    .slrafchat-switch input:checked + .slrafchat-track { background: #16a34a; }
    .slrafchat-switch input:checked + .slrafchat-track::after { transform: translateX(1.25rem); }
    .slrafchat-switch input:focus-visible + .slrafchat-track { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrafchat-switch input:disabled + .slrafchat-track { opacity: 0.55; }
    .slrafchat-switch:has(input:disabled) { cursor: not-allowed; }
  `;
  document.head.append(style);
}
