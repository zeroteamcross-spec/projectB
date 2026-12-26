import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";
import { BuyerCapsuleFooterNav } from "./buyerCapsuleFooterNav.js";

export const BUYER_MOBILE_FOOTER_ITEMS = [
  { id: "home", label: "Beranda", icon: "home", path: "/buyer" },
  { id: "portfolio", label: "Portofolio", icon: "dashboard", path: "/buyer/portfolio" },
  { id: "catalog", label: "Katalog", icon: "carb", path: "/", featured: true },
  { id: "notifications", label: "Notif", icon: "bell", path: "/notifications" },
  { id: "profile", label: "Profil", icon: "user", path: "/profile" },
];

/**
 * Menu bawah buyer di HP: desain kapsul (Home, Katalog, Favorit, Riwayat,
 * Pesan). BUYER_MOBILE_FOOTER_ITEMS tetap dipakai menu desktop buyer;
 * pemanggil masih mengirimnya sebagai items, tapi menu bawah tidak memakainya.
 * Akun marketing memakai desain yang sama lewat CapsuleFooterNav.
 */
export function BuyerMobileFooterNav({ activePath = "/buyer", onNavigate = null, resolveCatalogTarget = getBuyerShowroomCatalogUrl, catalogActive = false } = {}) {
  return BuyerCapsuleFooterNav({ activePath, onNavigate, resolveCatalogTarget, catalogActive });
}
