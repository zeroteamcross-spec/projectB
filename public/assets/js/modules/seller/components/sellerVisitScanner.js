import { apiErrorMessage } from "../../../core/apiClient.js";
import { dealerVisitsResource } from "../../../resources/dealerVisitsResource.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { Button } from "../../../ui/primitives/button.js";
import { visitTimeLabel } from "../../../utils/dealerVisitTime.js";
import { createQrFrameDecoder } from "../services/qrFrameDecoder.js";

const STYLE_ID = "slrvs_visit_scanner_style";
/** Sama dengan DealerVisitCheckInCode di server: 8 angka (sejak 2026-12-30). */
const CODE_LENGTH = 8;
const SCAN_EVERY_MS = 220;

const STATUS = {
  starting: "Membuka kamera...",
  scanning: "Arahkan kamera ke QR di HP pembeli.",
  saving: "Mencatat kunjungan...",
  wrong: "QR ini bukan kode Visit. Arahkan ke QR Visit pembeli.",
  unsupported: "Kamera tidak tersedia di browser ini. Ketik kode di bawah QR pembeli.",
  noScanner: "Pemindai QR gagal dimuat. Periksa koneksi, atau ketik kode di bawah QR pembeli.",
  denied: "Izin kamera ditolak. Izinkan kamera untuk situs ini, atau ketik kode di bawah QR pembeli.",
  failed: "Kamera tidak bisa dibuka. Ketik kode di bawah QR pembeli.",
};

/** "1234-5678" -> "12345678"; null bila bukan kode Visit. */
export function normalizeCheckInCode(input) {
  const code = String(input ?? "").trim().replace(/[\s-]+/g, "");
  return code.length === CODE_LENGTH && /^\d+$/.test(code) ? code : null;
}

/**
 * Pemindai QR Visit (pemilik: popup Scan barcode di tab Visit Dealer; staf:
 * halaman Scan Visit). Kamera memakai pemindai bawaan browser bila ada, selain
 * itu jsQR (Firefox, iPhone); tanpa kamera, kode di bawah QR pembeli diketik.
 * Kode yang terbaca langsung dicatat datang (server memberi tahu Marketing).
 */
export function SellerVisitScanner({ showroomId, idPrefix = "slrvs", onCheckedIn = null } = {}) {
  ensureStyle();
  const state = { stream: null, detector: null, timer: 0, busy: false, paused: false, disposed: false, camera: false, wrongTimer: 0, idle: "unsupported" };

  const element = document.createElement("div");
  element.id = `${idPrefix}_scanner`;
  element.className = "slrvs";

  const camera = document.createElement("div");
  camera.id = `${idPrefix}_camera`;
  camera.className = "slrvs-cam";
  camera.hidden = true;
  const video = document.createElement("video");
  video.id = `${idPrefix}_video`;
  video.muted = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("aria-label", "Kamera pemindai QR");
  const frame = document.createElement("span");
  frame.className = "slrvs-frame";
  frame.setAttribute("aria-hidden", "true");
  ["tl", "tr", "bl", "br"].forEach((corner) => {
    const mark = document.createElement("b");
    mark.className = `slrvs-corner slrvs-corner--${corner}`;
    frame.append(mark);
  });
  frame.append(document.createElement("i"));
  camera.append(video, frame);

  const status = document.createElement("p");
  status.id = `${idPrefix}_status`;
  status.className = "slrvs-status";
  status.setAttribute("aria-live", "polite");

  const form = document.createElement("form");
  form.id = `${idPrefix}_code_form`;
  form.className = "slrvs-form";
  form.noValidate = true;
  const label = document.createElement("label");
  label.className = tw.form.label;
  label.htmlFor = `${idPrefix}_code_input`;
  label.textContent = "Kode di bawah QR pembeli";
  const row = document.createElement("div");
  row.className = "slrvs-row";
  const input = document.createElement("input");
  input.id = `${idPrefix}_code_input`;
  // type tel: papan angka di HP (kode hanya angka).
  input.type = "tel";
  input.inputMode = "numeric";
  input.className = `${tw.form.control} slrvs-input`;
  input.placeholder = "1234-5678";
  input.maxLength = 9;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.addEventListener("input", () => {
    const raw = input.value.replace(/\D/g, "").slice(0, CODE_LENGTH);
    const next = raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : raw;
    if (next !== input.value) {
      input.value = next;
    }
    setFormError("");
  });
  const submitButton = Button({ id: `${idPrefix}_code_button`, label: "Catat datang", variant: "ya" });
  submitButton.type = "submit";
  submitButton.classList.add("slrvs-submit");
  row.append(input, submitButton);
  const formError = document.createElement("p");
  formError.id = `${idPrefix}_code_error`;
  formError.className = "slrvs-form-error";
  formError.hidden = true;
  formError.setAttribute("role", "alert");
  form.append(label, row, formError);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const code = normalizeCheckInCode(input.value);
    if (!code) {
      setFormError("Kode Visit terdiri dari 8 angka, misalnya 1234-5678.");
      input.focus();
      return;
    }
    submit(code);
  });

  const result = document.createElement("div");
  result.id = `${idPrefix}_result`;
  result.className = "slrvs-result";
  result.hidden = true;
  result.setAttribute("aria-live", "polite");

  element.append(camera, status, result, form);

  function setStatus(key) {
    status.textContent = STATUS[key] ?? "";
    status.dataset.state = key;
  }

  function setFormError(message) {
    formError.textContent = message;
    formError.hidden = !message;
  }

  async function start() {
    setStatus("starting");
    if (!navigator.mediaDevices?.getUserMedia) {
      state.idle = "unsupported";
      setStatus("unsupported");
      return;
    }
    // Pemindai (bawaan browser, atau jsQR untuk Firefox/iPhone) dimuat
    // bersamaan dengan izin kamera.
    const decoderReady = createQrFrameDecoder().catch(() => null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (state.disposed) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      state.stream = stream;
      video.srcObject = stream;
      await video.play().catch(() => {});
      const decoder = await decoderReady;
      if (state.disposed) {
        return;
      }
      if (!decoder) {
        stopCamera();
        state.idle = "noScanner";
        setStatus("noScanner");
        return;
      }
      state.detector = decoder;
      element.dataset.scanner = decoder.kind;
      state.camera = true;
      camera.hidden = false;
      setStatus("scanning");
      loop();
    } catch (error) {
      stopCamera();
      state.idle = error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "denied" : "failed";
      setStatus(state.idle);
    }
  }

  function loop() {
    window.clearTimeout(state.timer);
    if (state.disposed || state.paused || !state.detector) {
      return;
    }
    state.timer = window.setTimeout(async () => {
      try {
        if (video.readyState >= 2) {
          const codes = await state.detector.decode(video);
          if (handleCodes(codes)) {
            return;
          }
        }
      } catch {
        // Bingkai yang belum siap diabaikan; coba lagi di putaran berikutnya.
      }
      loop();
    }, SCAN_EVERY_MS);
  }

  function handleCodes(codes) {
    if (!Array.isArray(codes) || !codes.length || state.busy || state.paused) {
      return false;
    }
    const code = normalizeCheckInCode(codes[0]);
    if (!code) {
      setStatus("wrong");
      window.clearTimeout(state.wrongTimer);
      state.wrongTimer = window.setTimeout(() => {
        if (!state.paused && !state.disposed && state.camera) {
          setStatus("scanning");
        }
      }, 1600);
      return false;
    }
    submit(code);
    return true;
  }

  async function submit(code) {
    if (state.busy) {
      return;
    }
    state.busy = true;
    state.paused = true;
    element.dataset.paused = "true";
    window.clearTimeout(state.timer);
    submitButton.disabled = true;
    setFormError("");
    setStatus("saving");
    try {
      const visit = await dealerVisitsResource.checkIn(showroomId, code);
      if (state.disposed) {
        return;
      }
      showResult(visit ?? {});
      navigator.vibrate?.(visit?.already_visited ? [60, 60, 60] : 90);
      if (visit && !visit.already_visited) {
        onCheckedIn?.(visit);
      }
    } catch (error) {
      if (!state.disposed) {
        showFailure(apiErrorMessage(error, "Kode tidak bisa dicatat. Coba lagi."));
      }
    } finally {
      state.busy = false;
      submitButton.disabled = false;
    }
  }

  function showResult(visit) {
    const already = Boolean(visit.already_visited);
    const card = document.createElement("div");
    card.className = `slrvs-card ${already ? "slrvs-card--again" : "slrvs-card--ok"}`;
    const head = document.createElement("div");
    head.className = "slrvs-card__head";
    head.append(
      createIcon(already ? "clock" : "circleCheck", { className: "slrvs-card__icon" }),
      textNode("p", "slrvs-card__title", already ? "Sudah tercatat datang" : "Pelanggan tercatat datang"),
    );
    const facts = document.createElement("dl");
    facts.className = "slrvs-card__facts";
    [
      ["Pelanggan", visit.customer_name || "-"],
      ["Mobil", visit.car_label || "-"],
      ["Jadwal", visitTimeLabel(visit.scheduled_at) || "-"],
      ["Datang", visitTimeLabel(visit.visited_at) || "-"],
      ["Marketing", visit.affiliate_name || "Tanpa Marketing"],
    ].forEach(([name, value]) => {
      const item = document.createElement("div");
      item.append(textNode("dt", "", name), textNode("dd", "", value));
      facts.append(item);
    });
    card.append(head, facts);
    if (visit.marketing_notified) {
      card.append(textNode("p", "slrvs-card__note", `${visit.affiliate_name || "Marketing"} sudah diberi tahu.`));
    }
    card.append(againButton());
    result.replaceChildren(card);
    result.hidden = false;
    status.textContent = "";
    status.dataset.state = "done";
    input.value = "";
  }

  function showFailure(message) {
    const card = document.createElement("div");
    card.className = "slrvs-card slrvs-card--bad";
    const head = document.createElement("div");
    head.className = "slrvs-card__head";
    head.append(createIcon("circleXmark", { className: "slrvs-card__icon" }), textNode("p", "slrvs-card__title", message));
    card.append(head, againButton());
    result.replaceChildren(card);
    result.hidden = false;
    status.textContent = "";
    status.dataset.state = "done";
  }

  function againButton() {
    const button = Button({ id: `${idPrefix}_again_button`, label: "Scan lagi", variant: "netral", onClick: () => resume() });
    button.classList.add("slrvs-again");
    return button;
  }

  function resume() {
    result.hidden = true;
    result.replaceChildren();
    state.paused = false;
    delete element.dataset.paused;
    if (state.camera) {
      setStatus("scanning");
      loop();
    } else {
      setStatus(state.idle);
      input.focus();
    }
  }

  function stopCamera() {
    window.clearTimeout(state.timer);
    window.clearTimeout(state.wrongTimer);
    state.stream?.getTracks().forEach((track) => track.stop());
    state.stream = null;
    state.detector = null;
    state.camera = false;
    video.srcObject = null;
    camera.hidden = true;
  }

  function dispose() {
    state.disposed = true;
    stopCamera();
  }

  return { element, start, dispose };
}

function textNode(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  node.textContent = text;
  return node;
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrvs { display: grid; gap: 14px; }
    .slrvs-cam {
      position: relative;
      width: min(100%, 360px);
      aspect-ratio: 1 / 1;
      justify-self: center;
      overflow: hidden;
      border-radius: 18px;
      background: #0b1215;
    }
    .slrvs-cam[hidden] { display: none; }
    .slrvs-cam video { width: 100%; height: 100%; object-fit: cover; }
    .slrvs-frame { position: absolute; inset: 16%; border-radius: 16px; box-shadow: 0 0 0 999px rgba(0, 0, 0, 0.35); pointer-events: none; }
    .slrvs-corner { position: absolute; width: 26px; height: 26px; border: 0 solid #ffffff; }
    .slrvs-corner--tl { top: 0; left: 0; border-top-width: 4px; border-left-width: 4px; border-top-left-radius: 14px; }
    .slrvs-corner--tr { top: 0; right: 0; border-top-width: 4px; border-right-width: 4px; border-top-right-radius: 14px; }
    .slrvs-corner--bl { bottom: 0; left: 0; border-bottom-width: 4px; border-left-width: 4px; border-bottom-left-radius: 14px; }
    .slrvs-corner--br { bottom: 0; right: 0; border-bottom-width: 4px; border-right-width: 4px; border-bottom-right-radius: 14px; }
    .slrvs-frame i { position: absolute; left: 8%; right: 8%; top: 10%; height: 2px; border-radius: 2px; background: #3ddc84; box-shadow: 0 0 12px #3ddc84; animation: slrvsLine 1.8s ease-in-out infinite alternate; }
    @keyframes slrvsLine { from { top: 10%; } to { top: 88%; } }
    .slrvs-status { margin: 0; font-size: 13px; font-weight: 600; line-height: 1.5; text-align: center; color: #374151; }
    .slrvs-status[data-state="unsupported"], .slrvs-status[data-state="denied"], .slrvs-status[data-state="failed"] {
      padding: 10px 12px; border-radius: 12px; background: #f3f6f9; text-align: left; color: #374151;
    }
    .slrvs-status[data-state="wrong"] { color: #b45309; }
    .slrvs-status:empty { display: none; }
    .slrvs-form { display: grid; gap: 6px; }
    .slrvs-row { display: flex; gap: 8px; }
    .slrvs-input { flex: 1; min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 16px; letter-spacing: 0.12em; }
    .slrvs-input::placeholder { letter-spacing: 0.08em; }
    .slrvs-submit { flex: none; }
    .slrvs[data-paused] .slrvs-frame i { display: none; }
    .slrvs-form-error { margin: 0; font-size: 12px; font-weight: 600; color: var(--pb-danger, #dc2626); }
    .slrvs-result[hidden] { display: none; }
    .slrvs-card { display: grid; gap: 10px; padding: 14px; border-radius: 16px; border: 1px solid; }
    .slrvs-card--ok { border-color: #bfe8cc; background: #f0fbf3; }
    .slrvs-card--again { border-color: #fde3a7; background: #fffaeb; }
    .slrvs-card--bad { border-color: #f6c7c7; background: #fff4f4; }
    .slrvs-card__head { display: flex; align-items: center; gap: 10px; }
    .slrvs-card__icon { font-size: 22px; }
    .slrvs-card--ok .slrvs-card__icon { color: #15803d; }
    .slrvs-card--again .slrvs-card__icon { color: #b45309; }
    .slrvs-card--bad .slrvs-card__icon { color: #dc2626; }
    .slrvs-card__title { margin: 0; font-size: 14px; font-weight: 800; line-height: 1.4; color: #111827; }
    .slrvs-card__facts { display: grid; gap: 5px; margin: 0; }
    .slrvs-card__facts div { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 8px; font-size: 13px; line-height: 1.45; }
    .slrvs-card__facts dt { color: #6b7280; }
    .slrvs-card__facts dd { margin: 0; font-weight: 700; color: #111827; overflow-wrap: anywhere; }
    .slrvs-card__note { margin: 0; font-size: 12.5px; font-weight: 600; color: #15803d; }
    .slrvs-again { justify-self: start; }
    @media (prefers-reduced-motion: reduce) { .slrvs-frame i { animation: none; top: 50%; } }
  `;
  document.head.append(style);
}
