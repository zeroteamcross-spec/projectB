import { createPageLifecycle } from "../../../core/lifecycle.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { defaultLoginPath } from "../../../config/authUxConfig.js";
import { googleLoginService } from "../services/googleLoginService.js";
import { buyerLoginBrand, buyerLoginShowroomSlug, loadBuyerLoginLogo } from "../../../layout/buyerLoginBranding.js";
import { AuthSplitLayout, authDivider, authHeading, authMessage, authSecondaryButton, authSubmitButton } from "../components/authSplitLayout.js";

/**
 * @param {string} roleSlug
 * @param {string} [next] Path to return to after a successful login, e.g.
 *   "/s/showroom-anda". Empty keeps the default per-role home, unchanged
 *   from before this option existed.
 * @param {string} [showroomSlug] For roleSlug "buyer" only: records this
 *   showroom as the one the buyer is a customer of (users.home_showroom_id),
 *   so a later logout returns them here even in a brand new session.
 * @param {string} [subtitle] Overrides the generic login subtitle.
 * @param {{ label: string, path: string, variant?: string }} [footerLink]
 *   Optional way back, for scoped logins that should offer a way back to
 *   where the buyer came from. variant "button" puts it at the top of the
 *   form as the back link; otherwise it is a link under the actions.
 */
export function GoogleLoginPage({ roleSlug, next = "", showroomSlug = "", subtitle = "", footerLink = null } = {}) {
  let root = null;
  let disposed = false;
  const options = { next, showroomSlug, subtitle, footerLink };
  const config = googleLoginService.configForSlug(roleSlug);
  const state = {
    loading: true,
    submitting: false,
    status: null,
    error: "",
    // Animasi masuk hanya pada gambar pertama halaman ini.
    entered: false,
  };

  return createPageLifecycle({
    bootstrap() {
      state.loading = true;
      state.submitting = false;
      state.status = null;
      state.error = "";
      state.entered = false;
    },
    mount(context) {
      disposed = false;
      root = document.createElement("div");
      root.className = "min-w-0";
      render(root, context, config, state, options);
      // Pembeli: panel merek memakai showroom asalnya. Datanya diambil sekali
      // (dipakai bersama header shell); halaman digambar ulang begitu siap.
      if (config?.slug === "buyer") {
        loadBuyerLoginLogo(window.location.pathname, () => {
          if (!disposed) {
            render(root, context, config, state, options);
          }
        });
      }
      return root;
    },
    async hydrate(context) {
      if (!config) {
        context.router.navigate(defaultLoginPath("buyer"));
        return;
      }

      try {
        state.status = await googleLoginService.status();
      } catch (error) {
        state.error = error.message || "Status Google Login gagal diambil.";
      } finally {
        state.loading = false;
        render(root, context, config, state, options);
      }
    },
    dispose() {
      disposed = true;
    },
  });
}

function render(root, context, config, state, options = {}) {
  if (!root || !config) {
    return;
  }

  const frame = AuthSplitLayout({
    id: `google_login_${config.slug}_panel`,
    brand: loginBrand(config),
    back: backLink(context, options.footerLink),
    content: [
      authHeading({
        id: `google_login_${config.slug}_title`,
        title: "Selamat datang!",
        subtitle: options.subtitle || "Masuk untuk melanjutkan dan nikmati pengalaman terbaik.",
      }),
      actionContent(root, context, config, state, options),
    ],
    enter: !state.entered,
  });
  state.entered = true;
  root.replaceChildren(frame);
}

/**
 * Merek panel login: showroom asal pembeli (warna dan logo header showroom
 * itu, sama dengan yang dipakai header katalognya), atau Carlynk bila tidak
 * ada showroom asal. Peran lain selalu Carlynk.
 */
function loginBrand(config) {
  return config.slug === "buyer" ? buyerLoginBrand(window.location.pathname) : null;
}

function actionContent(root, context, config, state, options = {}) {
  const actions = document.createElement("div");
  actions.className = "pbauth-actions";

  if (state.loading) {
    actions.append(authMessage("Memeriksa konfigurasi Google Login...", "info"));
    return actions;
  }

  if (state.error) {
    actions.append(authMessage(state.error, "error"));
  }

  if (!config.googleEnabled) {
    actions.append(authMessage(config.warning || "Google Login tidak tersedia untuk level user ini.", "info"));
    appendFooterLink(actions, context, {
      ...options,
      // Peran seperti admin/showroom tidak dikirim footerLink eksplisit dari
      // routes.js (itu cuma dipasang untuk buyer, lihat auth/routes.js) --
      // tanpa fallback ini pengguna terdampar di halaman info tanpa jalan
      // menuju form email/password yang sebenarnya masih berfungsi. Di sini
      // itulah satu-satunya langkah berikutnya, jadi tampil sebagai tombol
      // utama.
      footerLink: options.footerLink ?? { label: "Masuk dengan Email & Password", path: `/login/${config.slug}`, primary: true },
    });
    appendMarketingLoginButton(actions, context, config);
    return actions;
  }

  if (!state.status?.enabled) {
    actions.append(authMessage("Google Login belum dikonfigurasi.", "info"));
    appendFooterLink(actions, context, options);
    appendMarketingLoginButton(actions, context, config);
    return actions;
  }

  const button = authSecondaryButton({
    id: `google_login_${config.slug}_button`,
    label: state.submitting ? "Membuka Google..." : "Login dengan Google",
    leading: googleGlyph(),
    onClick: () => beginGoogleLogin(root, context, config, state, options),
  });
  button.classList.add("is-google");
  button.disabled = state.submitting;

  actions.append(button);
  appendFooterLink(actions, context, options);
  appendMarketingLoginButton(actions, context, config);
  return actions;
}

/**
 * "Login sebagai Marketing" -- cuma di /google-login/buyer, mengarah ke form
 * email/password marketing (Google Login memang dimatikan untuk peran itu,
 * lihat roleSpecificLoginService.js). Ditambahkan di setiap state halaman ini
 * (bukan cuma jalur normal) supaya tetap ada jalan ke login marketing walau
 * Google Login sedang tidak dikonfigurasi.
 */
function appendMarketingLoginButton(actions, context, config) {
  if (config.slug !== "buyer") {
    return;
  }

  const button = authSecondaryButton({
    id: "google_login_buyer_marketing_button",
    label: "Login sebagai Marketing",
    onClick: () => context.router.navigate("/login/affiliate"),
  });
  button.classList.add("is-quiet");
  actions.append(authDivider("atau"), button);
}

/**
 * Jalan keluar kedua, mis. "Masuk dengan Email & Password". footerLink dengan
 * variant "button" sudah tampil sebagai tautan kembali di atas formulir
 * (backLink), jadi dilewati di sini supaya tidak muncul dua kali.
 */
function appendFooterLink(actions, context, options) {
  if (!options.footerLink?.path || options.footerLink.variant === "button") {
    return;
  }

  const label = options.footerLink.label || "Kembali";
  const onClick = () => context.router.navigate(options.footerLink.path);
  const link = options.footerLink.primary
    ? authSubmitButton({ id: "google_login_footer_link", type: "button", label, onClick })
    : authSecondaryButton({ id: "google_login_footer_link", label, onClick });
  actions.append(link);
}

/**
 * footerLink ber-variant "button" (login showroom /{slug}/login dan
 * /google-login/buyer, lihat public.showroom.buyer-login di
 * modules/public/routes.js dan auth/routes.js): tautan kembali ke katalog di
 * atas formulir. Halaman login peran lain sengaja tanpa tautan kembali.
 */
function backLink(context, footerLink) {
  if (!footerLink?.path || footerLink.variant !== "button") {
    return null;
  }

  return {
    id: "google_login_footer_button",
    label: footerLink.label || "Kembali",
    onClick: () => context.router.navigate(footerLink.path),
  };
}

function googleGlyph() {
  const glyph = document.createElement("span");
  glyph.className = "pbauth-google";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = "G";
  return glyph;
}

async function beginGoogleLogin(root, context, config, state, options = {}) {
  state.submitting = true;
  render(root, context, config, state, options);

  try {
    // /google-login/buyer tidak membawa slug: pakai showroom yang tampil di
    // halaman ini, supaya showroom asal pembeli tersimpan di akunnya.
    const showroomSlug = options.showroomSlug
      || (config.slug === "buyer" ? buyerLoginShowroomSlug(window.location.pathname) : "");
    const authUrl = await googleLoginService.begin(config, options.next, showroomSlug);
    window.location.assign(authUrl);
  } catch (error) {
    state.error = error.message || "Google Login gagal dimulai.";
    state.submitting = false;
    showToast(state.error, { type: "error", key: `google-login-${config.slug}-error`, dedupeMs: 3000 });
    render(root, context, config, state, options);
  }
}
