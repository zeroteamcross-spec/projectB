import { createIcon } from "../../theme/iconRegistry.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate, formatDateOnly } from "../../utils/formatDate.js";
import { paymentMethodLabel } from "./paymentMethodSupport.js";
import { completionSession, hasActiveCompletionVa, hasPendingCompletionTransfer } from "./completionPaymentView.js";

/**
 * Langkah alur transaksi setelah dibayar, dipakai showroom dan pembeli:
 * [Visit ->] Booking Fee -> Pelunasan -> Serah terima unit (bayar penuh:
 * [Visit ->] Pembayaran -> Serah terima unit). Status: dp_paid = menunggu
 * pelunasan, paid = lunas (menunggu serah terima), completed = unit diserahkan.
 * Visit (kunjungan ke dealer, `dealer_visit` dari detail transaksi) hanya
 * tampil bila pembeli sudah datang atau sudah menjadwalkan.
 */

export const FLOW_STATUSES = Object.freeze(["dp_paid", "paid", "completed"]);

export const COMPLETION_METHOD_LABELS = Object.freeze({ cash: "Cash", credit: "Kredit" });

const TEXT = {
  seller: {
    completionWaiting: (remaining) => `Sisa ${formatCurrency(remaining)} dibayar Cash atau Kredit, atau dilunasi pembeli di aplikasi.`,
    completionVa: (bank, until) => `Pembeli sedang membayar lewat ${bank}${until ? `, berlaku sampai ${until}` : ""}.`,
    completionProof: "Pembeli mengirim bukti transfer pelunasan. Periksa lalu konfirmasi.",
    deliveryWaiting: "Tandai setelah unit diterima pembeli.",
    visitScheduled: (when) => `Pembeli menjadwalkan datang ${when}.`,
  },
  buyer: {
    completionWaiting: (remaining) => `Sisa ${formatCurrency(remaining)}, dilunasi di aplikasi atau di showroom.`,
    completionVa: (bank) => `Menunggu pembayaran ${bank}.`,
    completionProof: "Bukti transfer menunggu konfirmasi showroom.",
    deliveryWaiting: "Showroom akan menghubungi Anda untuk jadwal serah terima.",
    visitScheduled: (when) => `Jadwal datang ke dealer ${when}.`,
  },
};

/** Langkah Visit: null bila pembeli belum datang dan belum menjadwalkan. */
function visitStep(visit, text) {
  if (visit?.status === "visited" && visit.visited_at) {
    return { key: "visit", title: "Visit", state: "done", lines: [`Datang ke dealer · ${formatDate(visit.visited_at)}`] };
  }
  if (visit?.status === "scheduled" && visit.scheduled_at) {
    return { key: "visit", title: "Visit", state: "current", lines: [text.visitScheduled(formatDate(visit.scheduled_at))] };
  }
  return null;
}

/** Jalur pelunasan yang tercatat: lewat aplikasi (VA) atau transfer ke rekening showroom. */
export function completionChannelText(completion) {
  if (completion?.channel === "midtrans") {
    return `Lewat aplikasi · ${completion.payment_method ? paymentMethodLabel(completion.payment_method) : "Virtual Account"}`;
  }
  if (completion?.channel === "manual_transfer") {
    return "Transfer ke rekening showroom";
  }
  return "";
}

/** Langkah alur: [{ key, title, state: done|current|todo, lines, link }]. */
export function transactionFlowSteps(transaction, { audience = "seller" } = {}) {
  const text = TEXT[audience] ?? TEXT.seller;
  const status = String(transaction?.transaction_status ?? "");
  const isBooking = transaction?.payment_type === "dp";
  const settled = ["paid", "completed"].includes(status);
  const delivered = status === "completed";
  const completion = transaction?.completion ?? null;
  const delivery = transaction?.delivery ?? null;
  const steps = [];
  const visit = visitStep(transaction?.dealer_visit, text);
  if (visit) {
    steps.push(visit);
  }

  if (isBooking) {
    steps.push({
      key: "booking_fee",
      title: "Booking Fee",
      state: "done",
      lines: [`${formatCurrency(transaction?.dp_amount ?? 0)} · ${formatDate(transaction?.paid_at)}`],
    });
    const completionLines = [];
    if (settled && completion) {
      const method = COMPLETION_METHOD_LABELS[completion.method] ?? "";
      completionLines.push([method, completion.amount ? formatCurrency(completion.amount) : "", formatDateOnly(completion.paid_at)].filter(Boolean).join(" · "));
      const channel = completionChannelText(completion);
      if (channel) {
        completionLines.push(channel);
      }
      if (completion.note && audience === "seller") {
        completionLines.push(completion.note);
      }
    } else if (!settled && hasPendingCompletionTransfer(transaction)) {
      completionLines.push(text.completionProof);
    } else if (!settled && hasActiveCompletionVa(transaction)) {
      const session = completionSession(transaction);
      completionLines.push(text.completionVa(
        session.payment_method ? paymentMethodLabel(session.payment_method) : "Virtual Account",
        session.expires_at ? formatDate(session.expires_at) : "",
      ));
    } else if (!settled) {
      const remaining = Math.max(0, Number(transaction?.car_price ?? 0) - Number(transaction?.dp_amount ?? 0));
      completionLines.push(text.completionWaiting(remaining));
    }
    steps.push({
      key: "completion",
      title: "Pelunasan",
      state: settled ? "done" : "current",
      lines: completionLines,
    });
  } else {
    steps.push({
      key: "payment",
      title: "Pembayaran",
      state: "done",
      lines: [`${formatCurrency(transaction?.car_price ?? 0)} · ${formatDate(transaction?.paid_at)}`],
    });
  }

  const deliveryLines = [];
  if (delivered && delivery) {
    deliveryLines.push(formatDateOnly(delivery.delivered_at));
    if (delivery.note) {
      deliveryLines.push(delivery.note);
    }
  } else if (settled && !delivered) {
    deliveryLines.push(text.deliveryWaiting);
  }
  steps.push({
    key: "delivery",
    title: "Serah terima unit",
    state: delivered ? "done" : (settled ? "current" : "todo"),
    lines: deliveryLines,
    link: delivered && delivery?.photo_path ? { href: delivery.photo_path, label: "Lihat foto serah terima" } : null,
  });

  return steps;
}

/** Daftar langkah bergaya garis waktu. idPrefix: awalan id elemen. */
export function TransactionFlowSteps(steps, { idPrefix = "trxflow" } = {}) {
  const list = document.createElement("ol");
  list.id = `${idPrefix}_steps`;
  list.className = "grid gap-0";
  steps.forEach((step, index) => list.append(stepItem(step, index, index === steps.length - 1, idPrefix)));
  return list;
}

function stepItem(step, index, isLast, idPrefix) {
  const item = document.createElement("li");
  item.id = `${idPrefix}_step_${step.key}`;
  item.dataset.state = step.state;
  item.className = "grid grid-cols-[2rem_minmax(0,1fr)] gap-3";

  const rail = document.createElement("div");
  rail.className = "flex flex-col items-center";
  const marker = document.createElement("span");
  marker.className = {
    done: "flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white",
    current: "flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--pb-brand-secondary)] bg-white text-xs font-black text-[var(--pb-brand-secondary)]",
    todo: "flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-200 bg-white text-xs font-black text-gray-400",
  }[step.state];
  if (step.state === "done") {
    marker.append(createIcon("circleCheck", { className: "h-4 w-4" }));
  } else {
    marker.textContent = String(index + 1);
  }
  rail.append(marker);
  if (!isLast) {
    const line = document.createElement("span");
    line.className = `my-1 w-0.5 flex-1 rounded-full ${step.state === "done" ? "bg-emerald-300" : "bg-gray-200"}`;
    rail.append(line);
  }

  const body = document.createElement("div");
  body.className = `grid min-w-0 content-start gap-0.5 ${isLast ? "" : "pb-4"}`;
  const heading = document.createElement("p");
  heading.className = `text-sm font-black ${step.state === "todo" ? "text-gray-400" : "text-gray-950"}`;
  heading.textContent = step.title;
  body.append(heading);
  step.lines.forEach((text) => {
    const line = document.createElement("p");
    line.className = "break-words text-xs font-semibold leading-5 text-gray-600";
    line.textContent = text;
    body.append(line);
  });
  if (step.link) {
    const link = document.createElement("a");
    link.id = `${idPrefix}_${step.key}_link`;
    link.href = step.link.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "w-fit text-xs font-black text-[var(--pb-brand-secondary)] underline";
    link.textContent = step.link.label;
    body.append(link);
  }

  item.append(rail, body);
  return item;
}
