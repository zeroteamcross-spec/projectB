import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";

/*
 * Crop foto mobil: kotak di atas foto yang bisa digeser dan ditarik
 * sudutnya, pilihan rasio, dan putar 90 derajat. Dipakai untuk foto di
 * antrean sebelum upload dan untuk foto yang sudah tersimpan (lihat
 * carImagesPage.js). Hasilnya file JPEG; menyimpannya urusan pemanggil.
 */

export const CROP_RATIOS = [
  { value: "catalog", label: "Sesuai katalog", ratio: 15 / 8 },
  { value: "4:3", label: "4:3", ratio: 4 / 3 },
  { value: "1:1", label: "1:1", ratio: 1 },
  { value: "free", label: "Bebas", ratio: null },
];

export const CROP_MODAL_KEY = "seller-image-crop-modal";
const STYLE_ID = "slrc-style";
const MAX_OUTPUT_SIDE = 2400;
const MAX_OUTPUT_BYTES = 5242880;
// Di bawah lebar ini foto terlihat buram di detail mobil pada layar ponsel.
const SMALL_OUTPUT_WIDTH = 800;
const HANDLES = ["nw", "ne", "sw", "se"];

export function ratioOf(value) {
  return CROP_RATIOS.find((option) => option.value === value)?.ratio ?? null;
}

/** Kotak terbesar dengan rasio itu, di tengah foto. Rasio null = seluruh foto. */
export function fitCropBox(width, height, ratio = null) {
  if (!ratio) {
    return { x: 0, y: 0, w: width, h: height };
  }
  let w = width;
  let h = width / ratio;
  if (h > height) {
    h = height;
    w = height * ratio;
  }
  return { x: (width - w) / 2, y: (height - h) / 2, w, h };
}

/** Geser kotak sejauh (dx, dy) piksel foto, tetap di dalam foto. */
export function moveCropBox(box, dx, dy, bounds) {
  return {
    ...box,
    x: clamp(box.x + dx, 0, bounds.w - box.w),
    y: clamp(box.y + dy, 0, bounds.h - box.h),
  };
}

/**
 * Tarik satu sudut (nw/ne/sw/se) sejauh (dx, dy); sudut seberangnya diam.
 * Dengan rasio, ukuran mengikuti arah tarikan yang lebih besar.
 */
export function resizeCropBox(box, handle, dx, dy, bounds, ratio = null, minSize = 24) {
  const left = handle.includes("w");
  const top = handle.includes("n");
  const anchorX = left ? box.x + box.w : box.x;
  const anchorY = top ? box.y + box.h : box.y;
  const maxW = left ? anchorX : bounds.w - anchorX;
  const maxH = top ? anchorY : bounds.h - anchorY;
  let w = left ? box.w - dx : box.w + dx;
  let h = top ? box.h - dy : box.h + dy;

  if (ratio) {
    if (w / ratio >= h) {
      h = w / ratio;
    } else {
      w = h * ratio;
    }
    const min = Math.max(minSize, minSize * ratio);
    if (w < min) {
      w = min;
      h = w / ratio;
    }
    if (h < minSize) {
      h = minSize;
      w = h * ratio;
    }
    if (w > maxW) {
      w = maxW;
      h = w / ratio;
    }
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
  } else {
    w = clamp(w, Math.min(minSize, maxW), maxW);
    h = clamp(h, Math.min(minSize, maxH), maxH);
  }

  return { x: left ? anchorX - w : anchorX, y: top ? anchorY - h : anchorY, w, h };
}

/** Ukuran file hasil: piksel asli, dikecilkan bila sisi terpanjang > 2400. */
export function cropOutputSize(box, maxSide = MAX_OUTPUT_SIDE) {
  const scale = Math.min(1, maxSide / Math.max(box.w, box.h, 1));
  return { width: Math.max(1, Math.round(box.w * scale)), height: Math.max(1, Math.round(box.h * scale)) };
}

/**
 * Buka jendela crop.
 * @param {object} options
 * @param {File|string} options.source file dari antrean, atau alamat foto tersimpan
 * @param {string} [options.fileName] nama dasar file hasil
 * @param {(file: File, report: (text: string) => void) => Promise<void>} options.onSave
 *   simpan hasil; report(teks) mengganti label tombol (mis. progres upload).
 *   Bila ditolak, jendela tetap terbuka (pemanggil yang menampilkan pesan).
 * @param {() => void} [options.onCancel]
 */
export function openImageCropper({ source, fileName = "foto", onSave, onCancel = null } = {}) {
  ensureStyle();
  const state = {
    image: null,
    base: null,
    rotation: 0,
    ratioKey: "catalog",
    box: null,
    scale: 1,
    saving: false,
    done: false,
    drag: null,
  };

  const content = document.createElement("section");
  content.id = "slrc_crop_section";
  content.className = "slrc";

  const stage = document.createElement("div");
  stage.id = "slrc_stage";
  stage.className = "slrc-stage";
  const frame = document.createElement("div");
  frame.className = "slrc-frame";
  const canvas = document.createElement("canvas");
  canvas.className = "slrc-canvas";
  const box = document.createElement("div");
  box.id = "slrc_box";
  box.className = "slrc-box";
  box.tabIndex = 0;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Area crop. Geser untuk memindahkan, tarik sudut untuk mengubah ukuran, atau pakai tombol panah.");
  ["slrc-grid-v", "slrc-grid-h"].forEach((name) => box.append(span(`slrc-grid ${name}`)));
  HANDLES.forEach((handle) => {
    const node = span(`slrc-handle is-${handle}`);
    node.dataset.handle = handle;
    box.append(node);
  });
  const loading = span("slrc-loading", "Memuat foto...");
  frame.append(canvas, box);
  stage.append(frame, loading);

  const ratios = document.createElement("div");
  ratios.id = "slrc_ratio_group";
  ratios.className = "slrc-ratios";
  ratios.setAttribute("role", "radiogroup");
  ratios.setAttribute("aria-label", "Rasio crop");
  CROP_RATIOS.forEach((option) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slrc_ratio_${option.value.replace(":", "_")}`;
    chip.className = "slrc-chip";
    chip.dataset.ratio = option.value;
    chip.setAttribute("role", "radio");
    chip.textContent = option.label;
    chip.addEventListener("click", () => setRatio(option.value));
    ratios.append(chip);
  });

  const rotate = document.createElement("div");
  rotate.className = "slrc-rotate";
  rotate.append(
    rotateButton("slrc_rotate_left_button", "Putar kiri", -90),
    rotateButton("slrc_rotate_right_button", "Putar kanan", 90),
  );

  const tools = document.createElement("div");
  tools.className = "slrc-tools";
  tools.append(ratios, rotate);

  const info = span("slrc-info", "");
  info.id = "slrc_output_info";
  info.setAttribute("aria-live", "polite");

  const cancel = Button({ label: "Batal", variant: "danger", onClick: () => close(false) });
  cancel.id = "slrc_cancel_button";
  const save = Button({ label: "Simpan crop", variant: "ya", onClick: () => submit() });
  save.id = "slrc_save_button";
  save.disabled = true;
  const actions = document.createElement("div");
  actions.className = "slrc-actions";
  actions.append(cancel, save);
  // Ukuran hasil sebaris dengan tombol, supaya tinggi yang tersisa untuk foto.
  const foot = document.createElement("div");
  foot.className = "slrc-foot";
  foot.append(info, actions);

  content.append(stage, tools, foot);

  openModal(content, {
    key: CROP_MODAL_KEY,
    title: "Crop foto",
    description: "Geser kotak ke bagian foto yang ingin dipakai. Tarik sudutnya untuk mengubah ukuran.",
    size: "lg",
    footer: null,
    // Besar jendela diatur gaya slrc di bawah: layar penuh di HP, lebar di layar besar.
    rootClassName: "slrc-root",
    panelId: "slrc_modal_panel",
    bodyId: "slrc_modal_body",
    closeButtonId: "slrc_modal_close_button",
    onClose: () => {
      if (!state.done) {
        state.done = true;
        cleanup();
        onCancel?.();
      }
    },
  });

  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => layout()) : null;
  observer?.observe(stage);
  // Tinggi layar bisa berubah tanpa lebar area foto ikut berubah (mis. jendela
  // browser ditinggikan), jadi ukur ulang juga saat jendela berubah.
  let resizeFrame = 0;
  const onWindowResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => layout());
  };
  window.addEventListener("resize", onWindowResize);
  syncRatioChips();

  loadSource(source)
    .then((image) => {
      if (state.done) {
        return;
      }
      state.image = image;
      state.base = rotatedCanvas(image, 0);
      state.box = fitCropBox(state.base.width, state.base.height, ratioOf(state.ratioKey));
      loading.remove();
      save.disabled = false;
      layout();
    })
    .catch(() => {
      if (state.done) {
        return;
      }
      loading.textContent = "Foto tidak bisa dibuka untuk di-crop. Tutup lalu coba lagi.";
      loading.classList.add("is-error");
    });

  box.addEventListener("pointerdown", (event) => startDrag(event));
  box.addEventListener("pointermove", (event) => moveDrag(event));
  box.addEventListener("pointerup", (event) => endDrag(event));
  box.addEventListener("pointercancel", (event) => endDrag(event));
  box.addEventListener("keydown", (event) => nudge(event));

  function rotateButton(id, label, degrees) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.className = "slrc-icon-btn";
    button.title = label;
    button.setAttribute("aria-label", label);
    const icon = document.createElement("i");
    icon.className = `fa-solid fa-arrow-rotate-left${degrees > 0 ? " slrc-flip" : ""}`;
    icon.setAttribute("aria-hidden", "true");
    button.append(icon);
    button.addEventListener("click", () => rotateBy(degrees));
    return button;
  }

  function setRatio(value) {
    if (state.saving) {
      return;
    }
    state.ratioKey = value;
    syncRatioChips();
    if (state.base) {
      state.box = fitCropBox(state.base.width, state.base.height, ratioOf(value));
      placeBox();
    }
  }

  function syncRatioChips() {
    ratios.querySelectorAll(".slrc-chip").forEach((chip) => {
      const active = chip.dataset.ratio === state.ratioKey;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-checked", active ? "true" : "false");
    });
  }

  function rotateBy(degrees) {
    if (!state.image || state.saving) {
      return;
    }
    state.rotation = (state.rotation + degrees + 360) % 360;
    state.base = rotatedCanvas(state.image, state.rotation);
    state.box = fitCropBox(state.base.width, state.base.height, ratioOf(state.ratioKey));
    layout();
  }

  /** Ukuran tampilan mengikuti lebar jendela; kotak disimpan dalam piksel foto. */
  function layout() {
    if (!state.base || !stage.isConnected) {
      return;
    }
    const stageStyle = window.getComputedStyle(stage);
    const padX = parseFloat(stageStyle.paddingLeft) + parseFloat(stageStyle.paddingRight);
    const padY = parseFloat(stageStyle.paddingTop) + parseFloat(stageStyle.paddingBottom);
    const maxWidth = Math.max(160, stage.clientWidth - padX);
    const maxHeight = Math.max(140, availableStageHeight() - padY);
    const scale = Math.min(maxWidth / state.base.width, maxHeight / state.base.height, 1);
    const width = Math.max(1, Math.round(state.base.width * scale));
    const height = Math.max(1, Math.round(state.base.height * scale));
    state.scale = width / state.base.width;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(state.base, 0, 0, canvas.width, canvas.height);
    placeBox();
  }

  /**
   * Tinggi terbesar area foto: tinggi jendela paling besar (batas CSS panel)
   * dikurangi judul, pilihan rasio, dan tombol. Dihitung dari ukuran yang
   * tampil, jadi tetap pas saat judul turun ke dua baris atau pilihan rasio
   * terlipat.
   */
  function availableStageHeight() {
    const body = content.parentElement;
    const panel = body?.parentElement;
    if (!body || !panel) {
      return Math.max(180, window.innerHeight - 430);
    }
    const limit = parseFloat(window.getComputedStyle(panel).maxHeight);
    const panelMax = Number.isFinite(limit) ? Math.min(limit, window.innerHeight) : window.innerHeight;
    const outsideBody = panel.offsetHeight - body.clientHeight;
    const besideStage = body.scrollHeight - stage.offsetHeight;
    return panelMax - outsideBody - besideStage;
  }

  function placeBox() {
    if (!state.box) {
      return;
    }
    const { x, y, w, h } = state.box;
    box.style.left = `${x * state.scale}px`;
    box.style.top = `${y * state.scale}px`;
    box.style.width = `${w * state.scale}px`;
    box.style.height = `${h * state.scale}px`;
    const output = cropOutputSize(state.box);
    info.classList.remove("is-error");
    const small = output.width < SMALL_OUTPUT_WIDTH;
    info.textContent = `Hasil ${output.width} × ${output.height} piksel${small ? " · foto kecil, bisa kurang tajam di katalog" : ""}`;
    info.classList.toggle("is-warn", small);
  }

  function minSourceSize() {
    // Sekitar 48 piksel di layar, supaya sudut kotak tetap bisa disentuh.
    return 48 / Math.max(state.scale, 0.0001);
  }

  function startDrag(event) {
    if (!state.box || state.saving || event.button > 0) {
      return;
    }
    event.preventDefault();
    box.setPointerCapture?.(event.pointerId);
    box.focus({ preventScroll: true });
    state.drag = {
      id: event.pointerId,
      handle: event.target?.dataset?.handle ?? "",
      startX: event.clientX,
      startY: event.clientY,
      startBox: { ...state.box },
    };
    box.classList.add("is-dragging");
  }

  function moveDrag(event) {
    const drag = state.drag;
    if (!drag || drag.id !== event.pointerId) {
      return;
    }
    event.preventDefault();
    const dx = (event.clientX - drag.startX) / state.scale;
    const dy = (event.clientY - drag.startY) / state.scale;
    const bounds = { w: state.base.width, h: state.base.height };
    state.box = drag.handle
      ? resizeCropBox(drag.startBox, drag.handle, dx, dy, bounds, ratioOf(state.ratioKey), minSourceSize())
      : moveCropBox(drag.startBox, dx, dy, bounds);
    placeBox();
  }

  function endDrag(event) {
    if (!state.drag || state.drag.id !== event.pointerId) {
      return;
    }
    box.releasePointerCapture?.(event.pointerId);
    state.drag = null;
    box.classList.remove("is-dragging");
  }

  function nudge(event) {
    const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = keys[event.key];
    if (!step || !state.box || state.saving) {
      return;
    }
    event.preventDefault();
    const amount = (event.shiftKey ? 40 : 8) / state.scale;
    state.box = moveCropBox(state.box, step[0] * amount, step[1] * amount, { w: state.base.width, h: state.base.height });
    placeBox();
  }

  async function submit() {
    if (!state.box || state.saving) {
      return;
    }
    state.saving = true;
    setBusy(true, "Memproses...");
    let file = null;
    try {
      file = await croppedFile(state.base, state.box, fileName);
    } catch (error) {
      // Mis. foto dari situs lain (kanvas terkunci) atau hasil terlalu besar.
      state.saving = false;
      setBusy(false);
      showError(error?.name === "SecurityError" ? "Foto ini tidak bisa di-crop di browser." : (error?.message || "Foto gagal diproses."));
      return;
    }
    try {
      await onSave?.(file, (text) => setBusy(true, text));
    } catch (error) {
      // Pemanggil sudah menampilkan pesannya; jendela tetap terbuka untuk dicoba lagi.
      state.saving = false;
      setBusy(false);
      return;
    }
    state.done = true;
    cleanup();
    closeModal({ notify: false });
  }

  function showError(text) {
    info.textContent = text;
    info.classList.add("is-error");
  }

  function setBusy(busy, text = "") {
    save.disabled = busy;
    cancel.disabled = busy;
    content.classList.toggle("is-busy", busy);
    save.lastChild.textContent = busy ? text : "Simpan crop";
  }

  function close(saved) {
    if (state.saving) {
      return;
    }
    state.done = true;
    cleanup();
    closeModal({ notify: false });
    if (!saved) {
      onCancel?.();
    }
  }

  function cleanup() {
    observer?.disconnect();
    window.removeEventListener("resize", onWindowResize);
    cancelAnimationFrame(resizeFrame);
  }
}

/* ---------- Gambar ---------- */

function loadSource(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    let objectUrl = "";
    if (typeof source === "string") {
      image.src = source;
    } else if (source instanceof Blob) {
      objectUrl = URL.createObjectURL(source);
      image.src = objectUrl;
    } else {
      reject(new Error("Foto tidak tersedia."));
      return;
    }
    image.onload = () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      resolve(image);
    };
    image.onerror = () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      reject(new Error("Foto tidak bisa dibuka."));
    };
  });
}

function rotatedCanvas(image, rotation) {
  const sideways = rotation === 90 || rotation === 270;
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const context = canvas.getContext("2d");
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image, -width / 2, -height / 2);
  return canvas;
}

async function croppedFile(base, box, fileName) {
  const size = cropOutputSize(box);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size.width, size.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(base, box.x, box.y, box.w, box.h, 0, 0, size.width, size.height);

  let blob = null;
  for (const quality of [0.9, 0.82, 0.74]) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_OUTPUT_BYTES) {
      break;
    }
  }
  if (!blob) {
    throw new Error("Foto gagal diproses.");
  }
  if (blob.size > MAX_OUTPUT_BYTES) {
    throw new Error("Hasil crop lebih dari 5 MB.");
  }
  const baseName = String(fileName || "foto").replace(/\.[^.]+$/, "").replace(/-crop$/, "");
  return new File([blob], `${baseName}-crop.jpg`, { type: "image/jpeg", lastModified: Date.now() });
}

/* ---------- Bantuan ---------- */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function span(className, text = "") {
  const node = document.createElement("span");
  node.className = className;
  if (text) {
    node.textContent = text;
  }
  return node;
}

/** Ikon crop (SVG; kumpulan ikon huruf tidak punya ikon crop). */
export function cropIcon(className = "h-4 w-4") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", `shrink-0 ${className}`);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14");
  svg.append(path);
  return svg;
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Jendela crop. HP dan layar pendek: layar penuh, foto selebar layar.
       Layar lebar: panel sampai 64rem, setinggi layar bila perlu. Selektor id
       supaya menang dari kelas bawaan modal (max-w-lg dan max-h-nya). */
    #modal-root.slrc-root { padding: 0; }
    #modal-root > #slrc_modal_panel { width: 100%; max-width: none; height: 100vh; height: 100dvh; max-height: 100vh; max-height: 100dvh; border-width: 0; border-radius: 0; }
    #slrc_modal_body { display: flex; flex-direction: column; padding: 0 0.875rem 0.875rem; }
    .slrc { display: grid; flex: 1 0 auto; grid-template-rows: 1fr auto auto; min-width: 0; gap: 0.75rem; }
    .slrc-stage { position: relative; display: grid; place-items: center; min-height: 8rem; overflow: hidden; margin: 0 -0.875rem; border-radius: 0; padding: 10px; background: #0f172a; }
    @media (min-width: 640px) and (min-height: 560px) {
      #modal-root.slrc-root { padding: 1rem; }
      #modal-root > #slrc_modal_panel { max-width: 64rem; height: auto; max-height: calc(100vh - 2rem); max-height: calc(100dvh - 2rem); border-width: 1px; border-radius: 1.75rem; }
      #slrc_modal_body { padding: 1.25rem 1.5rem; }
      .slrc { gap: 0.85rem; }
      .slrc-stage { min-height: 14rem; margin: 0; border-radius: 1rem; padding: 12px; }
    }
    .slrc-frame { position: relative; touch-action: none; user-select: none; -webkit-user-select: none; }
    .slrc-canvas { display: block; width: 100%; height: 100%; }
    .slrc-box { position: absolute; cursor: move; outline: none; box-shadow: 0 0 0 9999px rgba(2, 6, 23, 0.62); border: 2px solid #ffffff; touch-action: none; }
    .slrc-box:focus-visible { border-color: #7dd3fc; }
    .slrc-grid { position: absolute; pointer-events: none; opacity: 0; transition: opacity 150ms; border-color: rgba(255, 255, 255, 0.55); border-style: solid; border-width: 0; }
    .slrc-grid-v { top: 0; bottom: 0; left: 33.333%; width: 33.333%; border-left-width: 1px; border-right-width: 1px; }
    .slrc-grid-h { left: 0; right: 0; top: 33.333%; height: 33.333%; border-top-width: 1px; border-bottom-width: 1px; }
    .slrc-box.is-dragging .slrc-grid, .slrc-box:focus-visible .slrc-grid { opacity: 1; }
    .slrc-handle { position: absolute; width: 26px; height: 26px; touch-action: none; }
    .slrc-handle::after { content: ""; position: absolute; width: 16px; height: 16px; border: 0 solid #ffffff; }
    .slrc-handle.is-nw { left: -13px; top: -13px; cursor: nwse-resize; }
    .slrc-handle.is-ne { right: -13px; top: -13px; cursor: nesw-resize; }
    .slrc-handle.is-sw { left: -13px; bottom: -13px; cursor: nesw-resize; }
    .slrc-handle.is-se { right: -13px; bottom: -13px; cursor: nwse-resize; }
    .slrc-handle.is-nw::after { left: 9px; top: 9px; border-left-width: 4px; border-top-width: 4px; }
    .slrc-handle.is-ne::after { right: 9px; top: 9px; border-right-width: 4px; border-top-width: 4px; }
    .slrc-handle.is-sw::after { left: 9px; bottom: 9px; border-left-width: 4px; border-bottom-width: 4px; }
    .slrc-handle.is-se::after { right: 9px; bottom: 9px; border-right-width: 4px; border-bottom-width: 4px; }
    .slrc-loading { position: absolute; inset: 0; display: grid; place-items: center; padding: 1rem; text-align: center; font-size: 12px; font-weight: 600; color: #cbd5e1; background: #0f172a; }
    .slrc-loading.is-error { color: #fecaca; }
    .slrc-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; }
    .slrc-ratios { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .slrc-chip { min-height: 2.25rem; border-radius: 9999px; padding: 0 0.85rem; font-size: 12px; font-weight: 700; color: #374151; background: #eef1f5; box-shadow: inset 0 0 0 1px #e2e6ec; transition: background-color 150ms, color 150ms; }
    .slrc-chip:hover { background: #e4e8ee; }
    .slrc-chip.is-active { color: #ffffff; background: var(--pb-brand-primary, #1e81b0); box-shadow: none; }
    .slrc-rotate { display: flex; gap: 0.4rem; }
    .slrc-icon-btn { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; border-radius: 9999px; color: var(--pb-brand-primary, #1e81b0); background: color-mix(in srgb, var(--pb-brand-primary, #1e81b0) 10%, white); transition: background-color 150ms; }
    .slrc-icon-btn:hover { background: color-mix(in srgb, var(--pb-brand-primary, #1e81b0) 17%, white); }
    .slrc-chip:focus-visible, .slrc-icon-btn:focus-visible { outline: 2px solid var(--pb-brand-primary, #1e81b0); outline-offset: 2px; }
    .slrc-flip { transform: scaleX(-1); }
    .slrc-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem; border-top: 1px solid var(--pb-border, #e5e7eb); padding-top: 0.75rem; }
    .slrc-info { flex: 1 1 9rem; min-width: 0; font-size: 11.5px; color: #6b7280; font-variant-numeric: tabular-nums; }
    .slrc-info.is-warn { color: #a16207; }
    .slrc-info.is-error { color: #b91c1c; font-weight: 600; }
    .slrc-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; margin-left: auto; }
    .slrc.is-busy .slrc-stage, .slrc.is-busy .slrc-tools { opacity: 0.6; pointer-events: none; }
    /* Layar penuh (kebalikan media query lebar di atas): panel putih tidak
       tembus pandang, dan pilihan rasio + tombol putar muat satu baris di
       HP 390 piksel. */
    @media (max-width: 639.98px), (max-height: 559.98px) {
      #modal-root > #slrc_modal_panel { background: #ffffff; -webkit-backdrop-filter: none; backdrop-filter: none; }
      .slrc-chip { padding: 0 0.7rem; }
      .slrc-icon-btn { width: 2.25rem; height: 2.25rem; }
    }
  `;
  document.head.append(style);
}
