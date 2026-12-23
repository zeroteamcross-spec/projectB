import { authStore } from "../../../state/authStore.js";
import { buyerDesignContextPath } from "../../../utils/buyerDesignShowroom.js";
import { loadBuyerHeaderShowroom } from "../services/buyerHomeShowroomService.js";
import { MobileHomeHeader, NO_SHOWROOM, nextHeaderShowroom } from "./buyerMobileHome.js";
import { desktopRules } from "../../../layout/mobileFrame.js";

const STYLE_ID = "pb-buyer-mobile-themed-bar-style";

// Showroom terakhir yang sudah dimuat, supaya header tidak berkedip saat
// halaman digambar ulang.
let cached = { path: null, showroom: null };

/**
 * Header showroom (logo, warna, lonceng, avatar) untuk halaman buyer versi HP
 * yang isinya masih desain lama: Transaksi, Notifikasi, Profil, dan halaman
 * setelah booking. Sama dengan header di Home. Tersembunyi mulai 768px.
 *
 * @param {boolean} flush true di shell publik, yang tidak punya padding atas.
 */
export function BuyerMobileThemedBar({ id = "", actions = {}, flush = false } = {}) {
  ensureStyles();
  const bar = document.createElement("section");
  bar.className = `byrm byrm-bar${flush ? " byrm-bar--flush" : ""}`;
  if (id) {
    bar.id = id;
  }
  bar.append(BuyerThemedHeader({ actions }));
  return bar;
}

/**
 * Hanya header showroom-nya (tanpa pembungkus .byrm-bar), untuk halaman
 * buyer bergaya rata yang menaruh header di dalam halaman .byrm sendiri.
 * Pembungkusnya display: contents, jadi header tetap anak langsung halaman.
 */
export function BuyerThemedHeader({ actions = {} } = {}) {
  const slot = document.createElement("div");
  slot.style.display = "contents";

  const user = authStore.user();
  const path = buyerDesignContextPath(user);
  const draw = (showroom) => {
    slot.querySelectorAll("*").forEach((node) => node.dispose?.());
    slot.replaceChildren(MobileHomeHeader({ user: user ?? {}, showroom, actions }));
  };

  if (cached.path === path) {
    draw(nextHeaderShowroom(null, cached.showroom));
    return slot;
  }

  // Header kosong sampai showroom-nya diketahui; bila tidak ada showroom,
  // baru tampilan bawaan.
  draw(null);
  loadBuyerHeaderShowroom().then((showroom) => {
    cached = { path, showroom };
    draw(nextHeaderShowroom(null, showroom));
  }).catch(() => draw(NO_SHOWROOM));
  return slot;
}

/**
 * Header showroom yang sama, tapi showroom-nya dari sumber lain: dipakai
 * halaman akun marketing (showroom tempat marketing terdaftar).
 *
 * @param {{cached: () => object|null|undefined, load: () => Promise<object|null>}} source
 *   cached(): showroom yang sudah diketahui (null = tidak ada showroom),
 *   undefined bila belum dimuat; load(): memuatnya.
 * @param {string} brandLabel label tombol logo (bawaan: "Katalog {nama}").
 */
export function ShowroomThemedBar({ id = "", actions = {}, flush = false, source, brandLabel = "" } = {}) {
  ensureStyles();
  const bar = document.createElement("section");
  bar.className = `byrm byrm-bar${flush ? " byrm-bar--flush" : ""}`;
  if (id) {
    bar.id = id;
  }
  const user = authStore.user();
  const draw = (showroom) => {
    bar.querySelectorAll("*").forEach((node) => node.dispose?.());
    bar.replaceChildren(MobileHomeHeader({ user: user ?? {}, showroom, actions, brandLabel }));
  };

  const known = source?.cached?.();
  if (known !== undefined) {
    draw(nextHeaderShowroom(null, known));
    return bar;
  }
  // Sama dengan header buyer: kosong dulu sampai showroom-nya diketahui.
  draw(null);
  Promise.resolve(source?.load?.())
    .then((showroom) => draw(nextHeaderShowroom(null, showroom)))
    .catch(() => draw(NO_SHOWROOM));
  return bar;
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Selebar layar walau isi halamannya dibatasi di tengah. Di kolom HP
       (layout/mobileFrame.js) "layar" berarti kolomnya: --pb-vw. */
    .byrm.byrm-bar {
      width: var(--pb-vw, 100vw);
      min-width: 0;
      min-height: 0;
      margin: -1rem calc(50% - var(--pb-vw, 100vw) / 2) 0;
      background: transparent;
    }
    .byrm.byrm-bar--flush { margin-top: 0; }
    ${desktopRules("(min-width: 768px)", `
      .byrm.byrm-bar { display: none; }
    `)}
  `;
  document.head.append(style);
}
