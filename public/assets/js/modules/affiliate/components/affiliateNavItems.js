/**
 * Menu akun marketing (menu bawah HP dan menu atas desktop). Berkas sendiri
 * tanpa impor lain, supaya contoh tampilan di halaman Produk dan Beranda bisa
 * memakai daftar yang sama tanpa ikut memuat halaman marketing.
 */
export const AFFILIATE_ACCOUNT_NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "home", path: "/affiliate" },
  { id: "ledger", label: "Komisi", icon: "wallet", path: "/affiliate/ledger" },
  { id: "settlements", label: "Settlement", icon: "transaction", path: "/affiliate/settlements" },
  // Profil tetap dibuka dari avatar di kepala halaman (tugas 093).
  { id: "customers", label: "Pelanggan", icon: "addressBook", path: "/affiliate/pelanggan" },
  { id: "notifications", label: "Notifikasi", icon: "bell", path: "/notifications" },
];
