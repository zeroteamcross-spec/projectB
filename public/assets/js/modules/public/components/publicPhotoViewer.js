import { CAR_PHOTO_LARGE, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";

/*
 * Foto mobil layar penuh untuk pembeli (detail mobil versi HP): latar hitam,
 * geser kiri/kanan untuk pindah foto, cubit atau ketuk dua kali untuk
 * memperbesar, roda mouse juga memperbesar. Di kolom HP layar lebar
 * selebar kolom (kelas pb-frame-fixed), sama seperti foto layar penuh lain.
 *
 * Dipasang di <body>, bukan di halaman, karena halaman detail digambar
 * ulang setiap state berubah. Halaman memanggil closePhotoViewer() saat
 * ditinggalkan. Sesuai aturan modal, hanya tombol X yang menutupnya.
 */

const STYLE_ID = "pcpv-style";
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const SWIPE_DISTANCE = 56;

let active = null;

/** Ukuran foto agar muat utuh di bingkai (object-fit: contain). */
export function fitPhoto(naturalWidth, naturalHeight, frameWidth, frameHeight) {
  if (!naturalWidth || !naturalHeight || !frameWidth || !frameHeight) {
    return { width: frameWidth || 0, height: frameHeight || 0 };
  }
  const scale = Math.min(frameWidth / naturalWidth, frameHeight / naturalHeight);
  return { width: naturalWidth * scale, height: naturalHeight * scale };
}

/** Geseran foto yang diperbesar, dibatasi supaya tepi foto tidak lepas dari bingkai. */
export function clampPan(pan, scale, photo, frame) {
  const maxX = Math.max(0, (photo.width * scale - frame.width) / 2);
  const maxY = Math.max(0, (photo.height * scale - frame.height) / 2);
  // + 0 mengubah -0 menjadi 0.
  return { x: clamp(pan.x, -maxX, maxX) + 0, y: clamp(pan.y, -maxY, maxY) + 0 };
}

/**
 * Perbesar ke skala baru dengan titik (relatif ke tengah bingkai) tetap
 * di bawah jari atau kursor.
 */
export function zoomAround(pan, scale, nextScale, point) {
  const ratio = nextScale / scale;
  return { x: point.x - (point.x - pan.x) * ratio, y: point.y - (point.y - pan.y) * ratio };
}

/** Indeks foto berikutnya, berputar dari terakhir ke pertama. */
export function stepIndex(index, direction, total) {
  if (total < 1) {
    return 0;
  }
  return (index + direction + total) % total;
}

export function isPhotoViewerOpen() {
  return Boolean(active);
}

export function closePhotoViewer() {
  active?.close();
}

/**
 * @param {object} options
 * @param {string[]} options.urls alamat foto asli (tanpa ?w=)
 * @param {number} [options.index]
 * @param {string} [options.alt]
 * @param {(index: number) => void} [options.onClose] dipanggil dengan foto terakhir yang dilihat
 */
export function openPhotoViewer({ urls = [], index = 0, alt = "Foto mobil", onClose = null } = {}) {
  const photos = urls.filter(Boolean);
  if (!photos.length || typeof document === "undefined") {
    return null;
  }
  closePhotoViewer();
  ensureStyle();

  const opener = document.activeElement;
  const state = {
    index: clamp(index, 0, photos.length - 1),
    scale: 1,
    pan: { x: 0, y: 0 },
    swipe: 0,
    photo: { width: 0, height: 0 },
    pointers: new Map(),
    gesture: null,
    lastTap: 0,
    full: new Set(),
  };

  const root = document.createElement("div");
  root.id = "pcpv_viewer";
  root.className = "pcpv pb-frame-fixed";
  root.tabIndex = -1;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Foto mobil layar penuh");

  const stage = document.createElement("div");
  stage.id = "pcpv_stage";
  stage.className = "pcpv-stage";
  const image = document.createElement("img");
  image.id = "pcpv_image";
  image.className = "pcpv-image";
  image.alt = alt;
  image.draggable = false;
  stage.append(image);

  const top = document.createElement("div");
  top.className = "pcpv-top";
  const counter = document.createElement("p");
  counter.id = "pcpv_counter";
  counter.className = "pcpv-counter";
  counter.setAttribute("aria-live", "polite");
  const close = iconButton("pcpv_close_button", "pcpv-close", "Tutup foto", "fa-xmark");
  close.addEventListener("click", () => closeViewer());
  top.append(counter, close);

  const hint = document.createElement("p");
  hint.className = "pcpv-hint";
  hint.textContent = photos.length > 1 ? "Geser untuk foto lain · ketuk dua kali untuk perbesar" : "Ketuk dua kali atau cubit untuk perbesar";

  root.append(stage, top, hint);

  if (photos.length > 1) {
    const previous = iconButton("pcpv_previous_button", "pcpv-nav is-prev", "Foto sebelumnya", "fa-chevron-right");
    const next = iconButton("pcpv_next_button", "pcpv-nav is-next", "Foto berikutnya", "fa-chevron-right");
    previous.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    root.append(previous, next);
  }

  document.body.append(root);
  root.focus({ preventScroll: true });

  image.addEventListener("load", () => {
    state.photo = fitPhoto(image.naturalWidth, image.naturalHeight, stage.clientWidth, stage.clientHeight);
    image.classList.remove("is-loading");
    apply();
  });
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => refit()) : null;
  observer?.observe(stage);

  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", onPointerUp);
  stage.addEventListener("wheel", onWheel, { passive: false });
  root.addEventListener("keydown", onKeyDown);
  // Sentuhan di luar foto (bar atas, petunjuk) tidak boleh menggulir halaman di belakang.
  root.addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });

  show();

  active = { close: closeViewer };
  return active;

  /* ---------- tampilan ---------- */

  function show() {
    state.scale = 1;
    state.pan = { x: 0, y: 0 };
    state.swipe = 0;
    counter.textContent = photos.length > 1 ? `${state.index + 1} / ${photos.length}` : "";
    const url = photos[state.index];
    image.classList.add("is-loading");
    image.src = state.full.has(url) ? url : carPhotoUrl(url, CAR_PHOTO_LARGE);
    if (image.complete && image.naturalWidth) {
      state.photo = fitPhoto(image.naturalWidth, image.naturalHeight, stage.clientWidth, stage.clientHeight);
      image.classList.remove("is-loading");
    }
    apply();
    preload(stepIndex(state.index, 1, photos.length));
    preload(stepIndex(state.index, -1, photos.length));
  }

  function refit() {
    if (!image.naturalWidth) {
      return;
    }
    state.photo = fitPhoto(image.naturalWidth, image.naturalHeight, stage.clientWidth, stage.clientHeight);
    state.pan = clampPan(state.pan, state.scale, state.photo, frame());
    apply();
  }

  function apply(animate = false) {
    image.style.width = `${state.photo.width}px`;
    image.style.height = `${state.photo.height}px`;
    image.style.transition = animate ? "transform 180ms ease-out" : "none";
    image.style.transform = `translate(-50%, -50%) translate(${state.pan.x + state.swipe}px, ${state.pan.y}px) scale(${state.scale})`;
    root.classList.toggle("is-zoomed", state.scale > 1.01);
  }

  function frame() {
    return { width: stage.clientWidth, height: stage.clientHeight };
  }

  function go(direction) {
    if (photos.length < 2) {
      return;
    }
    state.index = stepIndex(state.index, direction, photos.length);
    show();
  }

  function preload(position) {
    const url = photos[position];
    if (url && position !== state.index) {
      const img = new Image();
      img.src = carPhotoUrl(url, CAR_PHOTO_LARGE);
    }
  }

  /** Saat diperbesar pertama kali, ganti ke foto asli supaya detailnya tajam. */
  function useFullResolution() {
    const url = photos[state.index];
    const largeUrl = carPhotoUrl(url, CAR_PHOTO_LARGE);
    if (state.full.has(url) || largeUrl === url) {
      return;
    }
    state.full.add(url);
    const full = new Image();
    full.onload = () => {
      if (photos[state.index] === url) {
        image.src = url;
      }
    };
    full.src = url;
  }

  function zoomTo(nextScale, point, animate = false) {
    const scale = clamp(nextScale, 1, MAX_SCALE);
    state.pan = scale <= 1
      ? { x: 0, y: 0 }
      : clampPan(zoomAround(state.pan, state.scale, scale, point), scale, state.photo, frame());
    state.scale = scale;
    if (scale > 1) {
      useFullResolution();
    }
    apply(animate);
  }

  /* ---------- sentuhan dan mouse ---------- */

  function localPoint(event) {
    const rect = stage.getBoundingClientRect();
    return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
  }

  function onPointerDown(event) {
    if (event.button > 0) {
      return;
    }
    stage.setPointerCapture?.(event.pointerId);
    state.pointers.set(event.pointerId, localPoint(event));
    if (state.pointers.size === 2) {
      const [a, b] = [...state.pointers.values()];
      state.gesture = { type: "pinch", distance: distance(a, b), scale: state.scale, pan: { ...state.pan }, mid: midpoint(a, b) };
      state.swipe = 0;
    } else if (state.pointers.size === 1) {
      const point = localPoint(event);
      state.gesture = { type: state.scale > 1.01 ? "pan" : "swipe", start: point, pan: { ...state.pan }, time: Date.now(), moved: false };
    }
  }

  function onPointerMove(event) {
    if (!state.pointers.has(event.pointerId) || !state.gesture) {
      return;
    }
    event.preventDefault();
    state.pointers.set(event.pointerId, localPoint(event));
    const gesture = state.gesture;

    if (gesture.type === "pinch" && state.pointers.size >= 2) {
      const [a, b] = [...state.pointers.values()];
      const scale = clamp(gesture.scale * (distance(a, b) / Math.max(gesture.distance, 1)), 1, MAX_SCALE);
      const mid = midpoint(a, b);
      // Titik tengah dua jari tetap di tempat, lalu ikut bergeser bersama jari.
      const zoomed = zoomAround(gesture.pan, gesture.scale, scale, gesture.mid);
      state.scale = scale;
      state.pan = scale <= 1 ? { x: 0, y: 0 } : clampPan({ x: zoomed.x + mid.x - gesture.mid.x, y: zoomed.y + mid.y - gesture.mid.y }, scale, state.photo, frame());
      if (scale > 1) {
        useFullResolution();
      }
      apply();
      return;
    }

    const point = state.pointers.get(event.pointerId);
    const dx = point.x - gesture.start.x;
    const dy = point.y - gesture.start.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      gesture.moved = true;
    }
    if (gesture.type === "pan") {
      state.pan = clampPan({ x: gesture.pan.x + dx, y: gesture.pan.y + dy }, state.scale, state.photo, frame());
      apply();
    } else if (gesture.type === "swipe" && photos.length > 1) {
      state.swipe = dx;
      apply();
    }
  }

  function onPointerUp(event) {
    if (!state.pointers.has(event.pointerId)) {
      return;
    }
    const point = state.pointers.get(event.pointerId);
    state.pointers.delete(event.pointerId);
    stage.releasePointerCapture?.(event.pointerId);
    const gesture = state.gesture;

    if (gesture?.type === "pinch") {
      // Sisa satu jari: lanjut geser foto yang diperbesar.
      const rest = [...state.pointers.values()][0];
      state.gesture = rest ? { type: "pan", start: rest, pan: { ...state.pan }, time: Date.now(), moved: true } : null;
      return;
    }
    state.gesture = null;
    if (!gesture) {
      return;
    }

    if (gesture.type === "swipe") {
      const dx = point.x - gesture.start.x;
      const dy = point.y - gesture.start.y;
      state.swipe = 0;
      if (photos.length > 1 && Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
        go(dx < 0 ? 1 : -1);
        return;
      }
      apply(true);
    }

    if (!gesture.moved && Date.now() - gesture.time < 300) {
      const now = Date.now();
      if (now - state.lastTap < 320) {
        state.lastTap = 0;
        zoomTo(state.scale > 1.01 ? 1 : DOUBLE_TAP_SCALE, point, true);
      } else {
        state.lastTap = now;
      }
    }
  }

  function onWheel(event) {
    event.preventDefault();
    const factor = Math.exp(-event.deltaY * 0.0022);
    zoomTo(state.scale * factor, localPoint(event));
  }

  function onKeyDown(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  }

  function closeViewer() {
    if (active?.close !== closeViewer) {
      return;
    }
    active = null;
    observer?.disconnect();
    root.remove();
    if (opener && typeof opener.focus === "function" && opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
    onClose?.(state.index);
  }
}

/* ---------- bantuan ---------- */

function iconButton(id, className, label, icon) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = className;
  button.setAttribute("aria-label", label);
  button.title = label;
  const glyph = document.createElement("i");
  glyph.className = `fa-solid ${icon}`;
  glyph.setAttribute("aria-hidden", "true");
  button.append(glyph);
  return button;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function clamp(value, min, max) {
  return Math.min(Math.max(Number(value) || 0, min), max);
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pcpv {
      position: fixed; inset: 0; z-index: 9000; background: #000; color: #fff;
      overscroll-behavior: contain; outline: none; animation: pcpv-in 160ms ease-out;
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
    }
    @keyframes pcpv-in { from { opacity: 0; } to { opacity: 1; } }
    .pcpv-stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; cursor: zoom-in; }
    .pcpv.is-zoomed .pcpv-stage { cursor: grab; }
    .pcpv-image {
      position: absolute; left: 50%; top: 50%; max-width: none;
      user-select: none; -webkit-user-select: none; -webkit-user-drag: none;
      will-change: transform; transition: opacity 160ms;
    }
    .pcpv-image.is-loading { opacity: 0.35; }
    .pcpv-top {
      position: absolute; left: 0; right: 0; top: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 18px 16px;
      background: linear-gradient(to bottom, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0));
      pointer-events: none;
    }
    .pcpv-counter { margin: 0; font-size: 14px; font-weight: 600; letter-spacing: 0.02em; }
    .pcpv-close, .pcpv-nav {
      display: grid; place-items: center; border: 0; color: #fff; pointer-events: auto;
      background: rgba(255, 255, 255, 0.14); transition: background-color 150ms, opacity 150ms;
      -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
    }
    .pcpv-close { width: 40px; height: 40px; border-radius: 999px; font-size: 18px; }
    .pcpv-close:hover, .pcpv-nav:hover { background: rgba(255, 255, 255, 0.24); }
    .pcpv-close:focus-visible, .pcpv-nav:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    .pcpv-nav {
      position: absolute; top: 50%; width: 40px; height: 40px; margin-top: -20px;
      border-radius: 999px; font-size: 15px;
    }
    .pcpv-nav.is-prev { left: 10px; }
    .pcpv-nav.is-prev i { transform: scaleX(-1); }
    .pcpv-nav.is-next { right: 10px; }
    .pcpv.is-zoomed .pcpv-nav, .pcpv.is-zoomed .pcpv-hint { opacity: 0; pointer-events: none; }
    .pcpv-hint {
      position: absolute; left: 0; right: 0; bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      margin: 0; padding: 0 16px; text-align: center; font-size: 12px; color: rgba(255, 255, 255, 0.62);
      pointer-events: none; transition: opacity 150ms;
    }
  `;
  document.head.append(style);
}
