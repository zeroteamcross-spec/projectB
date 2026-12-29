import { createPageLifecycle } from "../../../core/lifecycle.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { SellerVisitScanner } from "../components/sellerVisitScanner.js";

/**
 * Scan Visit (menu staf showroom, 2026-12-29): staf memindai QR jadwal Visit
 * pembeli (atau mengetik kode cadangannya); kunjungan langsung dicatat datang
 * dan Marketing diberi tahu. Staf tidak melihat daftar pelanggan atau nomor
 * WA -- itu tetap di Data Pelanggan milik pemilik.
 */
export function SellerVisitScanPage() {
  let root = null;
  let scanner = null;
  let disposed = false;

  return createPageLifecycle({
    mount({ router } = {}) {
      disposed = false;
      ensureShowroomPageStyle();
      root = document.createElement("div");
      const frame = document.createElement("section");
      frame.id = "slrvs_page_section";
      frame.className = "slrs";
      frame.dataset.ds = "seller.visit-scan.page";

      const header = document.createElement("header");
      header.id = "slrvs_page_header";
      header.className = "slrs-head";
      const crumb = document.createElement("p");
      crumb.className = "slrs-crumb";
      const home = document.createElement("button");
      home.type = "button";
      home.id = "slrvs_dashboard_button";
      home.className = "slrs-crumb-link";
      home.textContent = "Home";
      home.addEventListener("click", () => router?.navigate("/seller"));
      crumb.append(home, document.createTextNode(" / Scan Visit"));
      const title = document.createElement("h1");
      title.className = "slrs-title";
      title.textContent = "Scan Visit";
      header.append(crumb, title);

      const { card, body } = ShowroomSectionCard({ id: "slrvs_card", icon: "camera", title: "Scan QR pembeli" });
      const host = document.createElement("div");
      host.id = "slrvs_host";
      body.append(host);
      frame.append(header, card);
      root.append(frame);

      activeShowroom.resolveMine().then((showroom) => {
        if (disposed) {
          return;
        }
        if (!showroom?.id) {
          host.textContent = "Showroom tidak ditemukan. Muat ulang halaman ini.";
          return;
        }
        scanner = SellerVisitScanner({ showroomId: Number(showroom.id), idPrefix: "slrvs" });
        host.replaceChildren(scanner.element);
        scanner.start();
      }).catch(() => {
        if (!disposed) {
          host.textContent = "Data showroom gagal dimuat. Periksa koneksi, lalu muat ulang halaman ini.";
        }
      });
      return root;
    },
    dispose() {
      disposed = true;
      scanner?.dispose();
      scanner = null;
      root = null;
    },
  });
}
