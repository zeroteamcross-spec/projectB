import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { authService } from "../../../core/auth.js";
import { roleLabel } from "../../../core/roleLabels.js";
import { authStore } from "../../../state/authStore.js";
import { AuthSplitLayout, authHeading, authMessage, authSecondaryButton } from "../../auth/components/authSplitLayout.js";
import { PARTNER_HOME_PATH, PARTNER_ROLE, partnerService } from "../services/partnerService.js";
import { ensurePartnerStyles, partnerGoogleButton, partnerSteps } from "../components/partnerParts.js";

/**
 * Halaman depan mitra.carlynk.id (/login/mitra): penjelasan singkat dan
 * tombol "Daftar dengan Google". Tombol yang sama dipakai Mitra yang sudah
 * terdaftar untuk masuk. Kegagalan Google kembali ke sini
 * (GoogleAuthService::loginFailurePath(): ?google=error&message=...).
 */
export function PartnerLoginPage() {
  let root = null;
  const state = { busy: false, error: "", entered: false };

  // Kembali dari Google lewat tombol Back bisa memulihkan halaman ini dari
  // cache browser, lengkap dengan tombol yang masih "Membuka Google...".
  const onPageShow = (event) => {
    if (event.persisted && state.busy) {
      state.busy = false;
      render();
    }
  };

  function render() {
    if (!root) {
      return;
    }
    const enter = !state.entered;
    state.entered = true;
    root.replaceChildren(AuthSplitLayout({
      id: "partner_login_page",
      enter,
      content: [content()],
    }));
  }

  function content() {
    const section = document.createElement("section");
    section.className = "pbauth-form";

    const role = authStore.role();
    const signedIn = authStore.isAuthenticated() && role && role !== "public";

    section.append(
      authHeading({
        id: "partner_login_title",
        title: "Jadi Mitra Carlynk",
        subtitle: "Bantu pemilik showroom mobil memakai Carlynk. Setiap showroom yang mendaftar lewat link Anda dan membayar paket pertamanya memberi Anda komisi.",
      }),
      partnerSteps(),
    );

    if (state.error) {
      section.append(authMessage(state.error, "error", "partner_login_error"));
    }

    if (signedIn && role !== PARTNER_ROLE) {
      section.append(
        authMessage(`Anda sedang masuk sebagai ${roleLabel(role)}. Untuk menjadi Mitra, logout dulu lalu daftar dengan email Google lain.`, "info", "partner_login_other_role"),
        authSecondaryButton({ id: "partner_login_logout_button", label: "Logout", onClick: logout }),
      );
      return section;
    }

    const actions = document.createElement("div");
    actions.className = "pbauth-actions";
    actions.append(
      partnerGoogleButton({ id: "partner_login_google_button", busy: state.busy, onClick: beginGoogle }),
      textNote("Sudah menjadi Mitra? Tekan tombol yang sama untuk masuk."),
    );
    section.append(actions);
    return section;
  }

  async function beginGoogle() {
    if (state.busy) {
      return;
    }
    state.busy = true;
    state.error = "";
    render();
    try {
      window.location.assign(await partnerService.googleUrl());
    } catch (error) {
      state.busy = false;
      state.error = error?.message || "Login Google gagal dimulai. Coba lagi.";
      render();
    }
  }

  async function logout() {
    try {
      await authService.logout();
    } catch {
      // Sesi yang sudah tidak berlaku tetap dianggap keluar.
    }
    render();
  }

  /** Hasil Google yang gagal dibaca sekali, lalu dihapus dari alamat. */
  function readGoogleResult(context) {
    const query = context?.query ?? {};
    if (query.google !== "error") {
      return;
    }
    state.error = query.message || "Login Google gagal. Coba lagi.";
    const url = new URL(window.location.href);
    ["google", "reason", "message"].forEach((key) => url.searchParams.delete(key));
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }

  return createPageLifecycle({
    bootstrap() {
      state.busy = false;
      state.error = "";
      state.entered = false;
    },
    mount(context) {
      ensurePartnerStyles();
      // Mitra yang sudah masuk langsung ke berandanya.
      if (authStore.isAuthenticated() && authStore.role() === PARTNER_ROLE) {
        queueMicrotask(() => navigateTo(PARTNER_HOME_PATH));
      }
      readGoogleResult(context);
      root = document.createElement("div");
      root.className = "min-w-0";
      render();
      window.addEventListener("pageshow", onPageShow);
      return root;
    },
    hydrate() {
      render();
    },
    dispose() {
      window.removeEventListener("pageshow", onPageShow);
    },
  });
}

function textNote(text) {
  const note = document.createElement("p");
  note.className = "pbmitra-note";
  note.textContent = text;
  return note;
}
