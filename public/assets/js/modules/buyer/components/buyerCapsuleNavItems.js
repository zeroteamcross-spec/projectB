/**
 * Menu bawah buyer versi mobile (desain "UI Buyer Carlynk"). Pesan tidak
 * punya halaman sendiri: tombolnya membuka WhatsApp showroom buyer.
 * Berkas sendiri tanpa impor lain, supaya contoh tampilan di halaman Produk
 * dan Beranda bisa memakai daftar yang sama.
 */
export const BUYER_MOBILE_CAPSULE_ITEMS = [
  { id: "home", label: "Beranda", icon: "home", path: "/buyer" },
  { id: "catalog", label: "Katalog", icon: "carFront", path: "/" },
  { id: "favorites", label: "Favorit", icon: "heart", path: "/buyer/favorites" },
  { id: "history", label: "Riwayat", icon: "listCard", path: "/buyer/portfolio" },
  { id: "message", label: "Pesan", icon: "whatsapp", action: "whatsapp" },
];
