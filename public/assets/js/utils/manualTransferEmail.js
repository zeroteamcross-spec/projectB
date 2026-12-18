import { subscriptionNeedsPayment } from "./subscriptionPaymentState.js";

/**
 * Email arahan transfer manual: dikirim saat pemilik memilih transfer manual
 * dan rekening tujuan tampil di layar. Halaman meminta sekali per tagihan
 * (kunci di bawah) selama halaman terbuka; server juga tidak mengirim email
 * yang sama dua kali (email_logs), jadi membuka ulang halaman aman.
 */

const requested = new Set();

/**
 * Jalankan `send` (memanggil endpoint .../manual/instructions) sekali untuk
 * `key`. Gagal tidak dicoba ulang dan tidak mengganggu halaman: rekeningnya
 * tetap tampil di layar.
 */
export function requestManualTransferEmailOnce(key, send) {
  if (!key || requested.has(key)) {
    return false;
  }
  requested.add(key);
  Promise.resolve().then(send).catch(() => {});
  return true;
}

/**
 * Kunci tagihan paket yang menunggu transfer manual, atau "" kalau tidak ada
 * yang perlu ditransfer (belum pilih paket, bukti sedang diperiksa, atau
 * sudah lunas dan belum jatuh tempo). Syaratnya sama dengan server
 * (ShowroomService::queueSubscriptionManualInstructions()).
 */
export function subscriptionManualTransferKey(showroom) {
  if (!showroom?.selected_plan_name || !subscriptionNeedsPayment(showroom)) {
    return "";
  }
  const total = showroom.subscription_bill?.total_amount ?? showroom.selected_plan_price ?? "";
  return [
    "paket",
    showroom.id ?? "",
    showroom.selected_plan_name,
    showroom.selected_plan_selected_at ?? "",
    showroom.subscription_next_due_at ?? "",
    showroom.subscription_rejected_at ?? "",
    total,
  ].join("|");
}

/** Kunci satu pilihan add-on yang akan dibayar lewat transfer manual, atau "" kalau gratis. */
export function addonManualTransferKey(showroomId, option) {
  if (!option?.id || !(Number(option.pay_amount) > 0)) {
    return "";
  }
  return ["addon", showroomId ?? "", option.id, option.pay_amount, option.pay_months ?? ""].join("|");
}
