import { createPageLifecycle } from "../../../core/lifecycle.js";
import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";

/**
 * Halaman akun pembeli (/buyer, /profile, /notifications, ...) yang dibuka
 * tamu yang belum pernah membuka showroom di perangkat ini. Pembeli selalu
 * masuk lewat showroom (akun pembeli terikat per showroom), jadi tidak ada
 * tombol login di sini. Tamu yang pernah membuka showroom langsung dibawa ke
 * login showroom itu oleh core/roleGuard.js dan tidak melihat halaman ini.
 */
export function BuyerAreaBlockedPage() {
  return createPageLifecycle({
    mount(context) {
      const section = document.createElement("section");
      section.id = "public_buyer_blocked_section";
      section.className = "grid min-h-[70vh] place-items-center px-4 py-12";

      const card = document.createElement("div");
      card.className = "grid max-w-md gap-4 justify-items-center rounded-[1.25rem] bg-white p-8 text-center";

      const iconWrap = document.createElement("div");
      iconWrap.className = "grid h-16 w-16 place-items-center rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_14%,white)] text-[var(--pb-brand-secondary)]";
      iconWrap.append(createIcon("lock", { className: "h-7 w-7" }));

      const title = document.createElement("h1");
      title.id = "public_buyer_blocked_title";
      title.className = "text-lg font-extrabold tracking-tight text-gray-950";
      title.textContent = "Halaman tidak dapat diakses";

      const body = document.createElement("p");
      body.className = "text-sm leading-6 text-gray-600";
      body.textContent = "Buka katalog showroom terlebih dahulu, lalu masuk dari halaman showroom tersebut.";

      const home = Button({
        label: "Kembali ke Beranda",
        variant: "netral",
        onClick: () => {
          if (context?.router?.navigate) {
            context.router.navigate("/");
          } else {
            window.location.assign("/");
          }
        },
      });
      home.id = "public_buyer_blocked_home_button";
      home.classList.add("w-full", "sm:w-fit");

      card.append(iconWrap, title, body, home);
      section.append(card);
      return section;
    },
  });
}
