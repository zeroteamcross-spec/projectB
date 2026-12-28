import { Button } from "../primitives/button.js";
import { closeModal, openModal } from "../primitives/modal.js";
import { appStore } from "../../state/store.js";
import { ensureEmailVerificationStyles } from "./emailVerificationPanel.js";
import { registrationEmailService } from "../../modules/auth/services/registrationEmailService.js";

const CODE_LENGTH = 6;
const MODAL_KEY = "registration-email-code";

/**
 * Popup tombol "Verifikasi" di formulir Daftar Showroom: memasukkan kode 6
 * angka yang baru dikirim ke email, atau meminta kode baru setelah jedanya.
 *
 * Kodenya tidak pernah ada di halaman; yang kembali dari server hanya token
 * verifikasi, dan token itu diserahkan ke onVerified.
 *
 * Popup ini hanya tertutup oleh pengguna lewat tombol tutupnya -- itu yang
 * memanggil onDismiss -- atau setelah kodenya cocok. Halaman
 * pendaftaran membukanya lagi setelah dimuat ulang selama onDismiss belum
 * terpanggil.
 *
 * @param {{
 *   email: string,
 *   code: { sent: boolean, resendAt: number, expiresAt?: number, ttlMinutes: number, limitMessage?: string },
 *   notice?: string,
 *   onVerified(result: { email: string, token: string, expiresAt: number }): void,
 *   onCodeSent?(code: { sent: boolean, resendAt: number, expiresAt: number, ttlMinutes: number }): void,
 *   onLimitReached?(message: string): void,
 *   onDismiss?(): void,
 *   purpose?: string,
 * }} options purpose: diteruskan ke registrationEmailService.send() saat
 *   "Kirim ulang kode" ("marketing" untuk Daftar Marketing).
 */
export function openRegistrationEmailCodeDialog({ email, code, notice = "", onVerified, onCodeSent = null, onLimitReached = null, onDismiss = null, purpose = "" }) {
  ensureEmailVerificationStyles();

  const local = {
    sent: code?.sent !== false,
    resendAt: Number(code?.resendAt) || 0,
    ttlMinutes: Number(code?.ttlMinutes) || 30,
    busy: "",
    warning: code?.sent === false ? (notice || "") : "",
    // Batas kirim harian sudah tercapai: "Kirim ulang kode" mati dan
    // pesannya tampil di bawahnya; kode terakhir tetap bisa dimasukkan.
    limitMessage: String(code?.limitMessage ?? ""),
  };
  let timer = 0;
  let closed = false;

  const section = document.createElement("div");
  section.id = "shr_register_email_code_dialog";
  section.className = "pbev";

  const intro = document.createElement("p");
  intro.className = "text-xs leading-6 text-gray-600";

  const warning = note("shr_register_email_code_warning", "warn");
  warning.setAttribute("role", "status");

  const form = document.createElement("form");
  form.className = "grid gap-3";
  form.noValidate = true;

  const label = document.createElement("label");
  label.className = "grid gap-1.5 text-xs font-semibold text-gray-700";
  label.textContent = "Kode verifikasi";
  const input = document.createElement("input");
  input.id = "shr_register_email_code_input";
  input.name = "code";
  input.type = "text";
  input.inputMode = "numeric";
  input.autocomplete = "one-time-code";
  input.maxLength = CODE_LENGTH;
  input.placeholder = "6 angka";
  input.className = "pbev-code";
  input.setAttribute("aria-describedby", "shr_register_email_code_hint");
  input.addEventListener("input", () => {
    const digits = input.value.replace(/\D+/g, "").slice(0, CODE_LENGTH);
    if (digits !== input.value) {
      input.value = digits;
    }
    setNote(error, "");
  });
  label.append(input);

  const error = note("shr_register_email_code_error", "bad");
  error.setAttribute("role", "alert");

  const confirmButton = Button({ label: "Verifikasi email", variant: "ya" });
  confirmButton.id = "shr_register_email_code_confirm_button";
  confirmButton.type = "submit";
  confirmButton.classList.add("w-full");

  form.append(label, error, confirmButton);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void confirm();
  });

  const hint = document.createElement("p");
  hint.id = "shr_register_email_code_hint";
  hint.className = "text-[11px] leading-5 text-gray-600";

  const status = note("shr_register_email_code_status", "ok");
  status.setAttribute("role", "status");

  // Kirim ulang: tombol biasa, mati selama jeda 1 menit dengan hitung mundur.
  const resendButton = Button({ label: "Kirim ulang kode", variant: "netral", onClick: () => void resend() });
  resendButton.id = "shr_register_email_code_resend_button";
  resendButton.classList.add("w-full");

  const limitNote = note("shr_register_email_code_limit", "warn");
  limitNote.setAttribute("role", "status");

  section.append(intro, warning, form, resendButton, limitNote, status, hint);

  openModal(section, {
    key: MODAL_KEY,
    title: "Verifikasi email",
    footer: null,
    size: "md",
    panelId: "shr_register_email_code_modal",
    closeButtonId: "shr_register_email_code_close_button",
    onClose: () => {
      dispose();
      onDismiss?.();
    },
  });

  paint();
  focusSoon(input);

  function paint() {
    if (closed) {
      return;
    }
    const strong = document.createElement("strong");
    strong.className = "break-all font-bold text-gray-950";
    strong.textContent = email;
    intro.replaceChildren(
      document.createTextNode(local.sent ? "Kami mengirim kode 6 angka ke " : "Kode 6 angka akan dikirim ke "),
      strong,
      document.createTextNode(". Masukkan kode itu di sini untuk memverifikasi email Anda."),
    );

    warning.hidden = local.sent;
    warning.textContent = local.warning || "Email berisi kode belum berhasil terkirim. Tekan \"Kirim ulang kode\" untuk mencoba lagi.";
    hint.textContent = `Kode berlaku ${local.ttlMinutes} menit. Tidak ada di kotak masuk? Periksa folder Spam atau Promosi.`;
    setNote(limitNote, local.limitMessage);

    confirmButton.disabled = local.busy !== "";
    confirmButton.textContent = local.busy === "confirm" ? "Memeriksa kode..." : "Verifikasi email";
    paintResend();
  }

  function paintResend() {
    window.clearTimeout(timer);
    timer = 0;
    if (closed) {
      return;
    }
    if (local.busy === "resend") {
      resendButton.disabled = true;
      resendButton.textContent = "Mengirim kode...";
      return;
    }
    if (local.limitMessage) {
      resendButton.disabled = true;
      resendButton.textContent = "Kirim ulang kode";
      return;
    }
    const wait = Math.ceil((local.resendAt - Date.now()) / 1000);
    if (wait > 0) {
      resendButton.disabled = true;
      resendButton.textContent = `Kirim ulang kode (${waitLabel(wait)})`;
      // Berhenti sendiri bila popupnya sudah dilepas dari halaman.
      timer = window.setTimeout(() => {
        if (section.isConnected) {
          paintResend();
        }
      }, 1000);
      return;
    }
    resendButton.disabled = local.busy !== "";
    resendButton.textContent = "Kirim ulang kode";
  }

  async function confirm() {
    if (local.busy) {
      return;
    }
    const digits = input.value.replace(/\D+/g, "");
    if (digits.length !== CODE_LENGTH) {
      setNote(error, "Masukkan 6 angka kode dari email.");
      input.focus();
      return;
    }

    local.busy = "confirm";
    setNote(error, "");
    setNote(status, "");
    paint();

    try {
      const result = await registrationEmailService.confirm({ email, code: digits });
      const token = String(result?.verification_token ?? "");
      if (!token) {
        throw new Error("Verifikasi belum berhasil. Coba lagi.");
      }
      const seconds = Number(result?.expires_in_seconds) || 3600;
      dispose();
      closeModal({ notify: false });
      onVerified?.({ email, token, expiresAt: Date.now() + seconds * 1000 });
    } catch (failure) {
      local.busy = "";
      setNote(error, failureMessage(failure));
      paint();
      input.select();
    }
  }

  async function resend() {
    if (local.busy) {
      return;
    }
    local.busy = "resend";
    setNote(error, "");
    setNote(status, "");
    paint();

    try {
      const result = await registrationEmailService.send(email, { purpose });
      applySent(result.state);
      local.warning = result.state?.sent === false ? result.message : "";
      if (local.sent) {
        setNote(status, result.message || "Kode baru sudah dikirim.", "ok");
      }
      input.value = "";
    } catch (failure) {
      const message = failureMessage(failure);
      if (failure?.response?.meta?.resend_limit_reached) {
        local.limitMessage = message;
        onLimitReached?.(message);
      } else {
        setNote(error, message);
      }
    } finally {
      local.busy = "";
      paint();
      focusSoon(input);
    }
  }

  function applySent(state) {
    local.sent = state?.sent !== false;
    local.ttlMinutes = Number(state?.code_ttl_minutes) || local.ttlMinutes;
    local.resendAt = Date.now() + Math.max(0, Number(state?.resend_after_seconds) || 0) * 1000;
    // Kode baru: hitung mundur di bawah tombol "Verifikasi" mulai lagi.
    const expiresAt = Date.now() + (Number(state?.code_expires_in_seconds) || local.ttlMinutes * 60) * 1000;
    onCodeSent?.({ sent: local.sent, resendAt: local.resendAt, expiresAt, ttlMinutes: local.ttlMinutes });
  }

  function failureMessage(failure) {
    const meta = failure?.response?.meta ?? {};
    const wait = Number(meta.resend_after_seconds);
    if (Number.isFinite(wait) && wait > 0) {
      local.resendAt = Date.now() + wait * 1000;
    }
    const fields = failure?.errors && !Array.isArray(failure.errors) ? failure.errors : {};
    return fields.code || fields.email || failure?.message || "Permintaan gagal. Coba lagi.";
  }

  function dispose() {
    closed = true;
    window.clearTimeout(timer);
    timer = 0;
  }
}

/** Popup kode verifikasi email pendaftaran sedang terbuka. */
export function isRegistrationEmailCodeDialogOpen() {
  return appStore.get("ui.modal", null)?.key === MODAL_KEY;
}

/**
 * Menutup popup tanpa menganggapnya ditutup pengguna (mis. halaman
 * pendaftaran ditinggalkan), jadi popupnya muncul lagi saat halaman dibuka.
 */
export function closeRegistrationEmailCodeDialog() {
  if (isRegistrationEmailCodeDialogOpen()) {
    closeModal({ notify: false });
  }
}

function note(id, tone) {
  const node = document.createElement("p");
  node.id = id;
  node.className = `pbev-note pbev-note-${tone}`;
  node.hidden = true;
  return node;
}

function setNote(node, text, tone = null) {
  node.textContent = text;
  node.hidden = !text;
  if (tone) {
    node.className = `pbev-note pbev-note-${tone}`;
  }
}

function focusSoon(node) {
  window.requestAnimationFrame(() => {
    if (node?.isConnected) {
      node.focus({ preventScroll: true });
    }
  });
}

function waitLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}
