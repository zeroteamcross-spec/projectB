import { formatCurrency } from "../../../utils/formatCurrency.js";

/*
 * Teks notifikasi yang ditampilkan. Judul dan isi disimpan server saat
 * notifikasi dibuat; dua jenis untuk marketing memakai istilah sistem
 * ("Affiliate", "Settlement affiliate"), jadi untuk tampilan diganti kata
 * yang dipakai halaman marketing. Jenis lain tampil apa adanya.
 */

const COMMISSION_BODY = /^Komisi dari (.+?) sudah tercatat\.?$/i;

/** @returns {{ title: string, detail: string, amount: number|null, amountLabel: string, summary: string }} */
export function notificationDisplay(item = {}) {
  const type = String(item.type ?? "");
  const data = item.data && typeof item.data === "object" ? item.data : {};
  const title = String(item.title ?? "").trim();
  const body = String(item.body ?? "").trim();

  if (type === "commission_accrued") {
    const amount = positiveAmount(data.commission_amount);
    const source = body.match(COMMISSION_BODY)?.[1]?.trim() ?? "";
    return display("Komisi masuk", source ? `Dari ${source}` : body, amount);
  }

  if (type === "settlement_paid") {
    const amount = positiveAmount(data.requested_amount);
    const count = Number(data.ledger_count ?? 0) || 0;
    const detail = count > 0
      ? `${count.toLocaleString("id-ID")} komisi sudah dibayarkan admin`
      : "Pembayaran komisi dari admin sudah selesai";
    return display("Komisi dibayarkan", detail, amount);
  }

  return display(title || "Notifikasi", body || "Aktivitas baru tersedia.", null);
}

function display(title, detail, amount) {
  const amountLabel = amount === null ? "" : formatCurrency(amount);
  return {
    title,
    detail,
    amount,
    amountLabel,
    summary: [amountLabel, detail].filter(Boolean).join(" · "),
  };
}

function positiveAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}
