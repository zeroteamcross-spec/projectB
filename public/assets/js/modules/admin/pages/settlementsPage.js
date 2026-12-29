import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { syncBusinessSettlement } from "../../../state/sync/businessStatusSync.js";
import { openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { AdminSettlementList, bankLine } from "../components/adminSettlementList.js";
import { openCancelSettlementModal, openSettleSettlementModal } from "../components/adminSettlementPaymentModals.js";
import { adminAffiliateFinanceService } from "../services/adminAffiliateFinanceService.js";
import { adminSessionService } from "../services/adminSessionService.js";
import { adminShowroomFilterService } from "../services/adminShowroomFilterService.js";
import { adminSettlementService } from "../services/adminSettlementService.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { getTransactionStatusMeta } from "../../../utils/transactionStatus.js";
import { formatDateOnly } from "../../../utils/formatDate.js";
import { payoutDueText } from "../../../utils/commissionPayoutDue.js";
import { AdminFilterBar, AdminList, AdminPage, AdminPageHeader, AdminStats, adminMain, adminMessage, adminPill, adminStack, formatCount } from "../components/adminUi.js";

export function AdminSettlementsPage() {
  let root = null;
  let unsubscribe = null;
  let currentContext = null;
  const state = {
    isUpdatingId: null,
    error: "",
    loading: false,
    loadedShowroomId: null,
    loadingShowroomId: null,
    loadSequence: 0,
    query: createSettlementsQuery(),
  };

  const rerender = () => render(root, currentContext, state, actions);

  const actions = {
    applyFilters(nextFilters = {}) {
      const previousShowroomId = String(state.query.showroomId ?? "");
      state.query = {
        ...state.query,
        ...nextFilters,
        page: 1,
      };
      syncSettlementsUrl(state.query);
      rerender();
      if (previousShowroomId !== String(state.query.showroomId ?? "")) {
        loadSettlementData(state.query.showroomId);
      }
    },
    changePage(nextPage) {
      state.query = {
        ...state.query,
        page: nextPage,
      };
      syncSettlementsUrl(state.query);
      rerender();
    },
    changePerPage(nextPerPage) {
      state.query = {
        ...state.query,
        page: 1,
        pageSize: nextPerPage,
      };
      syncSettlementsUrl(state.query);
      rerender();
    },
    viewDetail(settlement) {
      contextNavigate(currentContext, buildSettlementsPath({
        ...state.query,
        settlementId: settlement.id,
      }));
    },
    // Dua aksi uang ini selalu lewat popup: "Tandai dibayar" wajib bukti
    // transfer, "Batalkan batch" minta konfirmasi (temuan simulasi 29 Des 2026).
    markSettled(settlement) {
      openSettleSettlementModal(settlement, {
        save: (payload) => runStatusChange(settlement, "settled", () => adminSessionService.settleSettlement(settlement.id, payload)),
        onSaved: () => showToast(`Batch #${settlement.id} tercatat dibayar ${settlement.requestedAmountLabel}. Marketing mendapat notifikasi.`, { type: "success" }),
      });
    },
    cancelBatch(settlement) {
      openCancelSettlementModal(settlement, {
        cancelBatch: () => runStatusChange(settlement, "cancelled", () => adminSessionService.cancelSettlement(settlement.id, { status: "cancelled" })),
        onCancelled: () => showToast(`Batch #${settlement.id} dibatalkan. Komisinya kembali siap dicairkan.`, { type: "success" }),
      });
    },
  };

  async function runStatusChange(settlement, status, request) {
    state.isUpdatingId = settlement.id;
    rerender();
    try {
      const updated = await request();
      syncBusinessSettlement(updated ?? { ...settlement, status }, {
        primaryRole: "admin",
        source: "admin-settlements:status-snapshot-upsert",
      });
      return updated;
    } finally {
      state.isUpdatingId = null;
      rerender();
    }
  }

  function ensureShowroomData(showroomId) {
    const requestedId = String(showroomId ?? "");
    if (!requestedId || state.loadedShowroomId === requestedId) {
      return;
    }
    if (state.loading && state.loadingShowroomId === requestedId) {
      return;
    }
    loadSettlementData(requestedId);
  }

  async function loadSettlementData(showroomId = "") {
    const requestedId = String(showroomId ?? "");
    const sequence = ++state.loadSequence;
    state.loading = true;
    state.loadingShowroomId = requestedId;
    state.error = "";
    appStore.patchState("working.adminSettlements.settlements", {
      data: { settlements: [], meta: { total: 0 } },
      hydratedAt: Date.now(),
    }, "admin-settlements:showroom-filter-loading");
    appStore.patchState("working.adminSettlements.ledgers", {
      data: { ledgers: [], meta: { total: 0 } },
      hydratedAt: Date.now(),
    }, "admin-settlements:showroom-ledger-filter-loading");
    rerender();

    try {
      const settlementFilters = requestedId ? { showroom_id: requestedId } : { status: state.query.status };
      const ledgerFilters = requestedId
        ? { ledger_status: "accrued", showroom_id: requestedId }
        : { ledger_status: "accrued" };
      const [settlementPayload, ledgerPayload] = await Promise.all([
        requestedId
          ? collectAllPages(adminSessionService.listSettlements, settlementFilters, "settlements")
          : adminSessionService.listSettlements({ ...settlementFilters, limit: 50 }),
        requestedId
          ? collectAllPages(adminSessionService.listAffiliateLedgers, ledgerFilters, "ledgers")
          : adminSessionService.listAffiliateLedgers({ ...ledgerFilters, limit: 100 }),
      ]);
      if (sequence !== state.loadSequence) {
        return;
      }
      appStore.patchState("working.adminSettlements.settlements", {
        data: settlementPayload,
        hydratedAt: Date.now(),
      }, "admin-settlements:showroom-filter");
      appStore.patchState("working.adminSettlements.ledgers", {
        data: ledgerPayload,
        hydratedAt: Date.now(),
      }, "admin-settlements:showroom-ledger-filter");
      state.loadedShowroomId = requestedId;
    } catch (error) {
      if (sequence === state.loadSequence) {
        state.error = error?.message || "Gagal memuat settlement untuk showroom ini.";
      }
    } finally {
      if (sequence === state.loadSequence) {
        state.loading = false;
        state.loadingShowroomId = null;
        rerender();
      }
    }
  }

  return createPageLifecycle({
    bootstrap(context) {
      currentContext = context;
      state.error = "";
      state.loadSequence += 1;
      state.loadedShowroomId = null;
      state.loadingShowroomId = null;
      state.loading = false;
      state.query = createSettlementsQuery(context?.query);
    },
    mount(context) {
      currentContext = context;
      root = document.createElement("div");
      rerender();
      ensureShowroomData(state.query.showroomId);
      adminShowroomFilterService.ensure().then(rerender).catch(() => {});
      return root;
    },
    hydrate(context) {
      currentContext = context;
      state.query = createSettlementsQuery(context?.query);
      rerender();
      ensureShowroomData(state.query.showroomId);
    },
    bindEvents(context) {
      currentContext = context;
      unsubscribe = appStore.subscribe(() => rerender());
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  const filters = { ...state.query };
  const workingPayload = appStore.get("working.adminSettlements.settlements.data", null);
  const snapshotPayload = appStore.get("snapshot.admin.settlements.data", null);
  const payload = workingPayload ?? snapshotPayload ?? { settlements: [], meta: {} };
  const hydratedAt = appStore.get("working.adminSettlements.settlements.hydratedAt", 0) ?? 0;
  const hasSource = Boolean(workingPayload || snapshotPayload);
  const workingEligiblePayload = appStore.get("working.adminSettlements.ledgers.data", null);
  const snapshotEligiblePayload = appStore.get("snapshot.admin.affiliateLedgers.data", null);
  const eligiblePayload = workingEligiblePayload ?? snapshotEligiblePayload ?? { ledgers: [] };
  // Master Bank (preload admin): nama bank rekening Marketing (tugas 085).
  const banks = appStore.get("snapshot.admin.masterBank.data", null)?.data?.banks ?? [];
  const eligibleLedgers = adminAffiliateFinanceService
    .normalizedLedgers(eligiblePayload.ledgers ?? [], banks)
    .filter((ledger) => ledger.ledger_status === "accrued"
      && ["dp_paid", "paid", "completed"].includes(ledger.transaction?.transaction_status))
    // Batas cair terdekat lebih dulu (14 hari kerja sejak pelunasan).
    .sort((a, b) => String(a.payout_due_date ?? "9999").localeCompare(String(b.payout_due_date ?? "9999")));
  const filteredEligibleLedgers = state.query.showroomId
    ? eligibleLedgers.filter((ledger) => String(ledger.showroom_id ?? ledger?.showroom?.id ?? "") === String(state.query.showroomId))
    : eligibleLedgers;
  const eligibleHydratedAt = appStore.get("working.adminSettlements.ledgers.hydratedAt", 0) ?? 0;
  const allSettlements = adminSettlementService.normalizedSettlements(payload.settlements ?? [], banks);
  const settlements = adminSettlementService.filterSettlements(allSettlements, filters);
  const currentPage = Math.max(1, Number(filters.page || 1));
  const currentPageSize = Math.max(1, Number(filters.pageSize || 10));
  const totalItems = settlements.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentPageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * currentPageSize;
  const pagedSettlements = settlements.slice(pageStart, pageStart + currentPageSize);
  const summary = adminSettlementService.summarize(allSettlements);
  const detailPayload = appStore.get("working.adminSettlements.detail.data", null);
  const selectedDetailId = state.query.settlementId ?? "";

  const frame = AdminPage({ id: "adst_page_section", ds: "admin.settlements" });

  frame.append(
    settlementsHero(),
    applyDesignHook(settlementsSummary(summary, state.loading || (!hydratedAt && !hasSource)), "admin.settlements.summary"),
    applyDesignHook(settlementFilterBar(filters, actions, adminShowroomFilterService.options([
      ...filteredEligibleLedgers,
      ...(filters.showroomId ? [{ showroom_id: filters.showroomId }] : []),
    ])), "admin.settlements.filters"),
    eligibleDpPaidSection({
      ledgers: filteredEligibleLedgers,
      loading: state.loading || (!eligibleHydratedAt && !workingEligiblePayload && !snapshotEligiblePayload),
    }),
  );

  if (state.error) {
    frame.append(adminMessage({ id: "adst_error_section", text: state.error }));
  }

  frame.append(applyDesignHook(AdminSettlementList({
    loading: state.loading || (!hydratedAt && !hasSource),
    settlements: pagedSettlements,
    page: safePage,
    perPage: currentPageSize,
    totalItems,
    isUpdatingId: state.isUpdatingId,
    onView: (settlement) => actions.viewDetail(settlement),
    onMarkSettled: (settlement) => actions.markSettled(settlement),
    onCancel: (settlement) => actions.cancelBatch(settlement),
    onPageChange: (nextPage) => actions.changePage(nextPage),
    onPerPageChange: (nextPerPage) => actions.changePerPage(nextPerPage),
  }), "admin.settlements.list"));

  renderSettlementDetailModal({
    detail: detailPayload,
    selectedDetailId,
    fallback: allSettlements.find((settlement) => String(settlement.id) === String(selectedDetailId)) ?? null,
    query: state.query,
    onClose: () => {
      state.query = { ...state.query, settlementId: "" };
      syncSettlementsUrl(state.query);
    },
  });

  replaceStableFrame(root, frame);
}

function eligibleDpPaidSection({ ledgers = [], loading = false } = {}) {
  const list = AdminList({
    id: "adst_dp_paid_section",
    title: "Komisi siap dicairkan",
    count: `${formatCount(ledgers.length)} komisi`,
    icon: "commission",
    loading,
    rows: ledgers,
    rowId: (ledger) => `adst_dp_paid_row_${ledger.id}`,
    template: "minmax(0, 1.5fr) minmax(0, 1.2fr) 9rem 9rem 9rem",
    columns: [
      {
        label: "Transaksi",
        render: (ledger) => adminMain({ title: ledger.transactionCodeLabel, subtitle: ledger.carLabel }),
      },
      {
        label: "Marketing",
        render: (ledger) => {
          const cell = adminStack(ledger.affiliateLabel, `Komisi #${ledger.id}`);
          cell.append(bankLine(`adst_dp_paid_bank_${ledger.id}`, ledger.bankLabel));
          return cell;
        },
      },
      {
        // Semua baris di sini berstatus komisi "belum dibayar" (judul daftar),
        // jadi yang ditampilkan hanya status pembayaran transaksinya.
        label: "Transaksi",
        render: (ledger) => {
          const payment = adminPill(ledger.paymentStatusMeta?.label || "Lunas", toneOf(ledger.paymentStatusMeta?.variant, "success"));
          payment.id = `adst_dp_paid_status_badge_${ledger.id}`;
          return payment;
        },
      },
      {
        label: "Cair paling lambat",
        render: (ledger) => {
          const due = payoutDueText(ledger.payout_due_date);
          const cell = adminStack(formatDateOnly(ledger.payout_due_date), due.text);
          cell.id = `adst_dp_paid_due_${ledger.id}`;
          cell.dataset.due = due.state;
          const sub = cell.querySelector(".adu-stack-sub");
          if (due.state === "late" && sub) {
            // Lewat batas 14 hari kerja: merah dan tebal agar admin segera mencairkan.
            sub.style.color = "var(--pb-danger, #b91c1c)";
            sub.style.fontWeight = "700";
          }
          return cell;
        },
      },
      { label: "Komisi", align: "end", render: (ledger) => adminStack(ledger.amountLabel, "", { strong: true }) },
    ],
    emptyTitle: "Belum ada komisi siap dicairkan",
    emptyText: "Komisi dari transaksi yang sudah dibayar akan muncul di sini.",
    emptyIcon: "commission",
  });
  const rows = list.querySelector(".adu-rows");
  if (rows) {
    rows.id = "adst_dp_paid_list_section";
  }
  return list;
}

function toneOf(variant, fallback) {
  return { success: "success", warning: "warning", danger: "danger", info: "info" }[variant] ?? fallback;
}

function settlementsHero() {
  return AdminPageHeader({
    id: "adst_hero_section",
    title: "Settlements",
  });
}

function settlementsSummary(summary = {}, loading = false) {
  const icons = { batches: "commission", "pending-batches": "clock", "pending-amount": "wallet", "settled-amount": "circleCheck" };
  const tones = { batches: "brand", "pending-batches": "amber", "pending-amount": "violet", "settled-amount": "green" };
  return AdminStats({
    id: "adst_summary_section",
    loading,
    items: adminSettlementService.summaryCardsFromSummary(summary).map((item) => ({
      id: `adst_summary_${item.key}_section`,
      label: item.label,
      value: item.key === "pending-amount" || item.key === "settled-amount" ? item.value : formatCount(item.value),
      icon: icons[item.key],
      tone: tones[item.key],
    })),
  });
}

function settlementFilterBar(filters, actions, showrooms = []) {
  return AdminFilterBar({
    id: "adst_filter_section",
    search: {
      id: "adst_keyword_input",
      name: "keyword",
      value: filters.keyword ?? "",
      placeholder: "Cari marketing, referral, batch, atau catatan",
    },
    selects: [
      {
        id: "adst_status_input",
        name: "status",
        label: "Status",
        value: filters.status ?? "",
        options: [
          { value: "", label: "Semua status" },
          { value: "pending", label: "Menunggu dibayar" },
          { value: "settled", label: "Sudah dibayar" },
          { value: "cancelled", label: "Dibatalkan" },
        ],
      },
      {
        id: "adst_showroom_input",
        name: "showroom_id",
        label: "Showroom",
        value: String(filters.showroomId ?? ""),
        options: [
          { value: "", label: "Semua showroom" },
          ...showrooms.map((item) => ({ value: String(item.id), label: item.name })),
        ],
      },
    ],
    applyId: "adst_apply_filter_button",
    resetId: "adst_reset_filter_button",
    onApply: (values) => actions.applyFilters({
      keyword: values.keyword ?? "",
      status: values.status ?? "",
      showroomId: values.showroom_id ?? "",
    }),
  });
}

function buildSettlementsPath({ keyword = "", status = "", showroomId = "", page = "", pageSize = "", settlementId = "" } = {}) {
  const params = new URLSearchParams();

  if (keyword) {
    params.set("keyword", keyword);
  }

  if (status) {
    params.set("status", status);
  }

  if (showroomId) {
    params.set("showroom_id", String(showroomId));
  }

  if (page && Number(page) > 1) {
    params.set("page", String(page));
  }

  if (pageSize && Number(pageSize) > 0) {
    params.set("page_size", String(pageSize));
  }

  if (settlementId) {
    params.set("settlement_id", String(settlementId));
  }

  const query = params.toString();
  return query ? `/admin/settlements?${query}` : "/admin/settlements";
}

function createSettlementsQuery(query = {}) {
  return {
    keyword: query.keyword ?? "",
    status: query.status ?? "",
    showroomId: query.showroom_id ?? query.showroomId ?? "",
    page: Math.max(1, Number(query.page || 1)),
    pageSize: Math.max(1, Number(query.page_size || query.pageSize || 10)),
    settlementId: query.settlement_id ?? query.settlementId ?? "",
  };
}

function syncSettlementsUrl(query) {
  const target = new URL(buildSettlementsPath(query), window.location.origin);
  window.history.replaceState(window.history.state, "", target);
}

function contextNavigate(context, path) {
  if (context?.router?.navigate) {
    context.router.navigate(path);
  }
}

function renderSettlementDetailModal({ detail, selectedDetailId, fallback, query, onClose }) {
  if (!selectedDetailId) {
    return;
  }

  const settlement = detail || fallback;
  const content = settlement
    ? settlementDetailContent(settlement)
    : textNode("p", "text-xs font-semibold text-gray-600", "Detail settlement sedang dimuat dari working preload.");

  openModal(content, {
    key: `admin-settlement-detail-${selectedDetailId}`,
    title: settlement ? `Detail settlement #${settlement.id}` : "Detail settlement",
    description: "Items ledger, metadata pembayaran, dan history status batch marketing.",
    size: "xl",
    closeLabel: "Tutup",
    preserveContentOnSameSignature: true,
    contentSignature: settlement
      ? `${settlement.id}:${settlement.status}:${settlement.updated_at ?? ""}:${settlement.histories?.length ?? 0}:${settlement.items?.length ?? 0}`
      : `loading:${selectedDetailId}`,
    onClose,
  });
}

function settlementDetailContent(settlement) {
  const wrap = document.createElement("div");
  wrap.id = `adst_settlement_detail_${settlement.id}`;
  wrap.className = "grid min-w-0 gap-5";

  const meta = document.createElement("section");
  meta.className = "grid min-w-0 gap-3 rounded-[var(--pb-radius-2xl)] border border-[var(--pb-border)] bg-white/85 p-4 sm:grid-cols-2";
  const banks = appStore.get("snapshot.admin.masterBank.data", null)?.data?.banks ?? [];
  const normalized = adminSettlementService.normalizedSettlements([settlement], banks)[0];
  [
    ["Status", settlement.status],
    ["Nominal", normalized?.requestedAmountLabel ?? "-"],
    ["Rekening marketing", normalized?.bankLabel || "Rekening belum diisi"],
    ["Metode", settlement.payment_method || "-"],
    ["Referensi", settlement.payment_reference || "-"],
    ["Catatan", settlement.payment_note || settlement.notes || "-"],
    ["Bukti transfer", proofLinkNode(settlement)],
    ["Paid by", settlement.paid_by ? `User #${settlement.paid_by}` : "-"],
    ["Paid at", settlement.settled_at || "-"],
    ["Cancelled by", settlement.cancelled_by ? `User #${settlement.cancelled_by}` : "-"],
    ["Cancelled at", settlement.cancelled_at || "-"],
  ].forEach(([label, value]) => meta.append(detailRow(label, value)));

  wrap.append(meta, detailSection("Items ledger", settlementItems(settlement.items ?? [])), detailSection("History status", settlementHistories(settlement.histories ?? [])));
  return wrap;
}

function detailSection(title, content) {
  const section = document.createElement("section");
  section.className = "grid min-w-0 gap-3";
  section.append(textNode("h3", "text-sm font-black text-gray-950", title), content);
  return section;
}

function settlementItems(items) {
  if (!items.length) {
    return textNode("p", "rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white/80 p-3 text-xs font-semibold text-gray-500", "Item ledger tidak tersedia di payload detail.");
  }

  const list = document.createElement("div");
  list.className = "grid min-w-0 gap-2";
  items.forEach((item) => {
    const row = document.createElement("div");
    const paymentStatus = getTransactionStatusMeta(item.transaction_status);
    row.append(
      detailRow("Ledger", item.ledger_id ? `#${item.ledger_id}` : "-"),
      detailRow("Amount", item.amount_snapshot ?? "-"),
      detailRow("Status pembayaran", paymentStatus.label || "-"),
      detailRow("Status ledger", adminAffiliateFinanceService.ledgerStatusMeta(item.ledger_status).label),
      detailRow("Transaksi", item.transaction_code || (item.transaction_id ? `#${item.transaction_id}` : "-")),
    );
    row.className = "grid min-w-0 gap-2 rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white/85 p-3 sm:grid-cols-5";
    list.append(row);
  });
  return list;
}

function settlementHistories(histories) {
  if (!histories.length) {
    return textNode("p", "rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white/80 p-3 text-xs font-semibold text-gray-500", "History status belum tersedia.");
  }

  const list = document.createElement("div");
  list.className = "grid min-w-0 gap-2";
  histories.forEach((history) => {
    const row = document.createElement("div");
    row.className = "grid min-w-0 gap-2 rounded-[var(--pb-radius-xl)] border border-[var(--pb-border)] bg-white/85 p-3 sm:grid-cols-[1fr_1fr_1.2fr]";
    row.append(
      detailRow("Status", `${history.from_status || "-"} -> ${history.to_status || "-"}`),
      detailRow("Actor", history.actor?.name || (history.actor_user_id ? `User #${history.actor_user_id}` : "-")),
      detailRow("Note", history.note || "-"),
    );
    list.append(row);
  });
  return list;
}

function detailRow(label, value) {
  const row = document.createElement("div");
  row.className = "grid min-w-0 gap-1";
  row.append(
    textNode("p", "text-[10px] font-black uppercase tracking-normal text-gray-500", label),
    value instanceof Node ? value : textNode("p", "break-words text-xs font-semibold text-gray-900", String(value ?? "-")),
  );
  return row;
}

/** Bukti tersimpan dibuka lewat endpoint terjaga; bukti lama bisa berupa tautan luar. */
function proofLinkNode(settlement) {
  const href = String(settlement.proof_file_url ?? "").trim();
  if (!href) {
    return "-";
  }
  const link = document.createElement("a");
  link.id = `adst_detail_proof_link_${settlement.id}`;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "adu-linkbtn";
  link.textContent = "Lihat bukti transfer";
  return link;
}

async function collectAllPages(listPage, filters, collectionKey) {
  const limit = 100;
  const collection = [];
  let total = Infinity;
  let page = 1;
  let meta = {};

  while (collection.length < total) {
    const response = await listPage({ ...filters, page, limit });
    const batch = Array.isArray(response?.[collectionKey]) ? response[collectionKey] : [];
    meta = response?.meta ?? meta;
    collection.push(...batch);
    const reportedTotal = Number(response?.meta?.total);
    total = Number.isFinite(reportedTotal) ? reportedTotal : collection.length;
    if (!batch.length) {
      break;
    }
    page += 1;
  }

  return {
    [collectionKey]: collection,
    meta: { ...meta, page: 1, limit, total: Number.isFinite(total) ? total : collection.length },
  };
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

function replaceStableFrame(root, frame) {
  const existing = root.querySelector(`#${frame.id}`);
  if (!existing) {
    root.replaceChildren(frame);
    return;
  }

  existing.className = frame.className;
  existing.replaceChildren(...Array.from(frame.childNodes));
}
