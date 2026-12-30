import { Card } from "../../../ui/composites/card.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { formatDate, formatDateOnly } from "../../../utils/formatDate.js";
import { getListingStatusMeta, titleizeStatus } from "../../../utils/transactionStatus.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { CAR_PHOTO_CARD, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { paymentMethodLabel } from "../../transactions/paymentMethodSupport.js";
import { sellerTransactionService } from "../services/sellerTransactionService.js";
import { ShowroomPill, ensureShowroomPageStyle } from "./sellerShowroomView.js";
import { transactionStatusLabel, transactionStatusTone } from "./sellerTransactionsList.js";
import { SellerOfflinePaymentForm } from "./sellerOfflinePaymentForm.js";
import { SellerTransactionFlowCard } from "./sellerTransactionFlowCard.js";

export function SellerTransactionDetailPanel({
  transaction = null,
  checklistDraft = {},
  checklistSaving = false,
  onChecklistToggle = null,
  onChecklistNote = null,
  onChecklistDate = null,
  onChecklistSave = null,
  isCancelling = false,
  onCancel = null,
  isReturning = false,
  onReturn = null,
  isRecordingCompletion = false,
  onRecordCompletion = null,
  isMarkingDelivered = false,
  onMarkDelivered = null,
  isConfirmingManualTransfer = false,
  onConfirmManualTransfer = null,
  onRejectManualTransfer = null,
  isConfirmingCompletionTransfer = false,
  onConfirmCompletionTransfer = null,
  onRejectCompletionTransfer = null,
  offlinePaymentOpen = false,
  offlinePaymentDraft = {},
  offlinePaymentSaving = false,
  offlinePaymentError = "",
  onOpenOfflinePayment = null,
  onCloseOfflinePayment = null,
  onOfflinePaymentChange = null,
  onSubmitOfflinePayment = null,
} = {}) {
  if (!transaction) {
    return EmptyState({
      title: "Detail transaksi tidak tersedia",
      description: "Buka transaksi dari daftar showroom yang aktif.",
    });
  }

  ensureStyle();
  const financials = sellerTransactionService.financials(transaction);
  const statusMeta = sellerTransactionService.statusMeta(transaction.transaction_status);
  const layout = document.createElement("div");
  layout.className = "slrtd";
  layout.append(
    heroCard(transaction, statusMeta, financials, { isCancelling, onCancel, isReturning, onReturn }),
    SellerTransactionFlowCard({ transaction, isRecordingCompletion, onRecordCompletion, isMarkingDelivered, onMarkDelivered }),
    completionTransferConfirmationCard(transaction, {
      isConfirming: isConfirmingCompletionTransfer,
      onConfirm: onConfirmCompletionTransfer,
      onReject: onRejectCompletionTransfer,
    }),
    manualTransferConfirmationCard(transaction, { isConfirmingManualTransfer, onConfirmManualTransfer, onRejectManualTransfer }),
    SellerOfflinePaymentForm({
      transaction,
      open: offlinePaymentOpen,
      draft: offlinePaymentDraft,
      saving: offlinePaymentSaving,
      error: offlinePaymentError,
      onOpen: onOpenOfflinePayment,
      onClose: onCloseOfflinePayment,
      onChange: onOfflinePaymentChange,
      onSubmit: onSubmitOfflinePayment,
    }),
    fulfillmentChecklistCard({
      transaction,
      checklistDraft,
      checklistSaving,
      onChecklistToggle,
      onChecklistNote,
      onChecklistDate,
      onChecklistSave,
    }),
    detailCard(transaction, financials),
    paymentLogsCard(transaction.payment_logs ?? [])
  );
  return layout;
}

/** Tanggal per langkah alur: dibuat, Booking Fee, lunas, serah terima. */
function importantDates(transaction) {
  const isBooking = transaction?.payment_type === "dp";
  const rows = [["Dibuat", formatDate(transaction.created_at)]];
  if (transaction?.transaction_status === "pending_payment") {
    rows.push(["Jatuh tempo", formatDate(transaction.expires_at)]);
  }
  if (isBooking) {
    rows.push(["Booking Fee dibayar", formatDate(transaction.paid_at)]);
    rows.push(["Lunas pada", formatDateOnly(transaction?.completion?.paid_at)]);
  } else {
    rows.push(["Lunas pada", formatDate(transaction.paid_at)]);
  }
  rows.push(["Unit diserahkan", formatDateOnly(transaction?.delivery?.delivered_at)]);
  return rows.filter(([label, value], index) => index === 0 || (value && value !== "-"));
}

function fulfillmentChecklistCard({
  transaction,
  checklistDraft = {},
  checklistSaving = false,
  onChecklistToggle = null,
  onChecklistNote = null,
  onChecklistDate = null,
  onChecklistSave = null,
} = {}) {
  const status = String(transaction?.transaction_status ?? "").toLowerCase();
  const checklist = transaction?.fulfillment_checklist ?? [];
  const isPaidLike = ["paid", "completed"].includes(status);
  // Checklist hanya data lama: serah terima sekarang lewat "Unit Sudah
  // Diserahkan". Server selalu mengirim 5 item bawaan, jadi kartu ini hanya
  // tampil bila ada item yang memang pernah dicentang.
  const shouldShow = status === "completed" && checklist.some((item) => Boolean(item.is_completed));

  if (!shouldShow) {
    return document.createDocumentFragment();
  }

  const doneCount = checklist.filter((item) => Boolean((checklistDraft[item.key] ?? item).is_completed)).length;
  const card = Card();
  card.classList.add("grid", "gap-4");

  const header = document.createElement("div");
  header.className = "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between";
  const copy = document.createElement("div");
  copy.className = "grid gap-1";
  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = "Proses Transaksi";
  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = "Checklist serah terima dari alur lama.";
  copy.append(title, body);

  const progress = document.createElement("span");
  progress.className = "inline-flex w-fit items-center rounded-full border border-[var(--pb-border)] bg-[var(--pb-surface-muted)] px-3 py-1 text-[10px] font-black text-[var(--pb-brand-secondary)]";
  progress.textContent = `${doneCount}/${checklist.length} selesai`;
  header.append(copy, progress);
  card.append(header);

  const list = document.createElement("div");
  list.className = "grid gap-3";
  checklist.forEach((item) => {
    list.append(checklistItem({
      item,
      draft: checklistDraft[item.key] ?? item,
      disabled: status === "completed" || !isPaidLike,
      onToggle: onChecklistToggle,
      onNote: onChecklistNote,
      onDate: onChecklistDate,
    }));
  });
  card.append(list);

  const action = Button({
    label: checklistSaving ? "Menyimpan..." : "Simpan Checklist",
    variant: "primary",
    disabled: checklistSaving || status === "completed" || !isPaidLike,
    onClick: onChecklistSave,
    designHook: "shared.button.primary",
  });
  action.id = "slrtx_save_checklist_button";
  action.classList.add("sticky", "bottom-3", "z-10", "w-full", "shadow-[0_16px_42px_rgba(30,129,176,0.28)]", "sm:w-fit", "sm:justify-self-end");
  card.append(action);

  return card;
}

function checklistItem({ item, draft, disabled, onToggle, onNote, onDate }) {
  const row = document.createElement("section");
  row.className = "grid gap-3 rounded-[1rem] border border-[var(--pb-card-border)] bg-gray-50/70 p-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = `slrtx_checklist_${item.key}`;
  checkbox.checked = Boolean(draft?.is_completed);
  checkbox.disabled = disabled;
  checkbox.className = "mt-1 h-4 w-4 rounded border-gray-300 text-[var(--pb-brand-secondary)] focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_45%,white)]";
  checkbox.addEventListener("change", () => onToggle?.(item.key, checkbox.checked));

  const content = document.createElement("div");
  content.className = "grid min-w-0 gap-2";
  const title = document.createElement("label");
  title.htmlFor = checkbox.id;
  title.className = "break-words text-xs font-black text-gray-950";
  title.textContent = item.label ?? item.key;

  if (item.key === "handover_schedule") {
    const dateWrap = document.createElement("label");
    dateWrap.className = "grid min-w-0 gap-1 text-[10px] font-black uppercase tracking-normal text-gray-500";
    dateWrap.textContent = "Tanggal serah terima";

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.id = `slrtx_checklist_${item.key}_handover_date_input`;
    dateInput.value = draft?.handover_date ?? extractHandoverDate(draft?.notes ?? item.notes ?? "");
    dateInput.disabled = disabled;
    dateInput.className = "min-h-11 min-w-0 rounded-[0.9rem] border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 outline-none transition focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_45%,white)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)] disabled:bg-gray-100 disabled:text-gray-500";
    dateInput.addEventListener("change", () => onDate?.(item.key, dateInput.value));
    dateWrap.append(dateInput);
    content.append(title, dateWrap);
  } else {
    content.append(title);
  }

  const note = document.createElement("textarea");
  note.id = `slrtx_checklist_${item.key}_notes_input`;
  note.value = stripHandoverDate(draft?.notes ?? "");
  note.placeholder = "Catatan showroom";
  note.disabled = disabled;
  note.rows = 2;
  note.className = "min-w-0 resize-y rounded-[0.9rem] border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 outline-none transition placeholder:text-[var(--pb-text-muted)] focus:border-[color-mix(in_srgb,var(--pb-brand-primary)_45%,white)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--pb-brand-primary)_20%,white)] disabled:bg-gray-100 disabled:text-gray-500";
  note.addEventListener("input", () => onNote?.(item.key, note.value));

  content.append(note);
  row.append(checkbox, content);
  return row;
}

function extractHandoverDate(notes = "") {
  const match = String(notes).match(/Tanggal serah terima:\s*(\d{4}-\d{2}-\d{2})/i);
  return match?.[1] ?? "";
}

function stripHandoverDate(notes = "") {
  return String(notes)
    .replace(/Tanggal serah terima:\s*\d{4}-\d{2}-\d{2}\s*/i, "")
    .trim();
}

/**
 * Kartu atas: mobil, pembeli, status, total, dan kode transaksi (sekali
 * saja). Tombol Batalkan/Retur ada di sini supaya tidak tercecer.
 */
function heroCard(transaction, statusMeta, financials, { isCancelling = false, onCancel = null, isReturning = false, onReturn = null } = {}) {
  const status = String(transaction.transaction_status ?? "").toLowerCase();
  const card = el("section", "slrtd-card slrtd-hero");
  card.id = "slrtx_detail_hero";

  const top = el("div", "slrtd-hero-top");
  const who = el("div", "slrtd-who");
  const car = el("h2", "slrtd-car", carName(transaction));
  car.id = "slrtx_detail_car";
  const buyer = el("p", "slrtd-buyer", "");
  buyer.append(createIcon("user"), document.createTextNode(transaction?.buyer?.name ?? "Pembeli terdaftar"));
  const pill = ShowroomPill(transactionStatusLabel(status), transactionStatusTone(status));
  pill.id = "slrtx_detail_status";
  who.append(car, buyer, pill);
  top.append(carThumb(transaction), who);

  const money = el("div", "slrtd-money");
  money.append(el("span", "slrtd-money-label", "Total transaksi"));
  const total = el("strong", "slrtd-money-value", formatCurrency(financials.total));
  total.id = "slrtx_detail_total";
  money.append(total);

  const code = el("p", "slrtd-code", transaction.transaction_code ?? `Transaksi #${transaction.id ?? "-"}`);
  code.id = "slrtx_detail_code";
  card.append(top, money, code);

  // Transaksi diretur tidak diberi keterangan; status lain tetap.
  if (statusMeta.description && status !== "returned") {
    card.append(el("p", "slrtd-note", statusMeta.description));
  }

  const actions = el("div", "slrtd-actions", "");
  if (canSellerCancel(transaction)) {
    const cancel = Button({ label: isCancelling ? "Membatalkan..." : "Batalkan", variant: "tidak", disabled: isCancelling, onClick: onCancel });
    cancel.id = "slrtx_cancel_button";
    actions.append(cancel);
  }
  if (canSellerReturn(transaction)) {
    const retur = Button({ label: isReturning ? "Memproses retur..." : "Retur", variant: "tidak", disabled: isReturning, onClick: onReturn });
    retur.id = "slrtx_return_button";
    actions.append(retur);
  }
  if (actions.children.length) {
    card.append(actions);
  }
  return card;
}

function carName(transaction) {
  return [transaction?.car?.brand_name, transaction?.car?.model_name].filter(Boolean).join(" ") || `Mobil #${transaction?.car_id ?? "-"}`;
}

function carThumb(transaction) {
  const tile = el("span", "slrtd-thumb", "");
  tile.setAttribute("aria-hidden", "true");
  const raw = String(transaction?.car?.cover_image_url || transaction?.car?.cover_image || "").trim();
  const src = !raw ? "" : (/^(https?:|data:|blob:)/.test(raw) || raw.startsWith("/") ? raw : `/${raw}`);
  if (src) {
    const image = document.createElement("img");
    image.src = carPhotoUrl(src, CAR_PHOTO_CARD);
    image.alt = "";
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

/**
 * Muncul hanya kalau ada bukti yang benar-benar menunggu keputusan --
 * transaksi manual_transfer, masih pending_payment, dan buyer sudah unggah.
 * Setelah dikonfirmasi statusnya pindah ke dp_paid dan kartu ini otomatis
 * tidak lagi cocok dengan syaratnya sendiri, jadi hilang tanpa flag tambahan.
 */
function manualTransferConfirmationCard(transaction, { isConfirmingManualTransfer = false, onConfirmManualTransfer = null, onRejectManualTransfer = null } = {}) {
  const manualTransfer = transaction?.manual_transfer ?? {};
  const isPending = String(transaction?.transaction_status ?? "").toLowerCase() === "pending_payment";
  const hasProof = Boolean(manualTransfer.proof_path);

  if (transaction?.payment_method !== "manual_transfer" || !isPending || !hasProof) {
    return document.createDocumentFragment();
  }

  const card = proofCard({
    id: "slrtx_manual_transfer_card",
    title: "Konfirmasi Transfer Manual",
    text: "Pembeli sudah mengunggah bukti transfer Booking Fee. Cek mutasi rekening showroom sebelum mengonfirmasi.",
    proofId: "slrtx_manual_transfer_proof_link",
    proofHref: manualTransfer.proof_path,
    note: manualTransfer.note,
    noteId: "slrtx_manual_transfer_note",
  });
  const reject = Button({ label: "Tolak", variant: "tidak", disabled: isConfirmingManualTransfer, onClick: onRejectManualTransfer });
  reject.id = "slrtx_manual_transfer_reject_button";
  const confirm = Button({ label: isConfirmingManualTransfer ? "Memproses..." : "Konfirmasi", variant: "ya", disabled: isConfirmingManualTransfer, onClick: onConfirmManualTransfer });
  confirm.id = "slrtx_manual_transfer_confirm_button";
  card.append(proofActions(reject, confirm));
  return card;
}

/**
 * Bukti transfer pelunasan dari pembeli (ke rekening showroom) yang menunggu
 * diperiksa, selama transaksi menunggu pelunasan. Konfirmasi = lunas.
 */
function completionTransferConfirmationCard(transaction, { isConfirming = false, onConfirm = null, onReject = null } = {}) {
  const transfer = transaction?.completion_payment?.transfer ?? {};
  const waiting = String(transaction?.transaction_status ?? "").toLowerCase() === "dp_paid";
  if (!waiting || !transfer.proof_path || (!onConfirm && !onReject)) {
    return document.createDocumentFragment();
  }

  const card = proofCard({
    id: "slrtx_completion_transfer_card",
    title: "Bukti Transfer Pelunasan",
    text: `Pembeli mentransfer ${formatCurrency(sellerTransactionService.completionRemaining(transaction))} ke rekening showroom. Cek mutasi rekening sebelum mengonfirmasi.`,
    proofId: "slrtx_completion_transfer_proof_link",
    proofHref: transfer.proof_path,
    note: transfer.note,
    noteId: "slrtx_completion_transfer_note",
  });
  const reject = Button({ label: "Tolak", variant: "tidak", disabled: isConfirming, onClick: onReject });
  reject.id = "slrtx_completion_transfer_reject_button";
  const confirm = Button({ label: isConfirming ? "Memproses..." : "Konfirmasi", variant: "ya", disabled: isConfirming, onClick: onConfirm });
  confirm.id = "slrtx_completion_transfer_confirm_button";
  card.append(proofActions(reject, confirm));
  return card;
}

/** Kartu bukti transfer yang menunggu keputusan showroom. */
function proofCard({ id, title, text, proofId, proofHref, note = "", noteId = "" }) {
  const card = el("section", "slrtd-card slrtd-proof", "");
  card.id = id;
  const heading = el("h3", "slrtd-group-title", "");
  heading.append(createIcon("file"), document.createTextNode(title));
  card.append(heading, el("p", "slrtd-note", text));
  const link = document.createElement("a");
  link.id = proofId;
  link.href = proofHref;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "slrtd-proof-link";
  link.append(createIcon("eye"), document.createTextNode("Lihat bukti transfer"));
  card.append(link);
  if (note) {
    const noteNode = el("p", "slrtd-proof-note", `Catatan pembeli: ${note}`);
    if (noteId) {
      noteNode.id = noteId;
    }
    card.append(noteNode);
  }
  return card;
}

function proofActions(reject, confirm) {
  const actions = el("div", "slrtd-actions", "");
  actions.append(reject, confirm);
  return actions;
}

function canSellerCancel(transaction) {
  return sellerTransactionService.canCancel(transaction);
}

// Retur: sesudah Booking Fee dibayar, selama unit belum diserahkan.
function canSellerReturn(transaction) {
  return sellerTransactionService.canReturn(transaction);
}

/**
 * Rincian dalam satu kartu: Pembayaran, Pembeli & mobil, Tanggal. Baris
 * label kiri, isi kanan, supaya di HP tidak bertumpuk label di atas isi.
 */
function detailCard(transaction, financials) {
  const card = el("section", "slrtd-card slrtd-detail");
  card.id = "slrtx_detail_info";
  const paidShare = financials.total > 0 ? Math.min(100, Math.round((financials.paid / financials.total) * 100)) : 0;

  const payment = group("slrtx_detail_payment", "wallet", "Pembayaran", [
    ["Tipe pembayaran", sellerTransactionService.paymentTypeLabel(transaction.payment_type)],
    [financials.dueNowLabel, formatCurrency(financials.dueNow)],
    ["Sudah dibayar", formatCurrency(financials.paid)],
    [financials.remainingLabel ?? "Sisa", formatCurrency(financials.remaining), "is-strong"],
  ]);
  const bar = el("div", "slrtd-bar", "");
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", `Terbayar ${paidShare}% dari total`);
  const fill = el("span", "slrtd-bar-fill", "");
  fill.style.width = `${paidShare}%`;
  bar.append(fill);
  payment.append(bar);

  const people = group("slrtx_detail_people", "idCard", "Pembeli & mobil", [
    ["Email pembeli", transaction?.buyer?.email ?? "-", "is-wrap"],
    ["Status iklan", transaction?.car?.listing_status ? getListingStatusMeta(transaction.car.listing_status).label : "-"],
  ]);
  const dates = group("slrtx_detail_dates", "calendar", "Tanggal", importantDates(transaction));
  card.append(payment, people, dates);
  return card;
}

function group(id, icon, title, rows) {
  const section = el("section", "slrtd-group", "");
  section.id = id;
  const heading = el("h3", "slrtd-group-title", "");
  heading.append(createIcon(icon), document.createTextNode(title));
  const list = el("dl", "slrtd-rows", "");
  rows.forEach(([label, value, tone = ""]) => {
    const row = el("div", tone ? `slrtd-row ${tone}` : "slrtd-row", "");
    row.append(el("dt", "", label), el("dd", "", value));
    list.append(row);
  });
  section.append(heading, list);
  return section;
}

function paymentLogsCard(logs = []) {
  const card = el("section", "slrtd-card slrtd-logs");
  card.id = "slrtx_detail_logs";
  const head = el("div", "slrtd-logs-head", "");
  const title = el("h3", "slrtd-group-title", "");
  title.append(createIcon("history"), document.createTextNode("Riwayat pembayaran"));
  head.append(title);
  if (logs.length) {
    head.append(el("span", "slrtd-count", `${logs.length} catatan`));
  }
  card.append(head);

  if (!logs.length) {
    card.append(el("p", "slrtd-empty", "Belum ada pembayaran."));
    return card;
  }

  const list = el("ul", "slrtd-log-list", "");
  logs.forEach((log, index) => {
    const item = el("li", "slrtd-log", "");
    item.id = `slrtx_detail_log_${index}`;
    const left = el("div", "slrtd-log-main", "");
    left.append(
      el("p", "slrtd-log-method", log.payment_method ? paymentMethodLabel(log.payment_method) : "Pembayaran"),
      el("p", "slrtd-log-time", formatDate(log.logged_at)),
    );
    const right = el("div", "slrtd-log-side", "");
    right.append(
      el("p", "slrtd-log-amount", formatCurrency(log.gross_amount ?? 0)),
      el("p", "slrtd-log-status", paymentLogStatusLabel(log.transaction_status)),
    );
    item.append(left, right);
    list.append(item);
  });
  card.append(list);
  return card;
}

// Status di catatan pembayaran: status Midtrans (pending, settlement, ...)
// atau status transaksi saat catatan dibuat (pending_payment, dp_paid).
const PAYMENT_LOG_STATUS_LABELS = {
  pending: "Menunggu pembayaran",
  pending_payment: "Menunggu pembayaran",
  settlement: "Dibayar",
  capture: "Dibayar",
  dp_paid: "Dibayar",
  completion_recorded: "Pelunasan dicatat",
  expire: "Kedaluwarsa",
  expired: "Kedaluwarsa",
  cancel: "Dibatalkan",
  cancelled: "Dibatalkan",
  deny: "Ditolak",
  failure: "Gagal",
  failed: "Gagal",
  refund: "Dikembalikan",
  refunded: "Dikembalikan",
};

export function paymentLogStatusLabel(status) {
  const value = String(status ?? "").trim().toLowerCase();
  if (!value) {
    return "-";
  }

  return PAYMENT_LOG_STATUS_LABELS[value] ?? titleizeStatus(value);
}

function el(tag, className, text = "") {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}

const STYLE_ID = "slrtd_transaction_detail_style";

/**
 * Gaya detail transaksi showroom. Dipakai di halaman /seller/transactions/:id
 * dan di popup detail halaman Transaksi, jadi variabel warna --slrs-* ditulis
 * ulang di sini (popup tidak berada di dalam .slrs).
 */
function ensureStyle() {
  ensureShowroomPageStyle();
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrtd {
      --slrs-c: var(--slr-header-start, #1e81b0);
      --slrs-c2: var(--slr-header-end, #0a5f9e);
      --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
      --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
      --slrs-line: var(--pb-border, #e7dccd);
      --slrs-muted: var(--pb-text-muted, #6f665e);
      --slrs-soft: var(--pb-surface-muted, #faf4ed);
      display: grid; gap: 0.875rem; min-width: 0; color: var(--pb-text, #1c1917);
      container: slrtd / inline-size;
    }
    .slrtd i { line-height: 1; }
    .slrtd .slrs-pill.is-muted { background: var(--slrs-soft); color: var(--slrs-muted); }
    .slrtd > article { border-radius: 1.25rem; }
    .slrtd-card {
      min-width: 0; padding: 1rem; border: 1px solid var(--slrs-line); border-radius: 1.25rem;
      background: var(--pb-surface-card, #ffffff);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 28px -22px rgba(15, 23, 42, 0.28);
    }

    /* Kartu atas */
    .slrtd-hero { display: grid; gap: 0.75rem; border-top: 4px solid var(--slrs-c); }
    .slrtd-hero-top { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 0.75rem; }
    .slrtd-thumb {
      display: grid; place-items: center; width: 4rem; height: 3.25rem; overflow: hidden; border-radius: 0.875rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 1.125rem;
    }
    .slrtd-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrtd-who { display: grid; justify-items: start; gap: 0.3125rem; min-width: 0; }
    .slrtd-car { margin: 0; font-size: 1rem; line-height: 1.3; font-weight: 700; overflow-wrap: anywhere; }
    .slrtd-buyer { margin: 0; display: flex; align-items: center; gap: 0.375rem; min-width: 0; font-size: 0.8125rem; line-height: 1.35; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrtd-buyer i { flex: none; font-size: 0.6875rem; }
    .slrtd-who .slrs-pill { white-space: normal; }
    .slrtd-money {
      display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.25rem 0.75rem;
      padding: 0.75rem 0.875rem; border-radius: 1rem; background: var(--slrs-tint);
    }
    .slrtd-money-label { font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); }
    .slrtd-money-value { font-size: 1.25rem; line-height: 1.2; font-weight: 800; color: var(--slrs-ink); font-variant-numeric: tabular-nums; }
    .slrtd-code {
      margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      font-size: 0.75rem; color: var(--slrs-muted); overflow-wrap: anywhere;
    }
    .slrtd-note { margin: 0; font-size: 0.8125rem; line-height: 1.5; color: var(--slrs-muted); }
    .slrtd-actions { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 0.5rem; }
    .slrtd-actions > button { width: 100%; min-height: 2.75rem; }

    /* Bukti transfer menunggu keputusan */
    .slrtd-proof { display: grid; gap: 0.625rem; border-color: color-mix(in srgb, var(--pb-warning, #b45309) 35%, var(--slrs-line)); background: color-mix(in srgb, var(--pb-warning, #b45309) 5%, #ffffff); }
    .slrtd-proof-link {
      display: inline-flex; align-items: center; gap: 0.5rem; justify-self: start; min-height: 2.5rem; padding: 0 1rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--slrs-ink); font-size: 0.8125rem; font-weight: 700; text-decoration: none;
    }
    .slrtd-proof-link:hover { background: var(--slrs-tint); }
    .slrtd-proof-link:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrtd-proof-note { margin: 0; padding: 0.5rem 0.75rem; border-radius: 0.75rem; background: var(--pb-surface-card, #ffffff); font-size: 0.8125rem; line-height: 1.5; overflow-wrap: anywhere; }

    /* Rincian */
    .slrtd-detail { display: grid; gap: 1rem; }
    .slrtd-group { display: grid; align-content: start; gap: 0.5rem; min-width: 0; }
    .slrtd-group + .slrtd-group { padding-top: 1rem; border-top: 1px solid var(--slrs-line); }
    .slrtd-group-title { margin: 0; display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; line-height: 1.3; font-weight: 700; }
    .slrtd-group-title i {
      flex: none; display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.5rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.75rem;
    }
    .slrtd-rows { display: grid; margin: 0; }
    /* Nominal tidak dipotong ke baris baru; label yang panjang yang turun baris. */
    .slrtd-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 0.75rem; padding: 0.4375rem 0; }
    .slrtd-row.is-wrap { grid-template-columns: auto minmax(0, 1fr); }
    .slrtd-row + .slrtd-row { border-top: 1px dashed var(--slrs-line); }
    .slrtd-row dt { font-size: 0.8125rem; line-height: 1.4; color: var(--slrs-muted); }
    .slrtd-row dd { margin: 0; font-size: 0.8125rem; line-height: 1.4; font-weight: 600; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .slrtd-row.is-wrap dd { white-space: normal; overflow-wrap: anywhere; }
    .slrtd-row.is-strong dt { color: var(--pb-text, #1c1917); font-weight: 700; }
    .slrtd-row.is-strong dd { font-size: 0.9375rem; font-weight: 800; color: var(--slrs-ink); }
    .slrtd-bar { height: 0.5rem; overflow: hidden; border-radius: 999px; background: var(--slrs-soft); box-shadow: inset 0 0 0 1px var(--slrs-line); }
    .slrtd-bar-fill { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--slrs-c), var(--slrs-c2)); }

    /* Riwayat pembayaran */
    .slrtd-logs { display: grid; gap: 0.5rem; }
    .slrtd-logs-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .slrtd-count { font-size: 0.75rem; color: var(--slrs-muted); white-space: nowrap; }
    .slrtd-empty { margin: 0; font-size: 0.8125rem; color: var(--slrs-muted); }
    .slrtd-log-list { display: grid; margin: 0; padding: 0; list-style: none; }
    .slrtd-log { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.75rem; padding: 0.625rem 0; }
    .slrtd-log + .slrtd-log { border-top: 1px solid var(--slrs-line); }
    .slrtd-log p { margin: 0; }
    .slrtd-log-main, .slrtd-log-side { display: grid; gap: 0.125rem; min-width: 0; }
    .slrtd-log-side { justify-items: end; text-align: right; }
    .slrtd-log-method { font-size: 0.8125rem; font-weight: 600; overflow-wrap: anywhere; }
    .slrtd-log-time, .slrtd-log-status { font-size: 0.75rem; color: var(--slrs-muted); }
    .slrtd-log-amount { font-size: 0.8125rem; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }

    @container slrtd (min-width: 720px) {
      .slrtd-card { padding: 1.25rem; }
      .slrtd-hero { grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 1.25rem; }
      .slrtd-hero > :not(.slrtd-hero-top):not(.slrtd-money) { grid-column: 1 / -1; }
      .slrtd-money { flex-direction: column; align-items: flex-end; background: none; padding: 0; }
      .slrtd-money-value { font-size: 1.5rem; }
      .slrtd-actions { justify-content: end; grid-auto-columns: minmax(8rem, auto); }
      .slrtd-detail { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; }
      .slrtd-group { padding: 0 1rem; }
      .slrtd-group:first-child { padding-left: 0; }
      .slrtd-group:last-child { padding-right: 0; }
      .slrtd-group + .slrtd-group { padding-top: 0; border-top: 0; border-left: 1px solid var(--slrs-line); }
    }
  `;
  document.head.append(style);
}
