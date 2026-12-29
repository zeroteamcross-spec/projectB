import { authStore } from "../../../state/authStore.js";
import { NotificationBell } from "../../notifications/components/notificationBell.js";
import { CapsuleFooterNav } from "../../buyer/components/buyerCapsuleFooterNav.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { AFFILIATE_ACCOUNT_NAV_ITEMS } from "./affiliateNavItems.js";
import { attachProfileMenu } from "../../../layout/profileMenu.js";
import { ShowroomThemedBar } from "../../buyer/components/buyerMobileThemedBar.js";
import { affiliateHeaderShowroomSource } from "../services/affiliateHeaderShowroom.js";
import { publicContextService } from "../../public/services/publicContextService.js";

const STYLE_ID = "pb-affiliate-account-shell-style";

export { AFFILIATE_ACCOUNT_NAV_ITEMS };

export function AffiliateAccountLayout({
  activePath = "/affiliate",
  title = "Marketing",
  subtitle = "",
  icon = "affiliate",
  maxWidth = "max-w-[1180px]",
  children = [],
  actions = {},
} = {}) {
  ensureAffiliateAccountStyles();

  const page = document.createElement("section");
  page.className = `af-account-page mx-auto grid min-w-0 w-full max-w-[430px] gap-5 overflow-x-clip pb-28 text-[var(--pb-text)] md:${maxWidth} md:gap-6 md:pb-8`;
  page.dataset.ds = "affiliate.account.page";

  const content = document.createElement("section");
  content.className = "af-account-content grid min-w-0 gap-6";
  content.append(...children.filter(Boolean));

  page.append(
    affiliateTopNavigation({ activePath, title, icon, actions }),
    affiliateMobileTitle({ title, subtitle }),
    content,
    affiliateMobileFooterNav({
      activePath,
      items: AFFILIATE_ACCOUNT_NAV_ITEMS,
      onNavigate: (path) => actions.navigate?.(path),
    }),
  );

  // Header showroom selebar layar di luar kolom halaman: kolom itu memotong
  // isi yang melebar (overflow-x-clip).
  const root = document.createElement("section");
  root.className = "af-account-root grid min-w-0 w-full gap-4";
  root.append(affiliateShowroomHeader({ actions }), page);
  syncAffiliateTabBranding();
  return root;
}

const ACCOUNT_PATH = /^\/(?:affiliate|profile|notifications)(?:\/|$)/;

/**
 * Ikon dan judul tab browser mengikuti showroom Marketing ini. Datanya
 * sama dengan header (GET /affiliate/me, sekali per sesi); bila jawabannya
 * datang sesudah pengguna meninggalkan akun marketing, tidak dipasang.
 */
function syncAffiliateTabBranding() {
  const apply = (showroom) => {
    if (showroom && authStore.role() === "affiliate_admin" && ACCOUNT_PATH.test(window.location.pathname)) {
      publicContextService.applyAffiliateAccountBranding(showroom);
    }
  };
  const known = affiliateHeaderShowroomSource.cached();
  if (known !== undefined) {
    apply(known);
    return;
  }
  affiliateHeaderShowroomSource.load().then(apply).catch(() => {});
}

/**
 * Header rancangan showroom (warna, logo, lonceng, avatar), sama dengan
 * header halaman buyer. Logo membuka Dashboard marketing, bukan katalog:
 * membuka link sendiri ikut terhitung sebagai klik marketing.
 */
function affiliateShowroomHeader({ actions }) {
  return ShowroomThemedBar({
    id: "afacc_showroom_header",
    source: affiliateHeaderShowroomSource,
    brandLabel: "Dashboard marketing",
    actions: {
      navigate: (path) => actions.navigate?.(path),
      openCatalog: () => actions.navigate?.("/affiliate"),
    },
  });
}

function ensureAffiliateAccountStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Dulu putih karena halaman ini berdiri di atas video gelap. Kanvasnya
       sekarang krem, jadi judul dan deskripsinya ikut warna teks tema. */
    .af-account-page,
    .af-account-page > header,
    .af-account-page [data-ds="shared.section_header"],
    .af-account-page [data-ds="shared.section_header"] h1,
    .af-account-page [data-ds="shared.section_header"] p {
      color: var(--pb-text);
    }
    .af-account-page [data-ds="shared.section_header"] p {
      opacity: .82;
    }
    .af-account-page article,
    .af-account-page section,
    .af-account-page div {
      min-width: 0;
    }
  `;
  document.head.append(style);
}

export function affiliateAccountActions(context) {
  return {
    navigate(path) {
      context?.router?.navigate(path);
    },
  };
}

/** Judul halaman di bawah header showroom. */
function affiliateMobileTitle({ title, subtitle }) {
  const header = document.createElement("header");
  header.id = "afacc_mobile_title";
  header.className = "relative grid min-w-0 gap-0.5 px-1 md:hidden";
  header.dataset.ds = "affiliate.account.mobile_header";
  header.append(
    textNode("p", "truncate text-xs font-bold text-[var(--pb-text-muted)]", subtitle || "Akun marketing"),
    textNode("h1", "truncate text-lg font-black leading-tight tracking-normal text-[var(--pb-text-strong)]", title),
  );
  return header;
}

function affiliateTopNavigation({ activePath, title, icon, actions }) {
  const nav = document.createElement("nav");
  nav.id = "afacc_desktop_top_nav";
  nav.className = "sticky top-0 z-40 hidden min-w-0 items-center justify-between gap-3 rounded-[1.75rem] border border-[var(--pb-border)] bg-[color-mix(in_srgb,var(--pb-surface-card)_92%,transparent)] p-3 text-[var(--pb-text)] shadow-[var(--pb-shadow-card)] backdrop-blur-xl md:flex";
  nav.setAttribute("aria-label", "Navigasi marketing desktop");

  const brand = document.createElement("section");
  brand.className = "flex min-w-0 items-center gap-3 px-1";
  brand.append(
    iconBox(icon, "h-11 w-11 rounded-full bg-[linear-gradient(135deg,var(--pb-btn-primary-from),var(--pb-btn-primary-to))] text-white shadow-[var(--pb-shadow-soft)]"),
    textNode("strong", "truncate text-sm font-black text-[var(--pb-text)]", title),
  );

  const links = document.createElement("section");
  links.className = "flex min-w-0 flex-wrap items-center justify-end gap-1 lg:gap-2";
  AFFILIATE_ACCOUNT_NAV_ITEMS.forEach((item) => {
    links.append(desktopNavLink(item, activePath, actions));
  });

  const actionGroup = document.createElement("section");
  actionGroup.className = "inline-flex shrink-0 items-center justify-end gap-2";
  actionGroup.append(
    NotificationBell({ idPrefix: "af_desktop", onNavigate: actions.navigate, withBackdrop: true }),
    profileButton({ idPrefix: "af_desktop" }),
  );

  const right = document.createElement("section");
  right.className = "flex min-w-0 items-center justify-end gap-2";
  right.append(links, actionGroup);

  nav.append(brand, right);
  return nav;
}

function desktopNavLink(item, activePath, actions) {
  const active = isActiveNav(item, activePath);
  const link = document.createElement("a");
  link.href = item.path;
  link.id = `afacc_nav_desktop_${item.id}`;
  link.className = active
    ? "inline-flex min-w-0 items-center justify-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_12%,white)] px-3 py-2 text-xs font-black text-[var(--pb-brand-secondary)] no-underline shadow-[var(--pb-shadow-soft)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] xl:px-4"
    : "inline-flex min-w-0 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-[var(--pb-text-muted)] no-underline transition hover:bg-[var(--pb-surface-muted)] hover:text-[var(--pb-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)] xl:px-4";
  if (active) {
    link.setAttribute("aria-current", "page");
  }
  link.addEventListener("click", (event) => {
    event.preventDefault();
    actions.navigate?.(item.path);
  });
  link.append(
    iconBox(item.icon, active ? "h-7 w-7 rounded-full text-[var(--pb-brand-secondary)]" : "h-7 w-7 rounded-full text-[var(--pb-text-muted)]"),
    textNode("span", "hidden truncate lg:inline", item.label),
  );
  return link;
}

function profileButton({ compact = false, idPrefix = "af" } = {}) {
  const user = authStore.user() ?? {};
  const button = document.createElement("button");
  button.type = "button";
  button.className = compact
    ? "inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/92 text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-white/70 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]"
    : "inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-xs font-black text-[var(--pb-brand-secondary)] shadow-[var(--pb-shadow-card)] ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  button.id = `${idPrefix}_profile_button`;
  button.setAttribute("aria-label", "Buka menu profil");
  button.title = "Profil";
  // Sama dengan avatar showroom dan buyer: klik membuka menu kecil berisi
  // "Profil Saya" dan "Logout" (layout/profileMenu.js), bukan langsung /profile.
  const menu = attachProfileMenu(button, {
    getUser: () => authStore.user() ?? user,
    getRole: () => authStore.role(),
    idPrefix,
  });
  button.dispose = () => menu.dispose();
  button.textContent = initials(user);
  return button;
}

function isActiveNav(item, activePath) {
  if (item.path === "/affiliate") {
    return activePath === "/affiliate";
  }
  return String(activePath ?? "").startsWith(item.path);
}

// Menu bawah HP: desain kapsul yang sama dengan menu bawah buyer.
function affiliateMobileFooterNav({ items = AFFILIATE_ACCOUNT_NAV_ITEMS, activePath = "/affiliate", onNavigate = null } = {}) {
  return CapsuleFooterNav({
    items,
    isActive: (item) => isActiveNav(item, activePath),
    onNavigate,
    navId: "afacc_mobile_footer_nav",
    containerId: "afacc_mobile_footer_nav_container",
    idPrefix: "afacc_nav_mobile",
    ariaLabel: "Navigasi akun marketing mobile",
    ds: "affiliate.mobile.footer",
  });
}

function initials(user) {
  const source = String(user?.name ?? user?.full_name ?? user?.email ?? "A").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || "A";
}

function iconBox(icon, className) {
  const wrap = document.createElement("span");
  wrap.className = `inline-flex shrink-0 items-center justify-center ${className}`;
  wrap.append(createIcon(icon, { className: "block h-5 w-5 leading-none" }));
  return wrap;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className ?? "";
  node.textContent = text ?? "";
  return node;
}
