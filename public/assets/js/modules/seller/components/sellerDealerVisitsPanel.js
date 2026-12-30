import { apiErrorMessage } from "../../../core/apiClient.js";
import { dealerVisitsResource } from "../../../resources/dealerVisitsResource.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { Button } from "../../../ui/primitives/button.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { localDateValue, localTimeValue, splitVisitTime, visitTimeLabel, visitTimeMs } from "../../../utils/dealerVisitTime.js";
import { activeShowroom } from "../state/activeShowroom.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";
import { ShowroomPill, ShowroomSectionCard } from "./sellerShowroomView.js";
import { SellerStatTiles } from "./sellerStatTiles.js";
import { SellerVisitScanner } from "./sellerVisitScanner.js";

const STYLE_ID = "slrdv_dealer_visits_style";
const PAGE_STEP = 20;
const NOTE_MAX = 500;
const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const STATUS = {
  scheduled: { label: "Terjadwal", tone: "warn" },
  visited: { label: "Datang", tone: "ok" },
  no_show: { label: "Tidak datang", tone: "bad" },
  cancelled: { label: "Dibatalkan", tone: "muted" },
};
const FILTERS = [
  ["all", "Semua"],
  ["scheduled", "Terjadwal"],
  ["visited", "Datang"],
  ["no_show", "Tidak datang"],
  ["cancelled", "Dibatalkan"],
];

/**
 * Tab "Visit Dealer" di Data Pelanggan (pemilik showroom saja): kunjungan
 * pelanggan ke dealer. Jadwal datang dari tombol Visit Dealer pembeli;
 * pelanggan yang datang langsung dicatat di sini (boleh pilih Marketing).
 * Showroom menandai datang (foto bukti + catatan) atau tidak datang.
 * Angka "Datang" inilah yang dipakai kartu Total Visit dan tab Alur.
 */
export function SellerDealerVisitsPanel() {
  ensureStyle();
  const state = {
    status: "loading",
    showroomId: 0,
    visits: [],
    affiliates: [],
    cars: [],
    filter: "all",
    keyword: "",
    shown: PAGE_STEP,
    disposed: false,
  };

  const element = document.createElement("div");
  element.id = "slrdv_panel";
  element.className = "slrdv";

  const summaryHost = document.createElement("div");
  summaryHost.id = "slrdv_summary_host";

  const countPill = ShowroomPill("", "info");
  countPill.id = "slrdv_count_pill";
  countPill.hidden = true;
  const addButton = Button({ id: "slrdv_record_button", label: "Catat kunjungan", variant: "ya", onClick: () => openRecordForm() });
  addButton.classList.add("slrdv-add");
  addButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
  addButton.disabled = true;
  // Scan barcode: QR / kode cadangan jadwal pembeli langsung dicatat datang.
  const scanButton = Button({ id: "slrdv_scan_button", label: "Scan barcode", variant: "netral", onClick: () => openScanner() });
  scanButton.classList.add("slrdv-add");
  scanButton.prepend(createIcon("camera", { className: "h-4 w-4" }));
  scanButton.disabled = true;
  let scanner = null;
  const aside = document.createElement("div");
  aside.className = "slrdv-aside";
  aside.append(countPill, scanButton, addButton);

  const { card, body } = ShowroomSectionCard({
    id: "slrdv_list_section",
    icon: "calendar",
    title: "Kunjungan pelanggan",
    note: "Jadwal dari tombol Visit Dealer pembeli dan pelanggan yang datang langsung.",
    aside,
  });
  card.dataset.ds = "seller.customers.visits";

  const tools = document.createElement("div");
  tools.id = "slrdv_tools";
  tools.className = "slrdv-tools";
  tools.hidden = true;
  const chips = document.createElement("div");
  chips.className = "slrdv-chips";
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Saring status kunjungan");
  const search = document.createElement("label");
  search.className = "slrcust-search";
  const searchInput = document.createElement("input");
  searchInput.id = "slrdv_search_input";
  searchInput.type = "search";
  searchInput.placeholder = "Cari nama atau nomor WhatsApp";
  searchInput.autocomplete = "off";
  searchInput.setAttribute("aria-label", "Cari kunjungan");
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      state.keyword = searchInput.value;
      state.shown = PAGE_STEP;
      renderList();
    }, 150);
  });
  search.append(createIcon("search"), searchInput);
  tools.append(chips, search);

  const listHost = document.createElement("div");
  listHost.id = "slrdv_list_host";
  body.append(tools, listHost);
  element.append(summaryHost, card);

  const render = () => {
    if (state.disposed) {
      return;
    }
    addButton.disabled = state.status !== "ready";
    scanButton.disabled = state.status !== "ready";
    renderSummary();
    renderChips();
    renderList();
  };

  const renderSummary = () => {
    if (state.status !== "ready" || !state.visits.length) {
      summaryHost.replaceChildren();
      summaryHost.hidden = true;
      return;
    }
    const now = Date.now();
    const monthKey = localDateValue(new Date()).slice(0, 7);
    const upcoming = state.visits.filter((visit) => visit.visit_status === "scheduled" && visitTimeMs(visit.scheduled_at) >= now - 3600000).length;
    const visitedMonth = state.visits.filter((visit) => visit.visit_status === "visited" && String(visit.visited_at ?? "").slice(0, 7) === monthKey);
    const viaMarketing = visitedMonth.filter((visit) => visit.affiliate_id).length;
    const noShow = state.visits.filter((visit) => visit.visit_status === "no_show").length;
    const { card: summary, body: summaryBody } = ShowroomSectionCard({ id: "slrdv_summary_section", icon: "chart", title: "Ringkasan Visit Dealer" });
    summaryBody.append(SellerStatTiles({
      id: "slrdv_summary_stats",
      items: [
        { id: "slrdv_summary_upcoming", tone: "main", icon: "calendar", label: "Jadwal mendatang", value: number(upcoming) },
        { id: "slrdv_summary_visited", tone: "green", icon: "circleCheck", label: "Datang bulan ini", value: number(visitedMonth.length) },
        {
          id: "slrdv_summary_marketing",
          tone: "cyan",
          icon: "affiliate",
          label: "Dibawa Marketing",
          value: number(viaMarketing),
          help: "datang bulan ini",
        },
        { id: "slrdv_summary_no_show", tone: "indigo", icon: "clock", label: "Tidak datang", value: number(noShow) },
      ],
    }));
    summaryHost.replaceChildren(summary);
    summaryHost.hidden = false;
  };

  const renderChips = () => {
    const ready = state.status === "ready" && state.visits.length > 0;
    tools.hidden = !ready;
    countPill.hidden = state.status !== "ready" || !state.visits.length;
    countPill.textContent = `${number(state.visits.length)} kunjungan`;
    if (!ready) {
      return;
    }
    chips.replaceChildren(...FILTERS.map(([key, label]) => {
      const count = key === "all" ? state.visits.length : state.visits.filter((visit) => visit.visit_status === key).length;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.id = `slrdv_filter_${key}`;
      chip.className = state.filter === key ? "slrdv-chip is-active" : "slrdv-chip";
      chip.setAttribute("aria-pressed", state.filter === key ? "true" : "false");
      chip.textContent = `${label} ${number(count)}`;
      chip.addEventListener("click", () => {
        state.filter = key;
        state.shown = PAGE_STEP;
        renderChips();
        renderList();
      });
      return chip;
    }));
  };

  const renderList = () => {
    if (state.status === "loading") {
      listHost.replaceChildren(...[0, 1, 2].map(() => skeletonRow()));
      listHost.setAttribute("aria-busy", "true");
      return;
    }
    listHost.removeAttribute("aria-busy");
    if (state.status === "failed") {
      listHost.replaceChildren(emptyBlock({
        id: "slrdv_load_failed",
        icon: "triangleWarning",
        title: "Data kunjungan gagal dimuat",
        text: "Koneksi atau server sedang bermasalah. Coba lagi.",
        action: Button({ id: "slrdv_retry_button", label: "Coba lagi", onClick: () => load() }),
      }));
      return;
    }
    if (!state.visits.length) {
      listHost.replaceChildren(emptyBlock({
        id: "slrdv_empty",
        icon: "calendar",
        title: "Belum ada kunjungan",
        text: "Jadwal muncul saat pembeli menekan Visit Dealer di halaman mobil. Pelanggan yang datang langsung bisa dicatat lewat tombol Catat kunjungan.",
      }));
      return;
    }
    const filtered = sellerCustomerService.filter(
      state.visits.filter((visit) => state.filter === "all" || visit.visit_status === state.filter),
      state.keyword,
    );
    if (!filtered.length) {
      listHost.replaceChildren(emptyBlock({
        id: "slrdv_empty_filtered",
        icon: "search",
        title: "Tidak ada kunjungan yang cocok",
        text: "Coba status lain atau kata kunci lain.",
      }));
      return;
    }
    const list = document.createElement("ul");
    list.id = "slrdv_list";
    list.className = "slrdv-list";
    list.setAttribute("aria-label", "Daftar kunjungan");
    filtered.slice(0, state.shown).forEach((visit) => list.append(visitRow(visit)));
    const nodes = [list];
    if (filtered.length > state.shown) {
      const more = Button({
        id: "slrdv_more_button",
        label: `Tampilkan lagi (${number(filtered.length - state.shown)} tersisa)`,
        variant: "netral",
        onClick: () => {
          state.shown += PAGE_STEP;
          renderList();
        },
      });
      more.classList.add("slrdv-more");
      nodes.push(more);
    }
    listHost.replaceChildren(...nodes);
  };

  const visitRow = (visit) => {
    const row = document.createElement("li");
    row.id = `slrdv_visit_${visit.id}`;
    row.className = "slrdv-row";
    const status = STATUS[visit.visit_status] ?? STATUS.scheduled;

    const head = document.createElement("div");
    head.className = "slrdv-row-head";
    const who = document.createElement("div");
    who.className = "slrdv-who";
    who.append(
      textNode("p", "slrdv-name", visit.customer_name || "Pelanggan"),
      textNode("p", "slrdv-phone", visit.customer_phone ? sellerCustomerService.displayPhone(visit.customer_phone) : "Tanpa nomor WA"),
    );
    head.append(who, ShowroomPill(status.label, status.tone));

    const meta = document.createElement("div");
    meta.className = "slrdv-meta";
    if (visit.visited_at) {
      meta.append(metaItem("circleCheck", `Datang ${visitTimeLabel(visit.visited_at)}`));
    }
    if (visit.scheduled_at && visit.visit_status !== "visited") {
      meta.append(metaItem("calendar", `Jadwal ${visitTimeLabel(visit.scheduled_at)}`));
    } else if (visit.scheduled_at && visit.visited_at) {
      meta.append(metaItem("calendar", `Dijadwalkan ${visitTimeLabel(visit.scheduled_at)}`));
    }
    meta.append(
      metaItem("car", visit.car_label || "Mobil belum dipilih"),
      metaItem("affiliate", visit.affiliate_name ? `Marketing ${visit.affiliate_name}` : "Langsung ke showroom"),
      metaItem(visit.source === "buyer" ? "user" : "showroom", visit.source === "buyer" ? "Dijadwalkan pembeli" : "Dicatat showroom"),
    );
    row.append(head, meta);

    if (visit.note) {
      row.append(textNode("p", "slrdv-note", visit.note));
    }
    if (visit.photo_url) {
      const photo = document.createElement("a");
      photo.href = visit.photo_url;
      photo.target = "_blank";
      photo.rel = "noopener";
      photo.id = `slrdv_photo_${visit.id}`;
      photo.className = "slrdv-photo";
      photo.setAttribute("aria-label", `Foto bukti kunjungan ${visit.customer_name || ""}`.trim());
      const image = document.createElement("img");
      image.src = visit.photo_url;
      image.alt = "";
      image.loading = "lazy";
      photo.append(image);
      row.append(photo);
    }

    const actions = document.createElement("div");
    actions.className = "slrdv-actions";
    if (visit.visit_status === "scheduled" || visit.visit_status === "no_show") {
      actions.append(actionButton(`slrdv_visited_${visit.id}`, "Tandai datang", "circleCheck", "is-main", () => openVisitedForm(visit)));
    }
    if (visit.visit_status === "scheduled") {
      actions.append(actionButton(`slrdv_no_show_${visit.id}`, "Tidak datang", "circleXmark", "", () => markNoShow(visit)));
    }
    if (visit.customer_phone) {
      actions.append(actionButton(`slrdv_chat_${visit.id}`, "Chat", "whatsapp", "is-wa", () => {
        const url = sellerCustomerService.whatsappUrl(visit.customer_phone);
        if (url) {
          window.open(url, "_blank", "noopener,noreferrer");
        }
      }));
    }
    actions.append(actionButton(`slrdv_delete_${visit.id}`, "Hapus", "trash", "is-quiet", () => removeVisit(visit)));
    row.append(actions);
    return row;
  };

  const load = async () => {
    state.status = "loading";
    render();
    try {
      const showroom = await activeShowroom.resolveMine();
      if (!showroom?.id) {
        throw new Error("no showroom");
      }
      const result = await dealerVisitsResource.listForShowroom(showroom.id);
      state.showroomId = Number(showroom.id);
      state.visits = result.visits;
      state.affiliates = result.affiliates;
      state.cars = result.cars;
      state.status = "ready";
    } catch {
      state.status = "failed";
    }
    render();
  };

  const reload = async () => {
    try {
      // fresh: unggah foto lewat XHR tidak menghapus jawaban GET yang baru disimpan apiClient.
      const result = await dealerVisitsResource.listForShowroom(state.showroomId, { fresh: true });
      state.visits = result.visits;
      state.affiliates = result.affiliates;
      state.cars = result.cars;
      render();
    } catch {
      // Daftar lama tetap tampil; muat ulang halaman bila perlu.
    }
  };

  const openScanner = () => {
    scanner?.dispose();
    scanner = SellerVisitScanner({ showroomId: state.showroomId, idPrefix: "slrdv_scan", onCheckedIn: () => reload(), onClose: () => closeModal() });
    const current = scanner;
    openModal(current.element, {
      key: "seller-dealer-visit-scan",
      title: "Scan barcode",
      size: "md",
      footer: null,
      panelId: "slrdv_scan_modal",
      onClose: () => current.dispose(),
    });
    current.start();
  };

  const openRecordForm = () => {
    const now = new Date();
    const form = formShell("slrdv_record_form");
    const name = control("input", { id: "slrdv_record_name", label: "Nama pelanggan", required: true, placeholder: "Nama pelanggan" });
    const phone = control("input", { id: "slrdv_record_phone", label: "Nomor WA (boleh kosong)", type: "tel", placeholder: "Contoh: 0812 3456 7890" });
    const when = whenFields("slrdv_record", localDateValue(now), localTimeValue(now), "Waktu datang");
    const car = control("select", {
      id: "slrdv_record_car",
      label: "Mobil yang dilihat",
      options: [["", "Belum memilih mobil"], ...state.cars.map((item) => [String(item.id), carOptionLabel(item)])],
    });
    const affiliate = control("select", {
      id: "slrdv_record_affiliate",
      label: "Dibawa Marketing",
      options: [["", "Tanpa Marketing (langsung ke showroom)"], ...state.affiliates.map((item) => [String(item.id), item.name || `Marketing #${item.id}`])],
    });
    const photo = photoField("slrdv_record_photo");
    const note = control("textarea", { id: "slrdv_record_note", label: "Catatan (boleh kosong)", placeholder: "Misalnya: tertarik kredit, minta test drive." });
    const error = errorLine("slrdv_record_error");
    const submit = submitButton("slrdv_record_submit", "Simpan kunjungan");
    form.append(name.wrap, phone.wrap, when.row, car.wrap, affiliate.wrap, photo.wrap, note.wrap, error, submit);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const problem = !name.input.value.trim()
        ? ["Nama pelanggan wajib diisi.", name.input]
        : (phoneProblem(phone.input.value) ? [phoneProblem(phone.input.value), phone.input]
          : (when.problem() ?? (note.input.value.length > NOTE_MAX ? [`Catatan paling banyak ${NOTE_MAX} karakter.`, note.input] : (photo.problem ? [photo.problem, photo.input] : null))));
      if (problem) {
        showError(error, problem[0]);
        problem[1].focus();
        return;
      }
      await submitWith(submit, error, async () => {
        await dealerVisitsResource.record(state.showroomId, {
          customer_name: name.input.value.trim(),
          customer_phone: phone.input.value.trim(),
          visited_at: when.value(),
          car_id: car.input.value,
          affiliate_id: affiliate.input.value,
          note: note.input.value.trim(),
          photo: photo.file(),
        });
        closeModal({ notify: false });
        showToast("Kunjungan dicatat.", { type: "success", key: "visit-recorded" });
        await reload();
      });
    });

    openModal(form, {
      key: "seller-dealer-visit-record",
      title: "Catat kunjungan",
      description: "Pelanggan yang datang langsung ke showroom.",
      size: "md",
      footer: null,
      panelId: "slrdv_record_modal",
    });
    requestAnimationFrame(() => name.input.focus());
  };

  const openVisitedForm = (visit) => {
    const now = new Date();
    const scheduled = splitVisitTime(visit.scheduled_at);
    // Jadwal yang sudah lewat hari ini: isi jam jadwalnya; selain itu sekarang.
    const useSchedule = scheduled.date === localDateValue(now) && visitTimeMs(visit.scheduled_at) <= now.getTime();
    const form = formShell("slrdv_visited_form");
    const intro = textNode("p", "slrdv-form-intro", [
      visit.customer_name || "Pelanggan",
      visit.car_label ? `melihat ${visit.car_label}` : "",
      visit.scheduled_at ? `(jadwal ${visitTimeLabel(visit.scheduled_at)})` : "",
    ].filter(Boolean).join(" "));
    const when = whenFields("slrdv_visited", useSchedule ? scheduled.date : localDateValue(now), useSchedule ? scheduled.time : localTimeValue(now), "Waktu datang");
    const photo = photoField("slrdv_visited_photo", visit.has_photo);
    const note = control("textarea", { id: "slrdv_visited_note", label: "Catatan (boleh kosong)", value: visit.note || "", placeholder: "Misalnya: sudah test drive, pikir-pikir dulu." });
    const error = errorLine("slrdv_visited_error");
    const submit = submitButton("slrdv_visited_submit", "Simpan, pelanggan datang");
    form.append(intro, when.row, photo.wrap, note.wrap, error, submit);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const problem = when.problem() ?? (note.input.value.length > NOTE_MAX ? [`Catatan paling banyak ${NOTE_MAX} karakter.`, note.input] : (photo.problem ? [photo.problem, photo.input] : null));
      if (problem) {
        showError(error, problem[0]);
        problem[1].focus();
        return;
      }
      await submitWith(submit, error, async () => {
        await dealerVisitsResource.markVisited(state.showroomId, visit.id, {
          visited_at: when.value(),
          note: note.input.value.trim(),
          photo: photo.file(),
        });
        closeModal({ notify: false });
        showToast("Kunjungan ditandai datang.", { type: "success", key: "visit-visited" });
        await reload();
      });
    });

    openModal(form, {
      key: "seller-dealer-visit-visited",
      title: "Tandai pelanggan datang",
      description: "Foto bukti dan catatan boleh dikosongkan.",
      size: "md",
      footer: null,
      panelId: "slrdv_visited_modal",
    });
    requestAnimationFrame(() => submit.focus());
  };

  const markNoShow = async (visit) => {
    const ok = await confirmDialog({
      title: "Pelanggan tidak datang?",
      message: `${visit.customer_name || "Pelanggan"} ditandai tidak datang.`,
      description: "Bila ternyata datang, Anda masih bisa menandainya datang.",
      confirmLabel: "Tandai tidak datang",
      tone: "warning",
      key: "seller-dealer-visit-no-show",
    });
    if (!ok) {
      return;
    }
    try {
      await dealerVisitsResource.markNoShow(state.showroomId, visit.id);
      showToast("Kunjungan ditandai tidak datang.", { type: "success", key: "visit-no-show" });
      await reload();
    } catch (failure) {
      showToast(apiErrorMessage(failure, "Belum bisa disimpan. Coba lagi."), { type: "error", key: "visit-no-show-failed" });
    }
  };

  const removeVisit = async (visit) => {
    const ok = await confirmDialog({
      title: "Hapus kunjungan?",
      message: `Kunjungan ${visit.customer_name || "pelanggan"} dihapus dari daftar.`,
      warning: visit.visit_status === "visited" ? "Kunjungan ini tidak lagi dihitung di Total Visit dan tab Alur." : "",
      confirmLabel: "Hapus",
      tone: "danger",
      key: "seller-dealer-visit-delete",
    });
    if (!ok) {
      return;
    }
    try {
      await dealerVisitsResource.remove(state.showroomId, visit.id);
      showToast("Kunjungan dihapus.", { type: "success", key: "visit-deleted" });
      await reload();
    } catch (failure) {
      showToast(apiErrorMessage(failure, "Belum bisa dihapus. Coba lagi."), { type: "error", key: "visit-delete-failed" });
    }
  };

  render();
  load();

  return {
    element,
    dispose() {
      state.disposed = true;
      scanner?.dispose();
      window.clearTimeout(searchTimer);
    },
  };
}

/* ---------- Isian ---------- */

function formShell(id) {
  const form = document.createElement("form");
  form.id = id;
  form.className = "slrdv-form";
  form.noValidate = true;
  return form;
}

function control(kind, { id, label, value = "", type = "text", placeholder = "", required = false, options = [] }) {
  const wrap = document.createElement("label");
  wrap.className = tw.form.label;
  wrap.htmlFor = id;
  wrap.append(document.createTextNode(label));
  const input = document.createElement(kind);
  input.id = id;
  input.className = tw.form.control;
  if (kind === "input") {
    input.type = type;
    if (type === "tel") input.inputMode = "tel";
  }
  if (kind === "textarea") {
    input.rows = 3;
    input.maxLength = NOTE_MAX;
    input.classList.add("slrdv-textarea");
  }
  if (kind === "select") {
    options.forEach(([optionValue, optionLabel]) => {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionLabel;
      input.append(option);
    });
  }
  if (placeholder && kind !== "select") input.placeholder = placeholder;
  if (required) input.required = true;
  input.value = value;
  wrap.append(input);
  return { wrap, input };
}

function whenFields(prefix, dateValue, timeValue, label) {
  const row = document.createElement("div");
  row.className = "slrdv-when";
  const date = control("input", { id: `${prefix}_date`, label, type: "date", value: dateValue });
  const time = control("input", { id: `${prefix}_time`, label: "Jam", type: "time", value: timeValue });
  date.input.max = localDateValue(new Date());
  row.append(date.wrap, time.wrap);
  return {
    row,
    value: () => `${date.input.value} ${time.input.value}`,
    problem() {
      if (!date.input.value) return ["Pilih tanggal datang.", date.input];
      if (!time.input.value) return ["Pilih jam datang.", time.input];
      // Sama dengan server: paling lambat 10 menit dari sekarang.
      if (visitTimeMs(`${date.input.value} ${time.input.value}`) > Date.now() + 600000) {
        return ["Waktu datang belum terjadi. Pilih waktu yang sudah lewat.", time.input];
      }
      return null;
    },
  };
}

/** Pilih foto: tombol berbahasa Indonesia + nama berkas (input file asli disembunyikan). */
function photoField(id, hasPhoto = false) {
  const wrap = document.createElement("div");
  wrap.className = "slrdv-photo-field";
  const title = textNode("p", "slrdv-photo-title", hasPhoto ? "Ganti foto bukti (boleh kosong)" : "Foto bukti kunjungan (boleh kosong)");
  title.id = `${id}_label`;
  const input = document.createElement("input");
  input.id = id;
  input.type = "file";
  input.accept = PHOTO_TYPES.join(",");
  input.hidden = true;
  const box = document.createElement("div");
  box.className = "slrdv-photo-box";
  const choose = document.createElement("button");
  choose.type = "button";
  choose.id = `${id}_choose_button`;
  choose.className = "slrdv-photo-choose";
  choose.setAttribute("aria-describedby", `${id}_label ${id}_file_name`);
  choose.append(createIcon("camera", { className: "h-3.5 w-3.5" }), textNode("span", "", "Pilih foto"));
  choose.addEventListener("click", () => input.click());
  const fileName = textNode("p", "slrdv-photo-name", hasPhoto ? "Foto lama tetap dipakai" : "Belum ada foto dipilih");
  fileName.id = `${id}_file_name`;
  box.append(choose, fileName);
  const hint = textNode("p", "slrdv-hint", "JPG, PNG, atau WEBP, paling besar 10 MB.");
  wrap.append(title, input, box, hint);
  const field = {
    wrap,
    input,
    problem: "",
    file: () => (field.problem ? null : input.files?.[0] ?? null),
  };
  input.addEventListener("change", () => {
    const picked = input.files?.[0] ?? null;
    field.problem = !picked
      ? ""
      : (!PHOTO_TYPES.includes(picked.type) ? "Foto harus JPG, PNG, atau WEBP."
        : (picked.size > PHOTO_MAX_BYTES ? "Foto paling besar 10 MB." : ""));
    hint.classList.toggle("is-error", Boolean(field.problem));
    hint.textContent = field.problem || "JPG, PNG, atau WEBP, paling besar 10 MB.";
    fileName.textContent = picked && !field.problem ? picked.name : (hasPhoto ? "Foto lama tetap dipakai" : "Belum ada foto dipilih");
    fileName.title = picked ? picked.name : "";
    fileName.classList.toggle("is-picked", Boolean(picked && !field.problem));
    choose.lastChild.textContent = picked && !field.problem ? "Ganti foto" : "Pilih foto";
  });
  return field;
}

function phoneProblem(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.length < 9 || digits.length > 15 ? "Nomor WA belum benar (9-15 angka)." : "";
}

function errorLine(id) {
  const line = document.createElement("p");
  line.id = id;
  line.className = "slrdv-error";
  line.hidden = true;
  line.setAttribute("role", "alert");
  return line;
}

function showError(line, message) {
  line.textContent = message;
  line.hidden = !message;
}

function submitButton(id, label) {
  const button = Button({ id, label, variant: "ya" });
  button.type = "submit";
  button.classList.add("slrdv-submit");
  return button;
}

async function submitWith(button, error, work) {
  if (button.disabled) {
    return;
  }
  button.disabled = true;
  showError(error, "");
  try {
    await work();
  } catch (failure) {
    showError(error, apiErrorMessage(failure, "Belum bisa disimpan. Coba lagi."));
  } finally {
    button.disabled = false;
  }
}

function carOptionLabel(car) {
  const status = car.listing_status === "sold" ? " (terjual)" : (car.listing_status === "reserved" ? " (dipesan)" : (car.listing_status === "archived" ? " (diarsipkan)" : ""));
  return `${car.label || `Mobil #${car.id}`}${status}`;
}

/* ---------- Tampilan ---------- */

function actionButton(id, label, icon, modifier, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = ["slrdv-act", modifier].filter(Boolean).join(" ");
  button.append(createIcon(icon, { className: "h-3.5 w-3.5" }), textNode("span", "", label));
  button.addEventListener("click", onClick);
  return button;
}

function metaItem(icon, label) {
  const item = document.createElement("span");
  item.className = "slrdv-meta-item";
  item.append(createIcon(icon, { className: "h-3 w-3" }), textNode("span", "", label));
  return item;
}

function emptyBlock({ id, icon, title, text, action = null }) {
  const block = document.createElement("section");
  block.id = id;
  block.className = "slrcust-empty";
  const tile = document.createElement("span");
  tile.className = "slrcust-empty-icon";
  tile.append(createIcon(icon));
  block.append(tile, textNode("p", "slrcust-empty-title", title), textNode("p", "slrcust-empty-text", text));
  if (action) block.append(action);
  return block;
}

function skeletonRow() {
  const row = document.createElement("div");
  row.className = "slrcust-skel";
  const dot = document.createElement("span");
  dot.className = "slrcust-skel-dot";
  const lines = document.createElement("span");
  lines.className = "slrcust-skel-lines";
  lines.append(textNode("span", "slrcust-skel-line", ""), textNode("span", "slrcust-skel-line", ""));
  row.append(dot, lines);
  return row;
}

function textNode(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrdv { display: grid; gap: 1rem; min-width: 0; }
    .slrdv [hidden] { display: none !important; }
    .slrdv-aside { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.5rem; }
    .slrdv .slrdv-add { display: inline-flex; align-items: center; gap: 0.375rem; }
    .slrdv-tools { display: grid; gap: 0.625rem; padding-top: 0.75rem; border-top: 1px solid var(--slrs-line); }
    .slrdv-chips { display: flex; gap: 0.375rem; overflow-x: auto; padding-bottom: 0.125rem; scrollbar-width: none; }
    .slrdv-chips::-webkit-scrollbar { display: none; }
    .slrdv-chip {
      flex: none; min-height: 2rem; padding: 0 0.75rem; border: 1px solid var(--slrs-line); border-radius: 999px;
      background: var(--pb-surface-card, #ffffff); color: var(--pb-text, #1c1917); font: inherit; font-size: 0.75rem; font-weight: 600; cursor: pointer;
    }
    .slrdv-chip.is-active { border-color: var(--slrs-c); background: var(--slrs-tint); color: var(--slrs-ink); }
    .slrdv-list { display: grid; margin: 0.75rem 0 0; padding: 0; list-style: none; }
    .slrdv-row { display: grid; gap: 0.5rem; min-width: 0; padding: 0.875rem 0; border-top: 1px solid var(--slrs-line); }
    .slrdv-row-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; min-width: 0; }
    .slrdv-who { display: grid; gap: 0.125rem; min-width: 0; }
    .slrdv-name { margin: 0; font-size: 0.875rem; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
    .slrdv-phone { margin: 0; font-size: 0.8125rem; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
    .slrdv-meta { display: flex; flex-wrap: wrap; gap: 0.375rem 0.875rem; min-width: 0; font-size: 0.75rem; line-height: 1.4; color: var(--slrs-muted); }
    .slrdv-meta-item { display: inline-flex; align-items: center; gap: 0.375rem; min-width: 0; overflow-wrap: anywhere; }
    .slrdv-meta-item i { flex: none; }
    .slrdv-note { margin: 0; padding: 0.5rem 0.75rem; border-radius: 0.75rem; background: var(--slrs-soft); font-size: 0.75rem; line-height: 1.5; overflow-wrap: anywhere; white-space: pre-line; }
    .slrdv-photo { justify-self: start; display: block; width: 6rem; height: 4.5rem; overflow: hidden; border: 1px solid var(--slrs-line); border-radius: 0.75rem; }
    .slrdv-photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .slrdv-actions { display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .slrdv-act {
      display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.25rem; padding: 0 0.75rem;
      border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--pb-surface-card, #ffffff);
      color: var(--pb-text, #1c1917); font: inherit; font-size: 0.75rem; font-weight: 600; cursor: pointer;
    }
    .slrdv-act:hover { background: var(--slrs-soft); }
    .slrdv-act.is-main { border-color: var(--slrs-c); background: var(--slrs-c); color: #ffffff; }
    .slrdv-act.is-main:hover { background: var(--slrs-ink); }
    .slrdv-act.is-wa { border-color: #15803d; color: #15803d; }
    .slrdv-act.is-quiet { color: var(--pb-danger, #b91c1c); }
    .slrdv .slrdv-more { justify-self: center; margin-top: 0.75rem; }
    .slrdv-form { display: grid; gap: 0.875rem; }
    .slrdv-form-intro { margin: 0; font-size: 0.8125rem; line-height: 1.5; font-weight: 600; }
    .slrdv-when { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 0.625rem; }
    .slrdv-form .slrdv-textarea { max-height: none; min-height: 4.5rem; resize: vertical; }
    .slrdv-photo-field { display: grid; gap: 0.25rem; min-width: 0; }
    .slrdv-photo-title { margin: 0; font-size: 0.75rem; font-weight: 500; color: var(--pb-text-strong, #111827); }
    .slrdv-photo-box { display: flex; align-items: center; gap: 0.75rem; min-width: 0; padding: 0.5rem 0.75rem; border: 1px dashed var(--pb-form-border, #d1d5db); border-radius: var(--pb-radius-xl, 0.75rem); background: #ffffff; }
    .slrdv-photo-choose { flex: none; display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.25rem; padding: 0 0.75rem; border: 1px solid var(--pb-form-border, #d1d5db); border-radius: var(--pb-radius-xl, 0.75rem); background: var(--pb-surface-muted, #f8fafc); font: inherit; font-size: 0.75rem; font-weight: 700; cursor: pointer; }
    .slrdv-photo-choose:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrdv-photo-name { flex: 1 1 0; width: 0; min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; color: var(--pb-text-muted, #6b7280); }
    .slrdv-photo-name.is-picked { color: var(--pb-success, #15803d); font-weight: 600; }
    .slrdv-hint { margin: 0.25rem 0 0; font-size: 0.6875rem; color: var(--pb-text-muted, #6b7280); }
    .slrdv-hint.is-error, .slrdv-error { color: var(--pb-danger, #b91c1c); font-weight: 600; }
    .slrdv-error { margin: 0; font-size: 0.75rem; }
    .slrdv-form .slrdv-submit { width: 100%; min-height: 2.75rem; }

    /* HP: Ringkasan 2x2 ringkas, tombol sejajar penuh lebar, jumlah kunjungan
       tidak diulang (sudah ada di "Semua"), filter turun baris, bukan terpotong. */
    @container slrs (max-width: 559px) {
      #slrdv_summary_stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
      #slrdv_summary_stats .slrst-tile,
      #slrdv_summary_stats .slrst-tile[data-tone="main"] {
        grid-column: auto; grid-template-columns: minmax(0, 1fr); align-content: start; align-items: start;
        gap: 0.375rem; padding: 0.75rem 0.75rem 0.875rem; border-radius: 0.875rem;
      }
      #slrdv_summary_stats .slrst-tile[data-tone="main"]::after { display: none; }
      #slrdv_summary_stats .slrst-label { align-items: flex-start; gap: 0.4375rem; font-size: 0.75rem; line-height: 1.3; }
      #slrdv_summary_stats .slrst-icon { width: 1.5rem; height: 1.5rem; border-radius: 0.4375rem; font-size: 0.6875rem; }
      #slrdv_summary_stats .slrst-value,
      #slrdv_summary_stats .slrst-tile[data-tone="main"] .slrst-value {
        grid-column: 1; grid-row: auto; margin: 0.125rem 0 0; font-size: 1.625rem; line-height: 1.1; text-align: left; white-space: nowrap;
      }
      #slrdv_summary_stats .slrst-mark { display: none; }
      #slrdv_summary_stats .slrst-help { padding-left: 0; font-size: 0.6875rem; line-height: 1.3; }
      #slrdv_list_section .slrdv-aside { flex: 1 1 100%; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin-left: 0; }
      #slrdv_count_pill { display: none !important; }
      .slrdv .slrdv-add { justify-content: center; min-width: 0; min-height: 2.75rem; padding-inline: 0.5rem; font-size: 0.8125rem; white-space: nowrap; }
      .slrdv-chips { flex-wrap: wrap; overflow: visible; }
    }
  `;
  document.head.append(style);
}
