import { affiliateDashboardResource } from "../../../resources/affiliateDashboardResource.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { LEDGER_STATUS_LABELS } from "../../../utils/affiliateLedgerText.js";
import { affiliateLedgerService } from "./affiliateLedgerService.js";

/*
 * Data halaman Settlement marketing: berapa yang sudah dibayarkan, komisi
 * yang belum dicairkan, dan riwayat pembayaran yang dibuat admin.
 */

// Status pembayaran memakai kata (dan warna) yang sama dengan status komisi.
const STATUS_META = Object.freeze({
  pending: Object.freeze({ label: LEDGER_STATUS_LABELS.pending, tone: "pending" }),
  settled: Object.freeze({ label: LEDGER_STATUS_LABELS.paid_out, tone: "paid_out" }),
  cancelled: Object.freeze({ label: LEDGER_STATUS_LABELS.voided, tone: "voided" }),
});

// Admin mengetik cara bayar bebas; kode yang dikenal diberi nama.
const METHOD_LABELS = Object.freeze({
  bank_transfer: "Transfer bank",
  "transfer bank": "Transfer bank",
  transfer: "Transfer bank",
  cash: "Tunai",
  ewallet: "E-wallet",
  e_wallet: "E-wallet",
});

const PROOF_PATH = /^\/api\/affiliate\/settlements\/\d+\/proof$/;

export const affiliateSettlementService = {
  list(params = {}, options = {}) {
    return affiliateDashboardResource.settlements(params, options);
  },

  summary(payload = null) {
    const summary = payload?.summary ?? {};
    const unsettled = Number(summary.total_unsettled_commission ?? 0) || 0;
    const pending = Number(summary.pending_settlement_total ?? 0) || 0;
    return {
      settledTotal: Number(summary.total_settled_commission ?? 0) || 0,
      pendingTotal: pending,
      // Belum dicairkan = belum masuk pembayaran mana pun (status accrued).
      waitingTotal: Math.max(0, unsettled - pending),
      waitingCount: Number(summary.eligible_ledger_count ?? 0) || 0,
    };
  },

  normalizedEligibleLedgers(payload = null) {
    return affiliateLedgerService.normalizedLedgers(payload?.eligible_ledgers ?? []);
  },

  normalizedSettlements(payload = null) {
    return (payload?.settlements ?? []).map((settlement) => this.normalizeSettlement(settlement));
  },

  normalizeSettlement(settlement = {}) {
    const status = settlement.status || "";
    const meta = STATUS_META[status] ?? { label: status || "-", tone: "" };
    const notes = [settlement.payment_note, settlement.notes]
      .map((note) => String(note ?? "").trim())
      .filter((note, index, list) => note && list.indexOf(note) === index);
    const count = Number(settlement.ledger_count ?? 0) || 0;

    return {
      ...settlement,
      status,
      statusLabel: meta.label,
      tone: meta.tone,
      amountLabel: formatCurrency(settlement.requested_amount ?? settlement.total_amount ?? 0),
      countLabel: count > 0 ? `${count.toLocaleString("id-ID")} komisi` : "",
      methodLabel: this.methodLabel(settlement.payment_method),
      referenceLabel: String(settlement.payment_reference ?? "").trim(),
      codeLabel: String(settlement.settlement_code ?? "").trim(),
      noteLines: notes,
      proofUrl: this.proofUrl(settlement.proof_file_url),
    };
  },

  methodLabel(method = "") {
    const value = String(method ?? "").trim();
    if (!value) {
      return "";
    }
    return METHOD_LABELS[value.toLowerCase()] ?? value;
  },

  /** Hanya alamat bukti yang bisa dibuka: berkas di server atau tautan https. */
  proofUrl(value = "") {
    const url = String(value ?? "").trim();
    return PROOF_PATH.test(url) || /^https:\/\//i.test(url) ? url : "";
  },
};
