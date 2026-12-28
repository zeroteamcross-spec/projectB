import { affiliateDashboardResource } from "../../../resources/affiliateDashboardResource.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDateOnly } from "../../../utils/formatDate.js";
import { LEDGER_STATUS_LABELS, ledgerActivityNote, ledgerCarLabel } from "../../../utils/affiliateLedgerText.js";
import { getTransactionStatusLabel } from "../../../utils/transactionStatus.js";

/*
 * Data halaman Komisi marketing: ringkasan semua waktu, rincian per status
 * pembayaran, dan baris riwayat dengan label bahasa Indonesia.
 */

export const LEDGER_STATUS_KEYS = Object.freeze(["accrued", "pending", "paid_out", "voided"]);

const STATUS_HELPERS = Object.freeze({
  accrued: "Sudah tercatat, menunggu dibayarkan.",
  pending: "Sedang diproses untuk dibayarkan.",
  paid_out: "Sudah dibayarkan kepada Anda.",
  voided: "Tidak dihitung, misalnya karena transaksi diretur.",
});

const ENTRY_TITLES = Object.freeze({
  adjustment: "Penyesuaian komisi",
  payout: "Pembayaran komisi",
});

const PAYMENT_TYPE_LABELS = Object.freeze({
  dp: "Booking Fee",
  full: "Bayar penuh",
});

// Catatan pengganti dari ledgerActivityNote yang hanya mengulang kode transaksi.
const REPEATS_TRANSACTION = /^(Dari transaksi|Terkait transaksi|Belum ada catatan)/;

export const affiliateLedgerService = {
  list(params = {}, options = {}) {
    return affiliateDashboardResource.ledgers(params, options);
  },

  summary(payload = null) {
    const summary = payload?.summary ?? {};
    const raw = summary.status_totals;
    const statusTotals = raw && typeof raw === "object"
      ? Object.fromEntries(LEDGER_STATUS_KEYS.map((key) => [key, {
        count: Number(raw[key]?.count ?? 0) || 0,
        amount: Number(raw[key]?.amount ?? 0) || 0,
      }]))
      : null;

    return {
      totalCommission: Number(summary.total_commission ?? 0) || 0,
      totalTransactions: Number(summary.total_transactions ?? 0) || 0,
      statusTotals,
    };
  },

  /** Baris rincian status: tiga status aktif, lalu Dibatalkan bila ada. */
  statusRows(summary = this.summary()) {
    if (!summary.statusTotals) {
      return [];
    }
    return LEDGER_STATUS_KEYS
      .filter((key) => key !== "voided" || summary.statusTotals.voided.count > 0)
      .map((key) => ({
        key,
        label: LEDGER_STATUS_LABELS[key],
        helper: STATUS_HELPERS[key],
        count: summary.statusTotals[key].count,
        amount: summary.statusTotals[key].amount,
        amountLabel: formatCurrency(summary.statusTotals[key].amount),
      }));
  },

  /** Nilai komisi yang masih dihitung (belum dibayar, menunggu, sudah dibayar). */
  activeAmounts(summary = this.summary()) {
    const totals = summary.statusTotals;
    if (!totals) {
      return null;
    }
    const accrued = Math.max(0, totals.accrued.amount);
    const pending = Math.max(0, totals.pending.amount);
    const paidOut = Math.max(0, totals.paid_out.amount);
    return { accrued, pending, paidOut, total: accrued + pending + paidOut };
  },

  /**
   * Nama showroom hanya ikut ditulis bila komisinya dari lebih dari satu
   * showroom; biasanya semua dari showroom yang sama dengan header.
   */
  normalizedLedgers(payloadOrRows = null) {
    const rows = Array.isArray(payloadOrRows) ? payloadOrRows : payloadOrRows?.ledgers ?? [];
    const showrooms = new Set(rows.map((ledger) => ledger?.showroom?.name || ledger?.seller?.name || "").filter(Boolean));
    return rows.map((ledger) => this.normalizeLedger(ledger, { withShowroom: showrooms.size > 1 }));
  },

  normalizeLedger(ledger = {}, { withShowroom = false } = {}) {
    const entryType = ledger.entry_type || "accrual";
    const status = ledger.ledger_status || "";
    const carLabel = ledgerCarLabel(ledger);
    const amount = Number(ledger.commission_amount ?? ledger.amount ?? 0) || 0;
    const transactionCode = ledger.transaction?.transaction_code || (ledger.transaction_id ? `Transaksi #${ledger.transaction_id}` : "");
    const note = ledgerActivityNote(ledger);

    return {
      ...ledger,
      entryType,
      titleLabel: entryType === "accrual" ? (carLabel || "Komisi penjualan") : (ENTRY_TITLES[entryType] ?? "Komisi"),
      metaLabel: [transactionCode, withShowroom ? (ledger.showroom?.name || ledger.seller?.name || "") : ""].filter(Boolean).join(" · "),
      amountLabel: formatCurrency(entryType === "payout" ? -Math.abs(amount) : amount),
      statusLabel: LEDGER_STATUS_LABELS[status] ?? (status || "Komisi"),
      ruleLabel: this.ruleLabel(ledger),
      isCarRule: ledger.rule_source === "car_override",
      paymentLabel: this.paymentLabel(ledger.transaction),
      noteLabel: REPEATS_TRANSACTION.test(note) ? "" : note,
      // Batas cair: 14 hari kerja sejak pelunasan, hanya komisi yang belum cair.
      dueLabel: ledger.payout_due_date ? `Cair paling lambat ${formatDateOnly(ledger.payout_due_date)}` : "",
      isVoided: status === "voided",
    };
  },

  /** "2,5% dari Rp 185.000.000" atau "Komisi tetap". */
  ruleLabel(ledger = {}) {
    if (ledger.commission_type === "percent" && ledger.commission_value_snapshot !== null && ledger.commission_value_snapshot !== undefined) {
      const percent = `${Number(ledger.commission_value_snapshot).toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;
      const base = Number(ledger.base_amount ?? 0);
      return base > 0 ? `${percent} dari ${formatCurrency(base)}` : percent;
    }
    if (ledger.commission_type === "flat") {
      return "Komisi tetap";
    }
    return "";
  },

  /** "Booking Fee · Lunas" dari transaksi yang memberi komisi. */
  paymentLabel(transaction = null) {
    if (!transaction) {
      return "";
    }
    const type = PAYMENT_TYPE_LABELS[transaction.payment_type] ?? "";
    const status = transaction.transaction_status ? getTransactionStatusLabel(transaction.transaction_status) : "";
    return [type, status].filter(Boolean).join(" · ");
  },

  /** Gabungkan halaman berikutnya tanpa baris ganda, urutan tetap. */
  mergeLedgers(...lists) {
    const seen = new Set();
    const merged = [];
    lists.flat().forEach((ledger) => {
      const key = ledger?.id ?? null;
      if (key === null || seen.has(String(key))) {
        return;
      }
      seen.add(String(key));
      merged.push(ledger);
    });
    return merged;
  },
};
