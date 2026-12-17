/**
 * Fitur "Domain Custom" per paket Master Harga (`allows_custom_domain`).
 * Paket yang belum punya kolom ini termasuk Domain Custom, sama seperti di
 * server (app/Modules/Showrooms/Support/PlanCustomDomain.php). Nilai paket
 * disalin ke showroom saat memilih paket; showroom membaca
 * `custom_domain_allowed` dari server.
 */
export function planAllowsCustomDomain(plan) {
  return plan?.allows_custom_domain !== false;
}

/** Baris kartu paket: "Bisa pakai domain sendiri" / "Tidak termasuk domain sendiri". */
export function customDomainLine(plan) {
  return planAllowsCustomDomain(plan) ? "Bisa pakai domain sendiri" : "Tidak termasuk domain sendiri";
}

/** Teks singkat untuk ringkasan paket: "Termasuk" / "Tidak termasuk". */
export function customDomainText(allowed) {
  return allowed === false ? "Tidak termasuk" : "Termasuk";
}
