import { createIcon } from "../../../theme/iconRegistry.js";
import { openModal } from "../../../ui/primitives/modal.js";
import { qrCodeSvg, qrGlyph } from "../../../ui/primitives/qrCodeSvg.js";
import { normalizeHeaderColor } from "../../../theme/showroomHeaderColor.js";
import { CAR_PHOTO_SMALL, carPhotoUrl } from "../../../ui/primitives/carPhotoUrl.js";
import { localDateValue, splitVisitTime, visitTimeLabel, visitTimeMs } from "../../../utils/dealerVisitTime.js";

const STYLE_ID = "pb-buyer-visit-schedule-style";
const MODAL_KEY = "buyer-visit-qr";
const DEFAULT_ACCENT = "#1f5b60";

/** "ACDFGHJK" -> "ACDF-GHJK" (kode cadangan yang diketik showroom). */
export function formatCheckInCode(code) {
  const value = String(code ?? "").trim().toUpperCase();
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
 * Jadwal Visit di Beranda buyer (di atas Mobil Favoritmu): satu kartu per
 * jadwal aktif, terdekat dulu. Ketuk kartunya untuk membuka QR check-in.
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
  const card = document.createElement("button");
  card.type = "button";
  card.id = `byrm_visit_card_${visit.id}`;
  card.className = "byrv-card";
  card.setAttribute("aria-label", `Buka QR Visit ${visit.car_label || "Dealer"}`);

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
  when.append(createIcon("calendar", { className: "byrv-when-icon" }), document.createTextNode(visitTimeLabel(visit.scheduled_at)));
  text.append(name, when);
  const chip = visitDayChip(visit.scheduled_at);
  if (chip) {
    const badge = document.createElement("span");
    badge.className = `byrv-chip byrv-chip--${chip.tone}`;
    badge.textContent = chip.label;
    text.append(badge);
  }

  const qr = document.createElement("span");
  qr.className = "byrv-qr-tile";
  qr.append(qrGlyph({ size: 22 }));

  card.append(thumb, text, qr);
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
  openModal(body, {
    key: MODAL_KEY,
    title: "QR Visit Dealer",
    size: "md",
    footer: null,
    panelId: "byrm_visit_qr_modal",
  });
}

function ensureStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .byrv-list { display: grid; gap: 10px; }
    .byrv-card {
      display: grid;
      grid-template-columns: 58px minmax(0, 1fr) 44px;
      align-items: center;
      gap: 12px;
      width: 100%;
      margin: 0;
      padding: 10px 12px 10px 10px;
      border: 0;
      border-left: 4px solid var(--byrv-accent, ${DEFAULT_ACCENT});
      border-radius: 14px;
      background: #ffffff;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.05);
      font: inherit;
      text-align: left;
      color: #111111;
      cursor: pointer;
      transition: transform 140ms ease, box-shadow 140ms ease;
    }
    .byrv-card:active { transform: scale(0.985); }
    .byrv-card:focus-visible { outline: 2px solid var(--byrv-accent, ${DEFAULT_ACCENT}); outline-offset: 2px; }
    .byrv-thumb {
      display: grid;
      place-items: center;
      width: 58px;
      height: 46px;
      overflow: hidden;
      border-radius: 10px;
      background: #e9edf2;
      color: #9aa5b1;
    }
    .byrv-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .byrv-thumb-icon { font-size: 18px; }
    .byrv-text { display: grid; gap: 3px; min-width: 0; justify-items: start; }
    .byrv-name { max-width: 100%; overflow: hidden; font-size: 12.5px; font-weight: 700; line-height: 1.3; white-space: nowrap; text-overflow: ellipsis; }
    .byrv-when { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; line-height: 1.35; color: #555555; }
    .byrv-when-icon { font-size: 10px; color: var(--byrv-accent, ${DEFAULT_ACCENT}); }
    .byrv-chip { margin-top: 1px; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; line-height: 1.4; }
    .byrv-chip--today { background: #e7f6ec; color: #0f6b2a; }
    .byrv-chip--soon { background: #e8f1fd; color: #1b5fae; }
    .byrv-chip--late { background: #fff3dc; color: #8a5200; }
    .byrv-qr-tile {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--byrv-accent, ${DEFAULT_ACCENT});
      color: #ffffff;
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
  `;
  document.head.append(style);
}
