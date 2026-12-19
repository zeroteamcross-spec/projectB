import { authService } from "../../../core/auth.js";
import { roleLabel as labelPeran } from "../../../core/roleLabels.js";
import { buyerLoginShowroomField } from "../../../layout/buyerLoginBranding.js";

const ROLE_HOMES = {
  public: "/",
  buyer: "/buyer",
  seller: "/seller",
  admin: "/admin",
  affiliate_admin: "/affiliate",
};

export const publicAuthLandingService = {
  async loginForRole(selectedRole, credentials) {
    const response = await authService.login(credentials);
    const actualRole = authService.user()?.role ?? "public";

    if (actualRole !== selectedRole) {
      await authService.logout();
      const error = new Error(this.roleMismatchMessage(selectedRole, actualRole));
      error.code = "ROLE_MISMATCH";
      error.selectedRole = selectedRole;
      error.actualRole = actualRole;
      throw error;
    }

    return response;
  },

  // Perannya baru diketahui setelah masuk: showroom yang sedang dibuka ikut
  // dikirim, dan server hanya memakainya untuk akun pembeli.
  async login(credentials) {
    return authService.login({ ...credentials, ...(await buyerLoginShowroomField(window.location.pathname)) });
  },

  async registerForRole(selectedRole, payload) {
    if (!this.canRegisterRole(selectedRole)) {
      throw new Error(`Registrasi ${this.roleLabel(selectedRole)} tidak tersedia dari halaman ini.`);
    }

    await authService.register({
      ...payload,
      role: selectedRole,
    });

    if (selectedRole !== "buyer") {
      return { authenticated: false };
    }

    await this.loginForRole(selectedRole, {
      email: payload.email,
      password: payload.password,
    });

    return { authenticated: true };
  },

  logout() {
    return authService.logout();
  },

  supportedRoles() {
    return ["buyer", "seller", "admin", "affiliate_admin"];
  },

  normalizeRole(role) {
    return this.supportedRoles().includes(role) ? role : "buyer";
  },

  normalizeAuthMode(mode) {
    return mode === "register" ? "register" : "login";
  },

  canRegisterRole(role) {
    // Seller registration lives on its own page (#/daftar-showroom) because it
    // also captures showroom, slug, and bank details.
    return role === "buyer";
  },

  registerPathForRole(role) {
    return role === "seller" ? "/daftar-showroom" : null;
  },

  homeForRole(role) {
    return ROLE_HOMES[role] ?? ROLE_HOMES.public;
  },

  canOpenPath(role, path) {
    if (!path || typeof path !== "string") {
      return false;
    }

    if (role === "admin") {
      return path === "/admin" || path.startsWith("/admin/");
    }

    if (role === "affiliate_admin") {
      return path === "/affiliate" || path.startsWith("/affiliate/");
    }

    if (role === "buyer") {
      return path === "/buyer" || path.startsWith("/buyer/");
    }

    if (role === "seller") {
      return path === "/seller" || path.startsWith("/seller/");
    }

    return path === "/" || path.startsWith("/cars/") || path.startsWith("/transactions/");
  },

  resolveAfterLogin({ selectedRole, actualRole, fromPath }) {
    if (actualRole === selectedRole && this.canOpenPath(actualRole, fromPath)) {
      return fromPath;
    }

    return this.homeForRole(actualRole);
  },

  roleMismatchMessage(selectedRole, actualRole) {
    return `Akun ${this.roleLabel(actualRole)} tidak bisa masuk lewat jalur ${this.roleLabel(selectedRole)}.`;
  },

  roleLabel(role) {
    return labelPeran(role);
  },

  roleCopy(role) {
    if (role === "seller") {
      return {
        title: "Masuk sebagai showroom",
        description: "Kelola showroom, listing, dan transaksi.",
      };
    }

    if (role === "admin") {
      return {
        title: "Masuk sebagai admin",
        description: "Pantau user, approval, dan operasional.",
      };
    }

    if (role === "affiliate_admin") {
      return {
        title: "Login sebagai marketing",
        description: "Pantau aktivitas, ledger, dan settlement.",
      };
    }

    return {
      title: "Masuk sebagai buyer",
      description: "Lanjutkan transaksi dan pembayaran.",
    };
  },
};
