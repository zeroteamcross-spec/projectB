import { authService } from "../../../core/auth.js";
import { navigateTo } from "../../../core/router.js";
import { brandConfig } from "../../../theme/brandConfig.js";
import { getAsset } from "../../../theme/assetRegistry.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { CapsuleFooterNav } from "../../buyer/components/buyerCapsuleFooterNav.js";
import { NotificationBell } from "../../notifications/components/notificationBell.js";
import {
  PARTNER_COMMISSIONS_PATH,
  PARTNER_HOME_PATH,
  PARTNER_LOGIN_PATH,
  PARTNER_NOTIFICATIONS_PATH,
  PARTNER_PROFILE_PATH,
  PARTNER_SHOWROOMS_PATH,
  PARTNER_TOOLS_PATH,
} from "../services/partnerService.js";

/**
 * Menu bawah akun Mitra Carlynk. Sejak 2026-12-24 "Tools" menggantikan
 * "Notifikasi": notifikasi tetap dibuka dari lonceng di kepala halaman dan
 * dari Menu cepat di Beranda.
 */
export const PARTNER_NAV_ITEMS = [
  { id: "home", label: "Beranda", icon: "home", path: PARTNER_HOME_PATH },
  { id: "showrooms", label: "Showroom", icon: "showroom", path: PARTNER_SHOWROOMS_PATH },
  { id: "commissions", label: "Komisi", icon: "wallet", path: PARTNER_COMMISSIONS_PATH },
  { id: "tools", label: "Tools", icon: "tools", path: PARTNER_TOOLS_PATH },
  { id: "profile", label: "Profil", icon: "user", path: PARTNER_PROFILE_PATH },
];

export const PARTNER_CARD = "grid min-w-0 gap-3 rounded-[1.5rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-5 shadow-[var(--pb-shadow-card)]";

/**
 * Kerangka halaman akun Mitra (mitra.carlynk.id): kepala dengan logo,
 * lonceng notifikasi, dan tombol keluar; judul halaman; isi; menu bawah.
 * Kolom HP 520px datang dari layout/mobileFrame.js (rute "partner.*").
 *
 * Kerangkanya dibuat sekali per halaman; isinya diganti lewat
 * setContent(), supaya lonceng tidak dibuat ulang tiap kali data berubah.
 */
export function createPartnerAccountLayout({ activePath = PARTNER_HOME_PATH, title = "", subtitle = "", pageId = "partner_page" } = {}) {
  const page = document.createElement("section");
  page.id = pageId;
  page.className = "mx-auto grid min-w-0 w-full max-w-[520px] content-start gap-4 px-4 pb-32 pt-4 text-[var(--pb-text)]";

  let loggingOut = false;
  const bell = NotificationBell({
    idPrefix: "partner",
    withBackdrop: true,
    // "Lihat semua notifikasi" menuju /notifications milik akun lain; di
    // host Mitra halamannya /mitra/notifikasi.
    onNavigate: (path) => navigateTo(path === "/notifications" ? PARTNER_NOTIFICATIONS_PATH : path),
  });
  const logout = document.createElement("button");
  logout.type = "button";
  logout.id = "partner_logout_button";
  logout.className = "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[var(--pb-border)] bg-white px-3 text-xs font-bold text-[var(--pb-text)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:opacity-60";
  const paintLogout = () => {
    logout.disabled = loggingOut;
    logout.replaceChildren(createIcon("logout", { className: "h-3.5 w-3.5" }), text("span", "", loggingOut ? "Keluar..." : "Keluar"));
  };
  paintLogout();
  logout.addEventListener("click", async () => {
    if (loggingOut) {
      return;
    }
    loggingOut = true;
    paintLogout();
    try {
      await authService.logout();
      showToast("Anda sudah keluar.", { type: "success" });
    } catch {
      // Sesi yang sudah tidak berlaku tetap dianggap keluar.
    }
    navigateTo(PARTNER_LOGIN_PATH);
  });

  const header = document.createElement("header");
  header.id = "partner_header";
  header.className = "flex min-w-0 items-center justify-between gap-3 rounded-[1.5rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] px-4 py-3 shadow-[var(--pb-shadow-soft)]";
  const brand = document.createElement("a");
  brand.href = PARTNER_HOME_PATH;
  brand.className = "flex min-w-0 items-center gap-3 no-underline";
  brand.setAttribute("aria-label", "Beranda Mitra Carlynk");
  brand.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(PARTNER_HOME_PATH);
  });
  const logoUrl = getAsset(brandConfig.uploadedLogoUrl);
  if (logoUrl) {
    const logo = document.createElement("img");
    logo.src = logoUrl;
    logo.alt = "";
    logo.className = "h-9 w-auto max-w-[7rem] object-contain";
    brand.append(logo);
  } else {
    // Tanpa logo, nama akun menggantikannya. Di samping logo tulisan ini
    // terpotong di kolom HP ("Mitra…"), jadi tidak ditampilkan bersama logo.
    const brandText = document.createElement("span");
    brandText.className = "grid min-w-0";
    brandText.append(
      text("span", "truncate text-[11px] font-bold text-[var(--pb-text-muted)]", "Akun"),
      text("span", "truncate text-sm font-black text-[var(--pb-text-strong)]", "Mitra Carlynk"),
    );
    brand.append(brandText);
  }
  const headerActions = document.createElement("div");
  headerActions.className = "flex shrink-0 items-center gap-2";
  headerActions.append(bell, logout);
  header.append(brand, headerActions);

  const heading = document.createElement("div");
  heading.id = `${pageId}_heading`;
  heading.className = "grid min-w-0 gap-0.5 px-1";
  // Judul saja; label kecil di atasnya hanya bila halaman memberinya.
  if (subtitle) {
    heading.append(text("p", "truncate text-xs font-bold text-[var(--pb-text-muted)]", subtitle));
  }
  heading.append(text("h1", "text-xl font-black leading-tight text-[var(--pb-text-strong)]", title));

  const content = document.createElement("div");
  content.id = `${pageId}_content`;
  content.className = "grid min-w-0 gap-4";

  const nav = CapsuleFooterNav({
    items: PARTNER_NAV_ITEMS,
    isActive: (item) => (item.path === PARTNER_HOME_PATH ? activePath === PARTNER_HOME_PATH : String(activePath).startsWith(item.path)),
    onNavigate: (path) => navigateTo(path),
    navId: "partner_footer_nav",
    containerId: "partner_footer_nav_container",
    idPrefix: "partner_nav",
    ariaLabel: "Menu akun Mitra",
    ds: "partner.mobile.footer",
  });

  page.append(header, heading, content, nav);

  return {
    root: page,
    setContent(...nodes) {
      content.replaceChildren(...nodes.flat().filter(Boolean));
    },
    dispose() {
      bell.dispose?.();
    },
  };
}

export function partnerMessage(message, id, tone = "muted") {
  const classes = {
    muted: "rounded-[1.25rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] px-4 py-3 text-sm text-[var(--pb-text-muted)]",
    error: "rounded-[1.25rem] border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-4 py-3 text-sm font-semibold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
    warning: "rounded-[1.25rem] border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-relaxed text-amber-900",
  };
  const node = text("p", classes[tone] ?? classes.muted, message);
  node.id = id;
  if (tone === "error") {
    node.setAttribute("role", "alert");
  }
  return node;
}

/** Tombol "Coba lagi" di bawah pesan gagal memuat. */
export function partnerRetry(id, onRetry) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = partnerButtonClass(false);
  button.append(createIcon("refresh", { className: "h-4 w-4" }), text("span", "", "Coba lagi"));
  button.addEventListener("click", onRetry);
  return button;
}

export function partnerButtonClass(primary) {
  return primary
    ? "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] px-4 text-xs font-black text-white no-underline shadow-[var(--pb-shadow-soft)] transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-60"
    : "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full border border-[var(--pb-border)] bg-white px-4 text-xs font-black text-[var(--pb-text)] no-underline transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] disabled:cursor-not-allowed disabled:opacity-60";
}

/** Lencana status: hijau untuk yang sudah selesai, abu-abu untuk yang menunggu. */
export function partnerBadge(label, done, id = "") {
  const node = text("span", done
    ? "inline-flex shrink-0 items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200"
    : "inline-flex shrink-0 items-center rounded-full bg-[var(--pb-surface-muted)] px-2.5 py-1 text-[11px] font-bold text-[var(--pb-text-muted)] ring-1 ring-[var(--pb-border)]", label);
  if (id) {
    node.id = id;
  }
  return node;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** "2026-12-20 09:00:00" -> "20 Des 2026". Dibaca sebagai teks, bukan Date, supaya sama di semua browser. */
export function partnerShortDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
  return match ? `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}` : "-";
}

/** "2026-12-28" -> "Senin, 28 Desember 2026". */
export function partnerLongDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
  if (!match) {
    return "-";
  }
  const day = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay();
  return `${DAYS[day]}, ${Number(match[3])} ${MONTHS_LONG[Number(match[2]) - 1]} ${match[1]}`;
}

export function text(tag, className, value) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}
