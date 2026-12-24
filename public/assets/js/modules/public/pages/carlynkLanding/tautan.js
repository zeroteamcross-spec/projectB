import { currentHost, hostForRole } from "../../../../core/roleHosts.js";
import { brandConfig } from "../../../../theme/brandConfig.js";

/**
 * Tujuan tombol Masuk di landing dan halaman Produk: langsung ke subdomain
 * showroom, tanpa singgah di domain utama lalu dialihkan. Tanpa host khusus
 * (satu host saja) tetap memakai rute SPA biasa.
 */
export function tautanLoginShowroom() {
  const host = hostForRole("seller");
  return host && host !== currentHost() ? `${window.location.protocol}//${host}/login/seller` : "";
}

/**
 * Pengunjung dari link Mitra Carlynk yang melihat tombol WhatsApp Mitra:
 * tombol WA Admin (data-wa-admin) di landing dan Fitur Lengkap disembunyikan
 * lewat CSS, supaya calon pemilik showroom chat ke Mitranya (keputusan
 * pemilik produk 2026-12-24). Mitra tanpa nomor: WA Admin tetap tampil.
 */
export function tandaiKunjunganMitra(root, aktif) {
  root?.toggleAttribute?.("data-kunjungan-mitra", Boolean(aktif));
}

/** Nomor WhatsApp aplikasi dari Konfigurasi WEB, sebagai tautan wa.me. */
export function tautanWhatsapp() {
  const nomor = String(brandConfig.contact?.whatsapp ?? "").replace(/\D/g, "").replace(/^0/, "62");
  return nomor ? `https://wa.me/${nomor}` : "";
}
