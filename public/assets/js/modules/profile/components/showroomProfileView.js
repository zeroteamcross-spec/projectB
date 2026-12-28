import { Button } from "../../../ui/primitives/button.js";
import { appStore } from "../../../state/store.js";
import { menuTitleNode } from "../../seller/state/sellerMenuLabels.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { desktopRules } from "../../../layout/mobileFrame.js";

const STYLE_ID = "slrp_profile_style";
const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp";

/**
 * "Profil Saya" untuk akun showroom (pemilik dan staf).
 *
 * Hanya tampilan. Semua aksi (edit profil, ubah password, foto, logout)
 * datang dari profilePage.js dan tidak diubah di sini. Warnanya mengikuti
 * warna header showroom (--slr-header-*, lihat theme/showroomHeaderColor.js);
 * showroom yang belum memilih warna memakai biru bawaan, sama seperti
 * dashboard showroom.
 */
export function ShowroomProfileView({ view, actions, hiddenNodes = [] }) {
  ensureStyle();

  const page = document.createElement("section");
  page.id = "profile_page";
  page.className = "slrp";
  page.dataset.ds = "profile.page.showroom";

  page.append(
    pageHeader(),
    heroCard(view, actions),
  );

  if (view.locked) {
    page.append(lockedNotice());
  }

  const grid = document.createElement("section");
  grid.className = "slrp-grid";
  grid.append(
    personalCard(view),
    showroomCard(view, actions),
    historyCard(view),
    logoutCard(actions, hiddenNodes),
  );
  page.append(grid);

  return page;
}

function pageHeader() {
  const header = document.createElement("header");
  header.className = "slrp-head";
  header.append(
    text("p", "slrp-crumb", "Home / Profil"),
    menuTitleNode(appStore, "h1", "slrp-title", "seller.profile", "Profil Saya"),
  );
  return header;
}

function heroCard(view, actions) {
  const card = document.createElement("section");
  card.id = "profile_identity_card";
  card.className = "slrp-card";

  const cover = document.createElement("div");
  cover.className = "slrp-cover";
  if (view.showroom.name) {
    cover.append(showroomChip(view.showroom));
  }

  const body = document.createElement("div");
  body.className = "slrp-hero";

  const identity = document.createElement("div");
  identity.className = "slrp-id";
  identity.append(
    text("h2", "slrp-name", view.name),
    text("p", "slrp-email", view.email || "Email belum diisi"),
    badges(view),
  );
  if (view.avatar.canManage && !view.locked) {
    identity.append(photoNote(view.avatar, actions));
  }

  body.append(avatarBlock(view, actions), identity, heroActions(view, actions));
  card.append(cover, body);
  return card;
}

function showroomChip(showroom) {
  const chip = document.createElement("span");
  chip.className = "slrp-chip";
  chip.append(showroomLogo(showroom, "slrp-chip-logo"), text("span", "slrp-chip-name", showroom.name));
  return chip;
}

function avatarBlock(view, actions) {
  const wrap = document.createElement("div");
  wrap.className = "slrp-avatar";

  const face = document.createElement("span");
  face.className = "slrp-avatar-face";
  if (view.avatar.src) {
    const image = document.createElement("img");
    image.src = view.avatar.src;
    image.alt = "Foto profil";
    image.addEventListener("error", () => {
      face.textContent = view.avatar.initials;
    }, { once: true });
    face.append(image);
  } else {
    face.textContent = view.avatar.initials;
  }
  wrap.append(face);

  if (!view.avatar.canManage || view.locked) {
    return wrap;
  }

  const controls = document.createElement("div");
  controls.id = "profile_avatar_controls";

  const input = document.createElement("input");
  input.type = "file";
  input.id = "profile_avatar_input";
  input.accept = AVATAR_ACCEPT;
  input.className = "sr-only";
  input.tabIndex = -1;
  input.addEventListener("change", () => {
    const file = input.files?.[0] ?? null;
    input.value = "";
    if (file) {
      actions.pickAvatar(file);
    }
  });

  const label = view.avatar.src ? "Ganti foto profil" : "Unggah foto profil";
  const change = document.createElement("button");
  change.type = "button";
  change.id = "profile_avatar_change_button";
  change.className = "slrp-avatar-btn";
  change.disabled = Boolean(view.avatar.busy);
  change.title = label;
  change.setAttribute("aria-label", label);
  change.append(createIcon("camera"));
  change.addEventListener("click", () => input.click());

  controls.append(input, change);
  wrap.append(controls);
  return wrap;
}

function photoNote(avatar, actions) {
  const row = document.createElement("p");
  row.className = "slrp-photo";

  if (avatar.busy === "upload") {
    row.append(text("span", "", "Mengunggah foto..."));
    return row;
  }
  if (avatar.busy === "remove") {
    row.append(text("span", "", "Menghapus foto..."));
    return row;
  }

  if (!avatar.src) {
    row.append(text("span", "", "Tekan ikon kamera untuk menambah foto. JPG, PNG, atau WEBP, maks. 2 MB."));
  }

  if (avatar.src) {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.id = "profile_avatar_remove_button";
    remove.className = "slrp-photo-remove";
    remove.append(createIcon("trash"), document.createTextNode("Hapus foto"));
    remove.addEventListener("click", () => actions.removeAvatar());
    row.append(remove);
  }
  return row;
}

function badges(view) {
  const row = document.createElement("div");
  row.className = "slrp-badges";

  const role = document.createElement("span");
  role.className = "slrp-badge";
  role.append(createIcon("showroom"), document.createTextNode(view.roleText));

  const status = document.createElement("span");
  status.className = `slrp-badge is-${view.status.tone}`;
  status.append(text("span", "slrp-dot", ""), document.createTextNode(view.status.label));

  row.append(role, status);
  return row;
}

function heroActions(view, actions) {
  const wrap = document.createElement("div");
  wrap.className = "slrp-actions";

  const edit = Button({
    label: view.locked ? "Profil Dikunci" : "Edit Profil",
    disabled: view.locked,
    onClick: view.locked ? null : actions.editProfile,
    designHook: "shared.button.primary",
  });
  edit.id = "profile_edit_button";
  edit.prepend(createIcon("edit", { className: "block h-4 w-4 leading-none" }));
  wrap.append(edit);

  if (view.canChangePassword) {
    const password = Button({
      label: view.locked ? "Password Dikunci" : "Ubah Password",
      variant: "secondary",
      disabled: view.locked,
      onClick: view.locked ? null : actions.changePassword,
      designHook: "shared.button.secondary",
    });
    password.id = "profile_change_password_button";
    password.prepend(createIcon("lock", { className: "block h-4 w-4 leading-none" }));
    wrap.append(password);
  }

  return wrap;
}

function lockedNotice() {
  const notice = document.createElement("p");
  notice.className = "slrp-locked";
  notice.append(
    createIcon("lock"),
    text("span", "", "Anda sedang masuk ke akun ini melalui admin. Profil, password, dan foto tidak bisa diubah."),
  );
  return notice;
}

function personalCard(view) {
  return section({
    id: "profile_personal_card",
    icon: "user",
    title: "Data Pribadi",
    rows: [
      ["user", "Nama lengkap", view.name],
      ["envelope", "Email", view.email],
      ["phone", "Nomor HP", view.phone],
      ["location", "Alamat", view.address],
    ],
  });
}

function showroomCard(view, actions) {
  const card = section({
    id: "profile_showroom_card",
    logo: view.showroom,
    title: view.showroom.name || "Showroom",
    note: "Showroom yang Anda kelola",
    rows: [
      ...(view.showroom.city ? [["map", "Kota", view.showroom.city]] : []),
      ["whatsapp", "Nomor WA showroom", view.showroom.phone],
      ["location", "Alamat showroom", view.showroom.address],
    ],
  });

  const manage = document.createElement("button");
  manage.type = "button";
  manage.id = "profile_showroom_manage_button";
  manage.className = "slrp-link";
  manage.append(document.createTextNode("Kelola"), createIcon("chevronRight"));
  manage.addEventListener("click", () => actions.navigate("/seller/showroom"));
  card.querySelector(".slrp-sec-head")?.append(manage);
  return card;
}

function historyCard(view) {
  return section({
    id: "profile_history_card",
    icon: "clock",
    title: "Riwayat Akun",
    note: "Dicatat otomatis oleh sistem.",
    paired: true,
    rows: [
      ["calendar", "Bergabung sejak", view.createdAt],
      ["history", "Terakhir diperbarui", view.updatedAt],
    ],
  });
}

function logoutCard(actions, hiddenNodes) {
  const card = document.createElement("section");
  card.id = "profile_logout_card";
  card.className = "slrp-card slrp-out";

  const icon = document.createElement("span");
  icon.className = "slrp-out-icon";
  icon.append(createIcon("unlock"));

  const copy = document.createElement("div");
  copy.className = "slrp-out-copy";
  copy.append(text("h2", "slrp-sec-title", "Keluar dari Akun"));

  const logout = Button({ label: "Logout", variant: "danger", onClick: actions.logout, designHook: "shared.button.danger" });
  logout.id = "profile_role_specific_logout_button";
  logout.prepend(createIcon("unlock", { className: "block h-4 w-4 leading-none" }));

  card.append(icon, copy, logout, ...hiddenNodes);
  return card;
}

function section({ id, icon = "", logo = null, title, note, rows, paired = false }) {
  const card = document.createElement("section");
  card.id = id;
  card.className = "slrp-card slrp-sec";

  const head = document.createElement("header");
  head.className = "slrp-sec-head";
  const mark = logo ? showroomLogo(logo, "slrp-sec-icon is-logo") : iconTile(icon);
  const copy = document.createElement("div");
  copy.className = "slrp-sec-copy";
  copy.append(text("h2", "slrp-sec-title", title));
  if (note) {
    copy.append(text("p", "slrp-sec-note", note));
  }
  head.append(mark, copy);

  const list = document.createElement("dl");
  list.className = paired ? "slrp-rows is-pair" : "slrp-rows";
  rows.forEach(([rowIcon, label, value]) => list.append(row(rowIcon, label, value)));

  card.append(head, list);
  return card;
}

function row(icon, label, value) {
  const item = document.createElement("div");
  item.className = "slrp-row";

  const mark = document.createElement("span");
  mark.className = "slrp-row-icon";
  mark.append(createIcon(icon));

  const copy = document.createElement("div");
  copy.className = "slrp-row-copy";
  const empty = !value;
  copy.append(
    text("dt", "slrp-label", label),
    text("dd", empty ? "slrp-value is-empty" : "slrp-value", empty ? "Belum diisi" : value),
  );

  item.append(mark, copy);
  return item;
}

function iconTile(icon) {
  const tile = document.createElement("span");
  tile.className = "slrp-sec-icon";
  tile.append(createIcon(icon));
  return tile;
}

function showroomLogo(showroom, className) {
  const tile = document.createElement("span");
  tile.className = className;
  if (showroom.logoUrl) {
    const image = document.createElement("img");
    image.src = showroom.logoUrl;
    image.alt = "";
    image.addEventListener("error", () => {
      image.remove();
      tile.append(createIcon("showroom"));
    }, { once: true });
    tile.append(image);
  } else {
    tile.append(createIcon("showroom"));
  }
  return tile;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrp {
      --slrp-c: var(--slr-header-start, #1e81b0);
      --slrp-c2: var(--slr-header-end, #0a5f9e);
      --slrp-fg: var(--slr-header-fg, #ffffff);
      --slrp-ink: color-mix(in srgb, var(--slrp-c) 74%, #000000);
      --slrp-tint: color-mix(in srgb, var(--slrp-c) 10%, #ffffff);
      --slrp-line: var(--pb-border, #e7dccd);
      --slrp-muted: var(--pb-text-muted, #6f665e);
      --slrp-soft: var(--pb-surface-muted, #faf4ed);
      display: grid; gap: 1rem; width: 100%; min-width: 0; max-width: 1080px; margin: 0 auto;
      padding-bottom: 5.5rem; color: var(--pb-text, #1c1917);
      container: slrp / inline-size;
    }
    .slrp i { line-height: 1; }
    .slrp-head { display: grid; gap: 0.25rem; }
    /* Teks "Home / Profil" disembunyikan, sama seperti halaman showroom lain. */
    .slrp-crumb { display: none; }
    .slrp-title { font-size: 1.5rem; line-height: 1.2; font-weight: 900; }
    .slrp-sub { font-size: 0.8125rem; font-weight: 500; color: var(--slrp-muted); }
    .slrp-card {
      min-width: 0; overflow: hidden; border: 1px solid var(--slrp-line); border-radius: 1.25rem;
      background: var(--pb-surface-card, #ffffff);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 28px -22px rgba(15, 23, 42, 0.28);
    }

    .slrp-cover {
      position: relative; height: 6.5rem;
      background: linear-gradient(120deg, var(--slrp-c) 0%, color-mix(in srgb, var(--slrp-c) 80%, #000000) 60%, var(--slrp-c2) 100%);
    }
    .slrp-chip {
      position: absolute; top: 0.875rem; right: 0.875rem; display: inline-flex; align-items: center; gap: 0.5rem;
      max-width: calc(100% - 8.5rem); padding: 0.25rem 0.75rem 0.25rem 0.25rem; border-radius: 999px;
      background: rgba(255, 255, 255, 0.95); color: #1c1917; font-size: 0.75rem; font-weight: 800;
      box-shadow: 0 4px 14px -6px rgba(15, 23, 42, 0.35);
    }
    .slrp-chip-logo {
      flex: none; display: grid; place-items: center; width: 1.625rem; height: 1.625rem; overflow: hidden;
      border-radius: 999px; background: var(--slrp-tint); color: var(--slrp-ink); font-size: 0.75rem;
    }
    .slrp-chip-logo img, .slrp-sec-icon.is-logo img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .slrp-chip-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .slrp-hero { display: grid; gap: 0.875rem; padding: 0 1.25rem 1.25rem; }
    .slrp-avatar { position: relative; width: 6rem; height: 6rem; margin-top: -3rem; }
    .slrp-avatar-face {
      display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; border-radius: 999px;
      border: 4px solid var(--pb-surface-card, #ffffff); background: var(--slrp-tint); color: var(--slrp-ink);
      font-size: 1.75rem; font-weight: 900; box-shadow: 0 8px 20px -10px rgba(15, 23, 42, 0.45);
    }
    .slrp-avatar-face img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrp-avatar-btn {
      position: absolute; right: 0.125rem; bottom: 0.125rem; display: grid; place-items: center;
      width: 2.25rem; height: 2.25rem; border-radius: 999px; border: 3px solid var(--pb-surface-card, #ffffff);
      background: var(--slrp-c); color: var(--slrp-fg); font-size: 0.875rem; cursor: pointer;
      transition: filter 0.15s ease, transform 0.15s ease;
    }
    .slrp-avatar-btn:hover { filter: brightness(1.1); transform: scale(1.05); }
    .slrp-avatar-btn:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrp-avatar-btn:disabled { cursor: progress; opacity: 0.6; transform: none; }
    .slrp-id { display: grid; gap: 0.25rem; min-width: 0; }
    .slrp-name { font-size: 1.25rem; line-height: 1.25; font-weight: 900; overflow-wrap: anywhere; }
    .slrp-email { font-size: 0.8125rem; font-weight: 600; color: var(--slrp-muted); overflow-wrap: anywhere; }
    .slrp-badges { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-top: 0.375rem; }
    .slrp-badge {
      display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.3rem 0.625rem; border-radius: 999px;
      background: var(--slrp-tint); color: var(--slrp-ink); font-size: 0.6875rem; font-weight: 800;
    }
    .slrp-badge i { font-size: 0.6875rem; }
    .slrp-badge.is-ok { background: color-mix(in srgb, var(--pb-success, #15803d) 12%, #ffffff); color: color-mix(in srgb, var(--pb-success, #15803d) 85%, #000000); }
    .slrp-badge.is-warn { background: color-mix(in srgb, var(--pb-warning, #b45309) 14%, #ffffff); color: color-mix(in srgb, var(--pb-warning, #b45309) 80%, #000000); }
    .slrp-badge.is-bad { background: color-mix(in srgb, var(--pb-danger, #b91c1c) 12%, #ffffff); color: var(--pb-danger, #b91c1c); }
    .slrp-dot { width: 0.4375rem; height: 0.4375rem; border-radius: 999px; background: currentColor; }
    .slrp-photo {
      display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.75rem; margin-top: 0.375rem;
      font-size: 0.6875rem; font-weight: 500; line-height: 1.4; color: var(--slrp-muted);
    }
    .slrp-photo-remove {
      display: inline-flex; align-items: center; gap: 0.3rem; padding: 0; border: 0; background: none; cursor: pointer;
      color: var(--pb-danger, #b91c1c); font-size: 0.6875rem; font-weight: 800;
    }
    .slrp-photo-remove:hover { text-decoration: underline; text-underline-offset: 2px; }
    .slrp-actions { display: grid; gap: 0.5rem; }
    .slrp-actions > * { width: 100%; }

    .slrp-locked {
      display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.75rem 1rem; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 28%, #ffffff);
      background: color-mix(in srgb, var(--pb-warning, #b45309) 8%, #ffffff);
      color: color-mix(in srgb, var(--pb-warning, #b45309) 82%, #000000); font-size: 0.75rem; font-weight: 600; line-height: 1.5;
    }
    .slrp-locked i { margin-top: 0.15rem; }

    .slrp-grid { display: grid; gap: 1rem; min-width: 0; }
    .slrp-sec { display: grid; align-content: start; gap: 0.25rem; padding: 1.125rem 1.25rem 0.5rem; }
    .slrp-sec-head { display: flex; align-items: center; gap: 0.75rem; padding-bottom: 0.5rem; }
    .slrp-sec-icon {
      flex: none; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; overflow: hidden;
      border-radius: 0.875rem; background: var(--slrp-tint); color: var(--slrp-ink); font-size: 1rem;
    }
    .slrp-sec-icon.is-logo { background: #ffffff; border: 1px solid var(--slrp-line); padding: 0.25rem; }
    .slrp-sec-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrp-sec-title { font-size: 1rem; line-height: 1.3; font-weight: 900; overflow-wrap: anywhere; }
    .slrp-sec-note { font-size: 0.75rem; font-weight: 500; line-height: 1.4; color: var(--slrp-muted); }
    .slrp-link {
      flex: none; margin-left: auto; display: inline-flex; align-items: center; gap: 0.375rem;
      padding: 0.45rem 0.8rem; border: 0; border-radius: 999px; cursor: pointer;
      background: var(--slrp-tint); color: var(--slrp-ink); font-size: 0.75rem; font-weight: 800;
      transition: background 0.15s ease;
    }
    .slrp-link i { font-size: 0.625rem; }
    .slrp-link:hover { background: color-mix(in srgb, var(--slrp-c) 18%, #ffffff); }
    .slrp-link:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrp-rows { display: grid; margin: 0; }
    .slrp-row {
      display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); align-items: center; gap: 0.75rem;
      padding: 0.75rem 0; border-top: 1px solid var(--slrp-line);
    }
    .slrp-row-icon {
      display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 999px;
      background: var(--slrp-soft); color: var(--slrp-muted); font-size: 0.875rem;
    }
    .slrp-row-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrp-label { font-size: 0.6875rem; font-weight: 700; color: var(--slrp-muted); }
    .slrp-value { margin: 0; font-size: 0.875rem; line-height: 1.4; font-weight: 800; overflow-wrap: anywhere; }
    .slrp-value.is-empty { font-weight: 600; font-style: italic; color: var(--slrp-muted); }

    .slrp-out { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0.875rem; padding: 1.125rem 1.25rem; }
    .slrp-out > button:not([hidden]) { grid-column: 1 / -1; width: 100%; }
    .slrp-out-icon {
      display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.875rem; font-size: 1rem;
      background: color-mix(in srgb, var(--pb-danger, #b91c1c) 10%, #ffffff); color: var(--pb-danger, #b91c1c);
    }
    .slrp-out-copy { display: grid; gap: 0.125rem; min-width: 0; }

    /* Tata letak mengikuti lebar area konten (sidebar bisa tampil atau
       disembunyikan), bukan lebar layar. */
    @container slrp (min-width: 560px) {
      .slrp-rows.is-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1rem; }
      .slrp-actions { display: flex; flex-wrap: wrap; }
      .slrp-actions > * { width: auto; }
      .slrp-out { grid-template-columns: auto minmax(0, 1fr) auto; }
      .slrp-out > button:not([hidden]) { grid-column: auto; width: auto; }
    }
    ${desktopRules("(min-width: 768px)", `
      .slrp { gap: 1.25rem; padding-bottom: 1.5rem; }
    `)}
    @container slrp (min-width: 640px) {
      .slrp-cover { height: 8rem; }
      .slrp-chip { top: 1rem; right: 1.25rem; max-width: 50%; }
      .slrp-hero { grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; column-gap: 1.25rem; padding: 0 1.5rem 1.5rem; }
      .slrp-avatar { width: 7.5rem; height: 7.5rem; margin-top: -3.75rem; }
      .slrp-avatar-face { font-size: 2.125rem; }
      .slrp-id, .slrp-actions { padding-top: 0.875rem; }
      .slrp-actions { justify-content: flex-end; }
    }
    @container slrp (min-width: 860px) {
      .slrp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
    }
  `;
  document.head.append(style);
}
