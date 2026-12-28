import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { sellerMenuOutline } from "../../../layout/sidebar.js";
import { Button } from "../../../ui/primitives/button.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { tw } from "../../../ui/theme/tailwindClasses.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import {
  SELLER_MASTER_MENU_KEY,
  SELLER_MENU_LABEL_MAX,
  canHideMenu,
  cleanMenuLabel,
  currentHiddenMenus,
  currentMenuLabels,
  menuLabelScope,
  menuLeader,
  menusFollowing,
  menuTitleNode,
  normalizeHiddenMenus,
  normalizeMenuLabels,
  publishMenuLabels,
} from "../state/sellerMenuLabels.js";

const WORKING_KEY = "sellerMasterMenu";
const STYLE_ID = "slrmm_style";

/**
 * Master Menu (khusus pemilik showroom, keputusan pemilik produk
 * 2026-12-28): memberi nama sendiri untuk menu dan grup di menu samping
 * dasbor showroom ini. Hanya nama; urutan, ikon, dan isi halaman tetap.
 * Nama baru juga dipakai judul halaman menu itu. Setiap showroom (cabang)
 * menyimpan namanya sendiri. Kosong = nama awal dari Master Sidebar.
 * Sejak tugas 077 (2026-12-28) menu juga bisa disembunyikan dari menu
 * samping lewat tombol Tampil (Master Menu sendiri selalu tampil).
 * Aturan simpan di app/Modules/Showrooms/Services/ShowroomMenuLabelService.php.
 */
export function SellerMasterMenuPage() {
  let root = null;
  let currentContext = null;
  let unsubscribe = null;
  const state = {
    showroomId: null,
    hydratedAt: 0,
    saved: {},
    draft: {},
    savedHidden: [],
    draftHidden: new Set(),
    errors: {},
    busy: false,
  };

  const rerender = () => render(root, currentContext, state, actions);

  // Data showroom baru (buka halaman, muat ulang, ganti cabang): nama
  // tersimpan menjadi isian awal. Isian yang sedang diketik untuk showroom
  // yang sama tidak ditimpa.
  const adoptShowroom = () => {
    const showroom = currentShowroom();
    const showroomId = showroom?.id ? Number(showroom.id) : null;
    const hydratedAt = Number(appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0)) || 0;
    if (showroomId === state.showroomId && hydratedAt === state.hydratedAt) {
      return;
    }
    const outline = sellerMenuOutline(appStore);
    const keepDraft = showroomId === state.showroomId && outline && isDirty(outline, state);
    state.showroomId = showroomId;
    state.hydratedAt = hydratedAt;
    state.saved = showroom && showroom.menu_labels !== undefined
      ? normalizeMenuLabels(showroom.menu_labels)
      : currentMenuLabels(appStore);
    state.savedHidden = showroom && showroom.hidden_menus !== undefined
      ? normalizeHiddenMenus(showroom.hidden_menus)
      : currentHiddenMenus(appStore);
    if (!keepDraft) {
      state.draft = { ...state.saved };
      state.draftHidden = new Set(state.savedHidden);
      state.errors = {};
    }
  };

  const save = async (payload, successMessage) => {
    if (!state.showroomId || state.busy) {
      return;
    }
    state.busy = true;
    state.errors = {};
    rerender();
    try {
      const result = await showroomsResource.updateMenuSettings(state.showroomId, payload);
      const saved = normalizeMenuLabels(result.labels);
      const savedHidden = normalizeHiddenMenus(result.hidden);
      state.saved = saved;
      state.draft = { ...saved };
      state.savedHidden = savedHidden;
      state.draftHidden = new Set(savedHidden);
      publishMenuLabels(appStore, menuLabelScope(appStore), saved, savedHidden);
      // Data showroom halaman ini ikut diperbarui, supaya membuka halaman
      // ini lagi tidak sempat menampilkan nama sebelum disimpan.
      const showroom = currentShowroom();
      if (showroom?.id) {
        state.hydratedAt = Date.now();
        appStore.patchState(`working.${WORKING_KEY}.showroom`, {
          data: { ...showroom, menu_labels: saved, hidden_menus: savedHidden },
          hydratedAt: state.hydratedAt,
        }, "seller-master-menu:saved");
      }
      showToast(successMessage, { type: "success" });
    } catch (error) {
      state.errors = fieldErrors(error);
      showToast(errorMessage(error, "Perubahan menu gagal disimpan. Coba lagi."), { type: "error" });
    } finally {
      state.busy = false;
      rerender();
    }
  };

  const actions = {
    goHome: () => currentContext?.router?.navigate("/seller"),
    type(key, value) {
      state.draft[key] = value;
      delete state.errors[key];
      syncFooter(root, state);
    },
    // Menu yang mengikuti menu ini (Master Inspeksi ikut Inspeksi) ikut
    // disembunyikan dan ikut tampil lagi.
    toggleShown(key, shown) {
      const keys = [key, ...menusFollowing(key)];
      keys.forEach((item) => {
        if (shown) {
          state.draftHidden.delete(item);
        } else {
          state.draftHidden.add(item);
        }
      });
      keys.forEach((item) => state.rowPainters?.get(item)?.());
      syncFooter(root, state);
    },
    save() {
      const outline = sellerMenuOutline(appStore);
      if (!outline || !isDirty(outline, state)) {
        return;
      }
      save(payloadFrom(outline, state), "Perubahan menu disimpan.");
    },
    async resetAll() {
      if ((!Object.keys(state.saved).length && !state.savedHidden.length) || state.busy) {
        return;
      }
      const confirmed = await confirmDialog({
        key: "slrmm-reset-confirm",
        title: "Kembalikan semua menu seperti awal?",
        message: "Semua menu dan grup kembali memakai nama awal, dan menu yang disembunyikan tampil lagi.",
        confirmLabel: "Ya, kembalikan",
        cancelLabel: "Batal",
        tone: "danger",
      });
      if (confirmed) {
        save({ labels: {}, hiddenMenus: [] }, "Semua menu kembali seperti awal.");
      }
    },
  };

  return createPageLifecycle({
    mount(context) {
      currentContext = context;
      ensureShowroomPageStyle();
      ensureMasterMenuStyle();
      root = document.createElement("div");
      adoptShowroom();
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      adoptShowroom();
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      // Gambar ulang hanya bila data showroom atau daftar menu berubah,
      // supaya isian yang sedang diketik tidak kehilangan fokus.
      const signatureNow = () => JSON.stringify([
        appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0),
        sellerMenuOutline(appStore),
      ]);
      let lastSignature = signatureNow();
      unsubscribe = appStore.subscribe(() => {
        const signature = signatureNow();
        if (signature !== lastSignature) {
          lastSignature = signature;
          adoptShowroom();
          rerender();
        }
      });
      return () => unsubscribe?.();
    },
    dispose() {
      unsubscribe = null;
    },
  });
}

function currentShowroom() {
  return appStore.get(`working.${WORKING_KEY}.showroom.data`, null);
}

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  const layout = node("div", "slrmm_page", "slrs slrmm");
  layout.append(pageHeader(actions));

  const showroom = currentShowroom();
  const loading = !appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0);
  if (!showroom?.id) {
    layout.append(notice(loading ? "Memuat data showroom..." : "Data showroom belum bisa dimuat. Muat ulang halaman ini."));
    root.replaceChildren(layout);
    return;
  }

  const outline = sellerMenuOutline(appStore);
  if (!outline) {
    layout.append(notice("Memuat daftar menu..."));
    root.replaceChildren(layout);
    return;
  }

  state.rowPainters = new Map();
  state.menuNames = outlineEntries(outline);
  layout.append(menuCard(outline, state, actions, showroom), footer(state, actions, outline));
  root.replaceChildren(layout);
  syncFooter(root, state);
}

function pageHeader(actions) {
  const header = node("header", "slrmm_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrmm_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", actions.goHome);
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", SELLER_MASTER_MENU_KEY, "Master Menu"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", SELLER_MASTER_MENU_KEY, "Master Menu"),
    textNode("p", "slrs-sub", "Beri nama sendiri untuk menu di samping, atau sembunyikan menu yang tidak dipakai. Isi halaman tetap sama."),
  );
  return header;
}

function menuCard(outline, state, actions, showroom) {
  const showroomName = String(showroom?.name ?? "").trim();
  const { card, body } = ShowroomSectionCard({
    id: "slrmm_menu_section",
    icon: "sitemap",
    title: "Daftar menu",
    note: showroomName
      ? `Berlaku untuk showroom ${showroomName}. Ubah nama di isian, atau matikan Tampil untuk menyembunyikan menu, lalu simpan.`
      : "Ubah nama di isian, atau matikan Tampil untuk menyembunyikan menu, lalu simpan.",
  });

  const list = node("div", "slrmm_menu_list", "slrmm-list");
  outline.forEach((link) => {
    if (link.children?.length) {
      const group = node("div", `slrmm_group_${safeId(link.key)}`, "slrmm-group");
      if (link.key) {
        group.append(menuRow(link, state, actions, { isGroup: true }));
      } else {
        group.append(textNode("p", "slrmm-group-fixed", link.label ?? ""));
      }
      const children = node("div", "", "slrmm-children");
      link.children.forEach((child) => {
        if (child.key) {
          children.append(menuRow(child, state, actions));
        }
      });
      group.append(children);
      list.append(group);
      return;
    }
    if (link.key) {
      list.append(menuRow(link, state, actions));
    }
  });

  body.append(list);
  return card;
}

function menuRow(link, state, actions, { isGroup = false } = {}) {
  const id = safeId(link.key);
  const original = String(link.label ?? "");
  const row = node("div", `slrmm_row_${id}`, isGroup ? "slrmm-row is-group" : "slrmm-row");

  const tile = node("span", "", "slrmm-icon");
  tile.setAttribute("aria-hidden", "true");
  tile.append(createIcon(isGroup ? "sitemap" : (link.icon || "sort")));

  // Isian langsung berisi nama yang sedang dipakai: nama pilihan showroom,
  // atau nama awal bila belum diganti. Grup diberi tanda kecil "Nama grup".
  const field = node("div", "", "slrmm-field");
  if (isGroup) {
    const label = document.createElement("label");
    label.className = "slrmm-label";
    label.htmlFor = `slrmm_input_${id}`;
    label.textContent = "Nama grup";
    field.append(label);
  }

  const input = document.createElement("input");
  input.type = "text";
  input.id = `slrmm_input_${id}`;
  input.className = tw.form.control;
  input.maxLength = SELLER_MENU_LABEL_MAX;
  input.autocomplete = "off";
  input.placeholder = original;
  input.value = state.draft[link.key] ?? original;
  input.disabled = state.busy;
  input.dataset.menuKey = link.key;
  input.dataset.original = original;
  if (!isGroup) {
    input.setAttribute("aria-label", `Nama menu ${original}`);
  }

  const meta = node("div", "", "slrmm-meta");
  const count = node("span", `slrmm_count_${id}`, "slrmm-count");

  const reset = document.createElement("button");
  reset.type = "button";
  reset.id = `slrmm_reset_button_${id}`;
  reset.className = "slrmm-reset";
  reset.textContent = "Pakai nama awal";
  reset.disabled = state.busy;

  const error = node("p", `slrmm_error_${id}`, "slrmm-error");
  error.textContent = state.errors[link.key] ?? "";
  error.hidden = !error.textContent;

  const paint = () => {
    const length = input.value.length;
    count.textContent = `${length}/${SELLER_MENU_LABEL_MAX}`;
    const current = cleanMenuLabel(input.value);
    reset.hidden = current === "" || current === original;
  };
  input.addEventListener("input", () => {
    actions.type(link.key, input.value);
    error.hidden = true;
    paint();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      actions.save();
    }
  });
  reset.addEventListener("click", () => {
    input.value = original;
    actions.type(link.key, original);
    error.hidden = true;
    paint();
    input.focus();
  });
  paint();

  meta.append(reset, count);
  field.append(input, meta, error);
  row.append(tile, field);

  // Tombol Tampil: menu biasa bisa disembunyikan dari menu samping. Master
  // Menu selalu tampil (halaman ini tempat menampilkannya lagi).
  if (canHideMenu(link)) {
    const hiddenNote = textNode("p", "slrmm-hidden-note", "Tidak tampil di menu samping.");
    hiddenNote.id = `slrmm_hidden_note_${id}`;
    const toggle = shownSwitch(id, original, !state.draftHidden.has(link.key), state.busy, (next) => actions.toggleShown(link.key, next));
    const switchInput = toggle.querySelector("input");
    switchInput.setAttribute("aria-describedby", hiddenNote.id);
    // Menu yang mengikuti menu lain (Master Inspeksi ikut Inspeksi)
    // terkunci selama menu yang diikutinya disembunyikan.
    const leader = menuLeader(link.key);
    const paintShown = () => {
      const shown = !state.draftHidden.has(link.key);
      const locked = Boolean(leader) && state.draftHidden.has(leader);
      switchInput.checked = shown;
      switchInput.disabled = state.busy || locked;
      row.classList.toggle("is-hidden", !shown);
      hiddenNote.hidden = shown;
      hiddenNote.textContent = locked
        ? `Ikut ${leaderName(state, leader)}, tidak tampil di menu samping.`
        : "Tidak tampil di menu samping.";
    };
    state.rowPainters?.set(link.key, paintShown);
    row.append(toggle);
    field.append(hiddenNote);
    paintShown();
  } else if (link.key === SELLER_MASTER_MENU_KEY) {
    row.append(textNode("span", "slrmm-always", "Selalu tampil"));
  }
  return row;
}

/** Nama menu yang diikuti: nama yang sedang diketik, atau nama awalnya. */
function leaderName(state, key) {
  return cleanMenuLabel(state.draft[key]) || state.menuNames?.get(key) || "Inspeksi";
}

function shownSwitch(id, original, shown, disabled, onChange) {
  const wrap = document.createElement("label");
  wrap.className = "slrmm-switch";
  wrap.htmlFor = `slrmm_shown_${id}`;
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = `slrmm_shown_${id}`;
  input.checked = shown;
  input.disabled = disabled;
  input.setAttribute("role", "switch");
  input.setAttribute("aria-label", `Tampilkan menu ${original} di menu samping`);
  input.addEventListener("change", () => onChange(input.checked));
  const track = document.createElement("span");
  track.className = "slrmm-track";
  track.setAttribute("aria-hidden", "true");
  const caption = textNode("span", "slrmm-switch-caption", "Tampil");
  caption.setAttribute("aria-hidden", "true");
  wrap.append(input, track, caption);
  return wrap;
}

function footer(state, actions, outline) {
  const bar = node("div", "slrmm_actions", "slrmm-actions");
  const status = textNode("p", "slrmm-status", "");
  status.id = "slrmm_status";
  const save = Button({ id: "slrmm_save_button", label: "Simpan perubahan", variant: "ya", onClick: actions.save });
  // Tombol kedua bergaris tipis (satu tombol utama per halaman), tulisan
  // merah karena mengembalikan semua nama dan menampilkan semua menu.
  const reset = Button({ id: "slrmm_reset_all_button", label: "Kembalikan semua seperti awal", variant: "ghost", onClick: actions.resetAll });
  reset.classList.add("slrs-btn-quiet", "slrmm-reset-all");
  bar.append(status, save, reset);
  bar.__outline = outline;
  return bar;
}

// Tombol dan keterangan di bawah daftar mengikuti isian tanpa menggambar
// ulang halaman (fokus isian tetap di tempatnya).
function syncFooter(root, state) {
  const bar = root?.querySelector?.("#slrmm_actions");
  if (!bar) {
    return;
  }
  const outline = bar.__outline ?? [];
  const dirty = isDirty(outline, state);
  const save = bar.querySelector("#slrmm_save_button");
  const reset = bar.querySelector("#slrmm_reset_all_button");
  const status = bar.querySelector("#slrmm_status");
  if (save) {
    save.disabled = state.busy || !dirty;
    save.textContent = state.busy ? "Menyimpan..." : "Simpan perubahan";
  }
  if (reset) {
    reset.disabled = state.busy || (!Object.keys(state.saved).length && !state.savedHidden.length);
  }
  if (status) {
    status.textContent = dirty ? "Ada perubahan yang belum disimpan." : savedSummary(state, outline);
    status.classList.toggle("is-dirty", dirty);
  }
}

// Menu tersembunyi yang tidak ada di daftar (mis. dimatikan Admin) tidak
// dihitung: pemilik tidak melihatnya di halaman ini.
function savedSummary(state, outline) {
  const custom = Object.keys(state.saved).length;
  const listed = hideableKeys(outline);
  const hidden = state.savedHidden.filter((key) => listed.has(key)).length;
  if (!custom && !hidden) {
    return "Semua menu memakai nama awal dan tampil.";
  }
  const parts = [];
  if (custom) {
    parts.push(`${custom} menu memakai nama sendiri`);
  }
  if (hidden) {
    parts.push(`${hidden} menu disembunyikan`);
  }
  return `${parts.join(", ")}.`;
}

/**
 * Isi yang dikirim: nama yang diketik untuk menu di daftar ini (nama yang
 * sama dengan nama awal tidak disimpan) dan menu yang dimatikan Tampil-nya,
 * ditambah nama dan menu tersembunyi yang tersimpan untuk menu yang tidak
 * ada di daftar (mis. dimatikan sementara di Master Sidebar), supaya tidak
 * ikut terhapus.
 */
function payloadFrom(outline, state) {
  const listed = outlineEntries(outline);
  const labels = {};
  Object.entries(state.saved).forEach(([key, label]) => {
    if (!listed.has(key)) {
      labels[key] = label;
    }
  });
  listed.forEach((original, key) => {
    const label = cleanMenuLabel(state.draft[key]);
    if (label && label !== original) {
      labels[key] = label;
    }
  });

  const hideable = hideableKeys(outline);
  const hidden = state.savedHidden.filter((key) => !hideable.has(key));
  hideable.forEach((key) => {
    if (state.draftHidden.has(key)) {
      hidden.push(key);
    }
  });
  return { labels: normalizeMenuLabels(labels), hiddenMenus: normalizeHiddenMenus(hidden) };
}

function isDirty(outline, state) {
  const payload = payloadFrom(outline, state);
  return JSON.stringify(payload.labels) !== JSON.stringify(normalizeMenuLabels(state.saved))
    || JSON.stringify(payload.hiddenMenus) !== JSON.stringify(normalizeHiddenMenus(state.savedHidden));
}

function hideableKeys(outline) {
  const keys = new Set();
  (outline ?? []).forEach((link) => {
    [link, ...(link.children ?? [])].forEach((item) => {
      if (canHideMenu(item)) {
        keys.add(item.key);
      }
    });
  });
  return keys;
}

function outlineEntries(outline) {
  const entries = new Map();
  (outline ?? []).forEach((link) => {
    if (link.key) {
      entries.set(link.key, String(link.label ?? ""));
    }
    (link.children ?? []).forEach((child) => {
      if (child.key) {
        entries.set(child.key, String(child.label ?? ""));
      }
    });
  });
  return entries;
}

// Pesan server per menu: "labels.<kunci menu>".
function fieldErrors(error) {
  const errors = error?.errors ?? error?.response?.errors ?? null;
  const result = {};
  if (errors && typeof errors === "object" && !Array.isArray(errors)) {
    Object.entries(errors).forEach(([field, message]) => {
      if (field.startsWith("labels.")) {
        result[field.slice("labels.".length)] = Array.isArray(message) ? String(message[0] ?? "") : String(message ?? "");
      }
    });
  }
  return result;
}

function errorMessage(error, fallback) {
  const errors = error?.errors ?? error?.response?.errors ?? null;
  const detail = errors && typeof errors === "object" ? Object.values(errors).flat().find((item) => typeof item === "string") : "";
  return String(detail || error?.message || fallback);
}

function notice(message) {
  const box = node("p", "slrmm_notice", "slrmm-notice");
  box.textContent = message;
  return box;
}

function safeId(key) {
  return String(key ?? "").replace(/[^a-z0-9_]/gi, "_");
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  if (className) {
    element.className = className;
  }
  return element;
}

function textNode(tagName, className, value) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = value ?? "";
  return element;
}

function ensureMasterMenuStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrmm { max-width: 720px; }
    .slrmm-list { display: grid; gap: 0.75rem; }
    .slrmm-group {
      display: grid; gap: 0.5rem; padding: 0.75rem; border: 1px solid var(--slrs-line);
      border-radius: 1rem; background: var(--slrs-soft);
    }
    .slrmm-group-fixed { font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted); }
    .slrmm-children { display: grid; gap: 0.5rem; padding-left: 0.75rem; border-left: 2px solid var(--slrs-line); margin-left: 1rem; }
    .slrmm-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 0.75rem; }
    .slrmm-row.is-group { grid-template-columns: auto minmax(0, 1fr); }
    .slrmm-row.is-hidden .slrmm-icon, .slrmm-row.is-hidden .slrmm-field input { opacity: 0.55; }
    .slrmm-switch {
      position: relative; display: grid; justify-items: center; gap: 0.125rem; min-width: 44px; min-height: 44px;
      margin-top: -0.25rem; padding-top: 0.25rem; cursor: pointer;
    }
    .slrmm-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
    .slrmm-track { position: relative; width: 2.75rem; height: 1.5rem; border-radius: 999px; background: #cbd5e1; transition: background 0.15s ease; }
    .slrmm-track::after {
      content: ""; position: absolute; top: 0.1875rem; left: 0.1875rem; width: 1.125rem; height: 1.125rem; border-radius: 999px;
      background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25); transition: transform 0.15s ease;
    }
    .slrmm-switch input:checked + .slrmm-track { background: #16a34a; }
    .slrmm-switch input:checked + .slrmm-track::after { transform: translateX(1.25rem); }
    .slrmm-switch input:focus-visible + .slrmm-track { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrmm-switch input:disabled + .slrmm-track { opacity: 0.55; }
    .slrmm-switch:has(input:disabled) { cursor: not-allowed; }
    .slrmm-switch-caption { font-size: 0.6875rem; font-weight: 600; color: var(--slrs-muted); }
    .slrmm-always { align-self: center; max-width: 4.5rem; font-size: 0.6875rem; line-height: 1rem; font-weight: 600; color: var(--slrs-muted); text-align: center; }
    .slrmm-hidden-note { font-size: 0.75rem; font-weight: 600; color: color-mix(in srgb, var(--pb-warning, #b45309) 85%, #000000); }
    .slrmm-hidden-note[hidden] { display: none; }
    @media (prefers-reduced-motion: reduce) { .slrmm-track, .slrmm-track::after { transition: none; } }
    .slrmm-icon {
      display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.875rem;
    }
    .slrmm-row.is-group .slrmm-icon { margin-top: 1.375rem; background: var(--pb-surface-card, #ffffff); }
    .slrmm-field { display: grid; gap: 0.25rem; min-width: 0; }
    .slrmm-field input { min-height: 2.25rem; font-size: 0.875rem; }
    .slrmm-label { min-width: 0; font-size: 0.75rem; line-height: 1.125rem; font-weight: 600; color: var(--pb-text-strong, #1c1917); }
    .slrmm-meta { display: flex; align-items: center; gap: 0.5rem; min-width: 0; min-height: 1rem; }
    .slrmm-count { margin-left: auto; flex: none; font-size: 0.6875rem; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
    .slrmm-reset {
      padding: 0; border: 0; background: none; cursor: pointer; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink);
    }
    .slrmm-reset:hover { text-decoration: underline; text-underline-offset: 2px; }
    .slrmm-reset:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; border-radius: 0.25rem; }
    .slrmm-reset[hidden] { display: none; }
    .slrmm-error { font-size: 0.75rem; font-weight: 500; color: var(--pb-danger, #b91c1c); }
    .slrmm-error[hidden] { display: none; }
    .slrmm-actions { display: grid; gap: 0.5rem; }
    .slrmm-actions > button { width: 100%; }
    .slrmm .slrmm-reset-all { color: var(--pb-danger, #b91c1c); }
    .slrmm .slrmm-reset-all:disabled { color: var(--slrs-muted); }
    .slrmm-status { font-size: 0.75rem; color: var(--slrs-muted); text-align: center; }
    .slrmm-status.is-dirty { color: color-mix(in srgb, var(--pb-warning, #b45309) 85%, #000000); font-weight: 600; }
    .slrmm-notice {
      padding: 1rem; border: 1px dashed var(--slrs-line); border-radius: 1rem; font-size: 0.8125rem; color: var(--slrs-muted); text-align: center;
    }
  `;
  document.head.append(style);
}
