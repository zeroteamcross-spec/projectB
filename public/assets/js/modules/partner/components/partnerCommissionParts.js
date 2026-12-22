import { formatCurrency } from "../../../utils/formatCurrency.js";
import { partnerLongDate, text } from "./partnerAccountLayout.js";

/** Tiga angka komisi Mitra (Beranda dan halaman Komisi). */
export function commissionFigures(commission = {}, idPrefix = "partner") {
  const rows = document.createElement("dl");
  rows.className = "grid min-w-0 gap-2";
  [
    ["total", "Total komisi", commission?.total],
    ["ready", "Siap dicairkan", commission?.ready],
    ["paid_out", "Sudah ditransfer", commission?.paid_out],
  ].forEach(([key, label, value]) => {
    const row = document.createElement("div");
    row.id = `${idPrefix}_commission_${key}`;
    row.className = key === "ready"
      ? "flex min-w-0 items-center justify-between gap-3 rounded-[1rem] bg-[color-mix(in_srgb,var(--pb-brand-primary)_10%,white)] px-4 py-3"
      : "flex min-w-0 items-center justify-between gap-3 px-1";
    row.append(
      text("dt", "text-sm text-[var(--pb-text-muted)]", label),
      text("dd", key === "ready" ? "text-lg font-black text-[var(--pb-text-strong)]" : "text-sm font-black text-[var(--pb-text-strong)]", formatCurrency(Number(value) || 0)),
    );
    rows.append(row);
  });
  return rows;
}

/**
 * Kalimat transfer Senin berikutnya: komisi sampai Minggu 23.59 WIB, minimal
 * Rp50.000, kurang dari itu ikut minggu berikutnya (D1, K5).
 */
export function payoutNote(nextPayout, commission, id) {
  const ready = Number(commission?.ready) || 0;
  const amount = Number(nextPayout?.amount) || 0;
  const minimum = Number(nextPayout?.minimum) || 50000;
  let message;
  if (ready <= 0) {
    message = `Belum ada komisi yang menunggu transfer. Komisi ditransfer setiap Senin, minimal ${formatCurrency(minimum)}.`;
  } else if (nextPayout?.meets_minimum) {
    message = `Perkiraan transfer ${partnerLongDate(nextPayout.date)}: ${formatCurrency(amount)} ke rekening Anda. Komisi yang masuk sampai Minggu pukul 23.59 WIB ikut transfer hari Senin.`;
  } else {
    message = `Komisi yang siap dicairkan belum mencapai ${formatCurrency(minimum)}. Saldonya ikut transfer Senin berikutnya setelah cukup.`;
  }
  const node = text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", message);
  node.id = id;
  return node;
}
