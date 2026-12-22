import { createPageLifecycle } from "../../../core/lifecycle.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import {
  PARTNER_CARD,
  createPartnerAccountLayout,
  partnerBadge,
  partnerButtonClass,
  partnerLongDate,
  partnerMessage,
  partnerRetry,
  partnerShortDate,
  text,
} from "../components/partnerAccountLayout.js";
import { commissionFigures, payoutNote } from "../components/partnerCommissionParts.js";
import { PARTNER_COMMISSIONS_PATH, partnerService } from "../services/partnerService.js";

/**
 * Komisi dan Pencairan (/mitra/komisi): jumlah komisi, perkiraan transfer
 * Senin berikutnya, riwayat komisi, dan riwayat transfer dari admin beserta
 * buktinya (menu admin Pencairan).
 */
export function PartnerCommissionsPage() {
  let layout = null;
  let disposed = false;
  const state = { loading: true, data: null, error: "" };

  function render() {
    if (!layout || disposed) {
      return;
    }
    if (state.loading) {
      layout.setContent(partnerMessage("Memuat komisi...", "partner_commissions_loading"));
      return;
    }
    if (state.error || !state.data) {
      layout.setContent(
        partnerMessage(state.error || "Komisi belum bisa dimuat.", "partner_commissions_error", "error"),
        partnerRetry("partner_commissions_retry_button", reload),
      );
      return;
    }
    layout.setContent(totalsCard(state.data), transfersCard(state.data.payouts), historyCard(state.data.commissions));
  }

  function reload() {
    state.loading = true;
    state.error = "";
    render();
    load();
  }

  async function load() {
    try {
      state.data = await partnerService.commissions();
      state.error = "";
    } catch (error) {
      state.data = null;
      state.error = error?.message || "Komisi belum bisa dimuat.";
    }
    if (disposed) {
      return;
    }
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      Object.assign(state, { loading: true, data: null, error: "" });
    },
    mount() {
      layout = createPartnerAccountLayout({ activePath: PARTNER_COMMISSIONS_PATH, title: "Komisi & pencairan", pageId: "partner_commissions_page" });
      render();
      load();
      return layout.root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
      layout?.dispose();
      layout = null;
    },
  });
}

function totalsCard(data) {
  const card = document.createElement("section");
  card.id = "partner_commissions_totals";
  card.className = PARTNER_CARD;
  card.append(
    commissionFigures(data.commission, "partner_commissions"),
    payoutNote(data.next_payout, data.commission, "partner_commissions_payout_note"),
  );
  return card;
}

function historyCard(commissions = []) {
  const card = document.createElement("section");
  card.id = "partner_commissions_history";
  card.className = PARTNER_CARD;
  card.append(text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Riwayat komisi"));
  if (!commissions.length) {
    const empty = text("p", "text-sm leading-relaxed text-[var(--pb-text-muted)]", "Belum ada komisi. Komisi tercatat saat showroom bawaan Anda membayar paket pertamanya.");
    empty.id = "partner_commissions_empty";
    card.append(empty);
    return card;
  }
  const list = document.createElement("ul");
  list.id = "partner_commissions_list";
  list.className = "grid min-w-0 divide-y divide-[var(--pb-border)]";
  commissions.forEach((item, index) => list.append(commissionRow(item, index)));
  card.append(list);
  return card;
}

function commissionRow(item, index) {
  const paidOut = item.status === "paid_out";
  const row = document.createElement("li");
  row.id = `partner_commission_${index}`;
  row.className = "grid min-w-0 gap-1.5 py-3 first:pt-0 last:pb-0";

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-start justify-between gap-3";
  top.append(
    text("p", "min-w-0 text-sm font-black text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", item.showroom_name || "Showroom"),
    text("p", "shrink-0 text-sm font-black text-[var(--pb-text-strong)]", formatCurrency(item.commission_amount)),
  );

  const plan = [item.plan_name ? `Paket ${item.plan_name}${item.plan_billing_period ? ` ${item.plan_billing_period}` : ""}` : "", partnerShortDate(item.accrued_at)].filter(Boolean).join(" · ");
  const rule = item.commission_type === "percent"
    ? `${String(item.commission_value).replace(".", ",")}% dari ${formatCurrency(item.base_amount)}`
    : `Komisi tetap dari harga ${formatCurrency(item.base_amount)}`;

  const bottom = document.createElement("div");
  bottom.className = "flex min-w-0 items-end justify-between gap-3";
  const detail = document.createElement("div");
  detail.className = "grid min-w-0 gap-0.5";
  detail.append(
    text("p", "text-xs text-[var(--pb-text-muted)]", plan),
    text("p", "text-xs text-[var(--pb-text-muted)]", rule),
  );
  bottom.append(detail, partnerBadge(paidOut ? "Sudah ditransfer" : "Menunggu transfer", paidOut, `partner_commission_${index}_status`));
  row.append(top, bottom);
  return row;
}

function transfersCard(payouts = []) {
  const card = document.createElement("section");
  card.id = "partner_commissions_transfers";
  card.className = PARTNER_CARD;
  card.append(text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Riwayat transfer"));
  if (!payouts.length) {
    const empty = text("p", "text-sm leading-relaxed text-[var(--pb-text-muted)]", "Belum ada transfer dari admin. Setiap transfer tampil di sini bersama bukti transfernya, dan Anda mendapat email saat komisi sudah ditransfer.");
    empty.id = "partner_transfers_empty";
    card.append(empty);
    return card;
  }
  const list = document.createElement("ul");
  list.id = "partner_transfers_list";
  list.className = "grid min-w-0 divide-y divide-[var(--pb-border)]";
  payouts.forEach((payout, index) => list.append(transferRow(payout, index)));
  card.append(list);
  return card;
}

function transferRow(payout, index) {
  const row = document.createElement("li");
  row.id = `partner_transfer_${index}`;
  row.className = "grid min-w-0 gap-1.5 py-3 first:pt-0 last:pb-0";

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-start justify-between gap-3";
  top.append(
    text("p", "min-w-0 text-sm font-black text-[var(--pb-text-strong)]", partnerShortDate(payout.transferred_at)),
    text("p", "shrink-0 text-sm font-black text-emerald-700", formatCurrency(payout.amount)),
  );

  const detail = document.createElement("div");
  detail.className = "grid min-w-0 gap-0.5";
  detail.append(
    text("p", "text-xs text-[var(--pb-text-muted)] [overflow-wrap:anywhere]", `Ke ${payout.bank_name} ${payout.bank_account_number} a.n. ${payout.bank_account_name}`),
    text("p", "text-xs text-[var(--pb-text-muted)]", `Komisi sampai ${partnerLongDate(payout.period_end)}`),
  );
  if (payout.note) {
    detail.append(text("p", "text-xs text-[var(--pb-text-muted)] [overflow-wrap:anywhere]", `Catatan admin: ${payout.note}`));
  }

  const proof = document.createElement("a");
  proof.id = `partner_transfer_${index}_proof`;
  proof.href = payout.proof_url;
  proof.target = "_blank";
  proof.rel = "noopener";
  proof.className = `${partnerButtonClass(false)} min-h-9 justify-self-start`;
  proof.append(createIcon("eye", { className: "h-3.5 w-3.5" }), document.createTextNode("Lihat bukti transfer"));

  row.append(top, detail, proof);
  return row;
}
