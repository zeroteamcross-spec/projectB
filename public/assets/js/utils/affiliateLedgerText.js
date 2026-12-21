/** Label status komisi marketing, sama di halaman ledger dan dashboard. */
export const LEDGER_STATUS_LABELS = Object.freeze({
  accrued: "Belum Dibayar",
  pending: "Menunggu Pembayaran",
  paid_out: "Sudah Dibayar",
  voided: "Dibatalkan",
});

/** Warna dan ikon tiap status komisi, sama di dashboard dan halaman Komisi. */
export const LEDGER_STATUS_TONES = Object.freeze({
  accrued: Object.freeze({ color: "#257de0", icon: "wallet" }),
  pending: Object.freeze({ color: "#d08c00", icon: "clock" }),
  paid_out: Object.freeze({ color: "#0a9b20", icon: "circleCheck" }),
  voided: Object.freeze({ color: "#dc3c3d", icon: "circleXmark" }),
});

const ENTRY_TYPE_LABELS = Object.freeze({
  accrual: "Komisi",
  adjustment: "Penyesuaian komisi",
  payout: "Pembayaran komisi",
});

// Catatan yang ditulis otomatis oleh server saat komisi terbit (bahasa Inggris).
const AUTO_ACCRUAL_NOTE = /^Accrued automatically when transaction (\S+) reached /i;

/** "Honda Jazz RS CVT" dari mobil transaksi komisi; kosong bila tidak ada. */
export function ledgerCarLabel(ledger = {}) {
  const car = ledger?.car ?? {};
  return [car.brand_name, car.model_name, car.sub_model_name].filter(Boolean).join(" ");
}

/** "Komisi · Belum Dibayar" untuk satu baris ledger. */
export function ledgerActivityTitle(ledger = {}) {
  const type = ENTRY_TYPE_LABELS[ledger?.entry_type] ?? (ledger?.entry_type || "Komisi");
  const status = LEDGER_STATUS_LABELS[ledger?.ledger_status] ?? ledger?.ledger_status ?? "";
  return status ? `${type} · ${status}` : type;
}

/**
 * Keterangan satu baris ledger dalam bahasa Indonesia. Alasan pembatalan
 * (mis. "Transaksi diretur: ...") lebih dulu, lalu catatan otomatis diganti
 * "Dari transaksi TRX-...", lalu catatan yang ditulis manusia apa adanya.
 */
export function ledgerActivityNote(ledger = {}) {
  const reason = String(ledger?.status_reason ?? "").trim();
  if (ledger?.ledger_status === "voided" && /\s/.test(reason)) {
    return reason;
  }

  const notes = String(ledger?.notes ?? "").trim();
  const auto = notes.match(AUTO_ACCRUAL_NOTE);
  if (auto) {
    return `Dari transaksi ${auto[1].replace(/[.,;]+$/, "")}.`;
  }
  if (notes) {
    return notes;
  }

  const code = ledger?.transaction?.transaction_code;
  if (code) {
    return `Dari transaksi ${code}.`;
  }
  return ledger?.transaction_id ? `Terkait transaksi #${ledger.transaction_id}` : "Belum ada catatan tambahan.";
}
