import { activeShowroom } from "../modules/seller/state/activeShowroom.js";
import { applySellerHeaderColor } from "../theme/showroomHeaderColor.js";

const SELLER_ROLES = new Set(["seller", "seller_staff"]);

/**
 * Mewarnai sidebar + header atas dasbor showroom sesuai warna header
 * showroom yang sedang dikelola. Showroom dimuat sekali per cabang aktif;
 * setelah seller menyimpan "Showroom Saya", warna baru langsung dipakai dari
 * data yang baru disimpan (working.sellerShowroom.showroom).
 */
export function createSellerHeaderColorSync(store) {
  let loadedKey = "";
  let showroomId = null;
  let color = "";

  const sync = () => {
    const role = store?.get?.("auth.role", "") || "";
    const isAuthenticated = Boolean(store?.get?.("auth.isAuthenticated", false));

    if (!isAuthenticated || !SELLER_ROLES.has(role)) {
      loadedKey = "";
      showroomId = null;
      color = "";
      applySellerHeaderColor("");
      return;
    }

    const saved = store?.get?.("working.sellerShowroom.showroom.data", null);
    if (saved && showroomId !== null && Number(saved.id) === showroomId) {
      color = String(saved.header_color ?? "");
    }

    const userId = store?.get?.("auth.user.id", "") ?? "";
    const key = `${userId}:${activeShowroom.id() ?? ""}`;
    if (key !== loadedKey) {
      loadedKey = key;
      activeShowroom.resolveMine()
        .then((showroom) => {
          if (loadedKey !== key) {
            return;
          }
          showroomId = showroom?.id ? Number(showroom.id) : null;
          color = String(showroom?.header_color ?? "");
          applySellerHeaderColor(color);
        })
        .catch(() => {
          // Gagal memuat (mis. jaringan): coba lagi pada perubahan state berikutnya.
          if (loadedKey === key) {
            loadedKey = "";
          }
        });
    }

    applySellerHeaderColor(color);
  };

  const unsubscribe = store?.subscribe?.(sync) ?? null;
  sync();

  return () => {
    unsubscribe?.();
    applySellerHeaderColor("");
  };
}
