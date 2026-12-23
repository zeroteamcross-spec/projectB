import { createIcon } from "../../theme/iconRegistry.js";

/**
 * Logo bank dari Master Bank (icon_path) di kotak putih kecil. Kotaknya
 * memanjang (4rem x 2rem) karena logo bank di Master Bank 2 sampai 6,5 kali
 * lebih lebar daripada tingginya; di kotak persegi logonya jadi terlalu kecil
 * untuk dibaca. Bank yang belum punya logo, atau logonya gagal dimuat, mendapat
 * ikon gedung bank di kotak yang sama.
 *
 * placeholder: belum ada bank yang dipilih -- cukup ikon gedung bank polos,
 * seperti ikon di kolom isian lain (Nama lengkap, Nomor WhatsApp).
 *
 * Hanya hiasan: nama banknya selalu tertulis di sebelahnya, jadi gambarnya
 * disembunyikan dari pembaca layar.
 */
export function bankLogo(iconPath = "", { placeholder = false } = {}) {
  if (placeholder) {
    const icon = createIcon("bank", { className: "pb-bank-logo-placeholder ml-1 text-[0.9375rem] text-[#8b9a9b]" });
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  const box = document.createElement("span");
  box.className = "pb-bank-logo grid h-8 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--pb-border,#e5e7eb)] bg-white text-[var(--pb-brand-secondary)]";
  box.setAttribute("aria-hidden", "true");

  const src = safeBankLogoPath(iconPath);
  if (!src) {
    box.append(fallbackIcon());
    return box;
  }

  const image = document.createElement("img");
  image.src = src;
  image.alt = "";
  image.decoding = "async";
  image.className = "h-full w-full object-contain px-1.5 py-1";
  image.addEventListener("error", () => image.replaceWith(fallbackIcon()), { once: true });
  box.append(image);
  return box;
}

/** Hanya alamat di situs sendiri ("/uploads/...") atau https. */
export function safeBankLogoPath(value) {
  const path = String(value ?? "").trim();
  return /^\/(?!\/)/.test(path) || /^https:\/\//i.test(path) ? path : "";
}

function fallbackIcon() {
  return createIcon("bank", { className: "h-4 w-4" });
}
