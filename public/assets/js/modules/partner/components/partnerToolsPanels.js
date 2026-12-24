import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { billingOptionLabel } from "../../../utils/planBillingOptions.js";
import { partnerButtonClass, partnerMessage, text } from "./partnerAccountLayout.js";
import { sectionTitle } from "./partnerHomeCharts.js";
import { softBox, toneCard } from "./partnerPageParts.js";
import { planChoice } from "./partnerPlanPicker.js";
import { settingsLink } from "./partnerPromoMaker.js";
import { partnerRecommendationCard } from "./partnerRecommendation.js";
import { PARTNER_MESSAGES, readableWhatsapp, whatsappTextUrl } from "../services/partnerToolsContent.js";

/**
 * Bagian Tools Mitra selain pembuat gambar: pesan WhatsApp siap kirim,
 * pratinjau tombol WhatsApp "Butuh info lebih lanjut?" di carlynk.id, hitung komisi per
 * paket, dan data promosi (sapaan serta nomor WhatsApp).
 */

/**
 * Pesan WhatsApp: setiap pesan dengan tombol Salin dan Kirim ke WA. Dengan
 * satu paket dipilih, pesan menyebut paket dan harganya dan memakai link
 * paket itu.
 */
export function messagesCard({ data, plans = [], planId = "", starting = null, onPlan }) {
  const card = toneCard("partner_tools_messages", "green");
  const list = document.createElement("div");
  list.className = "grid min-w-0 gap-3";
  PARTNER_MESSAGES.forEach((message) => {
    const body = message.text({ name: data.name, link: data.link, price: data.priceText, plan: data.plan });
    const item = document.createElement("article");
    item.id = `partner_tools_message_${message.id}`;
    item.className = "grid min-w-0 gap-2.5 rounded-[1.15rem] border border-[rgba(47,42,38,0.08)] bg-white p-3.5";
    const head = document.createElement("div");
    head.className = "grid min-w-0 gap-0.5";
    head.append(
      text("h3", "text-sm font-black text-[var(--pb-text-strong)]", message.title),
      text("p", "text-[11px] font-semibold text-[var(--pb-text-muted)]", message.use),
    );
    const preview = text("p", "whitespace-pre-line rounded-[0.9rem] bg-[#f4f8f6] px-3 py-2.5 text-xs leading-relaxed text-[var(--pb-text)]", body);
    preview.style.overflowWrap = "anywhere";

    const copy = document.createElement("button");
    copy.type = "button";
    copy.id = `partner_tools_message_${message.id}_copy`;
    copy.className = partnerButtonClass(false);
    const copyLabel = text("span", "", "Salin");
    copy.append(createIcon("clipboard", { className: "h-4 w-4" }), copyLabel);
    copy.addEventListener("click", async () => {
      const copied = await copyTextToClipboard(body);
      showToast(copied ? "Pesan disalin." : "Pesan belum bisa disalin. Tekan lama teksnya untuk menyalin.", { type: copied ? "success" : "error" });
      if (copied) {
        copyLabel.textContent = "Tersalin";
        setTimeout(() => {
          copyLabel.textContent = "Salin";
        }, 1800);
      }
    });
    const send = document.createElement("a");
    send.id = `partner_tools_message_${message.id}_send`;
    send.className = partnerButtonClass(true);
    send.href = whatsappTextUrl(body);
    send.target = "_blank";
    send.rel = "noopener";
    send.append(createIcon("whatsapp", { className: "h-4 w-4" }), text("span", "", "Kirim ke WA"));
    const actions = document.createElement("div");
    actions.className = "grid min-w-0 grid-cols-2 gap-2";
    actions.append(copy, send);

    item.append(head, preview, actions);
    list.append(item);
  });

  card.append(
    sectionTitle({ icon: "whatsapp", tone: "green", title: "Pesan WhatsApp", subtitle: "Link Mitra Anda sudah ada di setiap pesan" }),
    ...planChoice({ id: "partner_tools_messages_plan", plans, value: planId, starting, onChange: onPlan }),
    list,
  );
  if (!data.priceText) {
    card.append(text("p", "text-xs text-[var(--pb-text-muted)]", "Harga paket belum bisa dimuat, jadi kalimat harga tidak ikut di pesan."));
  }
  return card;
}

/** Halaman promosi: pratinjau tombol WhatsApp yang tampil di carlynk.id saat link Mitra dibuka. */
export function landingCard({ data, partner, onOpenSettings, onCopyLink }) {
  const card = toneCard("partner_tools_landing", "blue");
  const frame = document.createElement("div");
  frame.className = "grid min-w-0 justify-items-center gap-3 rounded-[1.25rem] bg-[linear-gradient(160deg,#00363c,#006a73)] px-4 py-5";
  const preview = partnerRecommendationCard({
      full_name: partner.full_name,
      city_name: partner.city_name,
      promo_greeting: partner.promo_greeting,
      whatsapp_number: partner.is_phone_public ? partner.phone_number : null,
  }, { preview: true });
  preview.classList.add("justify-self-end");
  frame.append(
    text("p", "text-[11px] font-semibold text-white/75", partner.is_phone_public ? "Tampil di pojok kanan bawah carlynk.id" : "Tidak tampil di carlynk.id"),
    preview,
  );

  const copy = document.createElement("button");
  copy.type = "button";
  copy.id = "partner_tools_landing_copy";
  copy.className = partnerButtonClass(true);
  copy.append(createIcon("link", { className: "h-4 w-4" }), text("span", "", "Salin link Mitra"));
  copy.addEventListener("click", () => onCopyLink?.());

  const note = text("span", "min-w-0", partner.is_phone_public
    ? "Tombol WhatsApp membuka chat ke nomor Anda. "
    : "Nomor WhatsApp Anda disembunyikan, jadi tombol WhatsApp tidak tampil. ");
  note.append(settingsLink("partner_tools_landing_settings", onOpenSettings, "Ubah di Data promosi"));

  card.append(
    sectionTitle({ icon: "globe", tone: "blue", title: "Halaman promosi", subtitle: "Link Anda membuka carlynk.id dengan nama Anda" }),
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Saat calon pemilik showroom membuka link Mitra Anda, halaman depan carlynk.id dan halaman Fitur Lengkap menampilkan tombol ini. Sekali ketuk, chat WhatsApp ke Anda terbuka. Tombolnya tetap tampil saat ia kembali lagi nanti dari browser yang sama."),
    frame,
    softBox({ id: "partner_tools_landing_note", icon: "info", tone: "blue", children: [note] }),
    text("p", "break-all rounded-[0.9rem] bg-[var(--pb-surface-muted)] px-3 py-2.5 text-xs font-bold text-[var(--pb-text-strong)]", data.link),
    copy,
  );
  return card;
}

/** Hitung komisi: komisi setiap pilihan harga paket aktif. */
export function commissionCard({ rates, loading, error, onRetry }) {
  const card = toneCard("partner_tools_commission", "gold");
  card.append(sectionTitle({ icon: "percent", tone: "gold", title: "Hitung komisi", subtitle: "Dari pembayaran pertama showroom Anda" }));
  if (loading) {
    const wait = text("p", "text-xs font-semibold text-[var(--pb-text-muted)]", "Memuat komisi per paket...");
    wait.setAttribute("role", "status");
    card.append(wait);
    return card;
  }
  if (error) {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.id = "partner_tools_commission_retry";
    retry.className = partnerButtonClass(false);
    retry.append(createIcon("refresh", { className: "h-4 w-4" }), text("span", "", "Coba lagi"));
    retry.addEventListener("click", () => onRetry?.());
    card.append(partnerMessage(error, "partner_tools_commission_error", "error"), retry);
    return card;
  }
  const plans = Array.isArray(rates) ? rates : [];
  const anyCommission = plans.some((plan) => plan.options?.some((option) => Number(option.commission_amount) > 0));
  if (!plans.length || !anyCommission) {
    card.append(softBox({ id: "partner_tools_commission_empty", icon: "info", tone: "muted", children: [text("span", "min-w-0", "Komisi paket belum diatur oleh admin Carlynk. Angkanya tampil di sini setelah diatur.")] }));
    return card;
  }

  const list = document.createElement("div");
  list.className = "grid min-w-0 gap-2.5";
  plans.forEach((plan) => {
    const item = document.createElement("article");
    item.id = `partner_tools_commission_${String(plan.plan_id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
    item.className = "grid min-w-0 gap-2 rounded-[1.15rem] border border-[rgba(47,42,38,0.08)] bg-white p-3.5";
    const head = document.createElement("div");
    head.className = "flex min-w-0 items-center justify-between gap-2";
    head.append(text("h3", "min-w-0 truncate text-sm font-black text-[var(--pb-text-strong)]", plan.plan_name));
    if (plan.is_recommended) {
      head.append(text("span", "shrink-0 rounded-full bg-[#fdf4dc] px-2.5 py-1 text-[10px] font-black text-[#7a4f00]", "Rekomendasi"));
    }
    const rows = document.createElement("dl");
    rows.className = "grid min-w-0 gap-1.5";
    (plan.options ?? []).forEach((option) => {
      const row = document.createElement("div");
      row.className = "flex min-w-0 items-center justify-between gap-3 rounded-[0.8rem] bg-[var(--pb-surface-muted)] px-3 py-2";
      const left = document.createElement("dt");
      left.className = "grid min-w-0 gap-0.5";
      left.append(
        text("span", "truncate text-xs font-bold text-[var(--pb-text-strong)]", billingOptionLabel(option)),
        text("span", "truncate text-[11px] text-[var(--pb-text-muted)]", `Bayar ${formatCurrency(option.price)}`),
      );
      const amount = Number(option.commission_amount);
      const right = text("dd", amount > 0
        ? "shrink-0 text-right text-sm font-black text-[#00664f]"
        : "shrink-0 text-right text-[11px] font-semibold text-[var(--pb-text-muted)]", amount > 0 ? formatCurrency(amount) : "Tanpa komisi");
      if (amount > 0 && option.commission_type === "percent") {
        right.title = `${String(option.commission_value).replace(".", ",")}% dari harga yang dibayar`;
      }
      row.append(left, right);
      rows.append(row);
    });
    item.append(head, rows);
    list.append(item);
  });

  card.append(
    list,
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Komisi dihitung dari pembayaran pertama showroom yang mendaftar lewat link Anda. Perpanjangan dan add-on tidak dihitung. Angka bisa berubah bila admin mengubah harga atau komisi; komisi yang sudah tercatat tidak ikut berubah."),
  );
  return card;
}

/**
 * Data promosi: nama, kota, dan nomor dari Profil (diubah di sana), pilihan
 * menampilkan nomor WhatsApp, dan sapaan singkat.
 */
export function settingsCard({ partner, draft, errors, saving, error, maxLength, onChange, onSave, onOpenProfile }) {
  const card = toneCard("partner_tools_settings", "sand");
  const form = document.createElement("form");
  form.id = "partner_tools_settings_form";
  form.className = "grid min-w-0 gap-3.5";
  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSave?.();
  });

  const facts = document.createElement("dl");
  facts.className = "grid min-w-0 gap-1.5 rounded-[1.1rem] bg-[var(--pb-surface-muted)] p-3";
  [
    ["Nama", partner.full_name],
    ["Kota", partner.city_name],
    ["Nomor WhatsApp", readableWhatsapp(partner.phone_number)],
  ].forEach(([key, value]) => {
    const row = document.createElement("div");
    row.className = "flex min-w-0 items-center justify-between gap-3";
    row.append(text("dt", "shrink-0 text-[11px] font-semibold text-[var(--pb-text-muted)]", key), text("dd", "min-w-0 truncate text-xs font-black text-[var(--pb-text-strong)]", value || "-"));
    facts.append(row);
  });
  const profileNote = text("p", "-mt-1.5 text-[11px] text-[var(--pb-text-muted)]", "Nama, kota, dan nomor diubah di ");
  profileNote.append(settingsLink("partner_tools_settings_profile", onOpenProfile, "Profil"), document.createTextNode("."));

  const toggle = document.createElement("label");
  toggle.className = "flex min-w-0 cursor-pointer items-start gap-3 rounded-[1.1rem] border border-[rgba(47,42,38,0.08)] bg-white p-3.5";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.id = "partner_tools_settings_phone";
  box.name = "is_phone_public";
  box.className = "mt-0.5 h-5 w-5 shrink-0 accent-[#00737c]";
  box.checked = Boolean(draft.is_phone_public);
  box.addEventListener("change", () => onChange?.({ is_phone_public: box.checked }));
  const toggleText = document.createElement("span");
  toggleText.className = "grid min-w-0 gap-0.5";
  toggleText.append(
    text("span", "text-sm font-black text-[var(--pb-text-strong)]", "Tampilkan nomor WhatsApp saya"),
    text("span", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Di gambar promosi dan tombol WhatsApp di carlynk.id, supaya calon pemilik showroom bisa langsung chat Anda."),
  );
  toggle.append(box, toggleText);

  const field = document.createElement("div");
  field.className = "grid min-w-0 gap-1.5";
  const fieldLabel = text("label", "text-xs font-black text-[var(--pb-text-strong)]", "Sapaan singkat (boleh kosong)");
  fieldLabel.htmlFor = "partner_tools_settings_greeting";
  const input = document.createElement("input");
  input.type = "text";
  input.id = "partner_tools_settings_greeting";
  input.name = "promo_greeting";
  input.maxLength = maxLength;
  input.autocomplete = "off";
  input.placeholder = "Contoh: Siap bantu showroom Anda jualan online";
  input.value = draft.promo_greeting ?? "";
  input.className = `min-h-11 w-full min-w-0 rounded-[0.95rem] border bg-white px-3.5 text-sm text-[var(--pb-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] ${errors.promo_greeting ? "border-[var(--pb-danger)]" : "border-[var(--pb-border)]"}`;
  const counter = text("span", "shrink-0 text-[11px] font-semibold text-[var(--pb-text-muted)]", `${[...input.value].length}/${maxLength}`);
  counter.id = "partner_tools_settings_greeting_count";
  input.addEventListener("input", () => {
    counter.textContent = `${[...input.value].length}/${maxLength}`;
    onChange?.({ promo_greeting: input.value }, { quiet: true });
  });
  const help = document.createElement("div");
  help.className = "flex min-w-0 items-start justify-between gap-3";
  const helpText = text("span", "min-w-0 text-[11px] leading-relaxed text-[var(--pb-text-muted)]", "Tampil di gambar promosi. Tanpa alamat situs; link Mitra Anda sudah ikut otomatis.");
  help.append(helpText, counter);
  field.append(fieldLabel, input, help);
  if (errors.promo_greeting) {
    const fieldError = text("p", "text-xs font-semibold text-[var(--pb-danger)]", errors.promo_greeting);
    fieldError.id = "partner_tools_settings_greeting_error";
    fieldError.setAttribute("role", "alert");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", fieldError.id);
    field.append(fieldError);
  }

  const save = document.createElement("button");
  save.type = "submit";
  save.id = "partner_tools_settings_save";
  save.className = partnerButtonClass(true);
  save.disabled = Boolean(saving);
  save.append(createIcon("circleCheck", { className: "h-4 w-4" }), text("span", "", saving ? "Menyimpan..." : "Simpan"));

  form.append(facts, profileNote, toggle, field);
  if (error) {
    form.append(partnerMessage(error, "partner_tools_settings_error", "error"));
  }
  form.append(save);
  card.append(sectionTitle({ icon: "settings", tone: "sand", title: "Data promosi", subtitle: "Dipakai di gambar dan tombol carlynk.id" }), form);
  return card;
}
