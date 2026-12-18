import { isPaymentPaid } from "../../utils/transactionStatus.js";
import { resolvePaymentArtifacts } from "./paymentMethodSupport.js";

/**
 * Metode otomatis untuk booking baru, sama dengan pembayaran showroom:
 * Virtual Account BCA, BNI, BRI, Mandiri, dan QRIS
 * (TransactionPaymentModePolicy::PAYMENT_METHODS).
 */
export const BOOKING_AUTOMATIC_METHODS = ["bca_va", "bni_va", "bri_va", "mandiri_va", "qris"];

/**
 * Batas waktu bayar booking otomatis (MidtransPaymentAdapter::basePayload,
 * custom_expiry 5 menit) -- ditulis di langkah bayar supaya pembeli tahu.
 */
export const BOOKING_PAYMENT_MINUTES = 5;

/** Pilihan panel ("bca" ... "mandiri", "qris") -> payment_method transaksi. */
export function bookingPaymentMethod(panelMethod) {
  const value = String(panelMethod ?? "").trim().toLowerCase();
  return value === "qris" ? "qris" : `${value}_va`;
}

/** true kalau transaksi ini dibayar lewat VA atau QRIS yang ditampilkan panel. */
export function isBookingPanelMethod(transaction) {
  return BOOKING_AUTOMATIC_METHODS.includes(String(transaction?.payment_method ?? "").toLowerCase());
}

/**
 * Data panel untuk checkout: belum ada pembayaran, hanya Booking Fee.
 */
export function bookingCheckoutView(fee) {
  return {
    subscription_payment_method: "midtrans",
    subscription_payment_status: "unpaid",
    subscription_midtrans_order_id: null,
    subscription_bill: { total_amount: Number(fee) || 0 },
    subscription_is_due: false,
  };
}

/**
 * Transaksi booking dalam bentuk kolom subscription_* yang dibaca
 * SubscriptionMidtransPanel dan utils/subscriptionPaymentState.js:
 * menunggu dibayar -> "unpaid", lunas -> "paid", selain itu (batal,
 * kedaluwarsa, dikembalikan) -> "closed" sehingga panel berhenti memeriksa.
 * Transaksi aslinya ikut di `transaction`.
 */
export function bookingPaymentView(transaction) {
  const details = resolvePaymentArtifacts(transaction ?? {});
  const method = String(transaction?.payment_method ?? details.method ?? "").toLowerCase();
  const isQris = method === "qris";
  const data = details.paymentData ?? {};
  const paid = isPaymentPaid(transaction);
  const pending = String(transaction?.transaction_status ?? "").toLowerCase() === "pending_payment";
  const fee = Number(transaction?.dp_amount ?? 0);
  const gross = Number(details.grossAmount);
  const orderId = details.providerOrderId && details.providerOrderId !== "-"
    ? details.providerOrderId
    : transaction?.midtrans_order_id || null;
  const billKey = String(data.bill_key ?? "").trim();

  return {
    transaction,
    subscription_payment_method: "midtrans",
    subscription_payment_status: paid ? "paid" : pending ? "unpaid" : "closed",
    subscription_is_due: false,
    subscription_midtrans_order_id: orderId,
    subscription_midtrans_paid_at: paid ? (transaction?.paid_at || "paid") : null,
    subscription_midtrans_expires_at: details.expiresAt || transaction?.expires_at || null,
    subscription_midtrans_payment_data: {
      method: isQris ? "qris" : "va",
      bank: isQris ? null : (billKey ? "mandiri" : String(data.bank || method.replace(/_va$/, "") || "").toLowerCase() || null),
      va_number: data.va_number || null,
      bill_key: billKey || null,
      biller_code: data.biller_code || null,
      qr_code_url: details.qrCodeUrl || null,
      amount: Number.isFinite(gross) && gross > 0 ? gross : fee,
    },
    subscription_bill: { total_amount: fee },
  };
}
