import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { paymentMethodOptionsForMode } from "../../transactions/paymentMethodSupport.js";
import { fallbackCarImageUrl, normalizeImages } from "./publicCarGallery.js";

const STYLE_ID = "pb-public-mobile-checkout-style";

/**
 * Halaman Booking versi HP (desain "Checkout"): kartu showroom + mobil,
 * Booking Fee, pilihan metode pembayaran, dan bar bawah Total + tombol.
 * Hanya tampilan; kirim form, pilihan metode, dan login tamu memakai
 * fungsi yang sama dengan tata letak lama. Desktop tetap tata letak lama.
 */
export function PublicMobileCheckout({
  car,
  banner = null,
  form = {},
  paymentMode = "both",
  banks = [],
  isGuest = false,
  isSubmitting = false,
  error = "",
  onBack = null,
  onChange = null,
  onSubmit = null,
  onGuestLogin = null,
} = {}) {
  ensureStyles();
  const fee = Number(car?.dp_amount ?? 0);

  const root = document.createElement("main");
  root.id = "pcko_page";
  root.className = "pcko";

  const header = document.createElement("header");
  header.className = "pcko-header";
  const back = document.createElement("button");
  back.type = "button";
  back.id = "trx_entry_back_button";
  back.className = "pcko-back";
  back.setAttribute("aria-label", "Kembali ke detail mobil");
  back.append(createIcon("arrowLeft"));
  back.addEventListener("click", () => onBack?.());
  const title = document.createElement("h1");
  title.textContent = "Checkout";
  header.append(back, title);

  const node = document.createElement("form");
  node.id = "pcko_form";
  node.className = "pcko-body";
  if (banner) {
    node.append(banner);
  }

  const orderCard = document.createElement("section");
  orderCard.className = "pcko-card";
  orderCard.append(showroomRow(car), carRow(car), feeRow(fee));
  if (!isGuest) {
    orderCard.append(paymentBlock(form.payment_method ?? defaultPaymentMethod(paymentMode), paymentMode, banks, onChange));
  }
  orderCard.append(totalRow(fee));
  node.append(orderCard);

  if (error) {
    const message = document.createElement("p");
    message.className = "pcko-error";
    message.textContent = error;
    node.append(message);
  }

  node.append(bottomBar({ fee, isGuest, isSubmitting, onGuestLogin }));

  node.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isGuest) {
      return;
    }
    const data = Object.fromEntries(new FormData(node));
    // Sama seperti TransactionEntryForm: server memakai cars.dp_amount.
    onSubmit?.({
      payment_type: "dp",
      dp_amount: String(fee || 0),
      payment_method: data.payment_method,
    });
  });

  root.append(header, node);
  return root;
}

function showroomRow(car) {
  const row = document.createElement("div");
  row.className = "pcko-showroom";
  const icon = document.createElement("span");
  icon.className = "pcko-showroom__icon";
  icon.append(createIcon("showroom"));
  const name = document.createElement("strong");
  name.textContent = String(car?.showroom_name ?? "").trim() || "Showroom";
  row.append(icon, name);
  return row;
}

function carRow(car) {
  const row = document.createElement("div");
  row.className = "pcko-car";

  const img = document.createElement("img");
  img.className = "pcko-car__img";
  img.alt = carName(car);
  img.src = normalizeImages(car, car?.images ?? [])[0] || fallbackCarImageUrl();
  img.addEventListener("error", () => { img.src = fallbackCarImageUrl(); }, { once: true });

  const info = document.createElement("div");
  info.className = "pcko-car__info";
  const name = document.createElement("p");
  name.className = "pcko-car__name";
  name.textContent = carName(car);
  const meta = document.createElement("p");
  meta.className = "pcko-car__meta";
  meta.textContent = [carYear(car), capitalize(car?.transmission), car?.primary_color].filter(Boolean).join(", ");

  const price = document.createElement("p");
  price.className = "pcko-car__price";
  const cash = Number(car?.price_cash ?? 0);
  const discount = Number(car?.price_discount ?? 0);
  const now = document.createElement("strong");
  now.textContent = rupiah(discount > 0 && discount < cash ? discount : cash || Number(car?.price_credit ?? 0));
  price.append(now);
  if (discount > 0 && discount < cash) {
    const old = document.createElement("s");
    old.textContent = rupiah(cash);
    price.append(old);
  }

  info.append(name, meta, price);
  row.append(img, info);
  return row;
}

function feeRow(fee) {
  const row = document.createElement("div");
  row.id = "pubtrx_booking_fee_block";
  row.className = "pcko-row pcko-row--fee";
  const label = document.createElement("span");
  label.textContent = "Booking Fee";
  const value = document.createElement("strong");
  value.id = "pubtrx_booking_fee_value";
  value.textContent = fee > 0 ? rupiah(fee) : "Belum ditentukan";
  const hint = document.createElement("p");
  hint.className = "pcko-hint";
  hint.textContent = fee > 0
    ? "Nominal ditentukan showroom. Sisa pembayaran diselesaikan langsung dengan showroom."
    : "Showroom belum menetapkan Booking Fee untuk unit ini, sehingga transaksi belum bisa dibuat.";
  row.append(label, value, hint);
  return row;
}

function paymentBlock(current, paymentMode, banks, onChange) {
  const wrap = document.createElement("fieldset");
  wrap.className = "pcko-pay";
  const legend = document.createElement("legend");
  legend.textContent = "Metode Pembayaran";
  wrap.append(legend);

  paymentMethodOptionsForMode(paymentMode).forEach((option) => {
    const selected = option.value === current;
    const card = document.createElement("label");
    card.className = "pcko-option";
    card.dataset.selected = String(selected);

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "payment_method";
    input.value = option.value;
    input.checked = selected;
    input.className = "pcko-option__input";
    input.addEventListener("change", () => onChange?.({ payment_method: option.value }));

    const check = document.createElement("span");
    check.className = "pcko-option__check";
    check.setAttribute("aria-hidden", "true");
    const tick = document.createElement("i");
    tick.className = "fa-solid fa-check";
    check.append(tick);

    const head = document.createElement("span");
    head.className = "pcko-option__head";
    const bank = option.value === "bca_va" ? findBcaIcon(banks) : "";
    if (bank) {
      const logo = document.createElement("img");
      logo.src = bank;
      logo.alt = "";
      logo.className = "pcko-option__logo";
      head.append(logo);
    }
    const name = document.createElement("strong");
    name.textContent = option.label;
    head.append(name);

    const desc = document.createElement("span");
    desc.className = "pcko-option__desc";
    desc.textContent = option.description;

    card.append(input, check, head, desc);
    wrap.append(card);
  });
  return wrap;
}

function totalRow(fee) {
  const row = document.createElement("div");
  row.className = "pcko-row pcko-row--total";
  const label = document.createElement("span");
  label.textContent = "Total Booking Fee";
  const value = document.createElement("strong");
  value.textContent = fee > 0 ? rupiah(fee) : "-";
  row.append(label, value);
  return row;
}

function bottomBar({ fee, isGuest, isSubmitting, onGuestLogin }) {
  const bar = document.createElement("div");
  bar.id = "pcko_action_bar";
  bar.className = "pcko-bar";

  const total = document.createElement("div");
  total.className = "pcko-bar__total";
  const label = document.createElement("span");
  label.textContent = "Total";
  const value = document.createElement("strong");
  value.textContent = fee > 0 ? rupiah(fee) : "-";
  total.append(label, value);

  const button = document.createElement("button");
  button.className = "pcko-bar__button";
  if (isGuest) {
    button.type = "button";
    button.id = "pcko_guest_login_button";
    button.textContent = "Login dengan Google";
    button.addEventListener("click", () => onGuestLogin?.());
  } else {
    button.type = "submit";
    button.id = "pubtrx_submit_button";
    button.textContent = isSubmitting ? "Memproses..." : "Booking Sekarang";
    button.disabled = Boolean(isSubmitting);
  }

  bar.append(total, button);
  return bar;
}

function findBcaIcon(banks = []) {
  const bank = banks.find((item) => {
    const name = String(item?.bank_name ?? item?.name ?? "").trim().toLowerCase();
    const slug = String(item?.slug ?? "").trim().toLowerCase();
    const code = String(item?.bank_code ?? item?.code ?? "").trim();
    return (item?.status ?? "active") === "active" && (name === "bca" || slug === "bca" || code === "014");
  });
  return String(bank?.icon_path ?? bank?.icon_url ?? "").trim();
}

function defaultPaymentMethod(paymentMode) {
  return paymentMode === "midtrans" ? "bca_va" : "manual_transfer";
}

function carName(car) {
  return [car?.brand_name, car?.model_name, car?.sub_model_name].filter(Boolean).join(" ") || "Mobil";
}

function carYear(car) {
  const date = String(car?.registration_date ?? "");
  return /^\d{4}/.test(date) ? date.slice(0, 4) : "";
}

function rupiah(value) {
  return formatCurrency(value).replace(/\s+/g, "");
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    body:has(.pcko) header[data-ds="shell.public.header"],
    body:has(.pcko) #byr_mobile_footer_nav { display: none !important; }
    body:has(.pcko) { background: #f3f3f3; }
    .pcko { min-height: 100vh; background: #f3f3f3; color: #1f1f1f; padding-bottom: 100px; }
    .pcko-header { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 12px; background: #fff; padding: 12px 16px; }
    .pcko-back { display: inline-flex; width: 36px; height: 36px; margin-left: -8px; align-items: center; justify-content: center; border: 0; background: none; color: var(--pb-action-text, #0a9a0a); font-size: 20px; }
    .pcko-header h1 { margin: 0; font-size: 18px; font-weight: 600; }
    .pcko-body { display: grid; gap: 10px; padding: 10px; }
    .pcko-card { display: grid; background: #fff; border-radius: 14px; padding: 4px 14px; }
    .pcko-showroom { display: flex; align-items: center; gap: 8px; padding: 12px 0 8px; font-size: 14px; }
    .pcko-showroom__icon { display: inline-flex; color: var(--pb-action-text, #0a9a0a); font-size: 16px; }
    .pcko-car { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 12px; padding: 6px 0 14px; }
    .pcko-car__img { width: 84px; height: 84px; border-radius: 10px; border: 1px solid #ececec; object-fit: cover; background: #f5f5f5; }
    .pcko-car__info { display: grid; align-content: start; gap: 4px; min-width: 0; }
    .pcko-car__name { margin: 0; font-size: 14px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pcko-car__meta { margin: 0; font-size: 12px; color: #8a8a8a; }
    .pcko-car__price { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; margin: 4px 0 0; }
    .pcko-car__price strong { font-size: 15px; color: var(--pb-action-text, #0a9a0a); font-weight: 600; }
    .pcko-car__price s { font-size: 12px; color: #9a9a9a; }
    .pcko-row { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 2px 12px; border-top: 1px solid #f0f0f0; padding: 12px 0; font-size: 14px; }
    .pcko-row strong { font-weight: 600; }
    .pcko-hint { grid-column: 1 / -1; margin: 2px 0 0; font-size: 11px; line-height: 1.5; color: #8a8a8a; }
    .pcko-pay { display: grid; gap: 8px; margin: 0; border: 0; border-top: 1px solid #f0f0f0; padding: 12px 0 14px; min-width: 0; }
    .pcko-pay legend { float: left; width: 100%; margin-bottom: 4px; font-size: 14px; padding: 0; }
    .pcko-option { position: relative; display: grid; gap: 4px; overflow: hidden; border: 1px solid #e6e6e6; border-radius: 10px; padding: 12px 14px; cursor: pointer; }
    .pcko-option[data-selected="true"] { border-color: var(--pb-action, #0a9a0a); background: var(--pb-action-soft, #f2fbf2); }
    .pcko-option__input { position: absolute; opacity: 0; pointer-events: none; }
    .pcko-option__check { position: absolute; top: 0; left: 0; display: none; width: 26px; height: 26px; color: var(--pb-action-on, #fff); font-size: 10px;
      background: linear-gradient(135deg, var(--pb-action, #0a9a0a) 50%, transparent 50%); }
    .pcko-option__check svg, .pcko-option__check i { position: absolute; top: 3px; left: 3px; }
    .pcko-option[data-selected="true"] .pcko-option__check { display: block; }
    .pcko-option__head { display: flex; align-items: center; gap: 8px; font-size: 14px; }
    .pcko-option__head strong { font-weight: 500; }
    .pcko-option__logo { height: 16px; width: auto; }
    .pcko-option__desc { font-size: 12px; color: #6f6f6f; }
    .pcko-row--total strong { font-size: 15px; }
    .pcko-error { margin: 0; border-radius: 10px; background: #fdecec; color: #b42318; padding: 10px 12px; font-size: 13px; }
    .pcko-bar {
      position: fixed; z-index: 30;
      left: 14px; right: 14px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 12px;
      padding: 8px 10px 8px 18px; background: #fff;
      border: 1px solid #cfcfcf; border-radius: 999px;
      box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
    }
    .pcko-bar__total { display: grid; gap: 0; min-width: 0; font-size: 11px; color: #6f6f6f; line-height: 1.2; }
    .pcko-bar__total strong { font-size: 15px; color: var(--pb-action-text, #0a9a0a); font-weight: 700; white-space: nowrap; }
    .pcko-bar__button {
      min-height: 40px; border-radius: 999px; font-size: 13px; font-weight: 700;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 8px;
      background: var(--pb-action, #0a9a0a); color: var(--pb-action-on, #fff); border: 2px solid var(--pb-action, #0a9a0a);
    }
    .pcko-bar__button:disabled { background: #d9d9d9; border-color: #d9d9d9; color: #6b6b6b; }
  `;
  document.head.append(style);
}

function capitalize(value) {
  const text = String(value ?? "").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}
