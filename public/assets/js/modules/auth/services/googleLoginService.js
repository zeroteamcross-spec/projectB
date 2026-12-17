import { googleAuthResource } from "../../../resources/googleAuthResource.js";
import { authStore } from "../../../state/authStore.js";

const ROLE_CONFIG = Object.freeze({
  buyer: {
    role: "buyer",
    slug: "buyer",
    label: "Buyer",
    title: "Google Login Buyer",
    subtitle: "Masuk atau daftar sebagai Buyer dengan Google.",
    warning: "Halaman ini hanya untuk akun Buyer.",
    home: "/buyer",
    googleEnabled: true,
  },
  admin: {
    role: "admin",
    slug: "admin",
    label: "Admin",
    title: "Google Login Admin",
    subtitle: "Masuk sebagai Admin yang sudah terdaftar.",
    warning: "Admin tetap menggunakan login user/password untuk saat ini.",
    home: "/admin",
    googleEnabled: false,
  },
  seller: {
    role: "seller",
    slug: "seller",
    label: "Showroom",
    title: "Google Login Showroom",
    // Hanya akun showroom yang sudah terdaftar; email baru diminta daftar
    // dulu (GoogleAuthService::resolveUser()).
    subtitle: "Masuk sebagai Showroom dengan Google.",
    warning: "Halaman ini hanya untuk akun Showroom yang sudah terdaftar.",
    home: "/seller",
    googleEnabled: true,
  },
  affiliate: {
    role: "affiliate_admin",
    slug: "affiliate",
    label: "Marketing",
    title: "Google Login Marketing",
    // Hanya akun marketing yang sudah dibuat showroom-nya; email lain
    // dijawab "Akun tidak aktif" (GoogleAuthService::resolveUser()).
    subtitle: "Masuk sebagai Marketing dengan Google.",
    warning: "Halaman ini hanya untuk akun Marketing yang sudah dibuat oleh showroom.",
    home: "/affiliate",
    googleEnabled: true,
  },
});

const ROLE_TO_SLUG = Object.freeze(Object.values(ROLE_CONFIG).reduce((carry, item) => {
  carry[item.role] = item.slug;
  return carry;
}, {}));

export const googleLoginService = {
  routes() {
    return Object.values(ROLE_CONFIG);
  },

  configForSlug(slug) {
    return ROLE_CONFIG[slug] ?? null;
  },

  configForRole(role) {
    return this.configForSlug(ROLE_TO_SLUG[role] ?? role);
  },

  async status() {
    return googleAuthResource.status();
  },

  async begin(config, next = "", showroomSlug = "") {
    if (!config?.role || !config.googleEnabled) {
      throw new Error(config?.warning || "Google Login tidak tersedia untuk level user ini.");
    }

    const status = await this.status();

    if (!status.enabled) {
      throw new Error("Google Login belum dikonfigurasi.");
    }

    const roleStatus = status.roles?.[config.slug] ?? status.roles?.[config.role] ?? null;

    if (roleStatus && roleStatus.enabled === false) {
      throw new Error(roleStatus.message || "Google Login tidak tersedia untuk level user ini.");
    }

    const result = await googleAuthResource.redirect(config.role, next, showroomSlug);

    if (!result.auth_url) {
      throw new Error("URL Google Login tidak tersedia.");
    }

    return result.auth_url;
  },

  async completeProfile(payload) {
    const result = await googleAuthResource.completeProfile(payload);

    if (result.user) {
      authStore.setContext({
        user: result.user,
        actor: null,
        impersonation: null,
      });
    }

    return result;
  },
};
