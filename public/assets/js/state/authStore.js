import { appStore } from "./store.js";
import { persistBuyerShowroomUrl } from "../utils/buyerShowroomUrl.js";
import { persistBuyerShowroomIcon } from "../utils/buyerShowroomIcon.js";
import { buyerSessionShowroomSlug } from "../utils/buyerSessionShowroom.js";

const NO_SESSION = Object.freeze({ user: null, actor: null, impersonation: null });

/**
 * Akun pembeli terikat per showroom (2026-12-18): login pembeli hanya berlaku
 * di showroom tempat ia login (user.session_showroom_slug). Di halaman
 * showroom lain pembeli tampil seperti pengunjung yang belum masuk, walau
 * cookie sesinya tetap ada: auth.user/role/isAuthenticated menjadi tamu,
 * sedangkan sesi aslinya tetap tersimpan di auth.session dan kembali
 * terlihat begitu pembeli membuka halaman showroom sesinya atau halaman
 * pembeli. Diatur per navigasi lewat scopeToShowroom() (core/app.js).
 *
 * auth.checked dipertahankan: patchState mengganti seluruh isi "auth".
 */
function publish(session, outsideSessionShowroom, action) {
  const visible = outsideSessionShowroom ? NO_SESSION : session;
  appStore.patchState("auth", {
    user: visible.user,
    actor: visible.actor,
    impersonation: visible.impersonation,
    isAuthenticated: Boolean(visible.user),
    role: visible.user?.role ?? "public",
    session,
    outsideSessionShowroom,
    checked: appStore.get("auth.checked", false),
  }, action);
  appStore.patchState("app.activeRole", visible.user?.role ?? "public", "auth:set-role");
  // Ikon dan alamat showroom halaman pembeli milik sesi aslinya; tidak
  // dihapus hanya karena pembeli sedang melihat showroom lain.
  if (!outsideSessionShowroom) {
    persistBuyerShowroomUrl(session.user);
    persistBuyerShowroomIcon(session.user);
  }
}

export const authStore = {
  setContext(context = {}) {
    const { user = null, actor = null, impersonation = null } = context ?? {};
    publish({ user, actor, impersonation }, false, "auth:set-context");
  },

  setUser(user) {
    this.setContext({ user, actor: null, impersonation: null });
  },

  patchUser(partialUser = {}) {
    const session = this.session();
    const current = session.user;
    if (!partialUser || typeof partialUser !== "object" || Array.isArray(partialUser)) {
      return this.user();
    }

    if (!current) {
      if (Object.keys(partialUser).length) {
        this.setContext({
          user: partialUser,
          actor: session.actor,
          impersonation: session.impersonation,
        });
        return partialUser;
      }
      return current;
    }

    const user = {
      ...current,
      ...partialUser,
    };

    publish({ ...session, user }, this.isOutsideSessionShowroom(), "auth:set-context");

    return user;
  },

  /**
   * Halaman yang akan dibuka milik showroom ini (kosong bila bukan halaman
   * satu showroom). Pembeli yang login di showroom lain tampil sebagai tamu
   * di sini. Mengembalikan true bila pembeli tampil sebagai tamu.
   */
  scopeToShowroom(showroomSlug) {
    const session = this.session();
    const sessionSlug = buyerSessionShowroomSlug(session.user);
    const slug = String(showroomSlug ?? "").trim().toLowerCase();
    const outside = Boolean(sessionSlug && slug && slug !== sessionSlug);
    if (outside !== this.isOutsideSessionShowroom()) {
      publish(session, outside, "auth:showroom-scope");
    }
    return outside;
  },

  /** Sesi yang benar-benar login, juga saat tampil sebagai tamu di showroom lain. */
  session() {
    return appStore.get("auth.session", null) ?? NO_SESSION;
  },

  sessionUser() {
    return this.session().user ?? null;
  },

  isOutsideSessionShowroom() {
    return appStore.get("auth.outsideSessionShowroom", false) === true;
  },

  user() {
    return appStore.get("auth.user", null);
  },

  actor() {
    return appStore.get("auth.actor", null);
  },

  impersonation() {
    return appStore.get("auth.impersonation", null);
  },

  role() {
    return appStore.get("auth.role", "public");
  },

  isAuthenticated() {
    return appStore.get("auth.isAuthenticated", false);
  },
};
