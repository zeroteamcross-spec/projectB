import { Button } from "../../../ui/primitives/button.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate } from "../../../utils/formatDate.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerTransactionService } from "../services/sellerTransactionService.js";
import { ShowroomPill, ShowroomSectionCard } from "./sellerShowroomView.js";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
// Warna pil mengikuti variant dari utils/transactionStatus.js, kecuali
// transaksi yang berakhir tanpa pembayaran: abu-abu, bukan merah, karena tidak
// ada yang perlu dikerjakan lagi. Diretur tetap merah.
const VARIANT_TONES = { success: "ok", warning: "warn", danger: "bad", info: "info" };
const ENDED_UNPAID = new Set(["expired", "cancelled", "failed"]);
const CLOSED = new Set(["expired", "cancelled", "failed", "returned", "refunded"]);
const PAID = new Set(["dp_paid", "paid", "completed"]);
// "dp_paid" dan "paid" sama-sama berlabel "Lunas" di utils/transactionStatus.js.
// Di halaman ini keduanya muncul berdampingan (pil saringan dan baris), jadi
// dibedakan: dp_paid = Booking Fee sudah diterima, paid = harga mobil lunas
// (bayar penuh, atau Booking Fee lalu sisanya; lihat PaymentLogService).
const LIST_LABELS = { dp_paid: "Booking Fee lunas", paid: "Lunas penuh" };

export function transactionStatusLabel(status) {
  const key = String(status ?? "").toLowerCase();
  return LIST_LABELS[key] ?? sellerTransactionService.statusMeta(key).label;
}

export function transactionStatusTone(status) {
  const key = String(status ?? "").toLowerCase();
  if (ENDED_UNPAID.has(key)) {
    return "muted";
  }
  return VARIANT_TONES[sellerTransactionService.statusMeta(key).variant] ?? "muted";
}

/**
 * Kartu "Daftar transaksi": alat cari/saring dari halaman (toolbar), lalu
 * baris transaksi. Satu baris = satu tombol yang membuka modal detail, jadi
 * di HP tidak ada tumpukan tombol di setiap transaksi.
 */
export function SellerTransactionsList({
  transactions = [],
  totalItems = 0,
  loading = false,
  hasTransactions = true,
  page = 1,
  perPage = 10,
  selectedTransactionId = "",
  toolbar = null,
  onOpen = null,
  onPageChange = null,
  onPerPageChange = null,
  onReset = null,
} = {}) {
  const countPill = ShowroomPill(`${totalItems} transaksi`);
  countPill.id = "slrtx_list_count";

  const { card, body } = ShowroomSectionCard({
    id: "slrtx_transactions_table",
    icon: "transaction",
    title: "Daftar transaksi",
    note: "Pilih transaksi untuk melihat detail dan mengurus pembayarannya.",
    aside: loading ? null : countPill,
  });

  if (loading) {
    body.append(loadingRows());
    return card;
  }

  if (!hasTransactions) {
    body.append(emptyBlock({
      id: "slrtx_empty_section",
      icon: "transaction",
      title: "Belum ada transaksi",
      text: "Transaksi akan muncul setelah pembeli melakukan pembelian atau pembayaran tercatat.",
    }));
    return card;
  }

  if (toolbar) {
    body.append(toolbar);
  }

  if (!transactions.length) {
    const reset = Button({ label: "Tampilkan semua transaksi", variant: "netral", onClick: () => onReset?.() });
    reset.id = "slrtx_reset_filter_button";
    body.append(emptyBlock({
      id: "slrtx_filter_empty_section",
      icon: "search",
      title: "Tidak ada transaksi yang cocok",
      text: "Coba kata kunci lain, pilih status lain, atau ganti periodenya.",
      action: reset,
    }));
    return card;
  }

  const pager = pagination({ page, perPage, totalItems, onPageChange, onPerPageChange });
  const list = document.createElement("div");
  list.id = "slrtx_list_section";
  list.className = pager ? "slrtx-list" : "slrtx-list is-last";
  list.append(columnsHeader());
  transactions.forEach((transaction) => {
    list.append(transactionRow({ transaction, selectedTransactionId, onOpen }));
  });
  body.append(list);

  if (pager) {
    body.append(pager);
  }
  return card;
}

/** Judul kolom, hanya tampil di layar lebar (lihat sellerTransactionsStyle.js). */
function columnsHeader() {
  const header = document.createElement("div");
  header.className = "slrtx-cols";
  header.setAttribute("aria-hidden", "true");
  header.append(textNode("span", "", "Transaksi"), textNode("span", "", "Nilai"), textNode("span", "", "Status"));
  return header;
}

function transactionRow({ transaction, selectedTransactionId, onOpen }) {
  const id = transaction.id ?? "";
  const selected = Number(selectedTransactionId) === Number(id);
  const financials = sellerTransactionService.financials(transaction);
  const created = formatDate(transaction.created_at);

  const row = document.createElement("article");
  row.id = `slrtx_row_${id}_section`;
  row.className = selected ? "slrtx-row is-active" : "slrtx-row";
  row.dataset.rowKey = String(id);

  const open = document.createElement("button");
  open.type = "button";
  open.id = `slrtx_detail_button_${id}`;
  open.className = "slrtx-row-btn";
  open.setAttribute("aria-haspopup", "dialog");
  open.addEventListener("click", () => onOpen?.(transaction));

  // Di HP: mobil dan nilai di baris pertama, lalu pembeli, kode, dan status
  // bersama nominal yang ditunggu. Di layar lebar: kolom Transaksi, Nilai,
  // Status (lihat sellerTransactionsStyle.js). Tanggal dan nominal yang
  // ditunggu ditulis di dua tempat; hanya satu yang tampil per lebar.
  const due = dueText(transaction, financials);
  const main = document.createElement("span");
  main.className = "slrtx-main";
  const buyer = textNode("span", "slrtx-buyer", buyerLabel(transaction));
  const contact = transaction?.buyer?.email || transaction?.buyer?.phone_number || "";
  if (contact) {
    buyer.append(textNode("span", "slrtx-only-wide", ` · ${contact}`));
  }
  buyer.append(textNode("span", "slrtx-only-narrow", ` · ${created}`));
  main.append(
    textNode("span", "slrtx-car", carLabel(transaction)),
    buyer,
    textNode("span", "slrtx-code", transaction.transaction_code || `Transaksi #${id || "-"}`),
  );

  const money = document.createElement("span");
  money.className = "slrtx-money";
  money.append(textNode("span", "slrtx-total", formatCurrency(financials.total)), textNode("span", "slrtx-due", due));
  const remaining = remainingText(transaction, financials);
  if (remaining) {
    money.append(textNode("span", "slrtx-due slrtx-only-wide", remaining));
  }

  const status = document.createElement("span");
  status.className = "slrtx-status";
  const pills = document.createElement("span");
  pills.className = "slrtx-status-pills";
  pills.append(ShowroomPill(transactionStatusLabel(transaction.transaction_status), transactionStatusTone(transaction.transaction_status)), ...extraPills(transaction));
  status.append(
    pills,
    textNode("span", "slrtx-due slrtx-only-narrow", due),
    textNode("span", "slrtx-date slrtx-only-wide", created),
  );

  const go = document.createElement("span");
  go.className = "slrtx-go";
  go.append(textNode("span", "slrtx-go-label", "Detail"), createIcon("chevronRight"));

  open.append(thumbnail(transaction), main, money, status, go);
  row.append(open);
  return row;
}

/**
 * Baris kedua kolom Nilai: cara bayar dan nominal yang relevan dengan status.
 * - Menunggu: label dari sellerTransactionService.financials(), mis.
 *   "Booking Fee menunggu dibayar Rp 5.000.000".
 * - Sudah dibayar: yang sudah diterima.
 * - Berakhir (dibatalkan, kadaluarsa, diretur): cara bayarnya saja, tanpa
 *   "menunggu dibayar", karena tidak ada lagi yang ditunggu.
 * Tipe pembayaran tidak ditulis dua kali ("Booking Fee · Booking Fee ...").
 */
function dueText(transaction, financials) {
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  const isDp = transaction?.payment_type === "dp";
  const type = sellerTransactionService.paymentTypeLabel(transaction?.payment_type);
  const dpAmount = Number(transaction?.dp_amount ?? 0);

  if (CLOSED.has(status)) {
    return isDp && dpAmount > 0 ? `${type} ${formatCurrency(dpAmount)}` : type;
  }
  if (PAID.has(status)) {
    return isDp && dpAmount > 0 ? `${type} ${formatCurrency(dpAmount)} diterima` : `${type} · sudah dibayar`;
  }

  const label = financials.dueNow > 0
    ? `${financials.dueNowLabel} ${formatCurrency(financials.dueNow)}`
    : financials.dueNowLabel;
  return label.startsWith(type) || /^DP\b/.test(label) ? label : `${type} · ${label}`;
}

/**
 * Baris ketiga kolom Nilai (layar lebar): sisa harga mobil yang dibayar
 * langsung ke showroom, hanya selama masih berjalan (menunggu Booking Fee atau
 * Booking Fee sudah lunas). Transaksi yang berakhir atau sudah selesai tidak
 * punya sisa yang ditagih.
 */
function remainingText(transaction, financials) {
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  if (transaction?.payment_type !== "dp" || !(financials.remaining > 0)) {
    return "";
  }
  const running = status === "dp_paid" || sellerTransactionService.statusMeta(status).bucket === "waiting";
  return running ? `Sisa ${formatCurrency(financials.remaining)} di showroom` : "";
}

function extraPills(transaction) {
  const pills = [];
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  if (status === "dp_paid") {
    pills.push(ShowroomPill("Mobil Terjual", "info"));
  }
  // Syarat yang sama dengan kartu "Konfirmasi Transfer Manual" di modal
  // detail (sellerTransactionDetailPanel.js), supaya transaksi yang menunggu
  // dicek terlihat dari daftar.
  if (transaction?.payment_method === "manual_transfer" && status === "pending_payment" && transaction?.manual_transfer?.proof_path) {
    pills.push(ShowroomPill("Bukti transfer perlu dicek", "warn"));
  }
  return pills;
}

function thumbnail(transaction) {
  const tile = document.createElement("span");
  tile.className = "slrtx-thumb";
  const src = imageUrl(transaction?.car?.cover_image_url || transaction?.car?.cover_image);
  if (src) {
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.remove();
      tile.append(createIcon("carFront"));
    }, { once: true });
    tile.append(image);
  } else {
    tile.append(createIcon("carFront"));
  }
  return tile;
}

function pagination({ page, perPage, totalItems, onPageChange, onPerPageChange }) {
  // Pilihan jumlah per halaman tetap terlihat selama transaksinya lebih dari
  // pilihan terkecil, supaya bisa dikembalikan setelah diubah.
  if (totalItems <= PAGE_SIZE_OPTIONS[0]) {
    return null;
  }

  const size = Math.max(1, Number(perPage) || PAGE_SIZE_OPTIONS[0]);
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const current = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const from = (current - 1) * size + 1;
  const to = Math.min(totalItems, current * size);

  const section = document.createElement("nav");
  section.id = "slrtx_pagination_section";
  section.className = "slrtx-pager";
  section.setAttribute("aria-label", "Halaman daftar transaksi");

  const info = textNode("p", "slrtx-pager-info", `${from}–${to} dari ${totalItems} transaksi`);
  if (totalPages > 1) {
    info.append(document.createTextNode(` · Halaman ${current} dari ${totalPages}`));
  }

  const tools = document.createElement("div");
  tools.className = "slrtx-pager-tools";

  if (totalPages > 1) {
    const nav = document.createElement("div");
    nav.className = "slrtx-pager-nav";
    const previous = Button({ label: "Sebelumnya", variant: "ghost", disabled: current <= 1, onClick: () => onPageChange?.(current - 1) });
    previous.id = "slrtx_pagination_previous_button";
    previous.classList.add("slrs-btn-quiet");
    previous.prepend(createIcon("arrowLeft", { className: "block h-4 w-4 leading-none" }));
    const next = Button({ label: "Berikutnya", variant: "ghost", disabled: current >= totalPages, onClick: () => onPageChange?.(current + 1) });
    next.id = "slrtx_pagination_next_button";
    next.classList.add("slrs-btn-quiet");
    next.append(createIcon("arrowRight", { className: "block h-4 w-4 leading-none" }));
    nav.append(previous, next);
    tools.append(nav);
  }

  const sizeLabel = document.createElement("label");
  sizeLabel.className = "slrtx-pager-size";
  sizeLabel.append(document.createTextNode("Per halaman"));
  const select = document.createElement("select");
  select.id = "slrtx_rows_per_page_input";
  select.className = "slrtx-control";
  PAGE_SIZE_OPTIONS.forEach((option) => {
    const node = document.createElement("option");
    node.value = String(option);
    node.textContent = String(option);
    node.selected = Number(option) === size;
    select.append(node);
  });
  if (!PAGE_SIZE_OPTIONS.includes(size)) {
    const custom = document.createElement("option");
    custom.value = String(size);
    custom.textContent = String(size);
    custom.selected = true;
    select.append(custom);
  }
  select.addEventListener("change", () => onPerPageChange?.(Number(select.value)));
  sizeLabel.append(select);
  tools.append(sizeLabel);

  section.append(info, tools);
  return section;
}

function loadingRows() {
  const wrap = document.createElement("div");
  wrap.id = "slrtx_loading_section";
  wrap.className = "slrtx-list is-last";
  wrap.setAttribute("role", "status");
  wrap.setAttribute("aria-label", "Memuat transaksi");
  for (let index = 0; index < 4; index += 1) {
    const row = document.createElement("div");
    row.className = "slrtx-skel";
    const lines = document.createElement("div");
    lines.className = "slrtx-skel-lines";
    lines.append(textNode("span", "slrtx-skel-bar", ""), textNode("span", "slrtx-skel-bar", ""));
    row.append(textNode("span", "slrtx-skel-box", ""), lines);
    wrap.append(row);
  }
  return wrap;
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const section = document.createElement("div");
  section.id = id;
  section.className = "slrtx-empty";
  const tile = textNode("span", "slrtx-empty-icon", "");
  tile.append(createIcon(icon));
  section.append(tile, textNode("p", "slrtx-empty-title", title), textNode("p", "slrtx-empty-text", text));
  if (action) {
    section.append(action);
  }
  return section;
}

function carLabel(transaction) {
  return [transaction?.car?.brand_name, transaction?.car?.model_name].filter(Boolean).join(" ") || `Mobil #${transaction?.car_id ?? "-"}`;
}

function buyerLabel(transaction) {
  return transaction?.buyer?.name || transaction?.buyer?.email || "Buyer terdaftar";
}

function imageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) {
    return "";
  }
  if (/^(https?:|data:|blob:)/.test(value) || value.startsWith("/")) {
    return value;
  }
  return `/${value}`;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}
