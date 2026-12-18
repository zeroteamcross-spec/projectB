/**
 * Adegan ponsel dan tiga mobil melayang di sisi kanan poster login Carlynk.
 *
 * Desain dan geraknya sama dengan gambar hero landing
 * (carlynkLanding/markup.js gambarHero, styles.js .ck-hero__*):
 * - ponselnya diam;
 * - tiap mobil naik-turun dan miring dengan iramanya sendiri, jadi
 *   gabungannya tidak terasa berulang;
 * - kilap putih menyapu bodi tiap mobil, dibatasi bentuk mobilnya sendiri.
 *
 * Lapisan-lapisannya dipotong dari satu gambar utuh (894 x 745). x, y, lebar
 * dan tinggi tiap mobil adalah kotaknya di gambar itu, jadi saat diam
 * susunannya kembali menjadi gambar aslinya.
 *
 * Gambarnya baru diunduh lewat attach(), jadi HP (panel kiri tidak tampil)
 * tidak mengunduhnya. Adegan muncul dan mulai bergerak setelah semua
 * lapisannya termuat: ponsel yang tampil lebih dulu tanpa mobil
 * memperlihatkan bekas potongan di layarnya. Dengan "kurangi gerakan"
 * adegannya tampil diam.
 */

const ASSET_BASE = /^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1] ?? "/assets/";
const LANDING = `${ASSET_BASE}images/landing/`;
const STYLE_ID = "pbauth_scene_style";

export const LOGIN_PHONE_SCENE = Object.freeze({
  width: 894,
  height: 745,
  phone: `${LANDING}hero-ponsel.webp`,
  // Urutan = urutan tumpukan: yang terakhir paling depan.
  cars: Object.freeze([
    Object.freeze({ key: "suv", src: `${LANDING}hero-mobil-suv.webp`, x: 251, y: 127, width: 390, height: 194 }),
    Object.freeze({ key: "sedan", src: `${LANDING}hero-mobil-sedan.webp`, x: 0, y: 255, width: 456, height: 164 }),
    Object.freeze({ key: "hatchback", src: `${LANDING}hero-mobil-hatchback.webp`, x: 202, y: 414, width: 399, height: 170 }),
  ]),
});

/**
 * @returns {{ element: HTMLElement, attach: () => void }}
 *   element = adegan (kelas pbauth-scene); attach() mulai mengunduh gambarnya.
 */
export function createLoginPhoneScene() {
  ensureSceneStyle();
  const scene = LOGIN_PHONE_SCENE;
  const percent = (value, total) => `${+((value / total) * 100).toFixed(3)}%`;

  const root = document.createElement("div");
  root.className = "pbauth-scene";

  const phone = document.createElement("img");
  phone.className = "pbauth-scene-phone";
  phone.alt = "";
  phone.width = scene.width;
  phone.height = scene.height;
  phone.decoding = "async";
  root.append(phone);

  const layers = [phone];
  scene.cars.forEach((car) => {
    const wrap = document.createElement("span");
    wrap.className = `pbauth-scene-car pbauth-scene-car--${car.key}`;
    wrap.style.setProperty("--pbs-left", percent(car.x, scene.width));
    wrap.style.setProperty("--pbs-top", percent(car.y, scene.height));
    wrap.style.setProperty("--pbs-width", percent(car.width, scene.width));
    wrap.style.setProperty("--pbs-mask", `url("${car.src}")`);
    const image = document.createElement("img");
    image.alt = "";
    image.width = car.width;
    image.height = car.height;
    image.decoding = "async";
    image.dataset.src = car.src;
    const shine = document.createElement("span");
    shine.className = "pbauth-scene-shine";
    wrap.append(image, shine);
    root.append(wrap);
    layers.push(image);
  });
  phone.dataset.src = scene.phone;

  let attached = false;
  const attach = () => {
    if (attached) {
      return;
    }
    attached = true;
    let waiting = layers.length;
    const settle = (ok) => {
      if (!ok) {
        root.classList.add("is-error");
      }
      waiting -= 1;
      if (waiting === 0 && !root.classList.contains("is-error")) {
        root.classList.add("is-ready");
      }
    };
    layers.forEach((image) => {
      image.addEventListener("load", () => settle(true), { once: true });
      image.addEventListener("error", () => settle(false), { once: true });
      image.src = image.dataset.src;
    });
  };

  return { element: root, attach };
}

function ensureSceneStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Bayangan dipasang per lapisan, bukan pada wadah: filter pada wadah harus
  // dihitung ulang setiap frame selama isinya bergerak. Geseran dalam persen
  // ukuran mobilnya sendiri, jadi ikut mengecil di layar kecil.
  style.textContent = `
    .pbauth-scene { position: relative; aspect-ratio: ${LOGIN_PHONE_SCENE.width} / ${LOGIN_PHONE_SCENE.height}; opacity: 0; transform: translateY(18px); pointer-events: none; }
    .pbauth-scene.is-ready { opacity: 1; transform: none; }
    .pbauth-scene.is-error { display: none; }
    .pbauth-scene-phone { display: block; width: 100%; height: auto; filter: drop-shadow(0 30px 60px rgba(0, 20, 24, 0.34)); }
    .pbauth-scene-car { position: absolute; left: var(--pbs-left); top: var(--pbs-top); width: var(--pbs-width); will-change: transform; }
    .pbauth-scene-car img { display: block; width: 100%; height: auto; filter: drop-shadow(0 16px 20px rgba(0, 20, 24, 0.3)); }
    .pbauth-scene-shine {
      position: absolute; inset: 0; overflow: hidden; pointer-events: none;
      -webkit-mask: var(--pbs-mask) center / 100% 100% no-repeat; mask: var(--pbs-mask) center / 100% 100% no-repeat;
    }
    .pbauth-scene-shine::before {
      content: ""; position: absolute; top: -10%; bottom: -10%; left: 0; width: 42%; transform: translateX(-110%);
      background: linear-gradient(100deg, rgba(255, 255, 255, 0) 22%, rgba(255, 255, 255, 0.42) 50%, rgba(255, 255, 255, 0) 78%);
    }
    .pbauth-scene-car--suv { --pbs-dx: -1.2%; --pbs-dy: -6%; --pbs-turn: -1deg; --pbs-rise: 6s; --pbs-tilt: 7.4s; --pbs-delay: -0.6s; --pbs-shine-delay: 1.4s; }
    .pbauth-scene-car--sedan { --pbs-dx: 1%; --pbs-dy: -6%; --pbs-turn: 0.9deg; --pbs-rise: 7s; --pbs-tilt: 8.2s; --pbs-delay: -3.1s; --pbs-shine-delay: 4.4s; }
    .pbauth-scene-car--hatchback { --pbs-dx: -1.4%; --pbs-dy: -8%; --pbs-turn: -1.2deg; --pbs-rise: 5.4s; --pbs-tilt: 6.6s; --pbs-delay: -1.8s; --pbs-shine-delay: 7.4s; }
    @media (prefers-reduced-motion: no-preference) {
      .pbauth-scene { transition: opacity 0.9s cubic-bezier(0.22, 0.9, 0.28, 1), transform 0.9s cubic-bezier(0.22, 0.9, 0.28, 1); }
      .pbauth-scene.is-ready .pbauth-scene-car {
        animation: pbauth-car-rise var(--pbs-rise) ease-in-out var(--pbs-delay) infinite, pbauth-car-tilt var(--pbs-tilt) ease-in-out var(--pbs-delay) infinite;
      }
      .pbauth-scene.is-ready .pbauth-scene-shine::before {
        animation: pbauth-car-shine 9s cubic-bezier(0.45, 0, 0.25, 1) var(--pbs-shine-delay) infinite;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pbauth-scene { transform: none; }
    }
    @keyframes pbauth-car-rise { 0%, 100% { translate: 0 0; } 50% { translate: var(--pbs-dx) var(--pbs-dy); } }
    @keyframes pbauth-car-tilt { 0%, 100% { rotate: 0deg; } 50% { rotate: var(--pbs-turn); } }
    @keyframes pbauth-car-shine { 0% { transform: translateX(-110%); } 13%, 100% { transform: translateX(250%); } }
  `;
  document.head.append(style);
}
