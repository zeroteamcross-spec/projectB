import { createPageLifecycle } from "../../../core/lifecycle.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { defaultLoginPath } from "../../../config/authUxConfig.js";
import { googleLoginService } from "../services/googleLoginService.js";
import { apiClient } from "../../../core/apiClient.js";
import { authStore } from "../../../state/authStore.js";
import { sellerRegistrationComplete } from "../../../utils/sellerRegistration.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { roleForCurrentHost } from "../../../core/roleHosts.js";
import { AuthSplitLayout, authHeading, authMessage, authSecondaryButton, authSubmitButton } from "../components/authSplitLayout.js";

export function GoogleLoginCompletePage() {
  let root = null;
  let pollInterval = null;
  const state = {
    loading: true,
    submitting: false,
    status: null,
    error: "",
    done: null,
  };

  const startPolling = (context) => {
    if (pollInterval) return;
    pollInterval = setInterval(async () => {
      try {
        const response = await apiClient.get("/auth/autologin", { fresh: true });
        const user = response.data?.user;
        if (user) {
          authStore.setContext({
            user,
            actor: response.data?.actor ?? null,
            impersonation: response.data?.impersonation ?? null,
          });
          if (sellerRegistrationComplete(user)) {
            clearInterval(pollInterval);
            pollInterval = null;
            showToast("Akun Anda telah disetujui! Membuka Showroom...", { type: "success" });
            context.router.navigate("/seller");
          }
        }
      } catch (e) {
        // Ignore errors during autologin polling
      }
    }, 5000);
  };

  return createPageLifecycle({
    bootstrap(context) {
      state.loading = true;
      state.submitting = false;
      state.status = null;
      state.error = context.query?.message || "";
      state.done = null;
      if (pollInterval) {
        clearInterval(pollInterval);
        pollInterval = null;
      }
    },
    mount(context) {
      root = document.createElement("div");
      root.className = "min-w-0";
      render(root, context, state, startPolling);
      return root;
    },
    async hydrate(context) {
      if (context.query?.status === "error") {
        state.loading = false;
        render(root, context, state, startPolling);
        return;
      }

      try {
        state.status = await googleLoginService.status();
      } catch (error) {
        state.error = error.message || "Status completion Google gagal diambil.";
      } finally {
        state.loading = false;
        render(root, context, state, startPolling);
      }
    },
    dispose() {
      if (pollInterval) {
        clearInterval(pollInterval);
        pollInterval = null;
      }
    },
  });
}

function render(root, context, state, startPolling) {
  if (!root) {
    return;
  }

  const isPendingApproval = context.query?.status === "pending_approval" || 
                            (authStore.isAuthenticated() && !sellerRegistrationComplete(authStore.user()) && authStore.role() === "seller");

  // Isi halaman ini berada di kartu login yang sama dengan halaman login
  // lain (AuthSplitLayout), tanpa kartu sendiri.
  const card = document.createElement("section");
  card.id = "google_login_complete_card";
  card.className = "grid min-w-0 gap-5";

  // Login Google yang gagal atau dibatalkan. Alur showroom dikenali dari host
  // showroom (callback Google-nya berjalan di sana) atau role=seller.
  const isLoginError = context.query?.status === "error";
  const isSellerFlow = context.query?.role === "seller" || roleForCurrentHost() === "seller";
  const isBuyerLoginError = isLoginError && !isSellerFlow;
  const isSellerLoginError = isLoginError && isSellerFlow;

  if (!isPendingApproval) {
    card.append(isLoginError ? loginErrorHeader() : header());
  }

  if (state.loading) {
    card.append(text("Memeriksa status Google Login..."));
  } else if (isBuyerLoginError) {
    card.append(messageBox(state.error || "Login Google gagal.", "error"), navButton("Kembali ke halaman login", () => context.router.navigate(defaultLoginPath("buyer"))));
  } else if (isSellerLoginError) {
    card.append(messageBox(state.error || "Login Google gagal.", "error"), ...sellerLoginErrorActions(context));
  } else if (state.error) {
    card.append(messageBox(state.error, "error"), navButton("Kembali ke Google Login Showroom", () => context.router.navigate("/google-login/seller")));
  } else if (isPendingApproval) {
    card.append(pendingApprovalPanel(context, state, root, startPolling));
  } else if (state.done) {
    card.append(donePanel(context, state.done));
  } else if (state.status?.completion?.required) {
    card.append(completionForm(root, context, state, startPolling));
  } else {
    card.append(messageBox("Tidak ada data Google yang perlu dilengkapi.", "info"), navButton("Kembali ke Google Login", () => context.router.navigate(defaultLoginPath("buyer"))));
  }

  root.replaceChildren(AuthSplitLayout({ id: "google_login_complete_panel", content: [card] }));
}

function loginErrorHeader() {
  return pageHeader({
    title: "Login belum berhasil",
    body: "Anda belum masuk. Silakan coba lagi dari halaman login.",
  });
}

function header() {
  return pageHeader({
    title: "Lengkapi Data Google Login",
    body: "Showroom wajib melengkapi WhatsApp format 62 dan data showroom sebelum proses approval admin.",
  });
}

function pageHeader({ title, body }) {
  return authHeading({ title, subtitle: body });
}

function completionForm(root, context, state) {
  const completion = state.status.completion;
  const form = document.createElement("form");
  form.className = "pbauth-form";

  form.append(
    field({ name: "name", label: "Nama", value: completion.user?.name || "", required: true }),
    field({ name: "email", label: "Email Google", value: completion.user?.email || "", readonly: true }),
    field({ name: "whatsapp", label: "Nomor WhatsApp", value: completion.user?.phone_number || "", placeholder: "6281234567890", required: true }),
    field({ name: "showroom_name", label: "Nama Showroom", value: completion.showroom?.name || "", required: true }),
    field({ name: "showroom_address", label: "Alamat Showroom", value: completion.showroom?.address || "", required: false }),
  );

  form.append(
    authMessage("Nomor WhatsApp wajib diawali 62 dan hanya angka. Contoh: 6281234567890.", "info"),
    authSubmitButton({
      id: "google_login_complete_submit_button",
      label: state.submitting ? "Menyimpan..." : "Simpan data showroom",
      busy: state.submitting,
    }),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await submitCompletion(root, context, state, form);
  });

  return form;
}

async function submitCompletion(root, context, state, form) {
  const payload = Object.fromEntries(new FormData(form));

  if (!/^62[0-9]{8,18}$/.test(String(payload.whatsapp || ""))) {
    showToast("Nomor WhatsApp wajib format 62 dan hanya angka.", { type: "error", key: "google-complete-wa" });
    return;
  }

  state.submitting = true;
  render(root, context, state);

  try {
    const result = await googleLoginService.completeProfile(payload);
    state.done = result.next ?? { status: "ready", target: "/seller" };
    showToast(result.next?.message || "Profil Google berhasil dilengkapi.", { type: "success", key: "google-complete-success" });

    if (result.login_available && result.next?.target) {
      context.router.navigate(result.next.target);
      return;
    }
  } catch (error) {
    state.error = error.message || "Data Google gagal disimpan.";
    showToast(state.error, { type: "error", key: "google-complete-error" });
  } finally {
    state.submitting = false;
    render(root, context, state);
  }
}

function donePanel(context, done) {
  const wrap = document.createElement("div");
  wrap.className = "pbauth-actions";
  wrap.append(messageBox(done.message || "Profil Google berhasil dilengkapi.", done.status === "ready" ? "info" : "warning"));

  if (done.target) {
    wrap.append(navButton(done.status === "ready" ? "Lanjut" : "Buka Login Showroom", () => context.router.navigate(done.target)));
  }

  return wrap;
}

let fieldCount = 0;

/** Kolom isian bergaya halaman login, tanpa ikon. */
function field({ name, label, value = "", placeholder = "", required = false, readonly = false }) {
  fieldCount += 1;
  const id = `google_login_complete_${name}_input_${fieldCount}`;
  const wrap = document.createElement("div");
  wrap.className = "pbauth-field";

  const labelNode = document.createElement("label");
  labelNode.className = "pbauth-label";
  labelNode.htmlFor = id;
  labelNode.textContent = label;

  const box = document.createElement("div");
  box.className = "pbauth-input no-icon";
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.value = value;
  input.placeholder = placeholder;
  input.required = required;
  input.readOnly = readonly;
  box.append(input);

  wrap.append(labelNode, box);
  return wrap;
}

function text(value) {
  const paragraph = document.createElement("p");
  paragraph.className = "pbauth-sub";
  paragraph.textContent = value;
  return paragraph;
}

function messageBox(message, type) {
  return authMessage(message, type === "error" ? "error" : "info");
}

function navButton(label, onClick) {
  return authSubmitButton({ type: "button", label, onClick });
}

/**
 * Jalan keluar dari login Google showroom yang gagal: kembali ke form login
 * showroom (email & password, atau coba Google lagi). Email yang belum punya
 * akun showroom juga ditawari Daftar Showroom.
 */
function sellerLoginErrorActions(context) {
  const actions = [];
  if (context.query?.reason === "showroom_not_registered") {
    actions.push(authSubmitButton({
      id: "google_login_complete_register_button",
      type: "button",
      label: "Daftar Showroom",
      onClick: () => context.router.navigate("/daftar-showroom"),
    }));
  }
  actions.push(authSecondaryButton({
    id: "google_login_complete_back_button",
    label: "Kembali ke halaman login",
    onClick: () => context.router.navigate("/login/seller"),
  }));
  return actions;
}

function pendingApprovalPanel(context, state, root, startPolling) {
  const wrap = document.createElement("div");
  wrap.className = "grid gap-6 justify-items-center text-center py-4";

  const pulseContainer = document.createElement("div");
  pulseContainer.className = "relative flex h-24 w-24 items-center justify-center";

  const pulseOuter = document.createElement("div");
  pulseOuter.className = "absolute inset-0 animate-ping rounded-full bg-[var(--pb-brand-primary)]";

  const pulseInner = document.createElement("div");
  pulseInner.className = "relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pb-brand-primary)] to-[var(--pb-danger)] text-white shadow-[0_8px_30px_rgba(30,129,176,0.3)]";
  pulseInner.append(createIcon("clock", { className: "block h-9 w-9 leading-none animate-pulse" }));

  pulseContainer.append(pulseOuter, pulseInner);

  const title = document.createElement("h1");
  title.className = "pbauth-title";
  title.textContent = "Menunggu Persetujuan Admin";

  const user = authStore.user() || {};
  const emailStr = user.email ? ` (${user.email})` : "";

  // Nama dan email datang dari profil Google, jadi ditulis sebagai teks,
  // bukan HTML.
  const infoBox = document.createElement("div");
  infoBox.className = "pbauth-session";
  const greet = document.createElement("p");
  greet.className = "pbauth-session-name";
  greet.textContent = `Halo, ${user.name || "Seller"}!`;
  const saved = document.createElement("p");
  saved.className = "pbauth-session-text";
  saved.textContent = `Akun Anda${emailStr} berhasil didaftarkan dan data showroom telah disimpan.`;
  const queue = document.createElement("p");
  queue.className = "pbauth-session-text";
  queue.textContent = "Saat ini pendaftaran Anda sedang dalam antrean verifikasi oleh Administrator. Jika Anda belum menyelesaikan pembayaran paket, gunakan tombol \"Lanjutkan Pembayaran\" di bawah.";
  const polling = document.createElement("p");
  polling.className = "pbauth-session-eyebrow";
  polling.textContent = "Mengecek persetujuan secara otomatis...";
  infoBox.append(greet, saved, queue, polling);

  const btnGroup = document.createElement("div");
  btnGroup.className = "pbauth-actions w-full text-left";

  const btnCheck = authSubmitButton({
    id: "pending_approval_check_button",
    type: "button",
    label: state.submitting ? "Memeriksa..." : "Periksa Status Sekarang",
    busy: state.submitting,
    onClick: async () => {
      state.submitting = true;
      render(root, context, state, startPolling);
      try {
        const response = await apiClient.get("/auth/autologin", { fresh: true });
        const updatedUser = response.data?.user;
        if (updatedUser) {
          authStore.setContext({
            user: updatedUser,
            actor: response.data?.actor ?? null,
            impersonation: response.data?.impersonation ?? null,
          });
          if (sellerRegistrationComplete(updatedUser)) {
            showToast("Akun Anda telah disetujui! Membuka Showroom...", { type: "success" });
            context.router.navigate("/seller");
            return;
          }
        }
        showToast("Akun masih menunggu persetujuan admin.", { type: "info", dedupeMs: 3000 });
      } catch (err) {
        showToast(err.message || "Gagal memeriksa status.", { type: "error" });
      } finally {
        state.submitting = false;
        render(root, context, state, startPolling);
      }
    }
  });

  const btnLogout = authSecondaryButton({
    id: "pending_approval_logout_button",
    label: "Keluar / Gunakan Akun Lain",
    onClick: async () => {
      try {
        await apiClient.post("/auth/logout");
        authStore.setContext(null);
        showToast("Logout berhasil.", { type: "success" });
        context.router.navigate("/google-login/seller");
      } catch (err) {
        showToast(err.message || "Gagal logout.", { type: "error" });
      }
    }
  });

  const btnPay = authSecondaryButton({
    id: "pending_approval_continue_payment_button",
    label: "Lanjutkan Pembayaran",
    onClick: () => context.router.navigate("/daftar-showroom"),
  });

  btnGroup.append(btnCheck, btnPay, btnLogout);
  wrap.append(pulseContainer, title, infoBox, btnGroup);

  startPolling(context);

  return wrap;
}
