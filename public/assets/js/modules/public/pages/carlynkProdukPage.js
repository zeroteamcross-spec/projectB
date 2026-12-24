import { createPageLifecycle } from "../../../core/lifecycle.js";
import { bangunRute } from "./carlynkLanding/content.js";
import { tandaiKunjunganMitra, tautanLoginShowroom, tautanWhatsapp } from "./carlynkLanding/tautan.js";
import { pasangInteraksi } from "./carlynkLanding/interactions.js";
import { pasangGaya, lepasGaya } from "./carlynkLanding/styles.js";
import { kembalikanHeaderShell, sembunyikanHeaderShell } from "./carlynkLanding/shellHeader.js";
import { muatHargaPaket } from "./carlynkLanding/pricingLoader.js";
import { mountPartnerRecommendation } from "../../partner/components/partnerRecommendation.js";
import { produkMarkup } from "./carlynkProduk/markup.js";
import { pasangGayaProduk } from "./carlynkProduk/styles.js";

const JUDUL_HALAMAN = "Fitur Lengkap Carlynk — Aplikasi Showroom Mobil";

/**
 * Halaman Produk (carlynk.id/produk): semua fitur yang didapat showroom saat
 * berlangganan, masing-masing dengan contoh tampilannya.
 *
 * Memakai akar dan gaya landing (#carlynk_landing_root) supaya navbar,
 * tombol, harga, dan footer sama persis dengan landing; bagian khasnya
 * ada di carlynkProduk/.
 */
export function CarlynkProdukPage() {
  let root = null;
  let lepasInteraksi = null;
  let lepasPenandaBab = null;
  let lepasKotakMitra = null;
  let judulSebelumnya = "";
  const pemilikHeader = {};

  return createPageLifecycle({
    mount() {
      root = document.createElement("div");
      root.id = "carlynk_landing_root";
      root.className = "relative w-full ck-produk";
      const rute = {
        ...bangunRute(tautanWhatsapp(), tautanLoginShowroom()),
        // Di halaman ini "Fitur" di footer menuju ringkasan semua fitur.
        fitur: "#semua-fitur",
      };
      root.innerHTML = produkMarkup({ rute });

      pasangGaya();
      pasangGayaProduk();
      sembunyikanHeaderShell(pemilikHeader);
      judulSebelumnya = document.title;
      document.title = JUDUL_HALAMAN;
      const akar = root;
      void muatHargaPaket(akar, rute, () => root === akar);

      return root;
    },

    bindEvents() {
      if (!root || lepasInteraksi) {
        return;
      }
      lepasInteraksi = pasangInteraksi(root);
      lepasPenandaBab = pasangPenandaBab(root);
      // Pengunjung dari link Mitra Carlynk: tombol WhatsApp "Butuh info lebih
      // lanjut?", dan tombol WA Admin disembunyikan selama tombol itu aktif.
      const akar = root;
      lepasKotakMitra ??= mountPartnerRecommendation({ onActiveChange: (aktif) => tandaiKunjunganMitra(akar, aktif) });
    },

    unmount() {
      lepasInteraksi?.();
      lepasInteraksi = null;
      lepasPenandaBab?.();
      lepasPenandaBab = null;
      lepasKotakMitra?.();
      lepasKotakMitra = null;
    },

    dispose() {
      lepasInteraksi?.();
      lepasInteraksi = null;
      lepasPenandaBab?.();
      lepasPenandaBab = null;
      lepasKotakMitra?.();
      lepasKotakMitra = null;
      lepasGaya();
      kembalikanHeaderShell(pemilikHeader, root);
      if (document.title === JUDUL_HALAMAN) {
        document.title = judulSebelumnya;
      }
      root = null;
    },
  });
}

/**
 * Menandai chip bab yang sedang dibaca di bilah "Lompat ke", dan menggeser
 * chip itu ke tengah bilah di HP (bilahnya bisa digulir ke samping).
 */
function pasangPenandaBab(akar) {
  const chip = new Map(Array.from(akar.querySelectorAll("[data-lompat]")).map((a) => [a.dataset.lompat, a]));
  const bab = Array.from(akar.querySelectorAll("[data-bab]"));
  if (!chip.size || !bab.length || typeof IntersectionObserver !== "function") {
    return () => {};
  }

  let aktif = "";
  const tandai = (id) => {
    if (id === aktif) {
      return;
    }
    aktif = id;
    chip.forEach((a, kunci) => a.setAttribute("aria-current", kunci === id ? "true" : "false"));
    const pilih = chip.get(id);
    const bilah = pilih?.parentElement;
    if (pilih && bilah && bilah.scrollWidth > bilah.clientWidth) {
      bilah.scrollTo({ left: pilih.offsetLeft - (bilah.clientWidth - pilih.offsetWidth) / 2, behavior: "smooth" });
    }
  };

  const io = new IntersectionObserver((entri) => {
    const terlihat = entri.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (terlihat[0]) {
      tandai(terlihat[0].target.dataset.bab);
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  bab.forEach((b) => io.observe(b));

  return () => io.disconnect();
}

