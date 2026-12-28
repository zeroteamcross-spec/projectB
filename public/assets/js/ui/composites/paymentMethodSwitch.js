import { createIcon } from "../../theme/iconRegistry.js";
import { subscriptionMidtransMethod } from "../../utils/subscriptionPaymentState.js";

/**
 * Metode pembayaran paket showroom yang sedang dipakai, dengan tombol khusus
 * "Ganti Metode Pembayaran" (Virtual Account/QRIS <-> Transfer Manual).
 * Dipakai di langkah bayar Daftar Showroom dan di Langganan.
 *
 * Metode hanya bisa diganti sebelum mulai bayar: selama Virtual Account atau
 * kode QRIS tagihan masih bisa dibayar, tombolnya diganti catatan `lockedReason`.
 * Server menegakkan aturan yang sama (ShowroomService::hasWaitingSubscriptionVa()).
 * Kalau Master Pembayaran hanya membuka satu metode, tombolnya tidak tampil.
 */
export const PAYMENT_METHODS = {
  midtrans: {
    label: "Virtual Account & QRIS (Instan)",
    icon: "bolt",
    description: "Bayar ke nomor Virtual Account bank pilihan Anda atau scan QRIS. Pembayaran dikonfirmasi otomatis.",
  },
  manual: {
    label: "Transfer Manual",
    icon: "bank",
    description: "Transfer ke rekening Carlynk, lalu unggah bukti transfer untuk ditinjau Admin.",
  },
};

export function availablePaymentMethods(paymentMode = "both") {
  return ["midtrans", "manual"].filter((method) => paymentMode === "both" || paymentMode === method);
}

/**
 * `descriptions` mengganti keterangan metode per halaman; "" berarti tanpa
 * keterangan (mis. Langganan tidak menulis keterangan Virtual Account & QRIS).
 * `labels` mengganti nama metode per halaman (mis. pelunasan tanpa QRIS).
 */
export function PaymentMethodSwitch({ idPrefix, method, paymentMode = "both", lockedReason = "", descriptions = {}, labels = {}, onSwitch = null } = {}) {
  const currentKey = PAYMENT_METHODS[method] ? method : "midtrans";
  const labelOf = (key) => labels?.[key] || PAYMENT_METHODS[key].label;
  const current = { ...PAYMENT_METHODS[currentKey], label: labelOf(currentKey) };
  const descriptionText = Object.prototype.hasOwnProperty.call(descriptions ?? {}, currentKey) ? descriptions[currentKey] : current.description;
  const others = availablePaymentMethods(paymentMode).filter((value) => value !== method);

  const section = document.createElement("section");
  section.id = `${idPrefix}_payment_method_switch`;
  section.dataset.paymentMethod = method;
  section.className = "grid gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--pb-brand-primary)_28%,var(--pb-card-border))] bg-[color-mix(in_srgb,var(--pb-brand-primary)_5%,white)] p-3";

  const row = document.createElement("div");
  row.className = "flex min-w-0 items-start gap-3";
  const badge = document.createElement("span");
  badge.className = "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[var(--pb-brand-secondary)] shadow-sm";
  badge.append(createIcon(current.icon, { className: "text-sm" }));
  const copy = document.createElement("div");
  copy.className = "grid min-w-0 gap-0.5";
  const kicker = document.createElement("p");
  kicker.className = "text-[10px] font-black uppercase tracking-[0.14em] text-gray-500";
  kicker.textContent = "Metode pembayaran";
  const name = document.createElement("p");
  name.id = `${idPrefix}_payment_method_name`;
  name.className = "text-sm font-black text-gray-950";
  name.textContent = current.label;
  copy.append(kicker, name);
  if (descriptionText) {
    const description = document.createElement("p");
    description.className = "text-xs leading-5 text-gray-600";
    description.textContent = descriptionText;
    copy.append(description);
  }
  row.append(badge, copy);
  section.append(row);

  if (!others.length) {
    return section;
  }

  if (lockedReason) {
    const note = document.createElement("p");
    note.id = `${idPrefix}_payment_method_locked_note`;
    note.className = "flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-5 text-amber-900";
    note.append(createIcon("lock", { className: "mt-0.5 text-[11px]" }), document.createTextNode(lockedReason));
    section.append(note);
    return section;
  }

  const target = others[0];
  const button = document.createElement("button");
  button.type = "button";
  button.id = `${idPrefix}_change_payment_method_button`;
  button.dataset.paymentMethodTarget = target;
  button.setAttribute("aria-label", `Ganti metode pembayaran ke ${labelOf(target)}`);
  button.className = "inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border-2 border-[var(--pb-brand-primary)] bg-white px-5 py-2 text-[var(--pb-brand-secondary)] shadow-[0_10px_24px_rgba(0,63,70,0.10)] transition hover:bg-[color-mix(in_srgb,var(--pb-brand-primary)_8%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-brand-primary)] focus-visible:ring-offset-2";
  const text = document.createElement("span");
  text.className = "grid text-left leading-tight";
  const main = document.createElement("span");
  main.className = "text-sm font-black";
  main.textContent = "Ganti Metode Pembayaran";
  const sub = document.createElement("span");
  sub.className = "text-[11px] font-semibold text-gray-600";
  sub.textContent = `ke ${labelOf(target)}`;
  text.append(main, sub);
  button.append(createIcon("swap", { className: "text-sm" }), text);
  button.addEventListener("click", () => onSwitch?.(target));
  section.append(button);
  return section;
}

/** Catatan pengganti tombol selama Virtual Account tagihan masih bisa dibayar. */
export const VA_LOCKED_REASON = "Metode tidak bisa diganti karena Virtual Account untuk tagihan ini sudah dibuat. Bayar ke Virtual Account itu, atau tunggu sampai kedaluwarsa untuk beralih ke transfer manual.";

/** Catatan pengganti tombol selama VA atau kode QRIS tagihan masih bisa dibayar ("waiting") atau sedang dikonfirmasi. */
export function automaticPaymentLockedReason(showroom, vaState) {
  const isQris = subscriptionMidtransMethod(showroom).kind === "qris";
  if (vaState === "confirming") {
    return isQris ? "Pembayaran QRIS sedang dikonfirmasi." : "Pembayaran Virtual Account sedang dikonfirmasi.";
  }
  return isQris
    ? "Metode tidak bisa diganti karena kode QRIS untuk tagihan ini sudah dibuat. Bayar dengan kode QRIS itu, atau tunggu sampai kedaluwarsa untuk beralih ke transfer manual."
    : VA_LOCKED_REASON;
}
