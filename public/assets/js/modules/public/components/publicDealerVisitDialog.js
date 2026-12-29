import { apiErrorMessage } from "../../../core/apiClient.js";
import { dealerVisitsResource } from "../../../resources/dealerVisitsResource.js";
import { authStore } from "../../../state/authStore.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { redirectBuyerToGoogleLogin } from "../services/buyerGoogleLoginService.js";
import { publicContextService } from "../services/publicContextService.js";
import { localDateValue, splitVisitTime, visitTimeLabel } from "../../../utils/dealerVisitTime.js";

const STYLE_ID = "pdv_dealer_visit_style";
const MODAL_KEY = "public-dealer-visit";
const SAVED_CONTACT_KEY = "carlynk.whatsappContact";
/** Sama dengan DealerVisitService::MAX_DAYS_AHEAD. */
const MAX_DAYS_AHEAD = 60;
/** ?visit=1 setelah login Google: jendela Visit Dealer langsung dibuka lagi. */
export const VISIT_RETURN_PARAM = "visit";


/**
 * Tombol Visit Dealer di halaman mobil pembeli (keputusan pemilik produk
 * 2026-12-29): wajib login Google (seperti Booking), lalu pembeli mengisi
 * nama, nomor WA, tanggal, dan jam datang. Mobilnya otomatis. Jadwal yang
 * sudah ada bisa diubah atau dibatalkan dari jendela yang sama.
 */
export async function openDealerVisit(car) {
  ensureStyle();
  if (!car?.id) {
    return;
  }
  if (!isBuyer()) {
    openLoginPrompt(car);
    return;
  }
  let current = null;
  try {
    current = await dealerVisitsResource.buyerCurrent(car.id, { fresh: true });
  } catch (error) {
    // Jadwal lama gagal dibaca: form tetap dibuka sebagai jadwal baru.
    current = null;
  }
  openForm(car, current);
}

/** true bila jendela harus dibuka lagi setelah kembali dari login. */
export function consumeVisitReturnParam() {
  const url = new URL(window.location.href);
  if (url.searchParams.get(VISIT_RETURN_PARAM) !== "1") {
    return false;
  }
  url.searchParams.delete(VISIT_RETURN_PARAM);
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  return isBuyer();
}

function isBuyer() {
  return authStore.isAuthenticated() && authStore.role() === "buyer";
}

function openLoginPrompt(car) {
  const wrap = document.createElement("div");
  wrap.id = "pdv_login_prompt";
  wrap.className = "pdv";
  const text = document.createElement("p");
  text.className = "pdv__text";
  text.textContent = `Masuk dulu dengan akun Google untuk memilih kapan Anda datang ke showroom melihat ${carName(car)}.`;
  const button = document.createElement("button");
  button.type = "button";
  button.id = "pdv_google_login_button";
  button.className = "pdv__google";
  const mark = document.createElement("span");
  mark.className = "pdv__google-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "G";
  button.append(mark, document.createTextNode("Login dengan Google"));
  button.addEventListener("click", async () => {
    if (button.disabled) {
      return;
    }
    button.disabled = true;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set(VISIT_RETURN_PARAM, "1");
      await redirectBuyerToGoogleLogin(url.pathname + url.search);
    } catch (error) {
      button.disabled = false;
      showToast(apiErrorMessage(error, "Login Google belum bisa dibuka. Coba lagi."), { type: "error", key: "visit-login" });
    }
  });
  wrap.append(text, button);
  inheritShowroomColor(wrap);
  openModal(wrap, {
    key: MODAL_KEY,
    title: "Visit Dealer",
    description: "Jadwalkan kunjungan ke showroom.",
    size: "sm",
    footer: null,
    panelId: "pdv_modal_panel",
  });
}

function openForm(car, current) {
  const user = authStore.user() ?? {};
  const saved = savedContact();
  const scheduled = splitVisitTime(current?.scheduled_at);

  const form = document.createElement("form");
  form.id = "pdv_form";
  form.className = "pdv";
  form.noValidate = true;

  const carLine = document.createElement("p");
  carLine.className = "pdv__car";
  carLine.append(createIcon("car"), document.createTextNode(carName(car)));
  form.append(carLine);

  if (current) {
    const banner = document.createElement("p");
    banner.id = "pdv_current_schedule";
    banner.className = "pdv__current";
    banner.textContent = `Jadwal Anda: ${visitTimeLabel(current.scheduled_at)}. Ubah di bawah bila perlu.`;
    form.append(banner);
  }

  const name = field({ id: "pdv_name_input", label: "Nama", value: current?.customer_name || saved?.name || String(user.name ?? "").trim(), placeholder: "Nama Anda", autocomplete: "name" });
  const phone = field({
    id: "pdv_phone_input",
    label: "Nomor WA",
    value: current?.customer_phone ? displayPhone(current.customer_phone) : (saved?.phone || String(user.phone_number ?? "").trim()),
    placeholder: "Contoh: 0812 3456 7890",
    autocomplete: "tel",
    type: "tel",
    inputMode: "tel",
  });
  const today = localDateValue(new Date());
  const last = new Date();
  last.setDate(last.getDate() + MAX_DAYS_AHEAD);
  const date = field({ id: "pdv_date_input", label: "Tanggal datang", value: scheduled.date, type: "date" });
  date.input.min = today;
  date.input.max = localDateValue(last);
  const time = field({ id: "pdv_time_input", label: "Jam", value: scheduled.time, type: "time" });
  time.input.step = "900";
  const row = document.createElement("div");
  row.className = "pdv__row";
  row.append(date.wrap, time.wrap);

  const error = document.createElement("p");
  error.id = "pdv_form_error";
  error.className = "pdv__error";
  error.hidden = true;
  error.setAttribute("role", "alert");

  const note = document.createElement("p");
  note.className = "pdv__note";
  note.textContent = "Nama, nomor, dan jadwal Anda diteruskan ke showroom.";

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.id = "pdv_submit_button";
  submit.className = "pdv__submit";
  submit.textContent = current ? "Simpan jadwal baru" : "Kirim jadwal";

  form.append(name.wrap, phone.wrap, row, error, note, submit);

  if (current) {
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.id = "pdv_cancel_button";
    cancel.className = "pdv__link";
    cancel.textContent = "Batalkan jadwal";
    cancel.addEventListener("click", async () => {
      if (cancel.disabled) {
        return;
      }
      cancel.disabled = true;
      try {
        await dealerVisitsResource.cancel(current.id);
        closeModal({ notify: false });
        showToast("Jadwal Visit Dealer dibatalkan.", { type: "success", key: "visit-cancelled" });
      } catch (failure) {
        cancel.disabled = false;
        showError(error, apiErrorMessage(failure, "Jadwal belum bisa dibatalkan. Coba lagi."));
      }
    });
    form.append(cancel);
  }

  // Pesan salah hilang begitu pembeli memperbaiki isiannya.
  form.addEventListener("input", () => showError(error, ""));
  inheritShowroomColor(form);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const nameValue = name.input.value.trim();
    const digits = phone.input.value.replace(/[^\d]/g, "");
    const when = date.input.value && time.input.value ? `${date.input.value} ${time.input.value}` : "";
    const problem = !nameValue
      ? ["Nama wajib diisi.", name.input]
      : (digits.length < 9 || digits.length > 15 ? ["Nomor WA belum benar (9-15 angka).", phone.input]
        : (!date.input.value ? ["Pilih tanggal datang.", date.input]
          : (!time.input.value ? ["Pilih jam datang.", time.input]
            : (new Date(when.replace(" ", "T")).getTime() < Date.now() - 300000 ? ["Waktu datang sudah lewat. Pilih waktu berikutnya.", time.input] : null))));
    if (problem) {
      showError(error, problem[0]);
      problem[1].focus();
      return;
    }
    if (submit.disabled) {
      return;
    }
    submit.disabled = true;
    error.hidden = true;
    try {
      const visit = await dealerVisitsResource.schedule({
        carId: car.id,
        customerName: nameValue,
        customerPhone: phone.input.value.trim(),
        scheduledAt: when,
        referralCode: publicContextService.activeAffiliate()?.slug || "",
      });
      rememberContact({ name: nameValue, phone: phone.input.value.trim() });
      showDone(form, car, visit);
    } catch (failure) {
      submit.disabled = false;
      showError(error, apiErrorMessage(failure, "Jadwal belum bisa dikirim. Coba lagi."));
    }
  });

  openModal(form, {
    key: MODAL_KEY,
    title: "Visit Dealer",
    description: "Pilih kapan Anda datang ke showroom untuk melihat mobil ini.",
    size: "sm",
    footer: null,
    panelId: "pdv_modal_panel",
  });
  requestAnimationFrame(() => {
    const empty = [name.input, phone.input, date.input, time.input].find((input) => !input.value);
    (empty ?? submit).focus();
  });
}

function showDone(form, car, visit) {
  const done = document.createElement("div");
  done.id = "pdv_done";
  done.className = "pdv pdv--done";
  const icon = document.createElement("span");
  icon.className = "pdv__done-icon";
  icon.append(createIcon("circleCheck"));
  const title = document.createElement("p");
  title.className = "pdv__done-title";
  title.textContent = "Jadwal terkirim";
  const text = document.createElement("p");
  text.className = "pdv__text";
  const showroom = visit?.showroom_name ? `Showroom ${visit.showroom_name}` : "Showroom";
  text.textContent = `${showroom} menunggu Anda ${visitTimeLabel(visit?.scheduled_at)} untuk melihat ${carName(car)}.`;
  const close = document.createElement("button");
  close.type = "button";
  close.id = "pdv_done_button";
  close.className = "pdv__submit";
  close.textContent = "Tutup";
  close.addEventListener("click", () => closeModal());
  done.append(icon, title, text, close);
  form.replaceWith(done);
  requestAnimationFrame(() => close.focus());
}

/**
 * Jendela dibuka di luar #pcdm_page, jadi warna tombol showroom (diatur
 * syncShowroomActionColor di halaman mobil) disalin ke isinya.
 */
function inheritShowroomColor(node) {
  const page = document.getElementById("pcdm_page");
  if (!page) {
    return;
  }
  const style = getComputedStyle(page);
  ["--pb-action", "--pb-action-on", "--pb-action-text"].forEach((name) => {
    const value = style.getPropertyValue(name).trim();
    if (value) {
      node.style.setProperty(name, value);
    }
  });
}

function showError(node, message) {
  node.textContent = message;
  node.hidden = !message;
}

function field({ id, label, value = "", placeholder = "", autocomplete = "", type = "text", inputMode = "" }) {
  const wrap = document.createElement("label");
  wrap.className = "pdv__field";
  wrap.htmlFor = id;
  const caption = document.createElement("span");
  caption.className = "pdv__label";
  caption.textContent = label;
  const input = document.createElement("input");
  input.id = id;
  input.type = type;
  input.className = "pdv__input";
  input.value = value;
  if (placeholder) input.placeholder = placeholder;
  if (autocomplete) input.autocomplete = autocomplete;
  if (inputMode) input.inputMode = inputMode;
  wrap.append(caption, input);
  return { wrap, input };
}

/** 6281234567890 -> 081234567890 (tampilan isian). */
function displayPhone(value) {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  return digits.startsWith("62") ? `0${digits.slice(2)}` : digits;
}

function carName(car) {
  return [car?.brand_name, car?.model_name, car?.sub_model_name].map((part) => String(part ?? "").trim()).filter(Boolean).join(" ") || "mobil ini";
}

/** Isian nama + nomor yang sama dengan popup "Chat dengan Showroom". */
function savedContact() {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED_CONTACT_KEY) || "null");
    return value && typeof value.name === "string" && typeof value.phone === "string" ? value : null;
  } catch {
    return null;
  }
}

function rememberContact(contact) {
  try {
    localStorage.setItem(SAVED_CONTACT_KEY, JSON.stringify(contact));
  } catch {
    // Penyimpanan browser penuh/dimatikan: tidak masalah, hanya tidak terisi otomatis.
  }
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pdv { display: grid; gap: 14px; }
    .pdv__car { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 14px; font-weight: 700; color: #111111; }
    .pdv__car i { color: var(--pb-action-text, var(--pb-action, #0a9a0a)); }
    .pdv__current { margin: 0; padding: 10px 12px; border-radius: 12px; background: #eef7ee; color: #14532d; font-size: 12px; font-weight: 600; line-height: 1.5; }
    .pdv__row { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 10px; }
    @media (max-width: 360px) { .pdv__row { grid-template-columns: minmax(0, 1fr); } }
    .pdv__field { display: grid; gap: 6px; min-width: 0; }
    .pdv__label { font-size: 12px; font-weight: 700; color: #1f2937; }
    .pdv__input {
      width: 100%; min-width: 0; min-height: 44px; padding: 0 16px;
      border: 1.5px solid #d3dae3; border-radius: 999px; background: #f3f5f8;
      color: #111111; font: inherit; font-size: 14px; outline: none;
    }
    .pdv__input:focus { border-color: #1f5b60; background: #ffffff; box-shadow: 0 0 0 3px rgba(31, 91, 96, 0.15); }
    .pdv__error { margin: -4px 0 0; font-size: 12px; font-weight: 600; color: #b91c1c; }
    .pdv__note, .pdv__text { margin: 0; font-size: 12px; line-height: 1.5; color: #4b5563; }
    .pdv__text { font-size: 13px; }
    .pdv__submit {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      min-height: 46px; border: 0; border-radius: 999px;
      background: var(--pb-action, #0a9a0a); color: var(--pb-action-on, #ffffff);
      font: inherit; font-size: 14px; font-weight: 700; cursor: pointer;
    }
    .pdv__submit:disabled, .pdv__google:disabled { opacity: 0.6; cursor: wait; }
    .pdv__google {
      display: inline-flex; align-items: center; justify-content: center; gap: 10px;
      min-height: 46px; border: 1.5px solid #d3dae3; border-radius: 999px; background: #ffffff;
      color: #171a35; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer;
    }
    .pdv__google-mark {
      font-size: 18px; font-weight: 900; line-height: 1; color: transparent;
      background: conic-gradient(from -45deg, #4285f4 0 25%, #34a853 0 50%, #fbbc05 0 75%, #ea4335 0 100%);
      -webkit-background-clip: text; background-clip: text;
    }
    .pdv__link { justify-self: center; min-height: 36px; padding: 0 12px; border: 0; background: transparent; color: #b91c1c; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
    .pdv--done { justify-items: center; text-align: center; }
    .pdv__done-icon { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 999px; background: #e7f6ec; color: #15803d; font-size: 24px; }
    .pdv__done-title { margin: 0; font-size: 16px; font-weight: 800; color: #111111; }
    .pdv--done .pdv__submit { justify-self: stretch; }
  `;
  document.head.append(style);
}
