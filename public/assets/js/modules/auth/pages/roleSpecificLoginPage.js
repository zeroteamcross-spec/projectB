import { createPageLifecycle } from "../../../core/lifecycle.js";
import { authStore } from "../../../state/authStore.js";
import { EmailVerificationPanel } from "../../../ui/composites/emailVerificationPanel.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { roleSpecificLoginService } from "../services/roleSpecificLoginService.js";
import { googleLoginService } from "../services/googleLoginService.js";
import { emailVerificationFromError } from "../services/emailVerificationService.js";
import { buyerLoginCredentials } from "../services/buyerLoginCredentials.js";
import { defaultLoginPath } from "../../../config/authUxConfig.js";
import { returnPathWithin } from "../../../utils/returnPath.js";
import { sellerRegistrationComplete } from "../../../utils/sellerRegistration.js";
import { AuthSplitLayout, authDivider, authField, authHeading, authMessage, authSecondaryButton, authSubmitButton } from "../components/authSplitLayout.js";
import { PasswordResetPanel, forgotPasswordLink } from "../components/passwordResetPanel.js";

// Jawaban server untuk email tanpa akun marketing atau akun marketing yang
// dinonaktifkan showroom (GoogleAuthService::marketingAccountInactive()).
const MARKETING_INACTIVE_REASON = "marketing_account_inactive";
const MARKETING_INACTIVE_MESSAGE = "Akun tidak aktif, silahkan hubungi Showroom anda";

export function RoleSpecificLoginPage({ roleSlug } = {}) {
  let root = null;
  const config = roleSpecificLoginService.configForSlug(roleSlug);
  const state = {
    isSubmitting: false,
    // Sedang membuka halaman Google (tombol "Login Google").
    googleBusy: false,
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
    // Panel "Lupa password?" (hanya login showroom), dibuat sekali selama
    // terbuka supaya isiannya tidak hilang saat render ulang.
    resetWidget: null,
    // Pesan di atas tombol Masuk, mis. setelah password berhasil diganti.
    notice: "",
    // Animasi masuk hanya pada gambar pertama halaman ini.
    entered: false,
  };

  // Kembali dari halaman Google lewat tombol Back bisa memulihkan halaman ini
  // dari cache browser, lengkap dengan tombol yang masih "Membuka Google...".
  let lastContext = null;
  const onPageShow = (event) => {
    if (event.persisted && state.googleBusy) {
      state.googleBusy = false;
      render(root, lastContext, config, state);
    }
  };

  return createPageLifecycle({
    bootstrap() {
      state.isSubmitting = false;
      state.googleBusy = false;
      state.error = "";
      state.fieldErrors = {};
      state.identifier = "";
      state.notice = "";
      state.entered = false;
      closeVerification(state);
      closeReset(state);
    },
    mount(context) {
      lastContext = context;
      root = document.createElement("div");
      root.className = "min-w-0";
      render(root, context, config, state);
      showGoogleResult(context, config, state, root);
      window.addEventListener("pageshow", onPageShow);
      return root;
    },
    hydrate(context) {
      lastContext = context;
      render(root, context, config, state);
    },
    dispose() {
      window.removeEventListener("pageshow", onPageShow);
      closeVerification(state);
      closeReset(state);
    },
  });
}

function closeVerification(state) {
  state.verificationWidget?.dispose?.();
  state.verificationWidget = null;
  state.verification = null;
}

function closeReset(state) {
  state.resetWidget?.dispose?.();
  state.resetWidget = null;
}

/**
 * "Lupa password?" dari formulir login showroom. Berhasil: kembali ke
 * formulir login dengan email terisi dan pesan bahwa password sudah diganti.
 * Tidak ada login otomatis.
 */
function openReset(context, config, state, root, email) {
  // Login atau Google yang sedang berjalan tidak ditimpa.
  if (state.isSubmitting || state.googleBusy) {
    return;
  }
  closeReset(state);
  state.error = "";
  state.fieldErrors = {};
  state.notice = "";
  state.identifier = email;
  state.resetWidget = PasswordResetPanel({
    idPrefix: `role_login_${config.slug}_reset`,
    email,
    onDone: (doneEmail, message) => {
      closeReset(state);
      state.identifier = doneEmail;
      state.notice = message;
      render(root, context, config, state);
      focusPasswordSoon(root, config);
    },
  });
  render(root, context, config, state);
}

function leaveReset(context, config, state, root) {
  state.identifier = state.resetWidget?.email?.() || state.identifier;
  closeReset(state);
  render(root, context, config, state);
}

function focusPasswordSoon(root, config) {
  window.requestAnimationFrame(() => {
    root?.querySelector(`#role_login_${config.slug}_password_input`)?.focus({ preventScroll: true });
  });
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
        context.router.navigate(sellerRegistrationComplete(user) ? config.home : "/daftar-showroom");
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
    context.router.navigate(requestedPage(context, [config.home]) || config.home);
    return;
  }

  let content;
  let back = null;
  if (authStore.isAuthenticated()) {
    content = activeSessionPanel({ config, router: context.router });
  } else if (state.verification) {
    content = verificationPanel(context, config, state, root);
  } else if (state.resetWidget) {
    content = state.resetWidget.element;
    back = {
      id: `role_login_${config.slug}_reset_back_button`,
      label: "Kembali ke halaman masuk",
      onClick: () => leaveReset(context, config, state, root),
    };
  } else {
    content = loginPanel({
      config,
      isSubmitting: state.isSubmitting,
      error: state.error,
      notice: state.notice,
      fieldErrors: state.fieldErrors,
      identifier: state.identifier,
      onSubmit: (payload) => submitRoleLogin(payload, context, config, state, root),
      // Tombol Google hanya di Login Showroom dan Login Marketing.
      google: ["seller", "affiliate"].includes(config.slug) && googleLoginService.configForSlug(config.slug)?.googleEnabled
        ? { busy: state.googleBusy, onClick: () => beginGoogleLogin(context, config, state, root) }
        : null,
      // Lupa password hanya untuk pemilik showroom (server menolak peran lain
      // tanpa memberi tahu, lihat PasswordResetService).
      onForgotPassword: config.slug === "seller"
        ? (email) => openReset(context, config, state, root, email)
        : null,
    });
  }

  const frame = AuthSplitLayout({
    id: `role_login_${config.slug}_frame`,
    back,
    content: [content],
    enter: !state.entered,
  });
  state.entered = true;
  root.replaceChildren(frame);
}

function loginPanel({ config, isSubmitting, error, notice = "", fieldErrors, identifier, onSubmit, google = null, onForgotPassword = null }) {
  const section = document.createElement("section");
  section.id = `role_login_${config.slug}_panel`;
  section.className = "grid min-w-0 gap-6";
  section.append(
    authHeading({ title: config.title, hidden: true }),
    loginForm({ config, isSubmitting, error, notice, fieldErrors, identifier, onSubmit, google, onForgotPassword }),
  );
  // Calon Marketing mendaftar lewat link pendaftaran dari showroom
  // (/affiliate/daftar/{showroom}), bukan dari halaman ini.
  if (config.slug === "affiliate") {
    const hint = document.createElement("p");
    hint.id = "role_login_affiliate_signup_hint";
    hint.className = "text-center text-sm leading-relaxed text-slate-500";
    hint.textContent = "Belum punya akun? Minta link pendaftaran Marketing ke showroom Anda.";
    section.append(hint);
  }
  return section;
}

function loginForm({ config, isSubmitting, error, notice = "", fieldErrors = {}, identifier = "", onSubmit, google = null, onForgotPassword = null }) {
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

  if (onForgotPassword) {
    form.append(forgotPasswordLink({
      id: `role_login_${config.slug}_forgot_password_button`,
      // Email yang sudah diketik ikut dibawa ke langkah lupa password.
      onClick: () => onForgotPassword(String(form.elements.namedItem("email")?.value ?? "").trim()),
    }));
  }

  if (notice && !error) {
    const noticeBox = authMessage(notice, "info", `role_login_${config.slug}_notice`);
    noticeBox.setAttribute("role", "status");
    form.append(noticeBox);
  }

  if (error) {
    form.append(authMessage(error, "error", `role_login_${config.slug}_error`));
  }

  form.append(authSubmitButton({
    id: `role_login_${config.slug}_submit_button`,
    label: isSubmitting ? "Memproses..." : "Masuk",
    busy: isSubmitting,
  }));

  // Tepat di bawah tombol Masuk: akun showroom yang sudah terdaftar bisa
  // masuk dengan Google (email baru diminta daftar dulu oleh server).
  if (google) {
    const googleButton = authSecondaryButton({
      id: `role_login_${config.slug}_google_button`,
      label: google.busy ? "Membuka Google..." : "Login Google",
      leading: googleGlyph(),
      onClick: google.onClick,
    });
    googleButton.classList.add("is-google");
    googleButton.disabled = google.busy || isSubmitting;
    if (google.busy) {
      googleButton.setAttribute("aria-busy", "true");
    }
    form.append(authDivider("atau"), googleButton);
  }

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

  section.append(authHeading({ title: config.title, hidden: true }), card, dashboard);
  return section;
}

/** Huruf "G" Google, sama dengan tombol di /google-login/buyer. */
function googleGlyph() {
  const glyph = document.createElement("span");
  glyph.className = "pbauth-google";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "G";
  return glyph;
}

/**
 * Membuka halaman Google. Hasilnya kembali lewat /api/auth/google/callback di
 * host ini: berhasil ke dashboard, gagal ke /google-login/complete (Login
 * Marketing: kembali ke halaman ini, lihat showGoogleResult()).
 */
async function beginGoogleLogin(context, config, state, root) {
  // Email yang sudah diketik tetap ada saat halaman digambar ulang.
  state.identifier = root?.querySelector(`#role_login_${config.slug}_email_input`)?.value ?? state.identifier;
  state.googleBusy = true;
  state.error = "";
  state.fieldErrors = {};
  render(root, context, config, state);

  try {
    // Server memvalidasi ulang "next" (GoogleAuthService::safeNextPath).
    const next = requestedPage(context, [config.home]);
    const authUrl = await googleLoginService.begin(googleLoginService.configForSlug(config.slug), next);
    window.location.assign(authUrl);
  } catch (error) {
    state.googleBusy = false;
    state.error = error?.message || "Login Google gagal dimulai.";
    render(root, context, config, state);
  }
}

/**
 * Kembali dari Google yang gagal di Login Marketing
 * (GoogleAuthService::loginFailurePath()). Akun tidak aktif tampil sebagai
 * popup; kegagalan lain di atas tombol Masuk. Tanda ini dihapus dari alamat
 * supaya memuat ulang halaman tidak memunculkannya lagi.
 */
function showGoogleResult(context, config, state, root) {
  const query = context?.query ?? {};
  if (query.google !== "error") {
    return;
  }
  clearGoogleResultFromUrl();

  if (query.reason === MARKETING_INACTIVE_REASON) {
    confirmDialog({
      title: "Belum bisa masuk",
      message: MARKETING_INACTIVE_MESSAGE,
      confirmLabel: "Mengerti",
      cancelLabel: null,
      tone: "info",
      key: "role-login-marketing-inactive",
    });
    return;
  }

  state.error = query.message || "Login Google gagal.";
  render(root, context, config, state);
}

function clearGoogleResultFromUrl() {
  const url = new URL(window.location.href);
  ["google", "reason", "message"].forEach((key) => url.searchParams.delete(key));
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

async function submitRoleLogin(payload, context, config, state, root) {
  state.isSubmitting = true;
  state.error = "";
  state.notice = "";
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
    // Kembali ke halaman yang tadi diminta (?from=) bila halaman itu ada di
    // area akun yang baru masuk; selain itu ke dasbornya.
    const areas = authStore.role() === "super_admin" ? [result.target, "/admin"] : [result.target];
    const destination = requestedPage(context, areas) || result.target;
    // Akun pembeli terikat per showroom: sesi baru ini milik showroom lain
    // dari data pembeli yang mungkin sudah dimuat di tab ini (sesi
    // sebelumnya). Muat ulang penuh supaya data itu dibuang dan dimuat lagi
    // untuk showroom sesi yang baru (lihat core/app.js).
    if (config.role === "buyer") {
      window.location.assign(destination);
      return;
    }
    context.router.navigate(destination);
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
        title: "Login Google",
        message: "Akun ini sudah terhubung ke Google, jadi tidak bisa lagi masuk dengan password. Silakan lanjutkan dengan Google.",
        confirmLabel: "Login Google",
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

/** Halaman yang diminta sebelum diarahkan ke login, bila aman dibuka lagi. */
function requestedPage(context, areas) {
  return returnPathWithin(context?.query?.from, areas);
}
