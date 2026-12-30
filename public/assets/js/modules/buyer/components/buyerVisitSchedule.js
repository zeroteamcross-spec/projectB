import { createIcon } from "../../../theme/iconRegistry.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { appStore } from "../../../state/store.js";
import { dealerVisitsResource } from "../../../resources/dealerVisitsResource.js";
import { qrCodeSvg, qrGlyph } from "../../../ui/primitives/qrCodeSvg.js";
import { headerColorGradient, headerColorText, headerColorTone, normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";
import { CAR_PHOTO_SMALL, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { localDateValue, splitVisitTime, visitTimeLabel, visitTimeMs } from "../../../utils/dealerVisitTime.js";

const STYLE_ID = "pb-buyer-visit-schedule-style";
const MODAL_KEY = "buyer-visit-qr";
const VISITS_PATH = "working.buyerDashboard.dealerVisits.data.visits";
/** Popup QR menanyakan status jadwal tiap 4 detik selama terbuka dan layar aktif. */
const STATUS_POLL_MS = 4000;
/** Lama tanda "Kehadiran tercatat" tampil sebelum popup tertutup sendiri. */
const CLOSE_AFTER_MS = 1800;
const DEFAULT_ACCENT = "#1f5b60";

/** "12345678" -> "1234-5678" (kode cadangan yang diketik showroom). */
export function formatCheckInCode(code) {
  const value = String(code ?? "").trim();
  return value.length === 8 ? `${value.slice(0, 4)}-${value.slice(4)}` : value;
}

/** Label singkat jadwal: Hari ini / Besok / Terlewat (jamnya sudah lewat). */
export function visitDayChip(scheduledAt, now = new Date()) {
  const { date } = splitVisitTime(scheduledAt);
  if (!date) {
    return null;
  }
  const time = visitTimeMs(scheduledAt);
  if (Number.isFinite(time) && time < now.getTime()) {
    return { label: "Terlewat", tone: "late" };
  }
  if (date === localDateValue(now)) {
    return { label: "Hari ini", tone: "today" };
  }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  return date === localDateValue(tomorrow) ? { label: "Besok", tone: "soon" } : null;
}

/**
 * Jadwal Visit di Beranda buyer (di atas Mobil Favoritmu): satu kartu tiket
 * per jadwal aktif, terdekat dulu, berwarna showroom (gradasi header, tulisan
 * gelap bila warnanya terang). Ketuk kartunya untuk membuka QR check-in.
 */
export function BuyerVisitSchedule({ visits = [], showroom = null } = {}) {
  ensureStyles();
  const list = (Array.isArray(visits) ? visits : []).filter((visit) => visit?.check_in_code);
  if (!list.length) {
    return null;
  }
  const accent = normalizeHeaderColor(showroom?.headerColor) || DEFAULT_ACCENT;

  const section = document.createElement("section");
  section.id = "byrm_visit_section";
  section.className = "byrm-section";
  section.style.setProperty("--byrv-accent", accent);
  section.style.setProperty("--byrv-bg", headerColorGradient(accent, "135deg"));
  section.style.setProperty("--byrv-fg", headerColorText(accent));
  // Ikon QR di kotak putih: warna showroom, kecuali warnanya terlalu terang.
  const lightTone = headerColorTone(accent) === "light";
  section.style.setProperty("--byrv-ink", lightTone ? "#111111" : accent);
  // Bingkai gelap + cahaya putih yang mengitari kartu (kontras di warna apa pun).
  section.style.setProperty("--byrv-edge", `color-mix(in srgb, ${accent} ${lightTone ? 55 : 62}%, #000000)`);
  const head = document.createElement("div");
  head.className = "byrm-section__head";
  const title = document.createElement("h2");
  title.className = "byrm-section__title";
  title.textContent = "Jadwal Visit";
  head.append(title);

  const items = document.createElement("div");
  items.id = "byrm_visit_list";
  items.className = "byrv-list";
  list.forEach((visit) => items.append(visitCard(visit, accent)));
  section.append(head, items);
  return section;
}

function visitCard(visit, accent) {
  const chip = visitDayChip(visit.scheduled_at);
  const card = document.createElement("button");
  card.type = "button";
  card.id = `byrm_visit_card_${visit.id}`;
  card.className = `byrv-card${chip ? ` byrv-card--${chip.tone}` : ""}`;
  card.setAttribute("aria-label", `Buka QR Visit ${visit.car_label || "Dealer"}`);

  const top = document.createElement("span");
  top.className = "byrv-top";
  const kicker = document.createElement("span");
  kicker.className = "byrv-kicker";
  kicker.append(createIcon("showroom", { className: "byrv-kicker-icon" }), document.createTextNode("Kunjungan Showroom"));
  top.append(kicker);
  if (chip) {
    const badge = document.createElement("span");
    badge.className = `byrv-chip byrv-chip--${chip.tone}`;
    const dot = document.createElement("i");
    dot.className = "byrv-chip-dot";
    dot.setAttribute("aria-hidden", "true");
    badge.append(dot, document.createTextNode(chip.label));
    top.append(badge);
  }

  const thumb = document.createElement("span");
  thumb.className = "byrv-thumb";
  const photo = visit.car_image_url ? carPhotoUrl(visit.car_image_url, CAR_PHOTO_SMALL) : "";
  if (photo) {
    const img = document.createElement("img");
    img.src = photo;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    thumb.append(img);
  } else {
    thumb.append(createIcon("car", { className: "byrv-thumb-icon" }));
  }

  const text = document.createElement("span");
  text.className = "byrv-text";
  const name = document.createElement("span");
  name.className = "byrv-name";
  name.textContent = visit.car_label || "Visit Dealer";
  const when = document.createElement("span");
  when.className = "byrv-when";
  // "Rabu, 30 Des 2026 pukul 16.34" -> tanggal satu baris, jam di bawahnya (lebih tebal).
  const [dateText, timeText = ""] = visitTimeLabel(visit.scheduled_at).split(" pukul ");
  when.append(createIcon("calendar", { className: "byrv-when-icon" }), document.createTextNode(dateText));
  text.append(name, when);
  if (timeText) {
    const time = document.createElement("span");
    time.className = "byrv-time";
    time.append(createIcon("clock", { className: "byrv-when-icon" }), document.createTextNode(`pukul ${timeText}`));
    text.append(time);
  }

  const qr = document.createElement("span");
  qr.className = "byrv-qr-tile";
  qr.append(qrGlyph({ size: 28 }));

  const main = document.createElement("span");
  main.className = "byrv-main";
  main.append(thumb, text, qr);

  const foot = document.createElement("span");
  foot.className = "byrv-foot";
  const hint = document.createElement("span");
  hint.textContent = "Ketuk untuk tampilkan QR";
  foot.append(hint, createIcon("chevronRight", { className: "byrv-foot-icon" }));

  // Kartu luar = bingkai (cahaya berputar di belakang); isi di kartu dalam.
  const inner = document.createElement("span");
  inner.className = "byrv-inner";
  inner.append(top, main, foot);
  card.append(inner);
  card.addEventListener("click", () => openVisitQrDialog(visit, accent));
  return card;
}

/** Popup QR check-in (tutup lewat tombol X, bukan Esc). */
export function openVisitQrDialog(visit, accent = DEFAULT_ACCENT) {
  ensureStyles();
  const body = document.createElement("div");
  body.id = "byrm_visit_qr";
  body.className = "byrv-dialog";
  body.style.setProperty("--byrv-accent", accent);

  const frame = document.createElement("div");
  frame.className = "byrv-dialog__qr";
  frame.append(qrCodeSvg(visit.check_in_code, { size: 232, dark: "#0b1f22", label: "QR Visit Dealer" }));

  const code = document.createElement("p");
  code.id = "byrm_visit_qr_code";
  code.className = "byrv-dialog__code";
  code.textContent = formatCheckInCode(visit.check_in_code);

  const facts = document.createElement("dl");
  facts.className = "byrv-dialog__facts";
  [
    ["Mobil", visit.car_label || "-"],
    ["Jadwal", visitTimeLabel(visit.scheduled_at) || "-"],
    ["Showroom", visit.showroom_name || "-"],
  ].forEach(([label, value]) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    row.append(dt, dd);
    facts.append(row);
  });

  const hint = document.createElement("p");
  hint.className = "byrv-dialog__hint";
  hint.textContent = "Tunjukkan QR ini ke petugas showroom saat tiba.";

  body.append(frame, code, facts, hint);
  // Begitu showroom mencatat hadir (scan QR / kode), popup tertutup sendiri
  // dan kartunya hilang dari Beranda.
  const watcher = watchVisitStatus(visit.id, (status) => {
    removeVisitCard(visit.id);
    if (status !== "visited") {
      closeOwnModal();
      return;
    }
    showCheckedIn(body, visit);
    navigator.vibrate?.(90);
    window.setTimeout(closeOwnModal, CLOSE_AFTER_MS);
  });
  openModal(body, {
    key: MODAL_KEY,
    title: "QR Visit Dealer",
    size: "md",
    footer: null,
    panelId: "byrm_visit_qr_modal",
    onClose: () => watcher.stop(),
  });
  watcher.start();
}

/**
 * Tanya status jadwal berkala. Berhenti saat popup ditutup; saat layar/tab
 * tidak aktif tidak bertanya, lalu langsung bertanya lagi begitu aktif.
 * onDone(status): visited / no_show / cancelled, atau "gone" (sudah dihapus).
 */
function watchVisitStatus(visitId, onDone) {
  let timer = 0;
  let stopped = false;
  let busy = false;
  const schedule = () => {
    window.clearTimeout(timer);
    if (!stopped) {
      timer = window.setTimeout(tick, STATUS_POLL_MS);
    }
  };
  const finish = (status) => {
    stop();
    onDone(status);
  };
  async function tick() {
    if (stopped || busy || document.visibilityState === "hidden") {
      return;
    }
    busy = true;
    try {
      const visit = await dealerVisitsResource.buyerStatus(visitId);
      const status = String(visit?.visit_status ?? "");
      if (!stopped && status && status !== "scheduled") {
        finish(status);
        return;
      }
    } catch (error) {
      if (!stopped && Number(error?.status) === 404) {
        finish("gone");
        return;
      }
    } finally {
      busy = false;
    }
    schedule();
  }
  const onVisibility = () => {
    if (!stopped && document.visibilityState === "visible") {
      window.clearTimeout(timer);
      tick();
    }
  };
  function stop() {
    stopped = true;
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
  }
  return {
    start() {
      document.addEventListener("visibilitychange", onVisibility);
      schedule();
    },
    stop,
  };
}

function removeVisitCard(visitId) {
  const visits = appStore.get(VISITS_PATH, null);
  if (Array.isArray(visits)) {
    appStore.patchState(VISITS_PATH, visits.filter((item) => Number(item?.id) !== Number(visitId)), "buyer-dashboard:visit-checked-in");
  }
}

function closeOwnModal() {
  if (appStore.get("ui.modal", null)?.key === MODAL_KEY) {
    closeModal({ notify: false });
  }
}

function showCheckedIn(body, visit) {
  const done = document.createElement("div");
  done.id = "byrm_visit_qr_done";
  done.className = "byrv-done";
  const badge = document.createElement("span");
  badge.className = "byrv-done__badge";
  badge.append(createIcon("circleCheck", { className: "byrv-done__icon" }));
  const title = document.createElement("p");
  title.className = "byrv-done__title";
  title.textContent = "Kehadiran tercatat";
  done.append(badge, title);
  if (visit.showroom_name) {
    const text = document.createElement("p");
    text.className = "byrv-done__text";
    text.textContent = `Selamat datang di ${visit.showroom_name}.`;
    done.append(text);
  }
  body.replaceChildren(done);
}

function ensureStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .byrv-list { display: grid; gap: 12px; }
    .byrv-card {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      display: block;
      width: 100%;
      margin: 0;
      padding: 3px;
      border: 0;
      border-radius: 19px;
      background: var(--byrv-edge, var(--byrv-accent, ${DEFAULT_ACCENT}));
      box-shadow: 0 12px 26px -14px color-mix(in srgb, var(--byrv-accent, ${DEFAULT_ACCENT}) 85%, #000000), 0 2px 6px rgba(16, 24, 40, 0.08);
      font: inherit;
      text-align: left;
      color: var(--byrv-fg, #ffffff);
      cursor: pointer;
      transition: transform 140ms ease;
    }
    /* Cahaya yang berjalan mengitari tepi kartu: kotak conic besar di
       belakang kartu dalam, diputar (transform saja, ringan). */
    .byrv-card::before {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      z-index: 0;
      width: 170%;
      aspect-ratio: 1 / 1;
      /* Dua cahaya berseberangan, masing-masing dengan ekor memudar. */
      background: conic-gradient(
        from 0deg,
        transparent 0deg 100deg,
        rgba(255, 255, 255, 0.35) 140deg,
        #ffffff 172deg,
        transparent 180deg 280deg,
        rgba(255, 255, 255, 0.35) 320deg,
        #ffffff 352deg,
        transparent 360deg
      );
      transform: translate(-50%, -50%) rotate(0deg);
      animation: byrvOrbit 4s linear infinite;
      pointer-events: none;
    }
    @keyframes byrvOrbit { to { transform: translate(-50%, -50%) rotate(360deg); } }
    .byrv-inner {
      position: relative;
      z-index: 1;
      isolation: isolate;
      overflow: hidden;
      display: grid;
      gap: 10px;
      padding: 10px 12px 9px;
      border-radius: 16px;
      background: var(--byrv-bg, var(--byrv-accent, ${DEFAULT_ACCENT}));
    }
    /* Lingkaran samar di pojok, seperti kartu Info Showroom. */
    .byrv-inner::before {
      content: "";
      position: absolute;
      top: -54px;
      right: -38px;
      z-index: -1;
      width: 150px;
      height: 150px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--byrv-fg, #ffffff) 10%, transparent);
    }
    /* Kilau yang lewat sesekali: hanya transform, ringan. */
    .byrv-inner::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(105deg, transparent 38%, rgba(255, 255, 255, 0.22) 50%, transparent 62%);
      transform: translateX(-130%);
      animation: byrvShine 5.2s ease-in-out 0.8s infinite;
      pointer-events: none;
    }
    @keyframes byrvShine { 0% { transform: translateX(-130%); } 30%, 100% { transform: translateX(130%); } }
    .byrv-card:active { transform: scale(0.985); }
    .byrv-card:focus-visible { outline: 3px solid var(--byrv-accent, ${DEFAULT_ACCENT}); outline-offset: 3px; }
    .byrv-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 22px; }
    .byrv-kicker { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; opacity: 0.92; }
    .byrv-kicker-icon { font-size: 11px; }
    .byrv-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      background: #ffffff;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
      font-size: 11px;
      font-weight: 800;
      line-height: 1.35;
    }
    .byrv-chip-dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; }
    .byrv-chip--today { color: #0f7a30; }
    .byrv-chip--today .byrv-chip-dot { animation: byrvDot 1.6s ease-out infinite; }
    @keyframes byrvDot { 0% { box-shadow: 0 0 0 0 rgba(15, 122, 48, 0.55); } 100% { box-shadow: 0 0 0 7px rgba(15, 122, 48, 0); } }
    .byrv-chip--soon { color: #1b5fae; }
    .byrv-chip--late { background: #fff3dc; color: #8a5200; }
    .byrv-main { display: grid; grid-template-columns: 74px minmax(0, 1fr) 58px; align-items: center; gap: 12px; }
    .byrv-thumb {
      display: grid;
      place-items: center;
      width: 74px;
      height: 56px;
      overflow: hidden;
      border-radius: 12px;
      background: color-mix(in srgb, var(--byrv-fg, #ffffff) 16%, transparent);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--byrv-fg, #ffffff) 32%, transparent);
      color: var(--byrv-fg, #ffffff);
    }
    .byrv-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .byrv-thumb-icon { font-size: 20px; opacity: 0.85; }
    .byrv-text { display: grid; gap: 4px; min-width: 0; justify-items: start; }
    .byrv-name { max-width: 100%; overflow: hidden; font-size: 15px; font-weight: 800; line-height: 1.25; white-space: nowrap; text-overflow: ellipsis; }
    .byrv-when, .byrv-time { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; white-space: nowrap; }
    .byrv-when { font-size: 12px; font-weight: 600; line-height: 1.35; opacity: 0.92; }
    .byrv-time { font-size: 13.5px; font-weight: 800; line-height: 1.3; }
    .byrv-when-icon { width: 12px; font-size: 11px; text-align: center; }
    .byrv-qr-tile {
      display: grid;
      place-items: center;
      width: 58px;
      height: 58px;
      border-radius: 16px;
      background: #ffffff;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
      color: var(--byrv-ink, var(--byrv-accent, ${DEFAULT_ACCENT}));
    }
    .byrv-card--today .byrv-qr-tile { animation: byrvPulse 2.2s ease-out infinite; }
    @keyframes byrvPulse {
      0% { box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2), 0 0 0 0 rgba(255, 255, 255, 0.7); }
      100% { box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2), 0 0 0 12px rgba(255, 255, 255, 0); }
    }
    .byrv-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 9px;
      border-top: 1.5px dashed color-mix(in srgb, var(--byrv-fg, #ffffff) 38%, transparent);
      font-size: 12px;
      font-weight: 700;
    }
    .byrv-foot-icon { font-size: 11px; }
    @media (prefers-reduced-motion: reduce) {
      .byrv-card::before, .byrv-inner::after, .byrv-chip--today .byrv-chip-dot, .byrv-card--today .byrv-qr-tile { animation: none; }
      .byrv-card::before, .byrv-inner::after { display: none; }
    }

    .byrv-dialog { display: grid; justify-items: center; gap: 12px; padding-bottom: 4px; }
    .byrv-dialog__qr {
      padding: 10px;
      border: 1px solid #e3e7ec;
      border-radius: 18px;
      background: #ffffff;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
      line-height: 0;
    }
    .byrv-dialog__qr svg { display: block; width: min(232px, 64vw); height: auto; }
    .byrv-dialog__code {
      margin: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #111111;
    }
    .byrv-dialog__facts { display: grid; gap: 6px; width: 100%; margin: 0; padding: 12px 14px; border-radius: 12px; background: #f4f6f8; }
    .byrv-dialog__facts div { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 8px; font-size: 12px; line-height: 1.4; }
    .byrv-dialog__facts dt { color: #6b6b6b; }
    .byrv-dialog__facts dd { margin: 0; font-weight: 700; color: #111111; }
    .byrv-dialog__hint { margin: 0; font-size: 11.5px; text-align: center; color: #555555; }
    .byrv-done { display: grid; justify-items: center; gap: 8px; width: 100%; padding: 28px 0 22px; text-align: center; }
    .byrv-done__badge {
      display: grid;
      place-items: center;
      width: 84px;
      height: 84px;
      border-radius: 999px;
      background: #e7f6ec;
      color: #16a34a;
      animation: byrvDonePop 420ms cubic-bezier(0.2, 0.9, 0.3, 1.4) both;
    }
    .byrv-done__icon { font-size: 46px; }
    .byrv-done__title { margin: 6px 0 0; font-size: 18px; font-weight: 800; color: #111111; }
    .byrv-done__text { margin: 0; font-size: 13px; color: #555555; }
    @keyframes byrvDonePop { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .byrv-done__badge { animation: none; } }
  `;
  document.head.append(style);
}
