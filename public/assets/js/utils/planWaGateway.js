/**
 * Fitur "WA Gateway" per paket Master Harga (`allows_wa_gateway`, sejak
 * 2026-12-28). Paket yang belum punya kolom ini TIDAK termasuk WA Gateway
 * (fitur baru; admin mencentang paketnya). Berbeda dengan Domain Custom,
 * centang ini berlaku langsung untuk semua showroom di paket itu, termasuk
 * yang sudah berlangganan (app/Modules/Showrooms/Support/PlanWaGateway.php).
 */
export function planAllowsWaGateway(plan) {
  return plan?.allows_wa_gateway === true;
}

/** Teks singkat untuk ringkasan paket: "Termasuk" / "Tidak termasuk". */
export function waGatewayText(allowed) {
  return allowed === true ? "Termasuk" : "Tidak termasuk";
}

/** Nomor dari WAHA "6281234567890" -> "0812-3456-7890"; nomor luar negeri: "+<nomor>". */
export function formatWaPhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) {
    return "";
  }
  if (!digits.startsWith("62")) {
    return `+${digits}`;
  }
  return `0${digits.slice(2)}`.replace(/^(\d{4})(\d{4})(\d+)$/, (_, a, b, c) => `${a}-${b}-${c}`);
}
