import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { adminTransactionMonitoringService } from "../services/adminTransactionMonitoringService.js";
import { adminAffiliateFinanceService } from "../services/adminAffiliateFinanceService.js";
import {
  AdminCard,
  AdminCardHead,
  AdminEmpty,
  AdminPage,
  AdminPageHeader,
  AdminStats,
  adminAction,
  adminPill,
  ensureAdminUiStyle,
  formatCount,
} from "../components/adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };

// Batas daftar approval yang dimuat (routes.js); lebih dari itu ditulis "100+".
const PENDING_LIMIT = 100;

/**
 * Dashboard Admin: ringkasan angka, daftar hal yang perlu ditindaklanjuti,
 * menu cepat, dan transaksi terbaru. Semua angka berasal dari jumlah total
 * server atau daftar utuhnya (lihat preload admin.dashboard di routes.js),
 * bukan dari beberapa baris pertama.
 */
export function AdminDashboardPage({ notFound = false } = {}) {
  let root = null;
  let unsubscribe = null;

  return createPageLifecycle({
    mount(context) {
      root = document.createElement("div");
      render(root, context, notFound);
      return root;
    },
    hydrate(context) {
      render(root, context, notFound);
    },
    bindEvents(context) {
      unsubscribe = appStore.subscribe(() => render(root, context, notFound));
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function render(root, context, notFound) {
  if (!root) {
    return;
  }
  ensureAdminUiStyle();
  ensureDashboardStyle();
  const go = (path) => context.router?.navigate(path);
  const page = AdminPage({ id: "adm_dashboard_page_section", ds: "admin.dashboard", className: "adash" });

  const approvalButton = adminAction({
    id: "adm_dashboard_approval_queue_button",
    label: "Approval Queue",
    icon: "clipboard",
    // Pindah halaman, bukan menyetujui apa pun -- jadi biru netral.
    variant: "netral",
    onClick: () => go("/admin/approvals"),
  });

  page.append(AdminPageHeader({
    id: "adm_dashboard_hero_section",
    title: notFound ? "Halaman tidak ditemukan" : "Dashboard Admin",
    subtitle: notFound ? "Alamat ini tidak ada di panel admin." : todayLabel(),
    actions: [approvalButton],
  }));

  if (notFound) {
    const card = AdminCard({ id: "adm_dashboard_not_found_section" });
    card.append(AdminEmpty({ title: "Halaman admin tidak ditemukan", text: "Pilih menu di samping, atau kembali ke Dashboard.", icon: "dashboard" }));
    const back = adminAction({ id: "adm_dashboard_back_button", label: "Ke Dashboard", icon: "dashboard", variant: "netral", onClick: () => go("/admin") });
    const foot = document.createElement("div");
    foot.className = "adash-empty-foot";
    foot.append(back);
    card.append(foot);
    page.append(card);
    root.replaceChildren(page);
    return;
  }

  const data = readData();
  const grid = document.createElement("div");
  grid.className = "adash-grid";
  grid.append(todoCard(data, go), shortcutsCard(go));
  page.append(statsRow(data, go), grid, recentTransactions(data, go));
  root.replaceChildren(page);
}

function working(key) {
  return appStore.get(`working.adminDashboard.${key}.data`, null);
}

function readData() {
  const pendingPayload = working("pendingUsers");
  const transactionsPayload = working("transactions");
  const carsPayload = working("cars");
  const publishedPayload = working("publishedCars");
  const due = working("dueSubscriptions");
  const addons = working("addonPayments");
  const settlementsPayload = working("settlements");
  const ledgersPayload = working("readyLedgers");

  const pendingUsers = pendingPayload ? (pendingPayload.users ?? []).length : null;
  const dueList = Array.isArray(due) ? due : null;
  const settlements = settlementsPayload ? (settlementsPayload.settlements ?? []).filter((item) => item.status === "pending") : null;
  // Sama dengan daftar "siap settlement" di halaman Settlements.
  const readyLedgers = ledgersPayload
    ? adminAffiliateFinanceService.normalizedLedgers(ledgersPayload.ledgers ?? [])
      .filter((ledger) => ledger.ledger_status === "accrued" && ["dp_paid", "paid", "completed"].includes(ledger.transaction?.transaction_status))
    : null;

  return {
    pendingUsers,
    transactions: transactionsPayload?.transactions ?? null,
    totalTransactions: transactionsPayload ? Number(transactionsPayload.meta?.total ?? transactionsPayload.transactions?.length ?? 0) : null,
    totalCars: carsPayload ? Number(carsPayload.meta?.total ?? carsPayload.cars?.length ?? 0) : null,
    publishedCars: publishedPayload ? Number(publishedPayload.meta?.total ?? publishedPayload.cars?.length ?? 0) : null,
    dueBills: dueList ? dueList.filter((item) => item.subscription_is_due && item.subscription_payment_status !== "pending_verification").length : null,
    pendingProofs: dueList && Array.isArray(addons)
      ? dueList.filter((item) => item.subscription_payment_status === "pending_verification").length + addons.length
      : null,
    pendingSettlements: settlements ? settlements.length : null,
    pendingSettlementAmount: settlements ? settlements.reduce((sum, item) => sum + Number(item.requested_amount ?? 0), 0) : 0,
    readyLedgers: readyLedgers ? readyLedgers.length : null,
    readyLedgerAmount: readyLedgers ? readyLedgers.reduce((sum, ledger) => sum + Number(ledger.commission_amount ?? ledger.amount ?? 0), 0) : 0,
  };
}

function statsRow(data, go) {
  return AdminStats({
    id: "adm_dashboard_stats_section",
    items: [
      { id: "adm_dashboard_stat_approval_section", label: "Menunggu approval", value: countLabel(data.pendingUsers, PENDING_LIMIT), icon: "clock", tone: "amber", onClick: () => go("/admin/approvals") },
      { id: "adm_dashboard_stat_proof_section", label: "Bukti transfer", value: countLabel(data.pendingProofs), icon: "file", tone: "violet", hint: "menunggu konfirmasi", onClick: () => go("/admin/subscriptions-due?tab=pending") },
      { id: "adm_dashboard_stat_transactions_section", label: "Transaksi", value: countLabel(data.totalTransactions), icon: "transaction", tone: "brand", onClick: () => go("/admin/transactions") },
      {
        id: "adm_dashboard_stat_cars_section",
        label: "Mobil tayang",
        value: countLabel(data.publishedCars),
        icon: "car",
        tone: "green",
        hint: data.totalCars === null ? "" : `dari ${formatCount(data.totalCars)} mobil`,
        onClick: () => go("/admin/cars"),
      },
    ],
  });
}

function todoCard(data, go) {
  const card = AdminCard({ id: "adm_dashboard_todo_section", className: "adash-todo-card" });
  card.append(AdminCardHead({ title: "Perlu ditindaklanjuti", icon: "bell" }));
  const list = document.createElement("ul");
  list.className = "adash-todo";
  [
    { key: "approval", icon: "users", tone: "amber", title: "Approval akun baru", count: data.pendingUsers, max: PENDING_LIMIT, path: "/admin/approvals" },
    { key: "proof", icon: "file", tone: "violet", title: "Bukti transfer paket & add-on", count: data.pendingProofs, path: "/admin/subscriptions-due?tab=pending" },
    { key: "due", icon: "clock", tone: "rose", title: "Tagihan paket jatuh tempo", count: data.dueBills, path: "/admin/subscriptions-due" },
    {
      key: "ledger",
      icon: "commission",
      tone: "green",
      title: "Komisi marketing siap dicairkan",
      sub: data.readyLedgers ? formatCurrency(data.readyLedgerAmount) : "",
      count: data.readyLedgers,
      path: "/admin/settlements",
    },
    {
      key: "settlement",
      icon: "wallet",
      tone: "sky",
      title: "Settlement belum dibayar",
      sub: data.pendingSettlements ? formatCurrency(data.pendingSettlementAmount) : "",
      count: data.pendingSettlements,
      path: "/admin/settlements",
    },
  ].forEach((item) => list.append(todoRow(item, go)));
  card.append(list);
  return card;
}

function todoRow({ key, icon, tone, title, sub = "", count, max = 0, path }, go) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.id = `adm_dashboard_todo_${key}_button`;
  button.className = "adash-todo-btn";
  button.dataset.tone = tone;
  const loading = count === null || count === undefined;
  if (!loading && Number(count) === 0) {
    button.classList.add("is-clear");
  }
  const badge = document.createElement("span");
  badge.className = "adash-todo-icon";
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon(icon));
  const copy = document.createElement("span");
  copy.className = "adash-todo-copy";
  copy.append(textNode("span", "adash-todo-title", title));
  if (sub) {
    copy.append(textNode("span", "adash-todo-sub", sub));
  }
  const countNode = textNode("span", "adash-todo-count", loading ? "–" : countLabel(count, max));
  const arrow = createIcon("chevronRight");
  arrow.classList.add("adash-todo-arrow");
  button.append(badge, copy, countNode, arrow);
  button.setAttribute("aria-label", loading ? title : `${title}: ${countLabel(count, max)}`);
  button.addEventListener("click", () => go(path));
  item.append(button);
  return item;
}

function shortcutsCard(go) {
  const card = AdminCard({ id: "adm_dashboard_shortcuts_section" });
  card.append(AdminCardHead({ title: "Menu cepat", icon: "bars" }));
  const grid = document.createElement("div");
  grid.className = "adash-links";
  [
    ["users", "User Management", "/admin/users", "users"],
    ["cars", "Katalog Mobil", "/admin/cars", "car"],
    ["transactions", "Transaksi", "/admin/transactions", "transaction"],
    ["settlements", "Settlements", "/admin/settlements", "commission"],
    ["sliders", "Slider", "/admin/sliders", "image"],
    ["web_config", "Konfigurasi WEB", "/admin/web-config", "settings"],
  ].forEach(([key, label, path, icon]) => {
    const link = document.createElement("button");
    link.type = "button";
    link.id = `adm_dashboard_link_${key}_button`;
    link.className = "adash-link";
    const badge = document.createElement("span");
    badge.className = "adash-link-icon";
    badge.setAttribute("aria-hidden", "true");
    badge.append(createIcon(icon));
    link.append(badge, textNode("span", "adash-link-label", label));
    link.addEventListener("click", () => go(path));
    grid.append(link);
  });
  card.append(grid);
  return card;
}

function recentTransactions(data, go) {
  const all = adminAction({ id: "adm_dashboard_transactions_all_button", label: "Lihat semua", icon: "list", variant: "netral", onClick: () => go("/admin/transactions") });
  const card = AdminCard({ id: "adm_dashboard_transactions_section", className: "adash-trx-card" });
  card.append(AdminCardHead({ title: "Transaksi terbaru", icon: "transaction", tools: [all] }));
  if (data.transactions === null) {
    card.append(textNode("p", "adash-trx-loading", "Memuat transaksi..."));
    return card;
  }
  if (!data.transactions.length) {
    card.append(AdminEmpty({ title: "Belum ada transaksi", text: "Transaksi baru dari pembeli akan muncul di sini.", icon: "transaction" }));
    return card;
  }
  // Satu baris ringkas per transaksi; seluruh baris membuka detailnya,
  // jadi tidak perlu tombol Detail di setiap baris.
  const list = document.createElement("ul");
  list.className = "adash-trx";
  data.transactions.forEach((transaction) => {
    const item = document.createElement("li");
    item.id = `adm_dashboard_transaction_row_${transaction.id}`;
    const button = document.createElement("button");
    button.type = "button";
    button.id = `adm_dashboard_transaction_detail_button_${transaction.id}`;
    button.className = "adash-trx-row";
    const meta = adminTransactionMonitoringService.statusMeta(transaction.transaction_status);
    const main = document.createElement("span");
    main.className = "adash-trx-main";
    main.append(
      textNode("span", "adash-trx-code", transaction.transaction_code || `TRX #${transaction.id ?? "-"}`),
      textNode("span", "adash-trx-sub", [carLabel(transaction), transaction.showroom?.name].filter(Boolean).join(" · ")),
    );
    const money = document.createElement("span");
    money.className = "adash-trx-money";
    money.append(
      textNode("span", "adash-trx-amount", formatCurrency(Number(transaction.car_price ?? 0))),
      textNode("span", "adash-trx-sub", `${adminTransactionMonitoringService.paymentTypeLabel(transaction.payment_type)} · ${formatDate(transaction.created_at)}`),
    );
    const status = document.createElement("span");
    status.className = "adash-trx-status";
    status.append(adminPill(meta.label, TONE[meta.variant] ?? "neutral"));
    // createIcon memberi display inline lewat style, jadi panahnya dibungkus
    // supaya bisa disembunyikan di layar sempit.
    const arrow = document.createElement("span");
    arrow.className = "adash-trx-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.append(createIcon("chevronRight"));
    button.append(main, money, status, arrow);
    button.setAttribute("aria-label", `Buka detail ${transaction.transaction_code || `transaksi #${transaction.id}`}`);
    button.addEventListener("click", () => go(`/admin/transactions?transaction_id=${encodeURIComponent(transaction.id)}`));
    item.append(button);
    list.append(item);
  });
  card.append(list);
  return card;
}

function countLabel(value, max = 0) {
  if (value === null || value === undefined) {
    return "–";
  }
  const count = Number(value) || 0;
  return max && count >= max ? `${formatCount(max)}+` : formatCount(count);
}

function carLabel(transaction) {
  return [transaction?.car?.brand_name, transaction?.car?.model_name].filter(Boolean).join(" ") || `Mobil #${transaction?.car_id ?? "-"}`;
}

function todayLabel() {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

const STYLE_ID = "adash-style";

function ensureDashboardStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = DASHBOARD_CSS;
  document.head.append(style);
}

const DASHBOARD_CSS = `
  .adash-grid { display: grid; gap: 1rem; align-items: start; min-width: 0; }
  .adash-todo { list-style: none; margin: 0; padding: 0 0.5rem 0.625rem; display: grid; gap: 0.125rem; }
  .adash-todo-btn {
    display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 0.75rem;
    width: 100%; padding: 0.625rem 0.625rem; border: 0; border-radius: 0.875rem; background: transparent;
    text-align: left; color: var(--adu-text); cursor: pointer; transition: background-color 150ms;
  }
  .adash-todo-btn:hover { background: var(--adu-soft); }
  .adash-todo-btn:focus-visible { outline: 2px solid var(--adu-c); outline-offset: 1px; }
  .adash-todo-btn[data-tone="amber"] { --adash-c: #b45309; --adash-bg: #fff4e5; }
  .adash-todo-btn[data-tone="violet"] { --adash-c: #4338ca; --adash-bg: #eef0ff; }
  .adash-todo-btn[data-tone="rose"] { --adash-c: #be123c; --adash-bg: #fdecef; }
  .adash-todo-btn[data-tone="green"] { --adash-c: #047857; --adash-bg: #e7f6ee; }
  .adash-todo-btn[data-tone="sky"] { --adash-c: #0369a1; --adash-bg: #e8f3fa; }
  .adash-todo-icon {
    display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; font-size: 0.8125rem;
    color: var(--adash-c); background: var(--adash-bg);
  }
  .adash-todo-copy { display: grid; gap: 0.0625rem; min-width: 0; }
  .adash-todo-title { font-size: 0.8125rem; line-height: 1.35; font-weight: 700; }
  .adash-todo-sub { font-size: 0.75rem; color: var(--adu-muted); font-variant-numeric: tabular-nums; }
  .adash-todo-count {
    display: inline-grid; place-items: center; min-width: 2.25rem; height: 1.875rem; padding: 0 0.625rem; border-radius: 999px;
    font-size: 0.875rem; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--adash-c); background: var(--adash-bg);
  }
  .adash-todo-arrow { font-size: 0.6875rem; color: #c4bcb2; }
  .adash-todo-btn.is-clear .adash-todo-icon, .adash-todo-btn.is-clear .adash-todo-count { color: #9ca3af; background: var(--adu-soft); }
  .adash-todo-btn.is-clear .adash-todo-title { color: #6b7280; font-weight: 600; }
  .adash-links { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; padding: 0 1rem 1rem; }
  .adash-link {
    display: flex; align-items: center; gap: 0.625rem; min-width: 0; min-height: 3rem; padding: 0.5rem 0.75rem;
    border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff; text-align: left;
    font-size: 0.8125rem; font-weight: 600; color: #374151; cursor: pointer; transition: border-color 150ms, background-color 150ms;
  }
  .adash-link:hover { border-color: color-mix(in srgb, var(--adu-c) 35%, #ffffff); background: color-mix(in srgb, var(--adu-c) 4%, #ffffff); }
  .adash-link:focus-visible { outline: 2px solid var(--adu-c); outline-offset: 2px; }
  .adash-link-icon {
    flex: none; display: grid; place-items: center; width: 1.875rem; height: 1.875rem; border-radius: 0.625rem; font-size: 0.75rem;
    color: color-mix(in srgb, var(--adu-c) 85%, #000000); background: color-mix(in srgb, var(--adu-c) 10%, #ffffff);
  }
  .adash-link-label { min-width: 0; line-height: 1.25; overflow-wrap: anywhere; }
  .adash-trx { list-style: none; margin: 0; padding: 0 0.5rem 0.625rem; display: grid; }
  .adash-trx > li + li { border-top: 1px solid var(--adu-line); }
  .adash-trx-row {
    display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "main status" "money money"; align-items: center; gap: 0.375rem 0.75rem;
    width: 100%; padding: 0.75rem 0.5rem; border: 0; border-radius: 0.75rem; background: transparent; text-align: left; color: var(--adu-text); cursor: pointer;
  }
  .adash-trx-row:hover { background: var(--adu-soft); }
  .adash-trx-row:focus-visible { outline: 2px solid var(--adu-c); outline-offset: -2px; }
  .adash-trx-arrow { display: none; font-size: 0.6875rem; color: #c4bcb2; }
  .adash-trx-main { grid-area: main; display: grid; gap: 0.125rem; min-width: 0; }
  .adash-trx-money { grid-area: money; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.125rem 0.625rem; min-width: 0; }
  .adash-trx-status { grid-area: status; }
  .adash-trx-code { font-size: 0.8125rem; font-weight: 700; font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adash-trx-sub { font-size: 0.75rem; color: var(--adu-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adash-trx-amount { font-size: 0.8125rem; font-weight: 700; font-variant-numeric: tabular-nums; }
  .adash-trx-loading { margin: 0; padding: 0.5rem 1.25rem 1.25rem; font-size: 0.8125rem; color: var(--adu-muted); }
  .adash-empty-foot { display: flex; justify-content: center; padding: 0 1rem 1.5rem; }
  @container adu (min-width: 640px) {
    .adash-todo { padding-inline: 0.75rem; }
    .adash-links { padding: 0 1.25rem 1.25rem; }
  }
  @container adu (min-width: 760px) {
    .adash-trx { padding-inline: 0.75rem; }
    .adash-trx-row { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) 8.5rem auto; grid-template-areas: "main money status arrow"; padding: 0.75rem; }
    .adash-trx-arrow { display: block; grid-area: arrow; }
    .adash-trx-money { display: grid; gap: 0.125rem; }
  }
  @container adu (min-width: 900px) {
    .adash-grid { grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); }
    .adash-links { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`;
