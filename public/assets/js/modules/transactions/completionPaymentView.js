/**
 * Pelunasan di aplikasi oleh pembeli (setelah Booking Fee dibayar): Virtual
 * Account Midtrans atau transfer manual ke rekening showroom. Server:
 * TransactionService::completePayment / submitCompletionTransferProof,
 * data `completion_payment` dari TransactionMapper::completionPayment().
 */

/** Bank VA untuk pelunasan (TransactionService::COMPLETION_VA_METHODS); tanpa QRIS/e-wallet. */
export const COMPLETION_VA_BANKS = ["bca", "bni", "bri", "mandiri"];

/** Tagihan VA pelunasan berlaku 24 jam (MidtransPaymentAdapter::COMPLETION_EXPIRY_MINUTES). */
export const COMPLETION_PAYMENT_MINUTES = 24 * 60;

const status = (transaction) => String(transaction?.transaction_status ?? "").toLowerCase();

/** Pembeli bisa melunasi di aplikasi: Booking Fee sudah dibayar dan masih ada sisa. */
export function canPayCompletionInApp(transaction) {
  return String(transaction?.payment_type ?? "").toLowerCase() === "dp"
    && status(transaction) === "dp_paid"
    && completionAmount(transaction) > 0;
}

/** Sisa yang dilunasi: remaining_amount dari server, atau harga dikurangi Booking Fee. */
export function completionAmount(transaction) {
  const remaining = Number(transaction?.remaining_amount);
  if (Number.isFinite(remaining) && remaining > 0) {
    return remaining;
  }
  return Math.max(0, Number(transaction?.car_price ?? 0) - Number(transaction?.dp_amount ?? 0));
}

/** Tagihan VA pelunasan terakhir, atau null. */
export function completionSession(transaction) {
  const session = transaction?.completion_payment?.session ?? null;
  return session && session.provider_order_id ? session : null;
}

/** Bukti transfer pelunasan: { proof_path, note, submitted_at, rejected_at, rejected_reason }. */
export function completionTransfer(transaction) {
  return transaction?.completion_payment?.transfer ?? {};
}

/** Tagihan VA yang masih bisa dibayar (belum dibayar, belum batal, belum kedaluwarsa). */
export function hasActiveCompletionVa(transaction, now = Date.now()) {
  const session = completionSession(transaction);
  if (!session || !["pending", "processing"].includes(session.status)) {
    return false;
  }
  const expiresAt = Date.parse(String(session.expires_at ?? "").replace(" ", "T"));
  return !Number.isFinite(expiresAt) || expiresAt > now;
}

/** Bukti transfer pelunasan sedang menunggu diperiksa showroom. */
export function hasPendingCompletionTransfer(transaction) {
  return Boolean(completionTransfer(transaction).proof_path);
}

/**
 * Metode yang dibuka: bukti yang menunggu atau ditolak -> transfer manual,
 * VA yang aktif -> VA; selain itu pilihan pembeli, lalu bawaan Master Pembayaran.
 */
export function completionMethod(transaction, picked = "", paymentMode = "both") {
  const allowed = ["midtrans", "manual"].filter((value) => paymentMode === "both" || paymentMode === value);
  if (hasPendingCompletionTransfer(transaction)) {
    return "manual";
  }
  if (hasActiveCompletionVa(transaction)) {
    return "midtrans";
  }
  if (allowed.includes(picked)) {
    return picked;
  }
  if (completionTransfer(transaction).rejected_reason && allowed.includes("manual")) {
    return "manual";
  }
  return allowed[0] ?? "midtrans";
}

/**
 * Transaksi dalam bentuk kolom subscription_* yang dibaca
 * SubscriptionMidtransPanel (lihat bookingPaymentView.js). Tagihan yang
 * dibatalkan tidak ditampilkan lagi (daftar bank muncul); yang kedaluwarsa
 * tetap terbaca sebagai kedaluwarsa supaya panel menuliskannya.
 */
export function completionPaymentView(transaction) {
  const session = completionSession(transaction);
  const current = status(transaction);
  const settled = current === "paid" || current === "completed";
  const amount = completionAmount(transaction);
  const expiresAt = session?.expires_at ?? null;
  const expired = Boolean(expiresAt) && Date.parse(String(expiresAt).replace(" ", "T")) <= Date.now();
  const visible = session && (
    ["pending", "processing", "paid"].includes(session.status)
    || (session.status === "ended" && expired)
  );
  // Lunas lewat VA: detail tagihannya tidak dikirim lagi setelah lunas, jadi
  // jalur pelunasan yang menandai "VA ini lunas" (layar Pembayaran Berhasil).
  const paidByVa = settled && transaction?.completion?.channel === "midtrans";
  const data = session?.payment_data ?? {};
  const billKey = String(data.bill_key ?? "").trim();
  const method = String(session?.payment_method ?? "").toLowerCase();
  const gross = Number(session?.gross_amount);

  return {
    transaction,
    subscription_payment_method: "midtrans",
    subscription_payment_status: settled ? "paid" : current === "dp_paid" ? "unpaid" : "closed",
    subscription_is_due: false,
    subscription_midtrans_order_id: visible ? session.provider_order_id : paidByVa ? "completion-paid" : null,
    subscription_midtrans_paid_at: settled ? (transaction?.completion?.paid_at || "paid") : null,
    subscription_midtrans_expires_at: visible ? expiresAt : null,
    subscription_midtrans_payment_data: visible
      ? {
        method: "va",
        bank: billKey ? "mandiri" : String(data.bank || method.replace(/_va$/, "") || "").toLowerCase() || null,
        va_number: data.va_number || null,
        bill_key: billKey || null,
        biller_code: data.biller_code || null,
        amount: Number.isFinite(gross) && gross > 0 ? gross : amount,
      }
      : null,
    subscription_bill: { total_amount: amount },
  };
}
