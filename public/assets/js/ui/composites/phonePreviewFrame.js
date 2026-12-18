/**
 * Bingkai HP untuk pratinjau: halaman asli dimuat di iframe berukuran layar
 * HP (390 x 844, seperti iPhone 13/14), lalu diperkecil seutuhnya bila
 * tempatnya kurang. Karena lebar iframe-nya benar-benar 390, halaman di
 * dalamnya memakai tampilan HP yang sama persis dengan yang dilihat pembeli;
 * yang diperkecil hanya gambarnya, bukan tata letaknya.
 */

export const PHONE_SCREEN_WIDTH = 390;
export const PHONE_SCREEN_HEIGHT = 844;
const BEZEL = 10;
const STYLE_ID = "pb-phone-preview-frame-style";

/**
 * @param {{ id?: string, src: string, title?: string, name?: string, maxScale?: number,
 *   available?: () => { width: number, height: number } }} options
 *   `available`: ruang yang boleh dipakai bingkai (default: ukuran induknya).
 *   `name`: nama bingkai (window.name halaman di dalamnya).
 */
export function PhonePreviewFrame({ id = "", src, title = "Pratinjau tampilan HP", name = "", maxScale = 1, available = null } = {}) {
  ensureStyles();
  const element = document.createElement("div");
  element.className = "pb-phone-frame";
  if (id) {
    element.id = id;
  }
  element.dataset.src = src;

  const screen = document.createElement("div");
  screen.className = "pb-phone-frame__screen";

  const iframe = document.createElement("iframe");
  iframe.className = "pb-phone-frame__iframe";
  iframe.title = title;
  // Nama dipasang sebelum src, supaya halaman pertama sudah membacanya.
  if (name) {
    iframe.name = name;
  }
  iframe.src = src;
  iframe.width = String(PHONE_SCREEN_WIDTH);
  iframe.height = String(PHONE_SCREEN_HEIGHT);
  if (id) {
    iframe.id = `${id}_iframe`;
  }
  screen.append(iframe);
  element.append(screen);

  let scale = 1;
  const fit = () => {
    const space = typeof available === "function"
      ? available()
      : { width: element.parentElement?.clientWidth ?? 0, height: element.parentElement?.clientHeight ?? 0 };
    const byWidth = space.width > 0 ? (space.width - BEZEL * 2) / PHONE_SCREEN_WIDTH : maxScale;
    const byHeight = space.height > 0 ? (space.height - BEZEL * 2) / PHONE_SCREEN_HEIGHT : maxScale;
    const next = Math.max(0.3, Math.min(maxScale, byWidth, byHeight));
    if (Math.abs(next - scale) < 0.001 && element.style.width) {
      return;
    }
    scale = next;
    element.style.width = `${Math.round(PHONE_SCREEN_WIDTH * scale + BEZEL * 2)}px`;
    element.style.height = `${Math.round(PHONE_SCREEN_HEIGHT * scale + BEZEL * 2)}px`;
    screen.style.width = `${PHONE_SCREEN_WIDTH * scale}px`;
    screen.style.height = `${PHONE_SCREEN_HEIGHT * scale}px`;
    // Ukuran penuh: tanpa transform, supaya halaman digambar persis seperti di HP.
    iframe.style.transform = scale === 1 ? "" : `scale(${scale})`;
    // Sudut layar ikut mengecil supaya isi di pojok tidak terpotong lebih banyak.
    screen.style.borderRadius = `${Math.round(34 * scale)}px`;
    element.style.borderRadius = `${Math.round(34 * scale) + BEZEL}px`;
    element.dataset.scale = scale.toFixed(3);
  };

  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => fit()) : null;
  const onResize = () => fit();
  window.addEventListener("resize", onResize);
  // Ukuran induk baru diketahui setelah bingkai masuk halaman.
  requestAnimationFrame(() => {
    if (element.parentElement) {
      observer?.observe(element.parentElement);
    }
    fit();
  });

  return {
    element,
    iframe,
    fit,
    /** Kirim pesan ke halaman di dalam bingkai (hanya ke asal yang sama). */
    post(message) {
      iframe.contentWindow?.postMessage(message, window.location.origin);
    },
    /** Muat ulang halaman di dalam bingkai (ke alamat awalnya). */
    reload(nextSrc = src) {
      iframe.src = nextSrc;
    },
    destroy() {
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
    },
  };
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pb-phone-frame {
      flex: 0 0 auto;
      box-sizing: border-box;
      padding: ${BEZEL}px;
      border-radius: 46px;
      background: #111;
      box-shadow: 0 24px 70px rgba(15, 23, 42, 0.28), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    }
    .pb-phone-frame__screen {
      position: relative;
      overflow: hidden;
      border-radius: 36px;
      background: #fff;
    }
    .pb-phone-frame__iframe {
      position: absolute;
      top: 0;
      left: 0;
      width: ${PHONE_SCREEN_WIDTH}px;
      height: ${PHONE_SCREEN_HEIGHT}px;
      border: 0;
      background: #fff;
      transform-origin: 0 0;
    }
  `;
  document.head.append(style);
}
