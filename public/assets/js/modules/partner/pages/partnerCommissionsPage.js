import { createPageLifecycle } from "../../../core/lifecycle.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import {
  createPartnerAccountLayout,
  partnerBadge,
  partnerButtonClass,
  partnerLongDate,
  partnerMessage,
  partnerRetry,
  partnerShortDate,
  text,
} from "../components/partnerAccountLayout.js";
import { payoutNote } from "../components/partnerCommissionParts.js";
import {
  commissionChartCard,
  countUp,
  ensurePartnerHomeStyle,
  formatCount,
  prefersReducedMotion,
  revealOnView,
  sectionTitle,
} from "../components/partnerHomeCharts.js";
import {
  countTag,
  filterPills,
  glassNote,
  glassSplit,
  heroCard,
  heroTop,
  pageSkeleton,
  staggerItems,
  statusMark,
  toneCard,
} from "../components/partnerPageParts.js";
import { PARTNER_COMMISSIONS_PATH, partnerService } from "../services/partnerService.js";

const FILTERS = [
  { value: "all", label: "Semua" },
  { value: "accrued", label: "Menunggu" },
  { value: "paid_out", label: "Ditransfer" },
];

/**
 * Komisi dan Pencairan (/mitra/komisi): total komisi, perkiraan transfer
 * Senin berikutnya, grafik komisi 6 bulan, riwayat transfer dari admin
 * beserta buktinya (menu admin Pencairan), dan riwayat komisi dengan
 * filter status. Kartu beranimasi singkat saat masuk layar, sekali.
 */
export function PartnerCommissionsPage() {
  let layout = null;
  let disposed = false;
  let animated = false;
  let stops = [];
  const state = { loading: true, data: null, stats: null, error: "", filter: "all" };

  function stopReveals() {
    stops.forEach((stop) => stop());
    stops = [];
  }

  function render() {
    if (!layout || disposed) {
      return;
    }
    stopReveals();
    if (state.loading) {
      layout.setContent(pageSkeleton("partner_commissions_loading", "Memuat komisi...", ["h-56 rounded-[1.75rem]", "h-64", "h-40", "h-48"]));
      return;
    }
    if (state.error || !state.data) {
      layout.setContent(
        partnerMessage(state.error || "Komisi belum bisa dimuat.", "partner_commissions_error", "error"),
        partnerRetry("partner_commissions_retry_button", reload),
      );
      return;
    }
    const animate = !animated && !prefersReducedMotion();
    animated = true;
    const root = document.createElement("div");
    root.id = "partner_commissions_view";
    root.className = `grid min-w-0 gap-4${animate ? " pmh-anim" : ""}`;
    const historyHost = document.createElement("div");
    historyHost.className = "grid min-w-0";
    const paintHistory = (first) => {
      const card = historyCard(state.data.commissions, state.filter, (value) => {
        state.filter = value;
        paintHistory(false);
      });
      // Ganti filter: kartu diam, hanya baris komisinya yang muncul berurutan.
      if (!first) {
        card.classList.remove("pmh-rise");
      }
      historyHost.replaceChildren(card);
    };
    paintHistory(true);
    root.append(...[
      totalsCard(state.data, animate),
      // Grafik hanya bila sudah ada komisi; kosong, kartunya tidak berguna.
      state.stats?.monthly?.length && Number(state.data.commission?.total) > 0 ? commissionChartCard(state.stats.monthly, { animate }) : null,
      transfersCard(state.data.payouts),
      historyHost,
    ].filter(Boolean));
    layout.setContent(root);
    if (animate) {
      stops.push(revealOnView(root));
    }
  }

  function reload() {
    state.loading = true;
    state.error = "";
    render();
    load();
  }

  async function load() {
    const [data, stats] = await Promise.allSettled([partnerService.commissions(), partnerService.stats()]);
    if (disposed) {
      return;
    }
    state.data = data.status === "fulfilled" ? data.value : null;
    state.error = data.status === "rejected" ? data.reason?.message || "Komisi belum bisa dimuat." : "";
    // Grafik hanya pelengkap: bila gagal dimuat, halaman tetap tampil tanpanya.
    state.stats = stats.status === "fulfilled" ? stats.value : null;
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      animated = false;
      Object.assign(state, { loading: true, data: null, stats: null, error: "", filter: "all" });
    },
    mount() {
      ensurePartnerHomeStyle();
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
      stopReveals();
      layout?.dispose();
      layout = null;
    },
  });
}

/* ---------- Total komisi ---------- */

function totalsCard(data, animate) {
  const commission = data.commission ?? {};
  const next = data.next_payout ?? {};
  const ready = Number(commission.ready) || 0;
  const minimum = Number(next.minimum) || 50000;

  const card = heroCard("partner_commissions_totals");
  const top = heroTop("Total komisi Anda", `${formatCount(commission.count)} komisi`);

  const total = text("strong", "block min-w-0 truncate text-[2.6rem] font-black leading-[1.05] tracking-[-0.02em] text-white", "");
  countUp(total, commission.total, (value) => formatCurrency(value), { animate, delay: 60, duration: 750 });
  const totalRow = document.createElement("div");
  totalRow.id = "partner_commissions_commission_total";
  totalRow.className = "grid min-w-0";
  totalRow.append(total);

  const readyNode = text("strong", "", "");
  countUp(readyNode, ready, (n) => formatCurrency(n), { animate, delay: 140 });
  const paidNode = text("strong", "", "");
  countUp(paidNode, commission.paid_out, (n) => formatCurrency(n), { animate, delay: 220 });
  const split = glassSplit([
    { id: "partner_commissions_commission_ready", label: "Siap dicairkan", valueNode: readyNode },
    { id: "partner_commissions_commission_paid_out", label: "Sudah ditransfer", valueNode: paidNode },
  ]);

  const nodes = [top, totalRow, split];
  // Belum mencapai minimal transfer: batang kemajuan menuju minimal.
  if (ready > 0 && !next.meets_minimum) {
    const meter = document.createElement("div");
    meter.id = "partner_commissions_minimum_meter";
    meter.className = "grid min-w-0 gap-1.5";
    const labels = document.createElement("div");
    labels.className = "flex min-w-0 items-center justify-between gap-2 text-[11px] font-semibold text-white/75";
    labels.append(text("span", "", "Menuju minimal transfer"), text("span", "font-black text-white", `${formatCurrency(ready)} / ${formatCurrency(minimum)}`));
    const track = document.createElement("div");
    track.className = "h-2 min-w-0 overflow-hidden rounded-full bg-white/15";
    track.setAttribute("role", "img");
    track.setAttribute("aria-label", `${formatCurrency(ready)} dari minimal ${formatCurrency(minimum)}`);
    const fill = document.createElement("div");
    fill.className = "pmh-funnel-fill h-full rounded-full bg-[#f3c58f]";
    fill.style.width = `${Math.min(100, Math.round((ready / minimum) * 100))}%`;
    fill.style.setProperty("--pmh-d", animate ? "200ms" : "0ms");
    track.append(fill);
    meter.append(labels, track);
    nodes.push(meter);
  }
  const note = payoutNote(data.next_payout, data.commission, "partner_commissions_payout_note");
  note.className = "min-w-0 text-xs font-semibold leading-snug text-[#fbe6c9]";
  nodes.push(glassNote("calendar", note));

  staggerItems(nodes);
  card.append(...nodes);
  return card;
}

/* ---------- Riwayat transfer ---------- */

function transfersCard(payouts = []) {
  const card = toneCard("partner_commissions_transfers", "green");
  card.append(sectionTitle({
    icon: "bank",
    tone: "green",
    title: "Riwayat transfer",
    subtitle: "Dengan bukti transfer",
    aside: payouts.length ? countTag(`${formatCount(payouts.length)} transfer`) : null,
  }));
  if (!payouts.length) {
    const empty = text("p", "text-sm leading-relaxed text-[var(--pb-text-muted)]", "Belum ada transfer dari admin. Setiap transfer tampil di sini bersama bukti transfernya, dan Anda mendapat email saat komisi sudah ditransfer.");
    empty.id = "partner_transfers_empty";
    card.append(empty);
    return card;
  }
  const list = document.createElement("ul");
  list.id = "partner_transfers_list";
  list.className = "grid min-w-0 gap-2.5";
  payouts.forEach((payout, index) => list.append(transferRow(payout, index)));
  card.append(list);
  return card;
}

function transferRow(payout, index) {
  const row = document.createElement("li");
  row.id = `partner_transfer_${index}`;
  row.className = "grid min-w-0 gap-2.5 rounded-[1.1rem] border border-[rgba(0,138,23,0.16)] bg-[linear-gradient(160deg,#eef8f0,#ffffff_70%)] p-3.5";
  row.style.setProperty("--pmh-i", String(index));
  row.classList.add("pmh-item");

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-center gap-3";
  const title = document.createElement("div");
  title.className = "grid min-w-0 flex-1 gap-0.5";
  title.append(
    text("p", "text-[11px] font-semibold text-[var(--pb-text-muted)]", "Ditransfer"),
    text("p", "text-sm font-black text-[var(--pb-text-strong)]", partnerShortDate(payout.transferred_at)),
  );
  top.append(statusMark(true), title, text("strong", "shrink-0 text-base font-black text-[#0b5d1e]", formatCurrency(payout.amount)));

  const detail = document.createElement("div");
  detail.className = "grid min-w-0 gap-1 rounded-[0.9rem] bg-white/80 px-3 py-2 text-xs text-[var(--pb-text-muted)] ring-1 ring-[rgba(0,138,23,0.1)]";
  const period = document.createElement("p");
  period.className = "flex min-w-0 items-start gap-1.5";
  period.append(createIcon("calendar", { className: "mt-0.5 h-3 w-3 shrink-0" }), text("span", "min-w-0", `Komisi sampai ${partnerLongDate(payout.period_end)}`));
  const account = document.createElement("p");
  account.className = "flex min-w-0 items-start gap-1.5 [overflow-wrap:anywhere]";
  account.append(createIcon("bank", { className: "mt-0.5 h-3 w-3 shrink-0" }), text("span", "min-w-0", `Ke ${payout.bank_name} ${payout.bank_account_number} a.n. ${payout.bank_account_name}`));
  detail.append(period, account);
  if (payout.note) {
    const note = document.createElement("p");
    note.className = "flex min-w-0 items-start gap-1.5 [overflow-wrap:anywhere]";
    note.append(createIcon("message", { className: "mt-0.5 h-3 w-3 shrink-0" }), text("span", "min-w-0", `Catatan admin: ${payout.note}`));
    detail.append(note);
  }

  const proof = document.createElement("a");
  proof.id = `partner_transfer_${index}_proof`;
  proof.href = payout.proof_url;
  proof.target = "_blank";
  proof.rel = "noopener";
  proof.className = `${partnerButtonClass(false)} min-h-10 w-full`;
  proof.append(createIcon("eye", { className: "h-3.5 w-3.5" }), document.createTextNode("Lihat bukti transfer"));

  row.append(top, detail, proof);
  return row;
}

/* ---------- Riwayat komisi ---------- */

function historyCard(commissions = [], filter = "all", onFilter = null) {
  const card = toneCard("partner_commissions_history", "blue");
  card.append(sectionTitle({
    icon: "list",
    tone: "blue",
    title: "Riwayat komisi",
    subtitle: "Dari pembayaran pertama",
    aside: commissions.length ? countTag(`${formatCount(commissions.length)} komisi`) : null,
  }));
  if (!commissions.length) {
    const empty = text("p", "text-sm leading-relaxed text-[var(--pb-text-muted)]", "Belum ada komisi. Komisi tercatat saat showroom bawaan Anda membayar paket pertamanya.");
    empty.id = "partner_commissions_empty";
    card.append(empty);
    return card;
  }
  const counts = {
    all: commissions.length,
    accrued: commissions.filter((item) => item.status !== "paid_out").length,
    paid_out: commissions.filter((item) => item.status === "paid_out").length,
  };
  const pills = filterPills({
    id: "partner_commissions_filter",
    label: "Filter status komisi",
    value: filter,
    options: FILTERS.map((option) => ({ ...option, count: counts[option.value] })),
    onChange: onFilter,
  });
  pills.classList.remove("pmh-rise");
  card.append(pills);

  const rows = commissions
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => (filter === "paid_out" ? item.status === "paid_out" : filter === "accrued" ? item.status !== "paid_out" : true));
  if (!rows.length) {
    card.append(text("p", "py-2 text-center text-xs text-[var(--pb-text-muted)]", filter === "paid_out" ? "Belum ada komisi yang ditransfer." : "Semua komisi sudah ditransfer."));
    return card;
  }
  const list = document.createElement("ul");
  list.id = "partner_commissions_list";
  list.className = "grid min-w-0 divide-y divide-[var(--pb-border)]";
  rows.forEach(({ item, index }, position) => list.append(commissionRow(item, index, position)));
  card.append(list);
  return card;
}

function commissionRow(item, index, position) {
  const paidOut = item.status === "paid_out";
  const row = document.createElement("li");
  row.id = `partner_commission_${index}`;
  row.className = "pmh-item flex min-w-0 items-start gap-3 py-3 first:pt-1 last:pb-0";
  row.style.setProperty("--pmh-i", String(Math.min(position, 8)));

  const body = document.createElement("div");
  body.className = "grid min-w-0 flex-1 gap-1";
  const top = document.createElement("div");
  top.className = "flex min-w-0 items-start justify-between gap-3";
  top.append(
    text("p", "min-w-0 text-sm font-black text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", item.showroom_name || "Showroom"),
    text("p", "shrink-0 text-sm font-black text-[var(--pb-text-strong)]", formatCurrency(item.commission_amount)),
  );

  const plan = item.plan_name ? `Paket ${item.plan_name}${item.plan_billing_period ? ` ${item.plan_billing_period}` : ""}` : "";
  const rule = item.commission_type === "percent"
    ? `${String(item.commission_value).replace(".", ",")}% dari ${formatCurrency(item.base_amount)}`
    : `Komisi tetap dari harga ${formatCurrency(item.base_amount)}`;

  // Baris 2: status + tanggal; baris 3: paket + aturan komisi, selebar kartu.
  const status = document.createElement("div");
  status.className = "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1";
  status.append(
    partnerBadge(paidOut ? "Sudah ditransfer" : "Menunggu transfer", paidOut, `partner_commission_${index}_status`),
    text("span", "text-[11px] font-semibold text-[var(--pb-text-muted)]", partnerShortDate(item.accrued_at)),
  );
  body.append(top, status, text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", [plan, rule].filter(Boolean).join(" · ")));
  row.append(statusMark(paidOut), body);
  return row;
}

