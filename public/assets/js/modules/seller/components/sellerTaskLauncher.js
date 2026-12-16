import { createIcon } from "../../../theme/iconRegistry.js";
import { appStore } from "../../../state/store.js";

// Staf showroom dilarang mengelola Marketing/Affiliate (lihat
// StaffAccessPolicy) -- roleGuard sudah memblokir aksesnya kalau dipaksa
// lewat URL, tapi kartu ini sendiri sebelumnya tetap tampil ke staf dan
// tombol "Buka"-nya cuma memantul balik tanpa penjelasan. Disembunyikan di
// sini supaya task launcher staf konsisten dengan sidebar-nya (STAFF_LINKS).
const OWNER_ONLY_TASK_KEYS = ["affiliates", "commissions"];

const TASKS = [
  {
    key: "showroom",
    title: "Lengkapi showroom",
    description: "Nama, kontak, alamat, dan rekening showroom siap dipakai.",
    route: "/seller/showroom",
    icon: "showroom",
    accent: "from-[var(--pb-brand-primary)] to-[var(--pb-warning)]",
    // Semua tombol di sini cuma pindah halaman, jadi seragam biru netral.
    buttonClass: "border-transparent bg-[var(--pb-brand-primary)] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)] hover:brightness-95",
  },
  {
    key: "cars",
    title: "Katalog",
    description: "Tambah mobil, atur harga, foto, inspeksi, dan status tayang.",
    route: "/seller/cars",
    icon: "car",
    accent: "from-[var(--pb-brand-primary)] to-[var(--pb-brand-primary)]",
    // Semua tombol di sini cuma pindah halaman, jadi seragam biru netral.
    buttonClass: "border-transparent bg-[var(--pb-brand-primary)] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)] hover:brightness-95",
  },
  {
    key: "transactions",
    title: "Pantau transaksi",
    description: "Pembeli yang perlu dihubungi atau diproses.",
    route: "/seller/transactions",
    icon: "transaction",
    accent: "from-[var(--pb-danger)] to-[var(--pb-brand-secondary)]",
    // Semua tombol di sini cuma pindah halaman, jadi seragam biru netral.
    buttonClass: "border-transparent bg-[var(--pb-brand-primary)] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)] hover:brightness-95",
  },
  {
    key: "affiliates",
    title: "Kelola marketing",
    description: "Tambah marketing, nomor WhatsApp, dan link katalog masing-masing.",
    route: "/seller/affiliates",
    icon: "affiliate",
    accent: "from-[var(--pb-brand-primary)] to-[var(--pb-brand-primary)]",
    // Semua tombol di sini cuma pindah halaman, jadi seragam biru netral.
    buttonClass: "border-transparent bg-[var(--pb-brand-primary)] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)] hover:brightness-95",
  },
  {
    key: "commissions",
    title: "Atur komisi",
    description: "Besar komisi marketing, untuk semua mobil atau per mobil.",
    route: "/seller/affiliate-commissions",
    icon: "commission",
    accent: "from-[var(--pb-success)] to-[var(--pb-brand-primary)]",
    // Semua tombol di sini cuma pindah halaman, jadi seragam biru netral.
    buttonClass: "border-transparent bg-[var(--pb-brand-primary)] text-white shadow-[0_14px_34px_rgba(30,129,176,0.20)] hover:brightness-95",
  },
];

export function SellerTaskLauncher({ router = null } = {}) {
  ensureLauncherStyle();
  const section = document.createElement("section");
  section.id = "slr_tasks_section";
  section.className = "slr-dash-card grid min-w-0 gap-4 p-4 sm:p-5";

  const header = document.createElement("header");
  header.id = "slr_tasks_header_section";
  header.className = "grid gap-0.5";
  header.append(
    textNode("h2", "text-sm font-bold text-gray-950", "Aksi cepat"),
    textNode("p", "text-xs text-gray-500", "Pintasan ke pekerjaan utama showroom."),
  );

  const grid = document.createElement("div");
  grid.id = "slr_tasks_grid_section";
  grid.className = "slr-task-grid grid gap-2";

  const role = appStore.get("auth.user.role", "") || appStore.get("auth.role", "");
  const tasks = role === "seller_staff"
    ? TASKS.filter((task) => !OWNER_ONLY_TASK_KEYS.includes(task.key))
    : TASKS;

  grid.style.setProperty("--slr-task-cols", String(Math.max(1, tasks.length)));

  tasks.forEach((task) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.id = `slr_task_${task.key}_button`;
    tile.className = "slr-task-tile group text-left";
    tile.addEventListener("click", () => router?.navigate(task.route));

    const iconWrap = document.createElement("span");
    iconWrap.className = "slr-task-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl";
    iconWrap.append(createIcon(task.icon, { className: "h-5 w-5" }));

    const copy = document.createElement("span");
    copy.className = "grid min-w-0 flex-1 gap-0.5";
    copy.append(
      textNode("span", "text-sm font-semibold text-gray-900", task.title),
      textNode("span", "text-xs leading-5 text-gray-500", task.description),
    );

    const arrow = document.createElement("span");
    arrow.className = "slr-task-arrow shrink-0 text-gray-400 transition group-hover:translate-x-0.5";
    arrow.append(createIcon("chevronRight", { className: "h-4 w-4" }));

    tile.append(iconWrap, copy, arrow);
    grid.append(tile);
  });

  section.append(header, grid);
  return section;
}

const LAUNCHER_STYLE_ID = "slr-task-launcher-style";

function ensureLauncherStyle() {
  if (document.getElementById(LAUNCHER_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = LAUNCHER_STYLE_ID;
  style.textContent = `
    .slr-task-tile { display: flex; align-items: center; gap: 0.75rem; min-width: 0; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 0.75rem; background: #ffffff; transition: border-color 150ms, box-shadow 150ms, background-color 150ms; }
    .slr-task-tile:hover { border-color: color-mix(in srgb, var(--slr-header-start, #1e81b0) 40%, #e5e7eb); background: color-mix(in srgb, var(--slr-header-start, #1e81b0) 4%, white); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06); }
    .slr-task-tile:focus-visible { outline: 2px solid var(--slr-header-start, #1e81b0); outline-offset: 2px; }
    .slr-task-icon { color: var(--slr-header-start, #1e81b0); background: color-mix(in srgb, var(--slr-header-start, #1e81b0) 12%, white); }
    @media (min-width: 640px) { .slr-task-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 1280px) {
      .slr-task-grid { grid-template-columns: repeat(var(--slr-task-cols, 5), minmax(0, 1fr)); }
      .slr-task-tile { flex-direction: column; align-items: flex-start; padding: 1rem; }
      .slr-task-arrow { display: none; }
    }
  `;
  document.head.append(style);
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
