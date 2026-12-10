/**
 * Dashboard showroom (desain "UI Dashboard Showroom Carlynk"): judul, empat
 * kotak angka bergradasi, dan tabel Transaksi dan Follow-up.
 *
 * Gradasinya mengikuti warna header showroom kalau sudah dipilih
 * (--slr-header-start/end dari showroomHeaderColor.js); kalau belum, warna
 * teal-biru dari desain.
 */

const STYLE_ID = "slr_dashboard_overview_style";
const TABLE_ROWS = 6;

const STATUS_LABELS = {
  pending_payment: { label: "Menunggu DP", tone: "neutral" },
  dp_paid: { label: "Perlu Follow-up", tone: "neutral" },
  paid: { label: "Deal", tone: "success" },
  completed: { label: "Deal", tone: "success" },
  expired: { label: "No Deal", tone: "danger" },
  cancelled: { label: "No Deal", tone: "danger" },
  returned: { label: "No Deal", tone: "danger" },
};

export function SellerDashboardOverview({ stats = {}, transactions = [], notFound = false, onOpenTransactions = null } = {}) {
  ensureStyles();

  const page = document.createElement("section");
  page.id = "slr_dashboard_overview";
  page.className = "slrd";

  const title = document.createElement("h1");
  title.className = "slrd-title";
  title.textContent = notFound ? "Halaman tidak ditemukan" : "Dashboard";
  page.append(title);

  const cards = document.createElement("div");
  cards.id = "slr_dashboard_stats";
  cards.className = "slrd-stats";
  [
    ["slr_stat_active_cars", stats.publishedCars, "Unit Aktif di Katalog"],
    ["slr_stat_draft_cars", stats.draftCars, "Unit Draft Listing"],
    ["slr_stat_follow_up", stats.needsFollowUp, "Butuh Follow-up"],
    ["slr_stat_deal_month", stats.dealThisMonth, "Deal Bulan Ini"],
  ].forEach(([id, value, label]) => cards.append(statCard(id, value, label)));
  page.append(cards);

  page.append(transactionsCard(transactions, onOpenTransactions));
  return page;
}

function statCard(id, value, label) {
  const card = document.createElement("article");
  card.id = id;
  card.className = "slrd-stat";

  const number = document.createElement("p");
  number.className = "slrd-stat__value";
  number.textContent = Number.isFinite(Number(value)) && value !== null && value !== undefined ? String(value) : "-";

  const caption = document.createElement("p");
  caption.className = "slrd-stat__label";
  caption.textContent = label;

  card.append(number, caption);
  return card;
}

function transactionsCard(transactions, onOpenTransactions) {
  const card = document.createElement("section");
  card.id = "slr_dashboard_transactions";
  card.className = "slrd-table-card";

  const header = document.createElement("h2");
  header.className = "slrd-table-card__header";
  header.textContent = "Transaksi dan Follow-up";

  const body = document.createElement("div");
  body.className = "slrd-table-card__body";

  const rows = (Array.isArray(transactions) ? transactions : []).slice(0, TABLE_ROWS);
  if (!rows.length) {
    const empty = document.createElement("p");
    empty.className = "slrd-empty";
    empty.textContent = "Belum ada transaksi.";
    body.append(empty);
  } else {
    const table = document.createElement("table");
    table.className = "slrd-table";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Pelanggan", "Unit Mobil", "Tanggal", "Status"].forEach((text) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = text;
      headRow.append(th);
    });
    head.append(headRow);

    const tbody = document.createElement("tbody");
    rows.forEach((transaction) => {
      const tr = document.createElement("tr");
      const status = statusMeta(transaction);
      [
        ["Pelanggan", transaction?.buyer?.name || "-"],
        ["Unit Mobil", carName(transaction?.car)],
        ["Tanggal", formatDate(transaction?.created_at)],
      ].forEach(([label, text]) => tr.append(cell(label, text)));
      const statusCell = cell("Status", status.label);
      statusCell.classList.add(`slrd-status--${status.tone}`);
      tr.append(statusCell);
      tbody.append(tr);
    });

    table.append(head, tbody);
    body.append(table);
  }

  if (onOpenTransactions) {
    const more = document.createElement("button");
    more.type = "button";
    more.id = "slr_dashboard_all_transactions_button";
    more.className = "slrd-more";
    more.textContent = "Lihat semua transaksi";
    more.addEventListener("click", () => onOpenTransactions());
    body.append(more);
  }

  card.append(header, body);
  return card;
}

function cell(label, text) {
  const td = document.createElement("td");
  td.dataset.label = label;
  td.textContent = text;
  return td;
}

function statusMeta(transaction) {
  const status = String(transaction?.transaction_status ?? transaction?.status ?? "").trim();
  return STATUS_LABELS[status] ?? { label: status || "-", tone: "neutral" };
}

function carName(car) {
  const name = [car?.brand_name, car?.model_name].map((part) => String(part ?? "").trim()).filter(Boolean).join(" ");
  return name || "-";
}

function formatDate(value) {
  if (!value) {
    return "-";
  }
  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrd {
      --slrd-start: var(--slr-header-start, #078c9c);
      --slrd-end: var(--slr-header-end, #0a5f9e);
      --slrd-fg: var(--slr-header-fg, #ffffff);
      display: grid;
      gap: 24px;
      min-width: 0;
      color: #111111;
    }
    .slrd-title {
      margin: 0;
      font-size: 32px;
      font-weight: 800;
      line-height: 1.2;
      color: #111111;
    }
    .slrd-stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 20px;
    }
    .slrd-stat {
      display: grid;
      place-items: center;
      align-content: center;
      gap: 6px;
      min-height: 146px;
      padding: 18px 12px;
      border-radius: 16px;
      background: linear-gradient(180deg, var(--slrd-start) 0%, var(--slrd-end) 100%);
      color: var(--slrd-fg);
      text-align: center;
      box-shadow: 0 10px 24px rgba(10, 95, 158, 0.16);
    }
    .slrd-stat__value {
      margin: 0;
      font-size: 64px;
      font-weight: 800;
      line-height: 1;
    }
    .slrd-stat__label {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
    }
    .slrd-table-card {
      width: 100%;
      max-width: calc((100% - 60px) * 0.75 + 40px);
      overflow: hidden;
      border: 1px solid #d9dde3;
      border-radius: 16px;
      background: #ffffff;
    }
    .slrd-table-card__header {
      margin: 0;
      padding: 16px 20px;
      background: linear-gradient(90deg, var(--slrd-end) 0%, var(--slrd-start) 100%);
      color: var(--slrd-fg);
      font-size: 18px;
      font-weight: 700;
      text-align: center;
    }
    .slrd-table-card__body {
      display: grid;
      gap: 12px;
      padding: 16px 32px 24px;
    }
    .slrd-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 15px;
    }
    .slrd-table th {
      padding: 10px 6px 8px;
      border-bottom: 1px solid #d9dde3;
      font-weight: 700;
      text-align: left;
      color: #111111;
    }
    .slrd-table td {
      padding: 9px 6px;
      color: #222222;
      vertical-align: top;
    }
    .slrd-status--success { color: #16a34a !important; }
    .slrd-status--danger { color: #dc2626 !important; }
    .slrd-empty {
      margin: 0;
      padding: 18px 0 6px;
      font-size: 14px;
      color: #6b7280;
      text-align: center;
    }
    .slrd-more {
      justify-self: end;
      border: 0;
      background: none;
      padding: 4px 0;
      font-size: 13px;
      font-weight: 700;
      color: var(--slrd-end);
      cursor: pointer;
    }
    .slrd-more:hover { text-decoration: underline; }

    @media (max-width: 1023px) {
      .slrd-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .slrd-table-card { max-width: none; }
    }

    @media (max-width: 767px) {
      .slrd { gap: 18px; }
      .slrd-title { font-size: 26px; }
      .slrd-stat { min-height: 116px; border-radius: 14px; }
      .slrd-stat__value { font-size: 44px; }
      .slrd-stat__label { font-size: 13px; }
      .slrd-table-card__header { font-size: 16px; padding: 14px 16px; }
      .slrd-table-card__body { padding: 8px 16px 16px; }
      /* HP: setiap transaksi jadi satu blok bertumpuk, label di kiri. */
      .slrd-table thead { display: none; }
      .slrd-table, .slrd-table tbody, .slrd-table tr, .slrd-table td { display: block; width: 100%; }
      .slrd-table tr { padding: 10px 0; border-bottom: 1px solid #eceff3; }
      .slrd-table tr:last-child { border-bottom: 0; }
      .slrd-table td {
        display: grid;
        grid-template-columns: 96px minmax(0, 1fr);
        gap: 8px;
        padding: 3px 0;
        font-size: 14px;
      }
      .slrd-table td::before {
        content: attr(data-label);
        font-weight: 600;
        color: #6b7280;
      }
    }
  `;
  document.head.append(style);
}
