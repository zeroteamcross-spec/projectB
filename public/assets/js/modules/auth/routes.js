// Halaman login diunduh terpisah saat dibuka (core/lazyPage.js).
import {
  GoogleLoginChooserPage,
  GoogleLoginCompletePage,
  GoogleLoginPage,
  RoleSpecificLoginPage,
} from "./pages/lazyAuthPages.js";
import { googleLoginService } from "./services/googleLoginService.js";
import { roleSpecificLoginService } from "./services/roleSpecificLoginService.js";
import { getLastViewedPublicContextPath, publicContextPathFromRedirect } from "../../utils/lastViewedPublicContext.js";

const roleLoginRoutes = roleSpecificLoginService.routes().map((config) => ({
  name: `auth.login.${config.slug}`,
  path: `/login/${config.slug}`,
  shell: "public",
  role: "public",
  page: () => RoleSpecificLoginPage({ roleSlug: config.slug }),
  load: RoleSpecificLoginPage.load,
  workingStateKey: null,
}));

const googleLoginRoutes = googleLoginService.routes().map((config) => ({
  name: `auth.google-login.${config.slug}`,
  path: `/google-login/${config.slug}`,
  shell: "public",
  role: "public",
  // Buyer arrives here with no slug of its own in the route pattern (unlike
  // the showroom-scoped /s/:slug/login route), but the actual URL usually
  // still carries one: the guard that bounces an unauthenticated visitor
  // here always appends ?from=<the page they were trying to reach>, and
  // that path is showroom- or marketing-scoped whenever the visitor was
  // anywhere under one (not just its bare root -- car detail, checkout, any
  // buyer-only page). publicContextPathFromRedirect() reads that first, and
  // returns the right kind of link (showroom catalog vs. marketing landing);
  // getLastViewedPublicContextPath() (localStorage, tracks whichever of the
  // two was viewed most recently) fills the gap where `from` itself isn't
  // scoped to either. The button is unconditional either way -- falling
  // back to "/public" (the public catalog alias, see landingPageRegistry.js)
  // rather than disappearing keeps its presence predictable instead of
  // depending on state the visitor can't see. It used to fall back to "/",
  // but "/" is the SaaS marketing landing page (or, on the buyer subdomain,
  // bounces straight to the buyer dashboard's login wall) -- neither is a
  // catalog.
  load: GoogleLoginPage.load,
  page: (context) => GoogleLoginPage({
    roleSlug: config.slug,
    ...(config.slug === "buyer" ? {
      footerLink: {
        label: "Kembali ke Katalog",
        path: publicContextPathFromRedirect(context?.query?.from) || getLastViewedPublicContextPath() || "/public",
        // "button": tautan kembali di atas formulir, saat ini disembunyikan
        // (halaman login tanpa tautan kembali, lihat googleLoginPage.js).
        variant: "button",
      },
    } : {}),
    // Showroom dan marketing tetap bisa masuk dengan email & password dari
    // halaman ini.
    ...(config.slug === "seller" || config.slug === "affiliate" ? {
      footerLink: { label: "Masuk dengan Email & Password", path: `/login/${config.slug}` },
    } : {}),
  }),
  workingStateKey: null,
}));

export const authRoutes = [
  ...roleLoginRoutes,
  {
    name: "auth.google-login",
    path: "/google-login",
    shell: "public",
    role: "public",
    page: () => GoogleLoginChooserPage(),
    load: GoogleLoginChooserPage.load,
    workingStateKey: null,
  },
  ...googleLoginRoutes,
  {
    name: "auth.google-login.complete",
    path: "/google-login/complete",
    shell: "public",
    role: "public",
    page: () => GoogleLoginCompletePage(),
    load: GoogleLoginCompletePage.load,
    workingStateKey: null,
  },
];
