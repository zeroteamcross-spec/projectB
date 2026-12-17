/**
 * Membaca keadaan pembayaran paket showroom dari data showroom
 * (kolom subscription_* hasil ShowroomService::serializeShowroom()).
 * Hanya membaca, tidak mengubah apa pun.
 */

/** true kalau siklus ini masih harus dibayar: belum bayar, bukti ditolak, atau perpanjangan jatuh tempo. */
export function subscriptionNeedsPayment(showroom) {
  const status = showroom?.subscription_payment_status || "unpaid";
  return status === "unpaid"
    || status === "rejected"
    || (status === "paid" && Boolean(showroom?.subscription_is_due));
}

/**
 * Keadaan Virtual Account (Midtrans) untuk siklus tagihan saat ini:
 * - "waiting": VA sudah dibuat, belum dibayar, dan belum kedaluwarsa
 * - "confirming": Midtrans sudah melaporkan lunas, server belum selesai mengaktifkan paket
 * - "paid": VA siklus ini lunas dan paketnya aktif
 * - "expired": VA kedaluwarsa sebelum dibayar
 * - "none": tidak ada VA untuk siklus ini
 *
 * Membuat VA mengosongkan subscription_midtrans_paid_at
 * (ShowroomRepository::updateSubscriptionMidtransCharge), jadi paid_at yang
 * terisi selalu milik VA yang sedang tercatat.
 */
export function subscriptionVaState(showroom, now = Date.now()) {
  if (!showroom
    || showroom.subscription_payment_method !== "midtrans"
    || !showroom.subscription_midtrans_order_id) {
    return "none";
  }

  const status = showroom.subscription_payment_status || "unpaid";
  if (showroom.subscription_midtrans_paid_at) {
    if (status === "paid" && !showroom.subscription_is_due) {
      return "paid";
    }
    return status === "pending_verification" ? "confirming" : "none";
  }

  if (!subscriptionNeedsPayment(showroom)) {
    return "none";
  }

  const expiresAt = parseServerDateTime(showroom.subscription_midtrans_expires_at);
  return expiresAt && expiresAt.getTime() <= now ? "expired" : "waiting";
}

/**
 * Jumlah yang dibayar lewat Virtual Account siklus ini, untuk bukti bayar di
 * layar. Dibaca dari data VA (amount, dicatat saat VA dibuat) karena setelah
 * lunas selected_plan_price bisa sudah berisi harga perpanjangan (promo
 * "Pembayaran pertama"). VA lama yang belum mencatat amount: harga paket.
 */
export function subscriptionVaPaidAmount(showroom) {
  const amount = Number(showroom?.subscription_midtrans_payment_data?.amount);
  return Number.isFinite(amount) && amount > 0 ? amount : Number(showroom?.selected_plan_price ?? 0);
}

/**
 * Total tagihan paket siklus ini: harga paket ditambah add-on yang ikut
 * ditagih (subscription_bill dari ShowroomAddonBilling::bill()). Data lama
 * tanpa subscription_bill: harga paket saja.
 */
export function subscriptionBillTotal(showroom) {
  const total = Number(showroom?.subscription_bill?.total_amount);
  return Number.isFinite(total) && total > 0 ? total : Number(showroom?.selected_plan_price ?? 0);
}

/** Baris add-on yang ikut ditagih di siklus ini (bisa kosong). */
export function subscriptionBillAddons(showroom) {
  const lines = showroom?.subscription_bill?.addons;
  return Array.isArray(lines) ? lines : [];
}

/** "2027-01-07 17:10:52" dari server dibaca sebagai waktu lokal (Safari menolak spasi). */
export function parseServerDateTime(value) {
  const text = String(value ?? "").trim();
  if (!text) {
    return null;
  }
  const date = new Date(text.includes("T") ? text : text.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Metode pembayaran otomatis yang tercatat untuk tagihan ini, dari data
 * pembayaran Midtrans: QRIS (method "qris") atau Virtual Account bank.
 * Data lama sebelum QRIS tidak punya `method` dan selalu Virtual Account.
 * `name` nama metodenya ("QRIS" / "Virtual Account"), `label` dengan bank
 * kalau ada, mis. "Virtual Account BNI".
 */
export function subscriptionMidtransMethod(showroomOrPaymentData) {
  const source = showroomOrPaymentData ?? {};
  const data = ("subscription_midtrans_payment_data" in source ? source.subscription_midtrans_payment_data : source) ?? {};
  if (String(data?.method || "").toLowerCase() === "qris") {
    return { kind: "qris", bank: "", name: "QRIS", label: "QRIS" };
  }
  const bank = String(data?.bank || "").trim().toUpperCase();
  return { kind: "va", bank, name: "Virtual Account", label: bank ? `Virtual Account ${bank}` : "Virtual Account" };
}
