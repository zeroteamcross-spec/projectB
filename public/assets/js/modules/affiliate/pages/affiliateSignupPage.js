import { createPageLifecycle } from "../../../core/lifecycle.js";
import { hostForRole } from "../../../core/roleHosts.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { accountNumberError, phoneNumberError } from "../../../utils/contactNumber.js";
import { BANK_ACCOUNT_NAME_MAX, bankSelectOptions } from "../../../utils/bankOptions.js";
import { bankLogo } from "../../../ui/primitives/bankLogo.js";
import { SearchableSelect } from "../../../ui/primitives/searchableSelect.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { closeRegistrationEmailCodeDialog, openRegistrationEmailCodeDialog } from "../../../ui/composites/registrationEmailCodeDialog.js";
import { registrationEmailService } from "../../auth/services/registrationEmailService.js";
import {
  AuthSplitLayout,
  authField,
  authHeading,
  authMessage,
  authSecondaryButton,
  authSubmitButton,
} from "../../auth/components/authSplitLayout.js";
import { affiliateApplicationService } from "../services/affiliateApplicationService.js";

const STYLE_ID = "afsignup_style";
const KTP_MAX_BYTES = 5 * 1024 * 1024;
const KTP_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VERIFY_FIRST = 'Verifikasi email dulu dengan tombol "Verifikasi".';

/**
 * Halaman Daftar Marketing (marketing.carlynk.id/affiliate/daftar/{slug}),
 * dibuka lewat link pendaftaran dari pemilik showroom. Isian: nama lengkap,
 * nomor WA, alamat, email (wajib diverifikasi dengan kode 6 angka), rekening
 * komisi (Bank dari Master Bank, Nomor rekening, Atas nama -- wajib sejak
 * tugas 085), kata sandi, foto KTP, dan persetujuan pemakaian data. Setelah terkirim pemilik
 * showroom memeriksa dan menyetujui atau menolak; hasilnya dikirim ke email.
 *
 * Formulir dibuat sekali; perubahan kecil (status verifikasi, pesan salah,
 * foto KTP) diubah di tempat, supaya ketikan dan foto yang dipilih tidak
 * hilang.
 */
export function AffiliateSignupPage() {
  let root = null;
  let disposed = false;
  let loadController = null;
  const state = freshState();

  function render() {
    if (!root || disposed) {
      return;
    }
    ensureSignupStyle();

    let content;
    if (state.loading) {
      content = loadingPanel();
    } else if (state.notFound) {
      content = closedPanel("Link pendaftaran tidak ditemukan", "Periksa lagi link dari showroom Anda, atau minta link pendaftaran yang baru.");
    } else if (state.submitted) {
      content = successPanel(state);
    } else if (!state.isOpen) {
      content = closedPanel("Pendaftaran belum dibuka", state.closedMessage || "Showroom ini belum membuka pendaftaran Marketing.");
    } else {
      content = formPanel(state, {
        onSubmit: submit,
      });
    }

    root.replaceChildren(AuthSplitLayout({
      id: "affiliate_signup_frame",
      brand: state.loading ? { loading: true } : brandFor(state.showroom),
      content: [content],
      enter: !state.entered,
    }));
    state.entered = true;
  }

  async function load() {
    loadController?.abort();
    loadController = typeof AbortController !== "undefined" ? new AbortController() : null;
    try {
      const [data, banks] = await Promise.all([
        affiliateApplicationService.showroom(state.slug, { signal: loadController?.signal }),
        adminMasterService.getBankMaster({ signal: loadController?.signal }).catch(() => null),
      ]);
      if (disposed) {
        return;
      }
      state.banks = Array.isArray(banks?.data?.banks) ? banks.data.banks : [];
      state.banksFailed = !banks;
      state.showroom = data?.showroom ?? null;
      state.isOpen = Boolean(data?.is_open);
      state.closedMessage = data?.message || "";
      state.notFound = !state.showroom;
    } catch (error) {
      if (disposed || error?.name === "AbortError") {
        return;
      }
      state.notFound = error?.status === 404;
      state.isOpen = false;
      state.closedMessage = state.notFound ? "" : apiErrorMessage(error, "Halaman pendaftaran belum bisa dimuat. Muat ulang halaman ini.");
    }
    state.loading = false;
    render();
  }

  async function submit(form, ui) {
    if (state.submitting) {
      return;
    }
    const values = readValues(form);
    const errors = validate(values, state);
    ui.showErrors(errors, "");
    if (Object.keys(errors).length) {
      ui.focusFirstError(errors);
      return;
    }

    state.submitting = true;
    ui.setBusy(true);
    try {
      const application = await affiliateApplicationService.submit({
        showroom_slug: state.slug,
        name: values.name,
        phone_number: values.phone_number,
        address: values.address,
        email: values.email,
        bank_type: values.bank_type,
        bank_account_number: values.bank_account_number,
        bank_account_name: values.bank_account_name,
        password: values.password,
        email_verification_token: state.verification?.token ?? "",
        consent: values.consent ? "1" : "",
      }, state.ktpFile);
      state.submitted = {
        name: values.name,
        email: application?.email || values.email,
      };
      closeRegistrationEmailCodeDialog();
      render();
      window.scrollTo?.({ top: 0 });
    } catch (error) {
      state.submitting = false;
      ui.setBusy(false);
      const meta = error?.response?.meta ?? {};
      if (meta.application_closed) {
        state.isOpen = false;
        state.closedMessage = error.message;
        render();
        return;
      }
      if (meta.email_verification_token_invalid) {
        state.verification = null;
        ui.paintEmail();
      }
      const fieldErrors = error?.errors && !Array.isArray(error.errors) ? { ...error.errors } : {};
      // Pesan yang tidak menempel ke kolom mana pun (mis. batas kiriman)
      // tampil di atas formulir.
      const message = ui.hasFieldFor(fieldErrors) ? "" : apiErrorMessage(error, "Pendaftaran belum terkirim. Coba lagi.");
      ui.showErrors(fieldErrors, message);
      ui.focusFirstError(fieldErrors);
    }
  }

  return createPageLifecycle({
    bootstrap(context) {
      Object.assign(state, freshState(), { slug: String(context?.params?.slug ?? "").trim() });
      disposed = false;
    },
    mount() {
      root = document.createElement("div");
      root.className = "min-w-0";
      root.dataset.ds = "affiliate.signup.page";
      render();
      load();
      return root;
    },
    dispose() {
      disposed = true;
      loadController?.abort();
      closeRegistrationEmailCodeDialog();
      if (state.ktpPreviewUrl) {
        URL.revokeObjectURL(state.ktpPreviewUrl);
      }
    },
  });

  function formPanel(currentState, { onSubmit }) {
    const showroomName = currentState.showroom?.name || "showroom ini";
    const marketingWord = marketingLabel(currentState.showroom);
    const section = document.createElement("section");
    section.id = "affiliate_signup_panel";
    section.className = "grid min-w-0 gap-6";

    const form = document.createElement("form");
    form.id = "affiliate_signup_form";
    form.className = "pbauth-form";
    form.noValidate = true;

    const general = document.createElement("div");
    general.id = "affiliate_signup_message";

    const nameField = authField({ id: "affiliate_signup_name_input", name: "name", label: "Nama lengkap", icon: "user", placeholder: "Sesuai KTP", autocomplete: "name" });
    const phoneField = authField({ id: "affiliate_signup_phone_input", name: "phone_number", label: "Nomor WA", type: "tel", icon: "whatsapp", placeholder: "Contoh: 081234567890", autocomplete: "tel" });
    phoneField.querySelector("input").inputMode = "tel";
    const addressField = textAreaField({ id: "affiliate_signup_address_input", name: "address", label: "Alamat", placeholder: "Alamat tempat tinggal sekarang" });
    const emailField = authField({ id: "affiliate_signup_email_input", name: "email", label: "Email", type: "email", icon: "envelope", placeholder: "nama@email.com", autocomplete: "email" });
    const emailInput = emailField.querySelector("input");
    const emailRow = document.createElement("div");
    emailRow.className = "afsignup-verify";
    emailField.append(emailRow);
    const bankHeading = document.createElement("div");
    bankHeading.id = "affiliate_signup_bank_heading";
    bankHeading.className = "afsignup-group";
    const bankTitle = document.createElement("p");
    bankTitle.className = "afsignup-group-title";
    bankTitle.textContent = "Rekening komisi";
    const bankHint = document.createElement("p");
    bankHint.className = "afsignup-hint";
    bankHint.textContent = "Komisi Anda ditransfer ke rekening ini.";
    bankHeading.append(bankTitle, bankHint);
    const bankField = bankSelectField(currentState);
    const accountNumberField = authField({ id: "affiliate_signup_bank_account_number_input", name: "bank_account_number", label: "Nomor rekening", icon: "creditCard", placeholder: "Hanya angka", autocomplete: "off" });
    accountNumberField.querySelector("input").inputMode = "numeric";
    const accountNameField = authField({ id: "affiliate_signup_bank_account_name_input", name: "bank_account_name", label: "Atas nama rekening", icon: "idCard", placeholder: "Sesuai buku tabungan", autocomplete: "off" });
    accountNameField.querySelector("input").maxLength = BANK_ACCOUNT_NAME_MAX;
    const passwordField = authField({ id: "affiliate_signup_password_input", name: "password", label: "Kata sandi", type: "password", icon: "lock", placeholder: "Minimal 6 karakter", autocomplete: "new-password" });
    const confirmField = authField({ id: "affiliate_signup_password_confirm_input", name: "password_confirmation", label: "Ulangi kata sandi", type: "password", icon: "lock", placeholder: "Ketik ulang kata sandi", autocomplete: "new-password" });
    const ktpField = ktpPicker(currentState);
    const consentField = consentCheckbox(showroomName);
    const submitButton = authSubmitButton({ id: "affiliate_signup_submit_button", label: "Kirim Pendaftaran" });

    const fields = {
      name: nameField,
      phone_number: phoneField,
      address: addressField,
      email: emailField,
      bank_type: bankField,
      bank_account_number: accountNumberField,
      bank_account_name: accountNameField,
      password: passwordField,
      password_confirmation: confirmField,
      ktp: ktpField,
      consent: consentField,
    };

    const ui = {
      setBusy(busy) {
        submitButton.disabled = busy;
        submitButton.querySelector("span").textContent = busy ? "Mengirim..." : "Kirim Pendaftaran";
        submitButton.toggleAttribute("aria-busy", busy);
      },
      showErrors(errors, message) {
        Object.entries(fields).forEach(([key, wrap]) => setFieldError(wrap, errors[key] || ""));
        general.replaceChildren(...(message ? [authMessage(message, "error", "affiliate_signup_error")] : []));
      },
      focusFirstError(errors) {
        const first = Object.keys(fields).find((key) => errors[key]);
        const target = first ? fields[first].querySelector("input:not([type=file]):not([type=hidden]), textarea, button") : null;
        target?.focus({ preventScroll: false });
      },
      hasFieldFor(errors) {
        return Object.keys(fields).some((key) => errors[key]);
      },
      paintEmail,
    };

    function paintEmail() {
      const email = normalizeEmail(emailInput.value);
      const verified = Boolean(currentState.verification && currentState.verification.email === email && email);
      emailRow.replaceChildren();
      if (verified) {
        const ok = document.createElement("p");
        ok.id = "affiliate_signup_email_verified";
        ok.className = "afsignup-verified";
        ok.append(createIcon("circleCheck", { className: "afsignup-verified-icon" }), document.createTextNode("Email sudah diverifikasi"));
        emailRow.append(ok);
        return;
      }
      const hint = document.createElement("p");
      hint.className = "afsignup-hint";
      hint.textContent = currentState.sendingCode ? "Mengirim kode ke email..." : "Kami kirim kode 6 angka untuk memastikan email ini milik Anda.";
      const button = document.createElement("button");
      button.type = "button";
      button.id = "affiliate_signup_verify_button";
      button.className = "afsignup-verify-btn";
      button.textContent = "Verifikasi";
      button.disabled = currentState.sendingCode || !isEmail(email);
      button.addEventListener("click", () => verifyEmail(email));
      emailRow.append(hint, button);
    }

    function openCodeDialog(email, notice = "") {
      openRegistrationEmailCodeDialog({
        email,
        code: currentState.emailCode?.email === email ? currentState.emailCode : null,
        notice,
        purpose: "marketing",
        onCodeSent: (code) => {
          currentState.emailCode = { email, ...code };
        },
        onLimitReached: (limitMessage) => {
          if (currentState.emailCode?.email === email) {
            currentState.emailCode = { ...currentState.emailCode, limitMessage };
          }
        },
        onVerified: ({ token, expiresAt }) => {
          currentState.verification = { email, token, expiresAt };
          currentState.emailCode = null;
          setFieldError(emailField, "");
          paintEmail();
        },
      });
    }

    async function verifyEmail(email) {
      if (currentState.sendingCode || !isEmail(email)) {
        return;
      }
      if (currentState.emailCode?.email === email && currentState.emailCode.expiresAt > Date.now()) {
        openCodeDialog(email);
        return;
      }
      currentState.sendingCode = true;
      setFieldError(emailField, "");
      paintEmail();
      try {
        const result = await registrationEmailService.send(email, { reuseValidCode: true, purpose: "marketing" });
        const ttlMinutes = Number(result.state?.code_ttl_minutes) || 30;
        currentState.emailCode = {
          email,
          sent: result.state?.sent !== false,
          resendAt: Date.now() + Math.max(0, Number(result.state?.resend_after_seconds) || 0) * 1000,
          expiresAt: Date.now() + (Number(result.state?.code_expires_in_seconds) || ttlMinutes * 60) * 1000,
          ttlMinutes,
        };
        openCodeDialog(email, result.state?.sent === false ? result.message : "");
      } catch (failure) {
        const meta = failure?.response?.meta ?? {};
        const wait = Number(meta.resend_after_seconds);
        const message = (failure?.errors && !Array.isArray(failure.errors) && failure.errors.email) || failure?.message || "Kode belum bisa dikirim. Coba lagi.";
        if (meta.code_sent && (wait > 0 || Number(meta.code_expires_in_seconds) > 0)) {
          currentState.emailCode = {
            email,
            sent: true,
            resendAt: wait > 0 ? Date.now() + wait * 1000 : 0,
            expiresAt: Date.now() + Math.max(0, Number(meta.code_expires_in_seconds) || 0) * 1000,
            ttlMinutes: 30,
            limitMessage: meta.resend_limit_reached ? message : "",
          };
          openCodeDialog(email);
        } else {
          // Mis. "Email sudah terdaftar." untuk email yang sudah punya akun.
          setFieldError(emailField, meta.email_unavailable && meta.reason === "taken" ? "Email sudah terdaftar. Gunakan email lain." : message);
        }
      } finally {
        currentState.sendingCode = false;
        paintEmail();
      }
    }

    // Verifikasi tetap disimpan saat email diubah: tanda "sudah diverifikasi"
    // dan pengiriman hanya berlaku untuk email yang sama persis (lihat
    // paintEmail dan validateSignup), jadi salah ketik yang dibetulkan tidak
    // perlu verifikasi ulang.
    emailInput.addEventListener("input", paintEmail);
    paintEmail();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      onSubmit(form, ui);
    });

    const actions = document.createElement("div");
    actions.className = "pbauth-actions";
    actions.append(submitButton);

    form.append(general, nameField, phoneField, addressField, emailField, bankHeading, bankField, accountNumberField, accountNameField, passwordField, confirmField, ktpField, consentField, actions);

    section.append(
      authHeading({
        id: "affiliate_signup_title",
        title: `Daftar ${marketingWord}`,
        subtitle: `Isi data Anda untuk menjadi ${marketingWord} ${showroomName}. Showroom akan memeriksa pendaftaran Anda, hasilnya dikirim ke email.`,
      }),
      form,
      loginHint(),
    );
    return section;
  }

  function ktpPicker(currentState) {
    const wrap = document.createElement("div");
    wrap.className = "pbauth-field";
    wrap.dataset.field = "ktp";

    const label = document.createElement("p");
    label.className = "pbauth-label";
    label.id = "affiliate_signup_ktp_label";
    label.textContent = "Foto KTP";

    const input = document.createElement("input");
    input.type = "file";
    input.id = "affiliate_signup_ktp_input";
    input.name = "ktp";
    input.accept = KTP_TYPES.join(",");
    input.className = "afsignup-file";
    input.setAttribute("aria-labelledby", "affiliate_signup_ktp_label");

    const box = document.createElement("button");
    box.type = "button";
    box.id = "affiliate_signup_ktp_button";
    box.className = "afsignup-ktp";
    box.setAttribute("aria-describedby", "affiliate_signup_ktp_note");
    box.addEventListener("click", () => input.click());

    const note = document.createElement("p");
    note.id = "affiliate_signup_ktp_note";
    note.className = "afsignup-hint";
    note.textContent = "Foto KTP asli, tulisan terbaca jelas. JPG, PNG, atau WebP, maksimal 5 MB. Hanya showroom ini dan Admin Carlynk yang bisa melihatnya.";

    const paint = () => {
      box.replaceChildren();
      if (currentState.ktpFile && currentState.ktpPreviewUrl) {
        box.classList.add("has-file");
        const image = document.createElement("img");
        image.src = currentState.ktpPreviewUrl;
        image.alt = "Pratinjau foto KTP";
        image.className = "afsignup-ktp-preview";
        const caption = document.createElement("span");
        caption.className = "afsignup-ktp-caption";
        caption.append(createIcon("camera", { className: "afsignup-ktp-caption-icon" }), document.createTextNode("Ganti foto"));
        box.append(image, caption);
        return;
      }
      box.classList.remove("has-file");
      const icon = createIcon("idCard", { className: "afsignup-ktp-icon" });
      icon.setAttribute("aria-hidden", "true");
      const title = document.createElement("span");
      title.className = "afsignup-ktp-title";
      title.textContent = "Pilih atau foto KTP";
      const sub = document.createElement("span");
      sub.className = "afsignup-ktp-sub";
      sub.textContent = "Ketuk untuk membuka galeri atau kamera";
      box.append(icon, title, sub);
    };

    input.addEventListener("change", () => {
      const file = input.files?.[0] ?? null;
      input.value = "";
      if (!file) {
        return;
      }
      const problem = ktpFileError(file);
      if (problem) {
        setFieldError(wrap, problem);
        return;
      }
      if (currentState.ktpPreviewUrl) {
        URL.revokeObjectURL(currentState.ktpPreviewUrl);
      }
      currentState.ktpFile = file;
      currentState.ktpPreviewUrl = URL.createObjectURL(file);
      setFieldError(wrap, "");
      paint();
    });

    paint();
    wrap.append(label, box, input, note);
    return wrap;
  }
}

function freshState() {
  return {
    slug: "",
    loading: true,
    notFound: false,
    showroom: null,
    isOpen: false,
    closedMessage: "",
    submitting: false,
    submitted: null,
    entered: false,
    sendingCode: false,
    emailCode: null,
    verification: null,
    ktpFile: null,
    ktpPreviewUrl: "",
    banks: [],
    banksFailed: false,
  };
}

function brandFor(showroom) {
  if (!showroom) {
    return null;
  }
  return { logoUrl: showroom.logo_url || "", name: showroom.name || "", headerColor: showroom.header_color || "" };
}

function readValues(form) {
  const value = (name) => String(form.elements.namedItem(name)?.value ?? "").trim();
  return {
    name: value("name"),
    phone_number: value("phone_number"),
    address: value("address"),
    email: normalizeEmail(value("email")),
    bank_type: value("bank_type"),
    bank_account_number: value("bank_account_number"),
    bank_account_name: value("bank_account_name").replace(/\s+/g, " "),
    password: String(form.elements.namedItem("password")?.value ?? ""),
    password_confirmation: String(form.elements.namedItem("password_confirmation")?.value ?? ""),
    consent: Boolean(form.elements.namedItem("consent")?.checked),
  };
}

function validate(values, state) {
  const errors = {};
  if (values.name.length < 2) {
    errors.name = "Isi nama lengkap Anda.";
  }
  const phoneProblem = values.phone_number ? phoneNumberError("Nomor WA", values.phone_number) : "Isi nomor WA Anda.";
  if (phoneProblem) {
    errors.phone_number = phoneProblem;
  }
  if (values.address.length < 5) {
    errors.address = "Isi alamat Anda.";
  }
  if (!isEmail(values.email)) {
    errors.email = "Isi email yang benar.";
  } else if (!state.verification || state.verification.email !== values.email) {
    errors.email = VERIFY_FIRST;
  }
  if (!values.bank_type) {
    errors.bank_type = state.banksFailed ? "Daftar bank belum bisa dimuat. Muat ulang halaman ini." : "Pilih bank untuk rekening komisi Anda.";
  }
  const accountProblem = values.bank_account_number ? accountNumberError("Nomor rekening", values.bank_account_number) : "Isi nomor rekening Anda.";
  if (accountProblem) {
    errors.bank_account_number = accountProblem;
  }
  if (!values.bank_account_name) {
    errors.bank_account_name = "Isi atas nama rekening, sesuai buku tabungan.";
  } else if (values.bank_account_name.length > BANK_ACCOUNT_NAME_MAX) {
    errors.bank_account_name = `Atas nama rekening maksimal ${BANK_ACCOUNT_NAME_MAX} karakter.`;
  }
  if (values.password.length < 6) {
    errors.password = "Kata sandi minimal 6 karakter.";
  } else if (values.password !== values.password_confirmation) {
    errors.password_confirmation = "Kata sandi tidak sama. Ketik ulang dengan teliti.";
  }
  if (!state.ktpFile) {
    errors.ktp = "Unggah foto KTP Anda.";
  }
  if (!values.consent) {
    errors.consent = "Centang persetujuan untuk melanjutkan.";
  }
  return errors;
}

function ktpFileError(file) {
  if (!KTP_TYPES.includes(file.type)) {
    return "Foto KTP harus berupa gambar JPG, PNG, atau WebP.";
  }
  if (file.size > KTP_MAX_BYTES) {
    return "Foto KTP maksimal 5 MB. Pilih foto yang lebih kecil.";
  }
  if (file.size < 1) {
    return "Foto ini kosong. Pilih foto lain.";
  }
  return "";
}

function setFieldError(wrap, message) {
  if (!wrap) {
    return;
  }
  wrap.querySelectorAll(":scope > .pbauth-field-error").forEach((node) => node.remove());
  const control = wrap.querySelector("input:not([type=file]):not([type=hidden]), textarea");
  if (!message) {
    control?.removeAttribute("aria-invalid");
    wrap.classList.remove("is-invalid");
    return;
  }
  const error = document.createElement("p");
  error.className = "pbauth-field-error";
  error.setAttribute("role", "alert");
  error.textContent = message;
  wrap.classList.add("is-invalid");
  control?.setAttribute("aria-invalid", "true");
  wrap.append(error);
}

/**
 * Kolom Bank: cari lalu pilih dari Master Bank (logo bank di depan). Nilai
 * yang dikirim = slug bank, dari input tersembunyi SearchableSelect.
 */
function bankSelectField(currentState) {
  const wrap = document.createElement("div");
  wrap.className = "pbauth-field";
  wrap.dataset.field = "bank_type";
  wrap.append(SearchableSelect({
    id: "affiliate_signup_bank_input",
    name: "bank_type",
    label: "Bank",
    options: bankSelectOptions(currentState.banks),
    emptyLabel: "Bank tidak ditemukan",
    optionMedia: (option) => bankLogo(option?.icon, { placeholder: !option }),
    labelClass: "afsignup-select",
    controlClass: "afsignup-select-control",
  }));
  return wrap;
}

function textAreaField({ id, name, label, placeholder }) {
  const wrap = document.createElement("div");
  wrap.className = "pbauth-field";
  const labelNode = document.createElement("label");
  labelNode.className = "pbauth-label";
  labelNode.htmlFor = id;
  labelNode.textContent = label;
  const box = document.createElement("div");
  box.className = "pbauth-input afsignup-textarea";
  const icon = createIcon("location", { className: "pbauth-input-icon" });
  icon.setAttribute("aria-hidden", "true");
  const textarea = document.createElement("textarea");
  textarea.id = id;
  textarea.name = name;
  textarea.rows = 3;
  textarea.maxLength = 255;
  textarea.placeholder = placeholder;
  textarea.autocomplete = "street-address";
  box.append(icon, textarea);
  wrap.append(labelNode, box);
  return wrap;
}

/**
 * Nama menu Marketing pilihan showroom (Master Menu, marketing_label dari
 * server) untuk judul dan kalimat pembuka. Tanpa nama pilihan: "Marketing".
 */
function marketingLabel(showroom) {
  return String(showroom?.marketing_label ?? "").replace(/\s+/g, " ").trim() || "Marketing";
}

function consentCheckbox(showroomName) {
  const wrap = document.createElement("div");
  wrap.className = "pbauth-field";
  const label = document.createElement("label");
  label.className = "afsignup-consent";
  label.htmlFor = "affiliate_signup_consent_input";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = "affiliate_signup_consent_input";
  input.name = "consent";
  input.value = "1";
  const text = document.createElement("span");
  text.textContent = `Saya setuju data dan foto KTP saya dipakai ${showroomName} untuk memeriksa pendaftaran ini.`;
  label.append(input, text);
  wrap.append(label);
  return wrap;
}

function loginHint() {
  const hint = document.createElement("p");
  hint.className = "afsignup-foot";
  hint.append(document.createTextNode("Sudah punya akun Marketing? "));
  const link = document.createElement("a");
  link.id = "affiliate_signup_login_link";
  link.href = "/login/affiliate";
  link.textContent = "Masuk di sini";
  hint.append(link);
  return hint;
}

function loadingPanel() {
  const section = document.createElement("section");
  section.id = "affiliate_signup_loading";
  section.className = "grid min-w-0 gap-4";
  section.setAttribute("aria-busy", "true");
  // Nama menu Marketing showroom belum diketahui saat memuat: judul netral.
  section.append(authHeading({ title: "Daftar", subtitle: "Memuat halaman pendaftaran..." }));
  return section;
}

function closedPanel(title, text) {
  const section = document.createElement("section");
  section.id = "affiliate_signup_closed";
  section.className = "grid min-w-0 gap-5";
  const icon = createIcon("info", { className: "afsignup-state-icon is-muted" });
  icon.setAttribute("aria-hidden", "true");
  section.append(icon, authHeading({ id: "affiliate_signup_closed_title", title, subtitle: text }), loginHint());
  return section;
}

function successPanel(state) {
  const section = document.createElement("section");
  section.id = "affiliate_signup_success";
  section.className = "grid min-w-0 gap-5";
  const icon = createIcon("circleCheck", { className: "afsignup-state-icon" });
  icon.setAttribute("aria-hidden", "true");
  const showroomName = state.showroom?.name || "Showroom";
  section.append(
    icon,
    authHeading({
      id: "affiliate_signup_success_title",
      title: "Pendaftaran terkirim",
      subtitle: `Terima kasih, ${state.submitted?.name || ""}. ${showroomName} akan memeriksa data Anda. Hasilnya kami kirim ke ${state.submitted?.email || "email Anda"}.`,
    }),
  );
  const steps = document.createElement("ol");
  steps.className = "afsignup-steps";
  [
    "Showroom memeriksa data dan foto KTP Anda.",
    "Anda menerima email hasilnya: disetujui atau belum diterima.",
    "Setelah disetujui, masuk dengan email dan kata sandi yang baru Anda buat.",
  ].forEach((line) => {
    const item = document.createElement("li");
    item.textContent = line;
    steps.append(item);
  });
  section.append(steps);

  const slug = state.showroom?.slug || state.slug;
  if (slug) {
    const host = hostForRole("default") || window.location.host;
    section.append(authSecondaryButton({
      id: "affiliate_signup_catalog_button",
      label: `Lihat katalog ${showroomName}`,
      onClick: () => window.location.assign(`${window.location.protocol}//${host}/${encodeURIComponent(slug)}`),
    }));
  }
  return section;
}

function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? ""));
}

function ensureSignupStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .afsignup-verify { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; min-width: 0; }
    .afsignup-hint { font-size: 0.8125rem; line-height: 1.45; color: var(--pbauth-muted); min-width: 0; }
    .afsignup-group { display: grid; gap: 0.25rem; min-width: 0; padding-top: 0.5rem; border-top: 1px solid var(--pbauth-line, #dbe3e4); }
    .afsignup-group-title { font-size: 0.9375rem; line-height: 1.3; font-weight: 700; color: var(--pbauth-ink); }
    .afsignup-select { display: grid; gap: 0.5rem; min-width: 0; font-size: 0.875rem; line-height: 1.3; font-weight: 600; color: var(--pbauth-ink, #1f2a2b); }
    .afsignup-select-control {
      width: 100%; min-width: 0; min-height: 3.25rem; padding: 0 1rem; border: 1px solid var(--pbauth-line, #dbe3e4); border-radius: 0.75rem;
      background: #ffffff; color: var(--pbauth-ink, #1f2a2b); font: inherit; font-size: 0.9375rem; font-weight: 500; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .afsignup-select-control::placeholder { color: #98a5a6; font-weight: 400; }
    .afsignup-select-control:focus { border-color: var(--pbauth-accent, #0f766e); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pbauth-accent, #0f766e) 15%, transparent); }
    .afsignup-select-control[aria-invalid="true"] { border-color: #c93b3b; }
    .afsignup-verify-btn {
      flex: none; min-height: 2.5rem; padding: 0 1rem; border: 1px solid var(--pbauth-accent); border-radius: 0.625rem;
      background: #ffffff; color: var(--pbauth-accent); font: inherit; font-size: 0.875rem; font-weight: 700; cursor: pointer;
    }
    .afsignup-verify-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--pbauth-accent) 8%, #ffffff); }
    .afsignup-verify-btn:disabled { border-color: var(--pbauth-line); color: #98a5a6; cursor: not-allowed; }
    .afsignup-verify-btn:focus-visible, .afsignup-ktp:focus-visible { outline: 3px solid color-mix(in srgb, var(--pbauth-accent) 35%, transparent); outline-offset: 2px; }
    .afsignup-verified { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; font-weight: 600; color: #127a3e; }
    .afsignup-verified-icon { font-size: 0.9375rem; }
    .afsignup-textarea .pbauth-input-icon { top: 1.0625rem; transform: none; }
    .afsignup-textarea textarea {
      display: block; width: 100%; min-width: 0; min-height: 5.5rem; padding: 0.875rem 1rem 0.875rem 2.875rem; resize: vertical;
      border: 1px solid var(--pbauth-line); border-radius: 0.75rem; background: #ffffff; color: var(--pbauth-ink);
      font: inherit; font-size: 0.9375rem; font-weight: 500; line-height: 1.5; outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .afsignup-textarea textarea::placeholder { color: #98a5a6; font-weight: 400; }
    .afsignup-textarea textarea:hover { border-color: #c5d0d1; }
    .afsignup-textarea textarea:focus { border-color: var(--pbauth-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pbauth-accent) 15%, transparent); }
    .afsignup-textarea textarea[aria-invalid="true"] { border-color: #c93b3b; }
    .afsignup-file { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .afsignup-ktp {
      display: grid; justify-items: center; gap: 0.375rem; width: 100%; min-height: 8.5rem; padding: 1.25rem 1rem;
      border: 1.5px dashed #b9c6c7; border-radius: 0.875rem; background: #f7fafa; color: var(--pbauth-ink);
      font: inherit; text-align: center; cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease;
    }
    .afsignup-ktp:hover { border-color: var(--pbauth-accent); background: color-mix(in srgb, var(--pbauth-accent) 5%, #ffffff); }
    .is-invalid > .afsignup-ktp { border-color: #c93b3b; }
    .afsignup-ktp-icon { font-size: 1.75rem; color: var(--pbauth-accent); }
    .afsignup-ktp-title { font-size: 0.9375rem; font-weight: 700; }
    .afsignup-ktp-sub { font-size: 0.8125rem; color: var(--pbauth-muted); }
    .afsignup-ktp.has-file { position: relative; padding: 0.5rem; overflow: hidden; border-style: solid; background: #ffffff; }
    .afsignup-ktp-preview { display: block; width: 100%; max-height: 14rem; object-fit: contain; border-radius: 0.5rem; }
    .afsignup-ktp-caption {
      display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.75rem; border-radius: 999px;
      background: #eef3f3; font-size: 0.8125rem; font-weight: 600; color: #2a3a3b;
    }
    .afsignup-ktp-caption-icon { font-size: 0.8125rem; }
    .afsignup-consent { display: flex; align-items: flex-start; gap: 0.75rem; font-size: 0.875rem; line-height: 1.5; color: var(--pbauth-ink); cursor: pointer; }
    .afsignup-consent input { flex: none; width: 1.25rem; height: 1.25rem; margin-top: 0.1rem; accent-color: var(--pbauth-accent); }
    .afsignup-foot { text-align: center; font-size: 0.875rem; color: var(--pbauth-muted); }
    .afsignup-foot a { color: var(--pbauth-accent); font-weight: 700; text-decoration: none; }
    .afsignup-foot a:hover { text-decoration: underline; }
    .afsignup-state-icon { justify-self: center; font-size: 2.75rem; color: #127a3e; }
    .afsignup-state-icon.is-muted { color: #8b9a9b; }
    .afsignup-steps { display: grid; gap: 0.625rem; margin: 0; padding: 1rem 1rem 1rem 2.25rem; border-radius: 0.875rem; background: #f4f8f8; font-size: 0.875rem; line-height: 1.5; color: var(--pbauth-ink); }
  `;
  document.head.append(style);
}
