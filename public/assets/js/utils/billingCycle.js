/**
 * Siklus tagihan paket showroom, dibaca dari teks periode Master Harga
 * ("/bulan", "/3 bulan", "/6 bulan", "/tahun", "/2 tahun"). Teks yang sama
 * tampil di belakang harga ("Rp 600.000 /6 bulan"), jadi jumlah bulannya
 * tidak disimpan terpisah. Aturan bacanya harus sama persis dengan
 * app/Modules/Showrooms/Support/BillingCycle.php, yang menghitung jatuh
 * tempo berikutnya di server.
 */

/** Batas atas siklus yang bisa dipilih Admin di Master Harga (3 tahun). */
export const MAX_BILLING_CYCLE_MONTHS = 36;

/**
 * Jumlah bulan dalam satu siklus. Angka di depan "bulan"/"tahun" dipakai
 * kalau ada; teks lama tanpa angka dibaca seperti sebelumnya: memuat kata
 * "tahun" = 12 bulan, selain itu ("/bulan", "sekali bayar", kosong) 1 bulan.
 */
export function billingCycleMonths(period) {
  const text = String(period ?? "").trim().toLowerCase();
  const match = text.match(/(\d+)\s*(bulan|tahun)/);
  if (match) {
    const count = Number.parseInt(match[1], 10);
    if (count > 0) {
      return match[2] === "tahun" ? count * 12 : count;
    }
  }
  return text.includes("tahun") ? 12 : 1;
}

/** Teks periode yang disimpan di Master Harga untuk sekian bulan. */
export function billingPeriodLabel(months) {
  const n = wholeMonths(months);
  if (n % 12 === 0) {
    return n === 12 ? "/tahun" : `/${n / 12} tahun`;
  }
  return n === 1 ? "/bulan" : `/${n} bulan`;
}

/** Lama satu siklus untuk kalimat: "1 bulan", "6 bulan", "1 tahun", "2 tahun". */
export function billingCycleText(months) {
  const n = wholeMonths(months);
  return n % 12 === 0 ? `${n / 12} tahun` : `${n} bulan`;
}

/** Frekuensi bayar untuk kalimat: "setiap bulan", "setiap 6 bulan", "setiap tahun". */
export function billingCycleEvery(months) {
  const n = wholeMonths(months);
  if (n === 1) {
    return "setiap bulan";
  }
  if (n === 12) {
    return "setiap tahun";
  }
  return `setiap ${billingCycleText(n)}`;
}

function wholeMonths(months) {
  const n = Math.trunc(Number(months));
  return Number.isFinite(n) && n > 0 ? n : 1;
}
