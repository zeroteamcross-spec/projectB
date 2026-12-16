import { authField, authMessage, authSubmitButton } from "./authSplitLayout.js";
import { passwordResetService } from "../services/passwordResetService.js";

const STYLE_ID = "pbreset_style";
const CODE_LENGTH = 6;
const PASSWORD_MIN_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONNECTION_FALLBACK = "Permintaan gagal. Periksa internet Anda, lalu coba lagi.";

/**
 * Tautan "Lupa password?" di bawah kolom password formulir login showroom.
 */
export function forgotPasswordLink({ id = "", onClick }) {
  ensureStyles();
  const button = document.createElement("button");
  button.type = "button";
  if (id) {
    button.id = id;
  }
  button.className = "pbreset-forgot";
  button.textContent = "Lupa password?";
  button.addEventListener("click", () => onClick?.());
  return button;
}

/**
 * Lupa password pemilik showroom, di dalam kartu login:
 * 1. isi email, kode 6 angka dikirim ke email itu;
 * 2. isi kode, password baru, dan ulangi password baru.
 *
 * Server menjawab sama untuk email yang terdaftar maupun tidak, jadi halaman
 * ini juga tidak pernah menyebut "email tidak ditemukan".
 *
 * Panel dibuat sekali dan dipakai ulang di setiap render halaman, supaya
 * isian yang sedang diketik dan hitung mundur kirim ulang tidak hilang.
 *
 * @param {object} options
 * @param {string} options.idPrefix awalan id elemen (dipakai skrip uji).
 * @param {string} [options.email] email yang sudah diketik di formulir login.
 * @param {(email: string, message: string) => void} options.onDone password
 *   berhasil diganti; halaman kembali ke formulir login.
 * @returns {{ element: HTMLElement, email(): string, dispose(): void }}
 */
export function PasswordResetPanel({ idPrefix, email = "", onDone }) {
  ensureStyles();

  const local = {
    step: "email",
    email: String(email ?? "").trim(),
    ttlMinutes: 30,
    resendAt: 0,
    busy: "",
  };

  let timer = 0;
  let disposed = false;

  const section = document.createElement("section");
  section.id = `${idPrefix}_section`;
  section.className = "pbreset";

  const header = document.createElement("header");
  header.className = "pbauth-head";
  const title = document.createElement("h1");
  title.id = `${idPrefix}_title`;
  title.className = "pbauth-title";
  const intro = document.createElement("p");
  intro.id = `${idPrefix}_intro`;
  intro.className = "pbauth-sub";
  header.append(title, intro);

  // Langkah 1: email.
  const emailForm = document.createElement("form");
  emailForm.id = `${idPrefix}_email_form`;
  emailForm.className = "pbauth-form";
  emailForm.noValidate = true;
  const emailField = authField({
    id: `${idPrefix}_email_input`,
    name: "email",
    label: "Email",
    type: "email",
    icon: "envelope",
    placeholder: "Masukkan email akun showroom",
    value: local.email,
    autocomplete: "username",
  });
  const emailInput = emailField.querySelector("input");
  const emailError = messageSlot(`${idPrefix}_email_error`);
  const emailSubmit = submitSlot(`${idPrefix}_send_code_button`);
  const staffNote = document.createElement("p");
  staffNote.id = `${idPrefix}_staff_note`;
  staffNote.className = "pbreset-hint";
  staffNote.textContent = "Akun marketing atau staf? Minta pemilik showroom untuk mengganti password Anda.";
  emailForm.append(emailField, emailError.node, emailSubmit.node, staffNote);
  emailInput.addEventListener("input", () => setFieldError(emailInput, ""));
  emailForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void requestCode();
  });

  // Langkah 2: kode dan password baru.
  const codeForm = document.createElement("form");
  codeForm.id = `${idPrefix}_code_form`;
  codeForm.className = "pbauth-form";
  codeForm.noValidate = true;

  // Pengelola password menyimpan password baru untuk akun yang benar bila
  // formulirnya juga memuat nama akunnya.
  const usernameInput = document.createElement("input");
  usernameInput.type = "email";
  usernameInput.name = "username";
  usernameInput.autocomplete = "username";
  usernameInput.hidden = true;
  usernameInput.readOnly = true;
  usernameInput.tabIndex = -1;

  const codeHint = document.createElement("p");
  codeHint.id = `${idPrefix}_code_hint`;
  codeHint.className = "pbreset-hint";

  const codeField = document.createElement("div");
  codeField.className = "pbauth-field";
  const codeLabel = document.createElement("label");
  codeLabel.className = "pbauth-label";
  codeLabel.htmlFor = `${idPrefix}_code_input`;
  codeLabel.textContent = "Kode dari email";
  const codeInput = document.createElement("input");
  codeInput.id = `${idPrefix}_code_input`;
  codeInput.name = "code";
  codeInput.type = "text";
  codeInput.inputMode = "numeric";
  codeInput.autocomplete = "one-time-code";
  // Tanpa maxLength: kode yang ditempel dengan spasi ("123 456") akan
  // terpotong sebelum spasinya dibuang. Panjangnya dibatasi di bawah.
  codeInput.placeholder = "6 angka";
  codeInput.className = "pbreset-code";
  codeInput.dataset.describedby = codeHint.id;
  codeInput.setAttribute("aria-describedby", codeHint.id);
  codeInput.addEventListener("input", () => {
    const digits = codeInput.value.replace(/\D+/g, "").slice(0, CODE_LENGTH);
    if (digits !== codeInput.value) {
      codeInput.value = digits;
    }
    setFieldError(codeInput, "");
  });
  codeField.append(codeLabel, codeInput);

  const passwordField = authField({
    id: `${idPrefix}_new_password_input`,
    name: "new_password",
    label: "Password baru",
    type: "password",
    icon: "lock",
    placeholder: `Minimal ${PASSWORD_MIN_LENGTH} karakter`,
    autocomplete: "new-password",
  });
  const passwordInput = passwordField.querySelector("input");
  const confirmField = authField({
    id: `${idPrefix}_new_password_confirmation_input`,
    name: "new_password_confirmation",
    label: "Ulangi password baru",
    type: "password",
    icon: "lock",
    placeholder: "Ketik lagi password baru",
    autocomplete: "new-password",
  });
  const confirmInput = confirmField.querySelector("input");
  passwordInput.addEventListener("input", () => setFieldError(passwordInput, ""));
  confirmInput.addEventListener("input", () => setFieldError(confirmInput, ""));

  const codeError = messageSlot(`${idPrefix}_code_error`);
  const codeSubmit = submitSlot(`${idPrefix}_save_button`);
  const status = document.createElement("p");
  status.id = `${idPrefix}_status`;
  status.className = "pbauth-msg is-info";
  status.setAttribute("role", "status");
  status.hidden = true;

  const links = document.createElement("div");
  links.className = "pbreset-links";
  const resendButton = linkButton(`${idPrefix}_resend_button`, "Kirim ulang kode", () => void resend());
  const changeEmailButton = linkButton(`${idPrefix}_change_email_button`, "Ganti email", () => backToEmail());
  links.append(resendButton, changeEmailButton);

  codeForm.append(usernameInput, codeField, codeHint, passwordField, confirmField, codeError.node, codeSubmit.node, status, links);
  codeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void confirm();
  });

  section.append(header, emailForm, codeForm);
  paint();
  focusSoon(local.email ? emailSubmit.button : emailInput);

  return {
    element: section,
    email: () => emailInput.value.trim() || local.email,
    dispose() {
      disposed = true;
      window.clearTimeout(timer);
      timer = 0;
    },
  };

  function paint() {
    if (disposed) {
      return;
    }

    const onCode = local.step === "code";
    emailForm.hidden = onCode;
    codeForm.hidden = !onCode;

    if (!onCode) {
      title.textContent = "Lupa password?";
      intro.textContent = "Masukkan email akun showroom Anda. Kami kirim kode 6 angka ke email itu untuk membuat password baru.";
      emailSubmit.paint(local.busy === "request" ? "Mengirim kode..." : "Kirim kode", local.busy !== "");
      return;
    }

    title.textContent = "Cek email Anda";
    const strong = document.createElement("strong");
    strong.className = "pbreset-email";
    strong.textContent = local.email;
    intro.replaceChildren(
      document.createTextNode("Jika "),
      strong,
      document.createTextNode(" terdaftar sebagai akun showroom, kami sudah mengirim kode 6 angka ke email itu. Masukkan kodenya, lalu buat password baru."),
    );
    usernameInput.value = local.email;
    codeHint.textContent = `Kode berlaku ${local.ttlMinutes} menit. Tidak ada di kotak masuk? Periksa folder Spam atau Promosi.`;
    codeSubmit.paint(local.busy === "confirm" ? "Menyimpan..." : "Simpan password baru", local.busy !== "");
    changeEmailButton.disabled = local.busy !== "";
    paintResend();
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

  function applyState(state) {
    local.ttlMinutes = Number(state?.code_ttl_minutes) || local.ttlMinutes;
    const wait = Number(state?.resend_after_seconds);
    local.resendAt = Date.now() + (Number.isFinite(wait) ? Math.max(0, wait) : 60) * 1000;
  }

  async function requestCode() {
    if (local.busy) {
      return;
    }

    const nextEmail = emailInput.value.trim();
    emailError.set("");
    if (!EMAIL_PATTERN.test(nextEmail)) {
      setFieldError(emailInput, "Masukkan alamat email yang benar.");
      emailInput.focus();
      return;
    }

    local.busy = "request";
    paint();

    try {
      const result = await passwordResetService.requestCode(nextEmail);
      local.email = nextEmail;
      local.step = "code";
      applyState(result.state);
      codeInput.value = "";
      passwordInput.value = "";
      confirmInput.value = "";
      [codeInput, passwordInput, confirmInput].forEach((input) => setFieldError(input, ""));
      codeError.set("");
      setStatus("");
      local.busy = "";
      paint();
      focusSoon(codeInput);
    } catch (failure) {
      local.busy = "";
      const fields = fieldErrors(failure);
      if (fields.email) {
        setFieldError(emailInput, fields.email);
      } else {
        emailError.set(failure?.message || CONNECTION_FALLBACK);
      }
      paint();
      focusSoon(emailInput);
    }
  }

  async function resend() {
    if (local.busy) {
      return;
    }

    local.busy = "resend";
    codeError.set("");
    setStatus("");
    paint();

    try {
      const result = await passwordResetService.requestCode(local.email);
      applyState(result.state);
      codeInput.value = "";
      setFieldError(codeInput, "");
      setStatus(`${result.message || "Kode baru sudah dikirim."} Pakai kode di email yang paling baru.`);
    } catch (failure) {
      codeError.set(failure?.message || CONNECTION_FALLBACK);
    } finally {
      local.busy = "";
      paint();
      focusSoon(codeInput);
    }
  }

  async function confirm() {
    if (local.busy) {
      return;
    }

    const code = codeInput.value.replace(/\D+/g, "");
    const newPassword = passwordInput.value;
    const newPasswordConfirmation = confirmInput.value;
    codeError.set("");
    setStatus("");

    // Pesan yang sama dengan pemeriksaan server.
    const problems = [
      [codeInput, code.length !== CODE_LENGTH ? "Masukkan 6 angka kode dari email." : ""],
      [passwordInput, newPassword.length < PASSWORD_MIN_LENGTH ? `Password baru minimal ${PASSWORD_MIN_LENGTH} karakter.` : ""],
      [confirmInput, newPassword.length >= PASSWORD_MIN_LENGTH && newPasswordConfirmation !== newPassword ? "Konfirmasi password baru tidak sama." : ""],
    ];
    problems.forEach(([input, text]) => setFieldError(input, text));
    const firstProblem = problems.find(([, text]) => text);
    if (firstProblem) {
      firstProblem[0].focus();
      return;
    }

    local.busy = "confirm";
    paint();

    try {
      const result = await passwordResetService.confirm({ email: local.email, code, newPassword, newPasswordConfirmation });
      local.busy = "";
      passwordInput.value = "";
      confirmInput.value = "";
      onDone?.(local.email, result.message || "Password berhasil diganti. Silakan masuk dengan password baru.");
    } catch (failure) {
      local.busy = "";
      const fields = fieldErrors(failure);
      const targets = [
        [codeInput, fields.code],
        [passwordInput, fields.new_password],
        [confirmInput, fields.new_password_confirmation],
      ];
      targets.forEach(([input, text]) => setFieldError(input, text || ""));
      const firstField = targets.find(([, text]) => text);
      if (!firstField) {
        codeError.set(fields.email || failure?.message || CONNECTION_FALLBACK);
      }
      paint();
      if (firstField?.[0] === codeInput || !firstField) {
        codeInput.select();
        codeInput.focus();
      } else {
        firstField[0].focus();
      }
    }
  }

  function backToEmail() {
    if (local.busy) {
      return;
    }
    local.step = "email";
    emailInput.value = local.email;
    setFieldError(emailInput, "");
    emailError.set("");
    setStatus("");
    paint();
    focusSoon(emailInput);
  }

  function setStatus(text) {
    status.textContent = text;
    status.hidden = !text;
  }
}

/** Kotak pesan galat umum (bukan milik satu kolom), tersembunyi bila kosong. */
function messageSlot(id) {
  const node = authMessage("", "error", id);
  node.hidden = true;
  return {
    node,
    set(text) {
      node.textContent = text;
      node.hidden = !text;
    },
  };
}

/**
 * Tombol utama yang labelnya berganti ("Mengirim kode..."). Tombol dibuat
 * ulang di tempat yang sama, supaya panah dan status sibuknya ikut benar.
 */
function submitSlot(id) {
  const node = document.createElement("div");
  node.className = "pbreset-submit";
  const slot = {
    node,
    button: null,
    paint(label, busy) {
      const hadFocus = slot.button !== null && document.activeElement === slot.button;
      slot.button = authSubmitButton({ id, label, busy });
      node.replaceChildren(slot.button);
      if (hadFocus && !busy) {
        slot.button.focus({ preventScroll: true });
      }
    },
  };
  return slot;
}

/** Pesan penolakan tepat di bawah kolomnya, sama seperti authField(). */
function setFieldError(input, text) {
  const wrap = input.closest(".pbauth-field") ?? input.parentElement;
  const errorId = `${input.id}_error`;
  let node = wrap?.querySelector(`#${CSS.escape(errorId)}`) ?? null;
  const baseDescribedBy = input.dataset.describedby ?? "";

  if (!text) {
    node?.remove();
    input.removeAttribute("aria-invalid");
    if (baseDescribedBy) {
      input.setAttribute("aria-describedby", baseDescribedBy);
    } else {
      input.removeAttribute("aria-describedby");
    }
    return;
  }

  if (!node) {
    node = document.createElement("p");
    node.id = errorId;
    node.className = "pbauth-field-error";
    wrap?.append(node);
  }
  node.textContent = text;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", [errorId, baseDescribedBy].filter(Boolean).join(" "));
}

function fieldErrors(failure) {
  const errors = failure?.errors;
  return errors && typeof errors === "object" && !Array.isArray(errors) ? errors : {};
}

function linkButton(id, label, onClick) {
  const button = document.createElement("button");
  button.id = id;
  button.type = "button";
  button.className = "pbreset-link";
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

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  // Warna dan garis memakai variabel kartu login (.pbauth, authSplitLayout.js).
  style.textContent = `
    .pbreset { display: grid; gap: 1.25rem; min-width: 0; }
    .pbreset [hidden] { display: none !important; }
    .pbreset .pbauth-title { font-size: 1.5rem; }
    .pbreset-email { color: var(--pbauth-ink); font-weight: 700; overflow-wrap: anywhere; }
    /* Di bawah 16px, Safari iPhone memperbesar layar saat isian diketuk. */
    .pbreset .pbauth-input input { font-size: 1rem; }
    .pbreset-code {
      width: 100%; min-width: 0; min-height: 3.5rem; padding: 0.5rem 1rem; border: 1px solid var(--pbauth-line); border-radius: 0.75rem;
      background: #ffffff; color: var(--pbauth-ink); font: inherit; font-size: 1.5rem; font-weight: 800; letter-spacing: 0.45em;
      text-align: center; text-indent: 0.45em; font-variant-numeric: tabular-nums; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .pbreset-code::placeholder { font-size: 1rem; font-weight: 500; letter-spacing: 0.02em; text-indent: 0; color: #98a5a6; }
    .pbreset-code:hover { border-color: #c5d0d1; }
    .pbreset-code:focus { border-color: var(--pbauth-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pbauth-accent) 15%, transparent); }
    .pbreset-code[aria-invalid="true"] { border-color: #c93b3b; }
    .pbreset-hint { margin-top: -0.375rem; font-size: 0.8125rem; line-height: 1.5; color: var(--pbauth-muted); }
    .pbreset-submit { display: grid; min-width: 0; }
    .pbreset-links { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 1rem; margin-top: -0.5rem; }
    .pbreset-link, .pbreset-forgot {
      display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 0.25rem; border: 0; background: none;
      color: var(--pbauth-accent); font: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer;
      text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 3px;
    }
    .pbreset-link:hover, .pbreset-forgot:hover { text-decoration-color: currentColor; }
    .pbreset-link:disabled { cursor: default; color: var(--pbauth-muted); }
    .pbreset-link:disabled:hover { text-decoration-color: transparent; }
    .pbreset-link:focus-visible, .pbreset-forgot:focus-visible { outline: 2px solid var(--pbauth-accent); outline-offset: 2px; border-radius: 0.375rem; }
    /* Di bawah kolom password, rata kanan, tanpa menambah jarak antarkolom. */
    .pbreset-forgot { justify-self: end; margin: -0.875rem -0.25rem -0.5rem 0; }
  `;
  document.head.append(style);
}
