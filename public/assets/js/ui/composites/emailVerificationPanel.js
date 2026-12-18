import { Button } from "../primitives/button.js";
import { createIcon } from "../../theme/iconRegistry.js";
import { emailVerificationService } from "../../modules/auth/services/emailVerificationService.js";
import { parseServerDateTime } from "../../utils/subscriptionPaymentState.js";
import { mobileRules } from "../../layout/mobileFrame.js";

const STYLE_ID = "pbev_panel_style";
const CODE_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Langkah "Cek email Anda" pendaftaran showroom: memasukkan kode 6 angka dari
 * email, meminta kode baru, atau membetulkan email yang salah ketik.
 *
 * Belum ada sesi di langkah ini, jadi email dan password pendaftaran hanya
 * dibawa di memori sampai emailnya terkonfirmasi. Panel dibuat sekali dan
 * dipakai ulang di setiap render halaman, supaya kode yang sedang diketik dan
 * hitung mundur kirim ulang tidak hilang.
 *
 * @returns {{ element: HTMLElement, dispose(): void }}
 */
export function EmailVerificationPanel({
  idPrefix,
  credentials,
  state = null,
  className = "",
  onConfirmed,
  onEmailChanged = null,
  onRestart = null,
  backLabel = "",
  onBack = null,
  // Kelanjutan kalimat "Masukkan kode itu untuk mengonfirmasi email, ...":
  // langkah sesudah konfirmasi berbeda antara pendaftaran dan halaman login.
  nextStep = "lalu lanjutkan pendaftaran",
}) {
  ensureStyles();

  const local = {
    email: String(credentials?.email ?? ""),
    password: String(credentials?.password ?? ""),
    sent: true,
    expired: false,
    deadlineAt: null,
    ttlMinutes: 30,
    resendAt: 0,
    busy: "",
    changing: false,
    // Pesan terbaru dari server saat email kode gagal terkirim; tampil di
    // tempat peringatan "belum terkirim", bukan sebagai pesan kedua.
    sendWarningText: "",
  };
  applyState(state);

  let timer = 0;
  let disposed = false;

  const section = document.createElement("section");
  section.id = `${idPrefix}_section`;
  section.className = `pbev ${className}`.trim();

  const badge = document.createElement("span");
  badge.className = "pbev-badge";
  badge.setAttribute("aria-hidden", "true");
  badge.append(createIcon("envelope", { className: "block h-6 w-6" }));

  const title = document.createElement("h2");
  title.id = `${idPrefix}_title`;
  title.className = "text-lg font-black tracking-normal text-gray-950";

  const intro = document.createElement("p");
  intro.id = `${idPrefix}_intro`;
  intro.className = "text-xs leading-6 text-gray-600";

  const sendWarning = note(`${idPrefix}_send_warning`, "warn");
  sendWarning.setAttribute("role", "status");

  const form = document.createElement("form");
  form.id = `${idPrefix}_form`;
  form.className = "grid gap-3";
  form.noValidate = true;

  const label = document.createElement("label");
  label.className = "grid gap-1.5 text-xs font-semibold text-gray-700";
  label.textContent = "Kode konfirmasi";

  const input = document.createElement("input");
  input.id = `${idPrefix}_code_input`;
  input.name = "code";
  input.type = "text";
  input.inputMode = "numeric";
  input.autocomplete = "one-time-code";
  input.maxLength = CODE_LENGTH;
  input.placeholder = "6 angka";
  input.className = "pbev-code";
  input.setAttribute("aria-describedby", `${idPrefix}_hint`);
  input.addEventListener("input", () => {
    const digits = input.value.replace(/\D+/g, "").slice(0, CODE_LENGTH);
    if (digits !== input.value) {
      input.value = digits;
    }
    setNote(error, "");
  });
  label.append(input);

  const error = note(`${idPrefix}_error`, "bad");
  error.setAttribute("role", "alert");

  const confirmButton = Button({ label: "Konfirmasi email", variant: "primary" });
  confirmButton.id = `${idPrefix}_confirm_button`;
  confirmButton.type = "submit";
  confirmButton.classList.add("w-full");

  form.append(label, error, confirmButton);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void confirm();
  });

  const hint = document.createElement("p");
  hint.id = `${idPrefix}_hint`;
  hint.className = "text-[11px] leading-5 text-gray-600";

  const status = note(`${idPrefix}_status`, "ok");
  status.setAttribute("role", "status");

  const actions = document.createElement("div");
  actions.className = "pbev-actions";
  const resendButton = linkButton(`${idPrefix}_resend_button`, "Kirim ulang kode", () => void resend());
  const changeButton = linkButton(`${idPrefix}_change_email_button`, "Salah email? Ganti email", () => toggleChange(true));
  actions.append(resendButton, changeButton);

  const changeForm = document.createElement("form");
  changeForm.id = `${idPrefix}_change_email_form`;
  changeForm.className = "pbev-change";
  changeForm.noValidate = true;
  changeForm.hidden = true;
  const changeLabel = document.createElement("label");
  changeLabel.className = "grid gap-1.5 text-xs font-semibold text-gray-700";
  changeLabel.textContent = "Email yang benar";
  const newEmailInput = document.createElement("input");
  newEmailInput.id = `${idPrefix}_new_email_input`;
  newEmailInput.name = "new_email";
  newEmailInput.type = "email";
  newEmailInput.autocomplete = "email";
  newEmailInput.placeholder = "pemilik@showroom.com";
  newEmailInput.className = "pbev-input";
  changeLabel.append(newEmailInput);
  const changeError = note(`${idPrefix}_change_email_error`, "bad");
  changeError.setAttribute("role", "alert");
  const changeSubmit = Button({ label: "Kirim kode ke email ini", variant: "primary" });
  changeSubmit.id = `${idPrefix}_change_email_submit_button`;
  changeSubmit.type = "submit";
  changeSubmit.classList.add("w-full");
  const changeCancel = linkButton(`${idPrefix}_change_email_cancel_button`, "Tidak jadi", () => toggleChange(false));
  changeForm.append(changeLabel, changeError, changeSubmit, changeCancel);
  changeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void changeEmail();
  });

  const deadline = document.createElement("p");
  deadline.id = `${idPrefix}_deadline`;
  deadline.className = "text-[11px] leading-5 text-gray-500";

  const restartButton = Button({ label: "Daftar ulang", variant: "primary" });
  restartButton.id = `${idPrefix}_restart_button`;
  restartButton.classList.add("w-full");
  restartButton.addEventListener("click", () => onRestart?.());

  const backButton = backLabel && onBack
    ? linkButton(`${idPrefix}_back_button`, backLabel, () => onBack())
    : null;

  section.append(badge, title, intro, sendWarning, form, status, hint, actions, changeForm, deadline, restartButton);
  if (backButton) {
    section.append(backButton);
  }

  paint();
  focusSoon(input);

  return {
    element: section,
    dispose() {
      disposed = true;
      window.clearTimeout(timer);
      timer = 0;
      local.password = "";
    },
  };

  // Email gagal terkirim: satu pesan saja, di peringatan atas form (yang
  // memang tampil selama local.sent false), memakai kalimat terbaru server.
  function showSendResult(result, sentText) {
    if (result.state?.sent === false) {
      local.sendWarningText = result.message || "";
      setNote(status, "");
      return;
    }
    local.sendWarningText = "";
    setNote(status, result.message || sentText, "ok");
  }

  function applyState(next) {
    if (!next || typeof next !== "object") {
      return;
    }
    if (typeof next.email === "string" && next.email) {
      local.email = next.email;
    }
    if (typeof next.sent === "boolean") {
      local.sent = next.sent;
    }
    local.expired = Boolean(next.expired);
    local.deadlineAt = next.deadline_at ?? local.deadlineAt;
    local.ttlMinutes = Number(next.code_ttl_minutes) || local.ttlMinutes;
    const wait = Number(next.resend_after_seconds);
    if (Number.isFinite(wait)) {
      local.resendAt = Date.now() + Math.max(0, wait) * 1000;
    }
  }

  function paint() {
    if (disposed) {
      return;
    }

    const expired = local.expired;
    [sendWarning, form, status, hint, actions, changeForm, deadline].forEach((node) => {
      if (expired) {
        node.hidden = true;
      }
    });
    restartButton.hidden = !expired || !onRestart;

    if (expired) {
      title.textContent = "Batas konfirmasi sudah lewat";
      intro.textContent = "Email ini tidak dikonfirmasi dalam 24 jam, jadi pendaftaran tersebut tidak berlaku lagi. "
        + "Daftarkan showroom Anda sekali lagi; email dan alamat halaman yang sama boleh dipakai.";
      return;
    }

    title.textContent = "Cek email Anda";
    const strong = document.createElement("strong");
    strong.className = "break-all font-bold text-gray-950";
    strong.textContent = local.email;
    // Bila email gagal terkirim, kalimat "Kami mengirim kode" bertentangan
    // dengan peringatan di bawahnya, jadi kalimatnya ikut disesuaikan.
    intro.replaceChildren(
      document.createTextNode(local.sent === false ? "Kode 6 angka akan dikirim ke " : "Kami mengirim kode 6 angka ke "),
      strong,
      document.createTextNode(`. Masukkan kode itu untuk mengonfirmasi email, ${nextStep}.`),
    );

    sendWarning.hidden = local.sent !== false;
    sendWarning.textContent = local.sendWarningText || "Email berisi kode belum berhasil terkirim. Tekan \"Kirim ulang kode\" untuk mencoba lagi.";

    form.hidden = false;
    hint.hidden = false;
    hint.textContent = `Kode berlaku ${local.ttlMinutes} menit. Tidak ada di kotak masuk? Periksa folder Spam atau Promosi.`;
    actions.hidden = local.changing;
    changeForm.hidden = !local.changing;
    status.hidden = !status.textContent;

    const busy = local.busy !== "";
    confirmButton.disabled = busy;
    confirmButton.textContent = local.busy === "confirm" ? "Memeriksa kode..." : "Konfirmasi email";
    changeSubmit.disabled = busy;
    changeSubmit.textContent = local.busy === "change" ? "Mengirim kode..." : "Kirim kode ke email ini";
    changeButton.disabled = busy;
    paintResend();

    const deadlineDate = parseServerDateTime(local.deadlineAt);
    deadline.hidden = !deadlineDate;
    deadline.textContent = deadlineDate
      ? `Batas konfirmasi ${dateTimeLabel(deadlineDate)}. Lewat dari itu, pendaftaran ini tidak berlaku dan email bisa dipakai mendaftar ulang.`
      : "";
  }

  function paintResend() {
    window.clearTimeout(timer);
    timer = 0;

    if (local.busy === "resend") {
      resendButton.disabled = true;
      resendButton.textContent = "Mengirim kode...";
      return;
    }

    const wait = Math.ceil((local.resendAt - Date.now()) / 1000);
    if (wait > 0) {
      resendButton.disabled = true;
      resendButton.textContent = `Kirim ulang dalam ${waitLabel(wait)}`;
      timer = window.setTimeout(() => {
        timer = 0;
        if (!disposed) {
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

    const code = input.value.replace(/\D+/g, "");
    if (code.length !== CODE_LENGTH) {
      setNote(error, "Masukkan 6 angka kode dari email.");
      input.focus();
      return;
    }

    local.busy = "confirm";
    setNote(error, "");
    setNote(status, "");
    paint();

    try {
      const user = await emailVerificationService.confirm({ email: local.email, password: local.password, code });
      local.busy = "";
      local.password = "";
      onConfirmed?.(user);
    } catch (failure) {
      local.busy = "";
      setNote(error, failureMessage(failure));
      paint();
      if (!local.expired) {
        input.select();
      }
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
      const result = await emailVerificationService.resend({ email: local.email, password: local.password });
      applyState(result.state);
      showSendResult(result, "Kode baru sudah dikirim.");
      input.value = "";
    } catch (failure) {
      setNote(error, failureMessage(failure));
    } finally {
      local.busy = "";
      paint();
      if (!local.expired) {
        input.focus();
      }
    }
  }

  async function changeEmail() {
    if (local.busy) {
      return;
    }

    const nextEmail = newEmailInput.value.trim();
    if (!EMAIL_PATTERN.test(nextEmail)) {
      setNote(changeError, "Masukkan alamat email yang benar.");
      newEmailInput.focus();
      return;
    }

    local.busy = "change";
    setNote(changeError, "");
    setNote(error, "");
    setNote(status, "");
    paint();

    try {
      const result = await emailVerificationService.changeEmail({ email: local.email, password: local.password, newEmail: nextEmail });
      local.email = result.state?.email || nextEmail;
      applyState(result.state);
      local.changing = false;
      newEmailInput.value = "";
      input.value = "";
      showSendResult(result, `Kode baru sudah dikirim ke ${local.email}.`);
      onEmailChanged?.(local.email);
    } catch (failure) {
      setNote(changeError, failureMessage(failure));
    } finally {
      local.busy = "";
      paint();
      focusSoon(local.changing ? newEmailInput : input);
    }
  }

  function toggleChange(open) {
    if (local.busy) {
      return;
    }
    local.changing = open;
    setNote(changeError, "");
    if (open) {
      newEmailInput.value = local.email;
    }
    paint();
    focusSoon(open ? newEmailInput : input);
  }

  function failureMessage(failure) {
    const meta = failure?.response?.meta ?? {};
    if (meta.email_verification_expired) {
      local.expired = true;
    }
    const wait = Number(meta.resend_after_seconds);
    if (Number.isFinite(wait) && wait > 0) {
      local.resendAt = Date.now() + wait * 1000;
    }
    if (meta.email_already_verified) {
      return "Email ini sudah dikonfirmasi. Silakan masuk dengan email dan password Anda.";
    }

    const fields = failure?.errors && !Array.isArray(failure.errors) ? failure.errors : {};
    return fields.code || fields.new_email || fields.email || failure?.message || "Permintaan gagal. Coba lagi.";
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

function linkButton(id, label, onClick) {
  const button = document.createElement("button");
  button.id = id;
  button.type = "button";
  button.className = "pbev-link";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function focusSoon(node) {
  window.requestAnimationFrame(() => {
    if (node?.isConnected && !node.closest("[hidden]")) {
      node.focus({ preventScroll: true });
    }
  });
}

function waitLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

function dateTimeLabel(date) {
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
  const time = `${String(date.getHours()).padStart(2, "0")}.${String(date.getMinutes()).padStart(2, "0")}`;
  return `${day} pukul ${time}`;
}

/** Gaya kotak kode (pbev-*), dipakai juga popup verifikasi email pendaftaran. */
export function ensureEmailVerificationStyles() {
  ensureStyles();
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pbev { display: grid; gap: 0.9rem; }
    .pbev [hidden] { display: none !important; }
    .pbev-badge {
      display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 1rem;
      color: #fff; background: linear-gradient(135deg, var(--pb-brand-primary, #1e81b0), var(--pb-brand-accent, #f59e0b));
      box-shadow: 0 14px 34px rgba(30, 129, 176, 0.26);
    }
    .pbev-code {
      width: 100%; min-height: 3.5rem; border-radius: 1rem; border: 1px solid #e5e7eb; background: #fff;
      padding: 0.6rem 1rem; text-align: center; font-size: 1.6rem; font-weight: 800; letter-spacing: 0.45em;
      text-indent: 0.45em; font-variant-numeric: tabular-nums; color: var(--pb-text-strong, #111827); outline: none;
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }
    .pbev-code::placeholder { font-size: 0.85rem; font-weight: 600; letter-spacing: 0.04em; text-indent: 0; color: var(--pb-text-muted, #6b7280); }
    .pbev-code:focus, .pbev-input:focus {
      border-color: color-mix(in srgb, var(--pb-brand-primary, #1e81b0) 40%, white);
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--pb-brand-primary, #1e81b0) 18%, white);
    }
    .pbev-input {
      width: 100%; min-height: 2.75rem; border-radius: 1rem; border: 1px solid #e5e7eb; background: #fff;
      padding: 0.6rem 1rem; font-size: 0.75rem; color: #111827; outline: none;
    }
    /* Di bawah 16px, Safari iPhone memperbesar layar saat isian diketuk. */
    ${mobileRules("(max-width: 639px)", ` .pbev-input { font-size: 1rem; } `)}
    .pbev-note { border-radius: 0.75rem; padding: 0.5rem 0.75rem; font-size: 0.75rem; line-height: 1.5; font-weight: 500; }
    .pbev-note-bad {
      border: 1px solid color-mix(in srgb, var(--pb-danger, #dc2626) 26%, white);
      background: color-mix(in srgb, var(--pb-danger, #dc2626) 8%, white);
      color: color-mix(in srgb, var(--pb-danger, #dc2626) 84%, black);
    }
    .pbev-note-warn {
      border: 1px solid color-mix(in srgb, var(--pb-warning, #b45309) 30%, white);
      background: color-mix(in srgb, var(--pb-warning, #b45309) 9%, white);
      color: color-mix(in srgb, var(--pb-warning, #b45309) 88%, black);
    }
    .pbev-note-ok {
      border: 1px solid color-mix(in srgb, var(--pb-success, #15803d) 26%, white);
      background: color-mix(in srgb, var(--pb-success, #15803d) 8%, white);
      color: color-mix(in srgb, var(--pb-success, #15803d) 80%, black);
    }
    .pbev-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.25rem; }
    .pbev-change { display: grid; gap: 0.6rem; border-radius: 1rem; border: 1px solid var(--pb-card-border, #e5e7eb); background: rgba(255, 255, 255, 0.7); padding: 0.85rem; }
    .pbev-link {
      justify-self: start; padding: 0.15rem 0; font-size: 0.75rem; font-weight: 700;
      color: var(--pb-brand-secondary, #1e81b0); text-decoration: underline; text-underline-offset: 2px;
    }
    .pbev-link:disabled { cursor: default; text-decoration: none; color: var(--pb-text-muted, #6b7280); }
  `;
  document.head.append(style);
}
