/**
 * Fitur "Slider Showroom" per paket Master Harga (`allows_custom_slider`):
 * pemilik showroom membuat slider sendiri untuk Beranda pembeli showroomnya.
 * Fitur baru, jadi paket tanpa kolom ini TIDAK termasuk, sama seperti di
 * server (app/Modules/Showrooms/Support/PlanCustomSlider.php). Nilai paket
 * disalin ke showroom saat memilih paket; showroom membaca
 * `custom_slider_allowed` dari server.
 */
export function planAllowsCustomSlider(plan) {
  const value = plan?.allows_custom_slider;
  return value === true || value === 1 || value === "1" || value === "true";
}

/**
 * Baris kartu paket (Langganan, Daftar Showroom): selalu tampil, seperti baris
 * domain, supaya pemilik bisa membandingkan paket mana yang termasuk slider.
 */
export function customSliderLine(plan) {
  return planAllowsCustomSlider(plan) ? "Bisa pasang slider sendiri" : "Tidak termasuk slider sendiri";
}

/** Teks singkat untuk ringkasan paket: "Termasuk" / "Tidak termasuk". */
export function customSliderText(allowed) {
  return allowed === true ? "Termasuk" : "Tidak termasuk";
}
