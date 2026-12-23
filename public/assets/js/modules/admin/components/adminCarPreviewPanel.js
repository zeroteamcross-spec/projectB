import { createIcon } from "../../../theme/iconRegistry.js";
import { parseServerDateTime } from "../../../utils/subscriptionPaymentState.js";
import { adminCarStatusPills, adminCarTitle } from "./adminCarsList.js";
import { AdminCard, AdminCardHead, AdminPage, adminAction, adminActions, adminInitials } from "./adminUi.js";

const STYLE_ID = "adcp-style";

/**
 * Panel kiri pratinjau mobil di Admin (/admin/cars/:id/preview). Bingkai HP di
 * sebelahnya sudah menampilkan foto, harga, dan spesifikasi seperti dilihat
 * pembeli, jadi panel ini hanya berisi hal yang tidak dilihat pembeli:
 * status, showroom, plat nomor, tanggal, dan jalan pintas ke Foto/Inspeksi.
 */
export function AdminCarPreviewPanel({ car, images = [], context }) {
  ensureStyle();
  const go = (path) => context?.router?.navigate(path);
  const carId = encodeURIComponent(car?.id ?? "");
  const page = AdminPage({ id: "adcp_panel_section", ds: "admin.cars.preview", className: "adcp" });

  const back = adminAction({ id: "adcp_back_button", label: "Katalog Mobil", icon: "arrowLeft", variant: "netral", onClick: () => go("/admin/cars") });
  back.type = "button";
  back.classList.add("adcp-back");

  const card = AdminCard({ id: "adcp_summary_section" });
  card.append(AdminCardHead({ title: "Pratinjau mobil", icon: "eye" }));

  const body = document.createElement("div");
  body.className = "adcp-body";

  const title = document.createElement("h1");
  title.id = "adcp_car_title";
  title.className = "adcp-title";
  title.textContent = adminCarTitle(car);

  const pills = adminCarStatusPills(car);
  pills.id = "adcp_status_section";

  const visible = car?.listing_status === "published";
  const note = document.createElement("p");
  note.id = "adcp_visibility_note";
  note.className = `adcp-note ${visible ? "is-ok" : "is-off"}`;
  const noteIcon = document.createElement("span");
  noteIcon.className = "adcp-note-icon";
  noteIcon.append(createIcon(visible ? "eye" : "lock"));
  const noteText = document.createElement("span");
  noteText.textContent = visible
    ? "Sudah terlihat oleh pembeli."
    : "Belum terlihat oleh pembeli. Mobil tampil setelah statusnya Tersedia.";
  note.append(noteIcon, noteText);

  const facts = document.createElement("dl");
  facts.id = "adcp_facts_section";
  facts.className = "adcp-facts";
  [
    ["file", "Plat nomor", car?.license_plate_number || "-"],
    ["image", "Jumlah foto", String(Array.isArray(images) ? images.length : 0)],
    ["calendar", "Tayang sejak", car?.published_at ? dateOnly(car.published_at) : "Belum pernah tayang"],
    ["history", "Diperbarui", dateOnly(car?.updated_at)],
  ].forEach(([icon, label, value]) => facts.append(fact(icon, label, value)));

  const shortcuts = adminActions([
    adminAction({ id: "adcp_images_button", label: "Foto", icon: "image", variant: "netral", onClick: () => go(`/admin/cars/${carId}/images`) }),
    adminAction({ id: "adcp_inspection_button", label: "Inspeksi", icon: "clipboard", variant: "netral", onClick: () => go(`/admin/cars/${carId}/inspection`) }),
  ]);
  shortcuts.classList.add("adcp-actions");

  const hint = document.createElement("p");
  hint.className = "adcp-hint";
  hint.textContent = "Tombol di layar HP hanya contoh dan tidak mengirim apa pun.";

  body.append(showroomBadge(car), title, pills, note, facts, shortcuts, hint);
  card.append(body);
  page.append(back, card);
  return page;
}

function showroomBadge(car) {
  const wrap = document.createElement("p");
  wrap.className = "adcp-showroom";
  const mark = document.createElement("span");
  mark.className = "adcp-showroom-mark";
  mark.textContent = adminInitials(car?.showroom_name || "S");
  const name = document.createElement("span");
  name.textContent = car?.showroom_name || (car?.showroom_id ? `Showroom #${car.showroom_id}` : "Showroom");
  wrap.append(mark, name);
  return wrap;
}

function fact(icon, label, value) {
  const item = document.createElement("div");
  item.className = "adcp-fact";
  const badge = document.createElement("span");
  badge.className = "adcp-fact-icon";
  badge.append(createIcon(icon));
  const copy = document.createElement("div");
  copy.className = "adcp-fact-copy";
  const term = document.createElement("dt");
  term.textContent = label;
  const detail = document.createElement("dd");
  detail.textContent = value;
  copy.append(term, detail);
  item.append(badge, copy);
  return item;
}

function dateOnly(value) {
  const date = parseServerDateTime(value);
  return date ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date) : "-";
}

function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
  .adcp { gap: 0.875rem; }
  .adcp .adcp-back { justify-self: start; min-height: 2.5rem; padding: 0 1rem; font-size: 0.8125rem; }
  .adcp-body { display: grid; gap: 0.875rem; padding: 0 1.25rem 1.25rem; }
  .adcp-showroom { display: flex; align-items: center; gap: 0.5rem; margin: 0; font-size: 0.8125rem; font-weight: 600; color: var(--adu-muted); }
  .adcp-showroom-mark {
    display: inline-grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: 0.625rem;
    background: color-mix(in srgb, var(--adu-c) 12%, #ffffff); color: var(--adu-c); font-size: 0.6875rem; font-weight: 800;
  }
  .adcp-title { margin: -0.25rem 0 0; font-size: 1.375rem; line-height: 1.25; font-weight: 800; letter-spacing: -0.01em; color: var(--adu-text); }
  .adcp-note { display: flex; align-items: center; gap: 0.625rem; margin: 0; padding: 0.75rem 0.875rem; border-radius: 0.875rem; font-size: 0.8125rem; line-height: 1.45; font-weight: 600; }
  .adcp-note.is-ok { background: #ecfdf3; color: #067647; }
  .adcp-note.is-off { background: #fef3f2; color: #b42318; }
  .adcp-note-icon { display: inline-grid; place-items: center; flex: none; width: 1.75rem; height: 1.75rem; border-radius: 999px; background: #ffffff; font-size: 0.75rem; }
  .adcp-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.5rem; margin: 0; }
  .adcp-fact { display: flex; align-items: center; gap: 0.625rem; min-width: 0; padding: 0.625rem 0.75rem; border: 1px solid var(--adu-line); border-radius: 0.875rem; background: #ffffff; }
  .adcp-fact-icon {
    display: inline-grid; place-items: center; flex: none; width: 2rem; height: 2rem; border-radius: 0.625rem;
    background: color-mix(in srgb, var(--adu-c) 10%, #ffffff); color: var(--adu-c); font-size: 0.75rem;
  }
  .adcp-fact-copy { min-width: 0; }
  .adcp-fact dt { margin: 0; font-size: 0.6875rem; color: var(--adu-muted); }
  .adcp-fact dd { margin: 0.125rem 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.8125rem; font-weight: 700; color: var(--adu-text); }
  .adcp .adcp-actions > .adu-btn { flex: 1 1 0; min-height: 2.5rem; font-size: 0.8125rem; }
  .adcp-hint { margin: 0; font-size: 0.75rem; color: var(--adu-muted); }
  `;
  document.head.append(style);
}
