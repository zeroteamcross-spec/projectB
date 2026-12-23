import { createIcon } from "../../../theme/iconRegistry.js";
import { PaymentMethodSwitch } from "../../../ui/composites/paymentMethodSwitch.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { fallbackCarImageUrl, normalizeImages } from "./publicCarGallery.js";
import { CAR_PHOTO_SMALL, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";

const STYLE_ID = "pb-public-mobile-checkout-style";

/** Keterangan Transfer Manual untuk pembeli: rekeningnya milik showroom. */
const MANUAL_DESCRIPTION = "Transfer ke rekening showroom, lalu unggah bukti transfer untuk dikonfirmasi showroom.";

/**
 * Halaman Booking versi HP (desain "Checkout"): kartu showroom + mobil dan
 * Booking Fee, lalu pembayaran dengan desain yang sama seperti pembayaran
 * showroom: kartu metode + "Ganti Metode Pembayaran" (PaymentMethodSwitch),
 * daftar Virtual Account & QRIS (`midtransPanel`, SubscriptionMidtransPanel
 * "booking" milik halaman), atau langkah Transfer Manual. Tamu melihat bar
 * bawah "Login dengan Google". Desktop tetap tata letak lama.
 */
export function PublicMobileCheckout({
  car,
  banner = null,
  method = "midtrans",
  paymentMode = "both",
  midtransPanel = null,
  isGuest = false,
  isSubmitting = false,
  error = "",
  onBack = null,
  onSwitchMethod = null,
  onSubmitManual = null,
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

  const node = document.createElement("div");
  node.id = "pcko_form";
  node.className = "pcko-body";
  if (banner) {
    node.append(banner);
  }

  const orderCard = document.createElement("section");
  orderCard.className = "pcko-card";
  orderCard.append(showroomRow(car), carRow(car), feeRow(fee));
  if (isGuest) {
    orderCard.append(totalRow(fee));
  }
  node.append(orderCard);

  // Booking Fee belum ditetapkan: catatan di kartu sudah menjelaskannya.
  if (!isGuest && fee > 0) {
    const pay = document.createElement("section");
    pay.id = "pcko_payment_section";
    pay.className = "pcko-pay-section";
    pay.setAttribute("aria-label", "Pembayaran Booking Fee");
    pay.append(PaymentMethodSwitch({
      idPrefix: "pcko",
      method,
      paymentMode,
      descriptions: { midtrans: "", manual: MANUAL_DESCRIPTION },
      onSwitch: (next) => onSwitchMethod?.(next),
    }));
    if (method === "manual") {
      pay.append(manualCard({ fee, isSubmitting, error, onSubmit: onSubmitManual }));
    } else if (midtransPanel) {
      pay.append(midtransPanel);
    }
    node.append(pay);
  }

  if (isGuest) {
    node.append(bottomBar({ fee, onGuestLogin }));
  }

  root.append(header, node);
  return root;
}

/** Transfer Manual: langkahnya, lalu "Booking Sekarang". */
function manualCard({ fee, isSubmitting, error, onSubmit }) {
  const card = document.createElement("div");
  card.id = "pcko_manual_card";
  card.className = "pcko-manual";

  const title = document.createElement("h3");
  title.className = "pcko-manual__title";
  title.textContent = "Transfer ke rekening showroom";
  const sub = document.createElement("p");
  sub.className = "pcko-manual__sub";
  sub.textContent = `Total Booking Fee ${rupiah(fee)}. Showroom memeriksa transfer Anda lalu mengonfirmasi booking.`;

  const steps = [
    ["Klik Booking Sekarang", "Mobil dipesan untuk Anda dan rekening showroom muncul di halaman berikutnya."],
    ["Transfer dan unggah bukti", "Transfer tepat sesuai Booking Fee dalam 24 jam, lalu unggah bukti transfernya."],
    ["Showroom mengonfirmasi", "Showroom memeriksa mutasi rekening lalu mengonfirmasi pembayaran Anda."],
  ];
  const list = document.createElement("ol");
  list.className = "pcko-steps";
  steps.forEach(([stepTitle, stepText], index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.className = "pcko-steps__no";
    number.textContent = String(index + 1);
    const copy = document.createElement("div");
    const strong = document.createElement("b");
    strong.textContent = stepTitle;
    const text = document.createElement("p");
    text.textContent = stepText;
    copy.append(strong, text);
    item.append(number, copy);
    list.append(item);
  });
  card.append(title, sub, list);

  if (error) {
    const message = document.createElement("p");
    message.className = "pcko-error";
    message.textContent = error;
    card.append(message);
  }

  const button = document.createElement("button");
  button.type = "button";
  button.id = "pubtrx_submit_button";
  button.className = "pcko-manual__button";
  button.textContent = isSubmitting ? "Memproses..." : "Booking Sekarang";
  button.disabled = Boolean(isSubmitting);
  button.addEventListener("click", () => onSubmit?.());
  card.append(button);
  return card;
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
  img.src = carPhotoUrl(normalizeImages(car, car?.images ?? [])[0], CAR_PHOTO_SMALL) || fallbackCarImageUrl();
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

function bottomBar({ fee, onGuestLogin }) {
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
  button.type = "button";
  button.id = "pcko_guest_login_button";
  button.textContent = "Login dengan Google";
  button.addEventListener("click", () => onGuestLogin?.());

  bar.append(total, button);
  return bar;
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
    .pcko:not(:has(#pcko_action_bar)) { padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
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
    /* Pembayaran: desain yang sama dengan pembayaran showroom (PaymentMethodSwitch + panel VA/QRIS). */
    .pcko-pay-section { display: grid; gap: 10px; min-width: 0; }
    .pcko-manual { display: grid; gap: 1rem; padding: 1.25rem; border-radius: 1.25rem; border: 1px solid var(--pb-card-border, #e7e5e4); background: #fff; }
    .pcko-manual__title { margin: 0; font-size: 1.125rem; font-weight: 800; line-height: 1.3; color: #17474a; }
    .pcko-manual__sub { margin: -0.625rem 0 0; font-size: 0.8125rem; line-height: 1.5; color: #57534e; }
    .pcko-steps { display: grid; margin: 0; padding: 0; list-style: none; }
    .pcko-steps li { position: relative; display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 1rem; padding-bottom: 1rem; }
    .pcko-steps li:last-child { padding-bottom: 0; }
    .pcko-steps li:not(:last-child)::before { content: ""; position: absolute; left: 1rem; top: 2.375rem; bottom: 0.375rem; width: 1px; background: #d3dedf; }
    .pcko-steps__no { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 999px; background: #eaf2f2; color: #2a6b6e; font-size: 0.8125rem; font-weight: 800; }
    .pcko-steps b { display: block; padding-top: 0.25rem; font-size: 0.9375rem; font-weight: 700; color: #1c1917; }
    .pcko-steps p { margin: 0.125rem 0 0; font-size: 0.8125rem; line-height: 1.5; color: #57534e; }
    .pcko-manual__button {
      width: 100%; min-height: 3rem; border-radius: 999px; font-size: 0.9375rem; font-weight: 800;
      background: var(--pb-action, #0a9a0a); color: var(--pb-action-on, #fff); border: 2px solid var(--pb-action, #0a9a0a);
    }
    .pcko-manual__button:disabled { background: #d9d9d9; border-color: #d9d9d9; color: #6b6b6b; }
    /* Tombol "Booking Sekarang" di panel VA & QRIS memakai warna showroom, sama dengan Transfer Manual. */
    .pcko .pbva-submit:not(:disabled) {
      background: var(--pb-action, #0a9a0a) !important; background-image: none !important;
      border-color: var(--pb-action, #0a9a0a) !important; color: var(--pb-action-on, #fff) !important;
    }
    .pcko .pbva-submit { border-radius: 999px; }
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
