import { createPageLifecycle } from "../../../core/lifecycle.js";
import { bangunRute } from "./carlynkLanding/content.js";
import { tautanLoginShowroom, tautanWhatsapp } from "./carlynkLanding/tautan.js";
import { landingMarkup } from "./carlynkLanding/markup.js";
import { pasangInteraksi } from "./carlynkLanding/interactions.js";
import { pasangGaya, lepasGaya } from "./carlynkLanding/styles.js";
import { kembalikanHeaderShell, sembunyikanHeaderShell } from "./carlynkLanding/shellHeader.js";
import { muatHargaPaket } from "./carlynkLanding/pricingLoader.js";

/**
 * Landing Carlynk, mengikuti berkas desain "Landing page Carlynk.cdr".
 *
 * Halaman ini berdiri sendiri di samping SaasLandingPage, bukan menggantikan
 * berkasnya: keduanya terdaftar di landingPageRegistry, jadi admin bisa
 * berpindah dari panel tanpa perlu deploy ulang.
 */
export function CarlynkLandingPage() {
  let root = null;
  let lepasInteraksi = null;
  const pemilikHeader = {};

  return createPageLifecycle({
    mount() {
      root = document.createElement("div");
      root.id = "carlynk_landing_root";
      root.className = "relative w-full";
      const rute = bangunRute(tautanWhatsapp(), tautanLoginShowroom());
      root.innerHTML = landingMarkup({ rute, pricingLoading: true });

      pasangGaya();
      sembunyikanHeaderShell(pemilikHeader);
      const akar = root;
      void muatHargaPaket(akar, rute, () => root === akar);

      return root;
    },

    bindEvents() {
      if (!root || lepasInteraksi) {
        return;
      }

      lepasInteraksi = pasangInteraksi(root);
    },

    unmount() {
      lepasInteraksi?.();
      lepasInteraksi = null;
    },

    dispose() {
      lepasInteraksi?.();
      lepasInteraksi = null;
      lepasGaya();
      kembalikanHeaderShell(pemilikHeader, root);
      root = null;
    },
  });
}

