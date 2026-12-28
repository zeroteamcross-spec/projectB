const PAYMENT_STATUS_LABELS = {
  unpaid: "Belum Dibayar",
  partial: "Dibayar Sebagian",
  paid: "Lunas",
  failed: "Gagal",
  refunded: "Refunded",
  pending_payment: "Belum Dibayar",
  dp_paid: "Booking Fee Dibayar",
  returned: "Diretur",
  expired: "Kadaluarsa",
  cancelled: "Dibatalkan",
};

const TRANSACTION_STATUS_META = {
  pending_payment: {
    label: "Menunggu Pembayaran",
    shortLabel: "Menunggu",
    variant: "warning",
    bucket: "waiting",
    description: "Buyer belum menyelesaikan pembayaran awal.",
  },
  waiting_payment: {
    label: "Menunggu Pembayaran",
    shortLabel: "Menunggu",
    variant: "warning",
    bucket: "waiting",
    description: "Buyer belum menyelesaikan pembayaran.",
  },
  pending: {
    label: "Pending",
    shortLabel: "Pending",
    variant: "warning",
    bucket: "waiting",
    description: "Transaksi masih menunggu pembayaran.",
  },
  unpaid: {
    label: "Belum Dibayar",
    shortLabel: "Belum Dibayar",
    variant: "warning",
    bucket: "waiting",
    description: "Pembayaran belum diterima.",
  },
  dp_pending: {
    label: "Menunggu DP",
    shortLabel: "Menunggu DP",
    variant: "warning",
    bucket: "waiting",
    description: "Transaksi menunggu pembayaran DP.",
  },
  // Alur pelunasan: dp_paid (Booking Fee dibayar) -> paid (lunas) ->
  // completed (unit diserahkan).
  dp_paid: {
    label: "Menunggu Pelunasan",
    shortLabel: "Menunggu Pelunasan",
    variant: "info",
    bucket: "process",
    description: "Booking Fee sudah diterima. Mobil dipesan sampai pelunasan dicatat showroom.",
  },
  returned: {
    label: "Diretur",
    shortLabel: "Diretur",
    variant: "danger",
    bucket: "closed",
    description: "Transaksi diretur showroom. Mobil kembali dijual dan komisi dibatalkan.",
  },
  paid: {
    label: "Lunas",
    shortLabel: "Lunas",
    variant: "success",
    bucket: "process",
    description: "Transaksi sudah lunas. Menunggu serah terima unit.",
  },
  paid_confirmed: {
    label: "Pembayaran Dikonfirmasi",
    shortLabel: "Dikonfirmasi",
    variant: "success",
    bucket: "process",
    description: "Pembayaran sudah dikonfirmasi dan transaksi perlu diproses showroom.",
  },
  processing: {
    label: "Diproses Showroom",
    shortLabel: "Diproses",
    variant: "info",
    bucket: "process",
    description: "Showroom sedang menyiapkan dokumen dan proses serah terima.",
  },
  handover: {
    label: "Serah Terima",
    shortLabel: "Serah Terima",
    variant: "info",
    bucket: "process",
    description: "Transaksi masuk fase serah terima kendaraan.",
  },
  completed: {
    label: "Selesai",
    shortLabel: "Selesai",
    variant: "success",
    bucket: "done",
    description: "Unit sudah diserahkan ke pembeli.",
  },
  done: {
    label: "Selesai",
    shortLabel: "Selesai",
    variant: "success",
    bucket: "done",
    description: "Transaksi sudah selesai.",
  },
  success: {
    label: "Selesai",
    shortLabel: "Selesai",
    variant: "success",
    bucket: "done",
    description: "Transaksi sudah selesai.",
  },
  expired: {
    label: "Kadaluarsa",
    shortLabel: "Kadaluarsa",
    variant: "danger",
    bucket: "done",
    description: "Sesi pembayaran berakhir sebelum pembayaran selesai.",
  },
  cancelled: {
    label: "Dibatalkan",
    shortLabel: "Dibatalkan",
    variant: "danger",
    bucket: "done",
    description: "Transaksi dibatalkan.",
  },
  failed: {
    label: "Gagal",
    shortLabel: "Gagal",
    variant: "danger",
    bucket: "done",
    description: "Pembayaran transaksi gagal.",
  },
  refunded: {
    label: "Refunded",
    shortLabel: "Refunded",
    variant: "warning",
    bucket: "done",
    description: "Pembayaran transaksi sudah direfund.",
  },
};

const LISTING_STATUS_META = {
  draft: { label: "Draft", variant: "default", locked: false },
  published: { label: "Tersedia", variant: "success", locked: false },
  reserved: { label: "Dipesan", variant: "warning", locked: true },
  sold: { label: "Terjual", variant: "info", locked: true },
  view_sold: { label: "Terjual (Tampil)", variant: "info", locked: true },
  archived: { label: "Dikeluarkan dari Listing", variant: "danger", locked: true },
};

export const CANON_LISTING_STATUSES = Object.freeze(["draft", "published", "reserved", "sold", "view_sold", "archived"]);
export const CANON_TRANSACTION_STATUSES = Object.freeze(["pending_payment", "dp_paid", "paid", "completed", "expired", "cancelled", "returned"]);
export const CANON_SETTLEMENT_STATUSES = Object.freeze(["pending", "settled", "cancelled"]);
export const CANON_AFFILIATE_LEDGER_STATUSES = Object.freeze(["accrued", "pending", "paid_out", "voided"]);

export function normalizeStatus(status) {
  return String(status ?? "").trim().toLowerCase();
}

export function isPaymentPaid(transaction) {
  const paymentStatus = normalizeStatus(transaction?.payment_status);
  const transactionStatus = normalizeStatus(transaction?.transaction_status ?? transaction?.status);

  // Pembayaran pembeli di aplikasi (Booking Fee, atau bayar penuh) sudah
  // diterima. Pelunasan sesudah Booking Fee dicatat showroom terpisah.
  return paymentStatus === "paid" || ["dp_paid", "paid", "completed"].includes(transactionStatus);
}

/** Pelunasan sudah dicatat (lunas): paid atau completed. */
export function isTransactionSettled(transaction) {
  const status = normalizeStatus(transaction?.transaction_status ?? transaction?.status ?? transaction);
  return ["paid", "completed"].includes(status);
}

export function isTransactionFulfillment(transaction) {
  const status = normalizeStatus(transaction?.transaction_status ?? transaction?.status ?? transaction);
  return ["processing", "handover"].includes(status);
}

/** Unit sudah diserahkan: transaksi selesai. */
export function isTransactionCompleted(transaction) {
  const status = normalizeStatus(transaction?.transaction_status ?? transaction?.status ?? transaction);
  return status === "completed";
}

export function isTransactionCancelled(transaction) {
  const status = normalizeStatus(transaction?.transaction_status ?? transaction?.status ?? transaction);
  return ["cancelled", "expired", "failed", "refunded"].includes(status);
}

export function derivedPaymentStatus(transaction) {
  const status = normalizeStatus(transaction?.transaction_status ?? transaction?.status ?? transaction);

  // Booking Fee dibayar = sebagian; lunas setelah pelunasan dicatat.
  if (status === "dp_paid") {
    return "partial";
  }

  if (["paid", "completed"].includes(status)) {
    return "paid";
  }

  if (["expired", "cancelled", "failed", "refunded"].includes(status)) {
    return "closed";
  }

  return "pending";
}

export function listingStatusForTransaction(transaction, previousTransaction = null) {
  const status = normalizeStatus(transaction?.transaction_status ?? transaction?.status);
  const previousStatus = normalizeStatus(previousTransaction?.transaction_status ?? previousTransaction?.status);
  const currentListing = normalizeStatus(transaction?.car?.listing_status ?? transaction?.listing_status);
  const previousListing = normalizeStatus(previousTransaction?.car?.listing_status ?? previousTransaction?.listing_status);
  const listing = currentListing || previousListing || "";

  // Booking Fee dibayar: mobil Dipesan. Pelunasan: Terjual.
  if (status === "dp_paid") {
    return "reserved";
  }

  if (["paid", "completed"].includes(status)) {
    return "sold";
  }

  if (status === "returned") {
    return "published";
  }

  // Batal/kedaluwarsa sebelum lunas: mobil tayang lagi, kecuali sudah
  // terjual lewat transaksi lain.
  if (status === "cancelled" || status === "expired") {
    if (["paid", "completed"].includes(previousStatus) || listing === "sold") {
      return "sold";
    }

    return "published";
  }

  if (status === "refunded") {
    return "sold";
  }

  return "";
}

export function ledgerStatusForSettlementStatus(status) {
  const normalized = normalizeStatus(status);

  if (normalized === "settled") {
    return "paid_out";
  }

  if (normalized === "cancelled") {
    return "accrued";
  }

  if (normalized === "pending") {
    return "pending";
  }

  return "";
}

export function getPaymentStatusLabel(status) {
  const normalized = normalizeStatus(status);
  return PAYMENT_STATUS_LABELS[normalized] ?? titleizeStatus(status);
}

export function getTransactionStatusMeta(status) {
  const normalized = normalizeStatus(status);
  return TRANSACTION_STATUS_META[normalized] ?? {
    label: titleizeStatus(status),
    shortLabel: titleizeStatus(status),
    variant: "default",
    bucket: "process",
    description: "Status transaksi belum dipetakan.",
  };
}

export function getTransactionStatusLabel(status) {
  return getTransactionStatusMeta(status).label;
}

export function getListingStatusMeta(status) {
  const normalized = normalizeStatus(status);
  return LISTING_STATUS_META[normalized] ?? {
    label: titleizeStatus(status),
    variant: "default",
    locked: false,
  };
}

export function getListingLockStatus(transaction) {
  const transactionStatus = normalizeStatus(transaction?.transaction_status ?? transaction?.status);
  const listingStatus = normalizeStatus(transaction?.car?.listing_status ?? transaction?.listing_status);

  // Lunas (paid/completed) atau mobil sudah terjual: Terjual.
  if (["paid", "completed"].includes(transactionStatus) || ["sold", "view_sold"].includes(listingStatus)) {
    return {
      status: "sold",
      label: "Terjual",
      variant: "info",
      locked: true,
      reason: "Mobil sudah terjual.",
    };
  }

  // Booking Fee dibayar atau sedang dipesan pembeli lain: Dipesan.
  if (transactionStatus === "dp_paid" || listingStatus === "reserved") {
    return {
      status: "reserved",
      label: "Dipesan",
      variant: "warning",
      locked: true,
      reason: "Mobil sedang dipesan pembeli lain.",
    };
  }

  const meta = getListingStatusMeta(listingStatus || "published");
  return {
    status: listingStatus || "published",
    label: meta.label,
    variant: meta.variant,
    locked: Boolean(meta.locked),
    reason: "",
  };
}

export function isCarLocked(carOrTransaction) {
  const transactionLike = carOrTransaction?.transaction_status || carOrTransaction?.car
    ? carOrTransaction
    : { car: carOrTransaction };
  return getListingLockStatus(transactionLike).locked;
}

export function titleizeStatus(status) {
  const value = String(status ?? "-").trim();
  if (!value) {
    return "-";
  }

  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
