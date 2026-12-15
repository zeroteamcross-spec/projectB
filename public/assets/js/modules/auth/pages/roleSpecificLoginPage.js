import { createPageLifecycle } from "../../../core/lifecycle.js";
import { authStore } from "../../../state/authStore.js";
import { EmailVerificationPanel } from "../../../ui/composites/emailVerificationPanel.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { roleSpecificLoginService } from "../services/roleSpecificLoginService.js";
import { emailVerificationFromError } from "../services/emailVerificationService.js";
import { buyerLoginCredentials } from "../services/buyerLoginCredentials.js";
import { hostForRole, currentHost } from "../../../core/roleHosts.js";
import { defaultLoginPath } from "../../../config/authUxConfig.js";
import { AuthSplitLayout, authField, authHeading, authMessage, authSubmitButton } from "../components/authSplitLayout.js";

export function RoleSpecificLoginPage({ roleSlug } = {}) {
  let root = null;
  const config = roleSpecificLoginService.configForSlug(roleSlug);
  const state = {
    isSubmitting: false,
    error: "",
    fieldErrors: {},
    // Diisi ulang setelah login gagal supaya tidak perlu diketik lagi.
    // Password sengaja tidak disimpan.
    identifier: "",
    // Pendaftaran showroom yang emailnya belum dikonfirmasi: { email,
    // password, state }. Hanya di sini password ditahan di memori, selama
    // panel kode terbuka, untuk kirim ulang atau ganti email.
    verification: null,
    verificationWidget: null,
    // Animasi masuk hanya pada gambar pertama halaman ini.
    entered: false,
  };

  return createPageLifecycle({
    bootstrap() {
      state.isSubmitting = false;
      state.error = "";
      state.fieldErrors = {};
      state.identifier = "";
      state.entered = false;
      closeVerification(state);
    },
    mount(context) {
      root = document.createElement("div");
      root.className = "min-w-0";
      render(root, context, config, state);
      return root;
    },
    hydrate(context) {
      render(root, context, config, state);
    },
    dispose() {
      closeVerification(state);
    },
  });
}

function closeVerification(state) {
  state.verificationWidget?.dispose?.();
  state.verificationWidget = null;
  state.verification = null;
}

/**
 * Panel kode konfirmasi email, dibuat sekali selama pendaftar berada di
 * langkah ini supaya kode yang sedang diketik tidak hilang saat render ulang.
 */
function verificationPanel(context, config, state, root) {
  if (!state.verificationWidget) {
    const rerender = () => render(root, context, config, state);
    state.verificationWidget = EmailVerificationPanel({
      idPrefix: `role_login_${config.slug}_verify`,
      credentials: { email: state.verification.email, password: state.verification.password },
      state: state.verification.state,
      // Tanpa kartu sendiri: panel ini sudah berada di kartu login.
      className: "grid min-w-0 gap-4",
      onConfirmed: (user) => {
        closeVerification(state);
        showToast("Email berhasil dikonfirmasi.", {
          type: "success",
          key: `role-login-${config.slug}-verified`,
          dedupeMs: 3000,
        });
        // Pendaftaran yang baru dikonfirmasi belum memilih paket dan belum
        // membayar: /daftar-showroom melanjutkannya di langkah pilih paket.
        context.router.navigate(user?.is_approved ? config.home : "/daftar-showroom");
      },
      onEmailChanged: (email) => {
        state.identifier = email;
        if (state.verification) {
          state.verification.email = email;
        }
      },
      onRestart: () => {
        closeVerification(state);
        context.router.navigate("/daftar-showroom");
      },
      backLabel: "Masuk dengan akun lain",
      onBack: () => {
        closeVerification(state);
        rerender();
      },
    });
  }

  return state.verificationWidget.element;
}

function render(root, context, config, state) {
  if (!root) {
    return;
  }

  if (!config) {
    context.router.navigate("/auth");
    return;
  }

  // Sesi yang sudah login sebagai peran YANG SAMA dengan halaman login ini
  // tidak ada gunanya melihat panel "Sesi aktif" dulu lalu mengeklik "Buka
  // dashboard" sendiri -- itu satu langkah tambahan yang tidak menawarkan
  // pilihan apa pun (dashboardnya memang cuma satu). Langsung diarahkan.
  // Peran yang BERBEDA tetap ditampilkan panelnya karena itu titik keputusan
  // sungguhan (user perlu logout dulu sebelum masuk sebagai peran ini).
  if (authStore.isAuthenticated() && authStore.role() === config.role) {
    context.router.navigate(config.home);
    return;
  }

  let content;
  if (authStore.isAuthenticated()) {
    content = activeSessionPanel({ config, router: context.router });
  } else if (state.verification) {
    content = verificationPanel(context, config, state, root);
  } else {
    content = loginPanel({
      config,
      isSubmitting: state.isSubmitting,
      error: state.error,
      fieldErrors: state.fieldErrors,
      identifier: state.identifier,
      onSubmit: (payload) => submitRoleLogin(payload, context, config, state, root),
    });
  }

  const frame = AuthSplitLayout({
    id: `role_login_${config.slug}_frame`,
    back: backToLanding(context.router),
    content: [content],
    enter: !state.entered,
  });
  state.entered = true;
  root.replaceChildren(frame);
}

// Host peran (showroom/app/marketing/admin) tidak melayani halaman landing
// publik ("/") -- domainRouteGuard akan melempar path itu balik ke halaman
// dashboard/login perannya sendiri begitu di-render, bukan ke landing yang
// sebenarnya. Jadi dari host peran, tombol ini harus benar-benar pindah host
// ke domain utama, bukan sekadar router.navigate("/") yang cuma pushState di
// host yang sama.
function backToLanding(router) {
  return {
    id: "role_login_back_landing_button",
    label: "Kembali ke beranda",
    onClick: () => {
      const defaultHost = hostForRole("default");
      if (defaultHost && defaultHost !== currentHost()) {
        window.location.href = `${window.location.protocol}//${defaultHost}/`;
        return;
      }
      router.navigate("/");
    },
  };
}

function loginPanel({ config, isSubmitting, error, fieldErrors, identifier, onSubmit }) {
  const section = document.createElement("section");
  section.id = `role_login_${config.slug}_panel`;
  section.className = "grid min-w-0 gap-6";
  section.append(
    authHeading({ title: config.title, subtitle: "Selamat datang kembali. Masuk untuk melanjutkan." }),
    loginForm({ config, isSubmitting, error, fieldErrors, identifier, onSubmit }),
  );
  return section;
}

function loginForm({ config, isSubmitting, error, fieldErrors = {}, identifier = "", onSubmit }) {
  const form = document.createElement("form");
  form.className = "pbauth-form";
  const isBuyer = config.role === "buyer";
  form.append(
    authField({
      id: `role_login_${config.slug}_email_input`,
      name: isBuyer ? "identifier" : "email",
      label: isBuyer ? "Username atau email" : "Email",
      type: isBuyer ? "text" : "email",
      icon: isBuyer ? "user" : "envelope",
      placeholder: isBuyer ? "Masukkan username atau email" : "Masukkan email",
      value: identifier,
      autocomplete: "username",
      error: fieldErrors.email || fieldErrors.buyer_username,
    }),
    authField({
      id: `role_login_${config.slug}_password_input`,
      name: "password",
      label: "Password",
      type: "password",
      icon: "lock",
      placeholder: "Masukkan password",
      autocomplete: "current-password",
      error: fieldErrors.password,
    }),
  );

  if (error) {
    form.append(authMessage(error, "error", `role_login_${config.slug}_error`));
  }

  form.append(authSubmitButton({
    id: `role_login_${config.slug}_submit_button`,
    label: isSubmitting ? "Memproses..." : "Masuk",
    busy: isSubmitting,
  }));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    onSubmit?.(isBuyer
      ? buyerLoginCredentials(data.identifier, data.password)
      : { email: data.email, password: data.password });
  });

  return form;
}

function activeSessionPanel({ config, router }) {
  const currentUser = authStore.user();
  const currentRole = authStore.role();
  const section = document.createElement("section");
  section.id = `role_login_${config.slug}_active_session`;
  section.className = "grid min-w-0 gap-6";

  const card = document.createElement("div");
  card.className = "pbauth-session";
  const eyebrow = document.createElement("p");
  eyebrow.className = "pbauth-session-eyebrow";
  eyebrow.textContent = "Sesi aktif";
  const name = document.createElement("p");
  name.className = "pbauth-session-name";
  name.textContent = currentUser?.name ?? currentUser?.email ?? "Akun aktif";
  const body = document.createElement("p");
  body.className = "pbauth-session-text";
  body.textContent = currentRole === config.role
    ? `Anda sudah masuk sebagai ${config.label}.`
    : `Anda sedang masuk sebagai ${roleLabel(currentRole)}. Logout dari profil sebelum masuk sebagai ${config.label}.`;
  card.append(eyebrow, name, body);

  const dashboard = authSubmitButton({
    id: `role_login_${config.slug}_session_dashboard_button`,
    type: "button",
    label: currentRole === config.role ? "Buka dashboard" : "Buka dashboard aktif",
    onClick: () => router.navigate(currentRole === config.role ? config.home : roleSpecificLoginService.configForRole(currentRole).home),
  });

  section.append(authHeading({ title: config.title }), card, dashboard);
  return section;
}

async function submitRoleLogin(payload, context, config, state, root) {
  state.isSubmitting = true;
  state.error = "";
  state.fieldErrors = {};
  state.identifier = payload.email ?? payload.buyer_username ?? "";
  render(root, context, config, state);

  try {
    const result = await roleSpecificLoginService.login(config, payload);
    showToast(`Login ${config.label} berhasil.`, {
      type: "success",
      key: `role-login-${config.slug}-success`,
      dedupeMs: 3000,
    });

    // Kalau tujuannya ada di subdomain lain, navigateTo() (dipanggil oleh
    // router.navigate() di bawah) sudah menangani ini sendiri lewat
    // location.replace() langsung -- lihat core/router.js.
    context.router.navigate(result.target);
    // Router.navigate() only sets location.hash; the actual page swap runs on
    // the next hashchange tick, and can take a while since it waits for the
    // destination role's dashboard data to preload first. Re-rendering this
    // page in the meantime — now authenticated — used to flash the "sesi
    // aktif, sudah login sebagai X" guard panel (mislabeling the role, since
    // this page's own config is stale) right before the real dashboard took
    // over. Leaving this page as-is (still showing "Memproses...") avoids
    // that misleading flash; it disappears the moment the route swap lands.
    return;
  } catch (error) {
    const verification = config.role === "seller" ? emailVerificationFromError(error) : null;
    if (verification) {
      state.isSubmitting = false;
      state.verification = { email: payload.email, password: payload.password, state: verification };
      render(root, context, config, state);
      return;
    }

    if (error?.response?.meta?.google_login_required) {
      state.isSubmitting = false;
      render(root, context, config, state);

      const useGoogle = await confirmDialog({
        title: "Masuk dengan Google",
        message: "Akun ini sudah terhubung ke Google, jadi tidak bisa lagi masuk dengan password. Silakan lanjutkan dengan Google.",
        confirmLabel: "Masuk dengan Google",
        cancelLabel: "Batal",
        tone: "info",
        key: "role-login-google-required",
      });

      if (useGoogle) {
        context.router.navigate(defaultLoginPath("buyer"));
      }
      return;
    }

    state.fieldErrors = error?.errors && !Array.isArray(error.errors) ? error.errors : {};
    state.error = Object.keys(state.fieldErrors).length
      ? "Periksa kembali isian yang ditandai."
      : (error.message || "Login gagal.");
    showToast(state.error, {
      type: "error",
      key: `role-login-${config.slug}-error`,
      dedupeMs: 3000,
    });
  }

  state.isSubmitting = false;
  render(root, context, config, state);
}

function roleLabel(role) {
  return roleSpecificLoginService.configForRole(role)?.label ?? role ?? "publik";
}
