import { showroomsResource } from "../../../resources/showroomsResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatDate } from "../../../utils/formatDate.js";
import { formatWaPhone } from "../../../utils/planWaGateway.js";
import { ShowroomSectionCard } from "./sellerShowroomView.js";

/**
 * Notifikasi WA di halaman WA Gateway (tugas 084, keputusan pemilik produk
 * 2026-12-28), diatur pemilik showroom per showroom/cabang: kejadian mana
 * yang dikirim lewat WhatsApp showroom, ke Nomor WA showroom dan/atau
 * Marketing, dengan teks yang bisa diubah (isian otomatis {kunci}).
 * Daftar kejadian datang dari server (WaNotificationCatalog) dan ditambah
 * bertahap; kejadian baru langsung tampil di sini.
 *
 * Tiap kejadian tampil sebagai baris ringkas; tujuan dan teks pesannya
 * diatur di modal "Atur" yang langsung menyimpan, supaya daftar tetap
 * pendek. Teks tampil apa adanya (pilihan pemilik produk 2026-12-29: tanpa
 * contoh pesan), dengan isian otomatis {kunci} dan *tebal* ala WhatsApp.
 * Teks yang dikosongkan memakai teks awal (aturan server
 * ShowroomWaNotificationSettingsService::update()).
 *
 * Bagian ini dibuat sekali per showroom dan tidak digambar ulang saat
 * status WhatsApp berubah, supaya teks yang sedang diketik tidak hilang.
 * onSummary({ active, total }) dipanggil setiap jumlah yang aktif berubah,
 * untuk ringkasan di kartu nomor pengirim.
 */
export function createWaNotificationSettings({ showroomId, onSummary = null }) {
  const state = { data: null, draft: null, saved: "", loading: false, failed: false, saving: false, gateway: null, lastSummary: "" };
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_notif_section",
    icon: "bell",
    title: "Notifikasi WA",
    note: "Nyalakan pesan yang ingin dikirim otomatis, pilih tujuannya, lalu simpan. Semua mati sampai Anda menyalakannya.",
  });
  const info = node("div", "slrwa_notif_info", "slrwa-info");
  const warning = node("p", "slrwa_notif_warning", "slrwa-alert");
  warning.hidden = true;
  const list = node("div", "slrwa_notif_list", "slrwa-notif-list");
  const footer = node("div", "slrwa_notif_footer", "slrwa-savebar");
  const status = node("p", "slrwa_notif_status", "slrwa-savebar-status");
  status.setAttribute("aria-live", "polite");
  const revertButton = Button({ id: "slrwa_notif_revert_button", label: "Batalkan", variant: "ghost", onClick: () => revert() });
  const saveButton = Button({ id: "slrwa_notif_save_button", label: "Simpan", variant: "ya", disabled: true, onClick: () => save() });
  const footerActions = node("div", "", "slrwa-savebar-actions");
  footerActions.append(revertButton, saveButton);
  footer.append(status, footerActions);
  body.append(info, warning, list, footer);

  // override = { key, draft }: salinan dari modal Atur, dipakai menggantikan
  // draft kejadian itu tanpa mengubah draft halaman sebelum tersimpan.
  const serialize = (override = null) => (state.data?.events ?? []).map((event) => {
    const draft = override?.key === event.key ? override.draft : state.draft.get(event.key);
    const allowed = event.recipients.map((recipient) => recipient.key);
    return {
      event_key: event.key,
      is_enabled: draft.is_enabled,
      recipients: allowed.filter((key) => draft.recipients.has(key)),
      templates: Object.fromEntries(allowed.map((key) => [key, draft.templates[key] ?? ""])),
    };
  });
  const dirty = () => Boolean(state.draft) && JSON.stringify(serialize()) !== state.saved;

  const adopt = (data) => {
    state.data = data;
    state.draft = new Map((data?.events ?? []).map((event) => [event.key, {
      is_enabled: Boolean(event.is_enabled),
      recipients: new Set(event.selected_recipients ?? []),
      templates: { ...(event.templates ?? {}) },
    }]));
    state.saved = JSON.stringify(serialize());
    buildList();
    refresh();
  };

  function refresh() {
    const gateway = state.gateway;
    const connected = gateway?.status === "connected";
    info.replaceChildren(
      createIcon(connected ? "circleCheck" : "info", { className: "h-4 w-4 shrink-0" }),
      textNode("p", "", connected
        ? "Pesan dikirim dari nomor pengirim di atas, hanya saat kejadiannya terjadi. Tekan Atur (ikon pensil) untuk memilih tujuan dan mengubah teks pesan."
        : "Pengaturan bisa disiapkan sekarang. Pesan baru terkirim setelah WhatsApp tersambung."),
    );
    info.classList.toggle("is-ready", connected);

    const showroomPhone = state.data?.showroom_phone ?? null;
    let warningText = "";
    if (state.data && !showroomPhone) {
      warningText = "Nomor WA showroom belum diisi di Showroom Saya. Pesan ke Nomor WA showroom akan dilewati sampai nomornya diisi.";
    } else if (showroomPhone && gateway?.phone && gateway.phone === showroomPhone) {
      warningText = `Nomor WA showroom (${formatWaPhone(showroomPhone)}) sama dengan nomor pengirim. Pesan ke Nomor WA showroom akan masuk sebagai chat ke diri sendiri dan HP tidak berbunyi. Ganti nomor WA showroom di Showroom Saya, atau sambungkan nomor pengirim lain.`;
    }
    warning.textContent = warningText;
    warning.hidden = warningText === "";

    const events = state.data?.events ?? [];
    const isOn = (event) => Boolean(state.draft?.get(event.key)?.is_enabled);
    const active = events.filter(isOn).length;
    list.querySelectorAll("[data-group-count]").forEach((badge) => {
      const groupEvents = events.filter((event) => event.group === badge.dataset.groupCount);
      const on = groupEvents.filter(isOn).length;
      badge.textContent = on > 0 ? `${on} dari ${groupEvents.length} aktif` : `${groupEvents.length} pesan`;
      badge.classList.toggle("is-on", on > 0);
    });

    const changed = dirty();
    status.replaceChildren(textNode("strong", "", state.saving
      ? "Menyimpan..."
      : changed ? "Ada perubahan yang belum disimpan" : (active > 0 ? `${active} dari ${events.length} notifikasi aktif` : "Belum ada notifikasi yang aktif")));
    if (!state.saving && changed) {
      status.append(textNode("span", "", "Tekan Simpan supaya mulai berlaku."));
    }
    footer.classList.toggle("is-dirty", changed && !state.saving);
    // Melayang di bawah layar selama ada perubahan (dan selama menyimpan),
    // supaya tidak perlu menggulir ke ujung daftar hanya untuk menyimpan.
    footer.classList.toggle("is-floating", changed || state.saving);
    saveButton.disabled = !changed || state.saving;
    saveButton.textContent = state.saving ? "Menyimpan..." : "Simpan";
    revertButton.hidden = !changed || state.saving;
    footer.hidden = !state.data;

    if (state.data) {
      const summary = JSON.stringify([active, events.length]);
      if (summary !== state.lastSummary) {
        state.lastSummary = summary;
        onSummary?.({ active, total: events.length });
      }
    }
  }

  function buildList() {
    const events = state.data?.events ?? [];
    if (!state.data) {
      const box = node("div", "slrwa_notif_notice", "slrwa-notice");
      if (state.failed) {
        box.append(textNode("p", "", "Pengaturan notifikasi belum bisa dimuat."));
        box.append(Button({ id: "slrwa_notif_retry_button", label: "Muat ulang", variant: "netral", onClick: () => load() }));
      } else {
        box.append(textNode("p", "", "Memuat pengaturan notifikasi..."));
      }
      list.replaceChildren(box);
      return;
    }
    const groups = [];
    for (const event of events) {
      let group = groups.find((item) => item.key === event.group);
      if (!group) {
        group = { key: event.group, label: event.group_label || event.group, events: [] };
        groups.push(group);
      }
      group.events.push(event);
    }
    // Satu tabel; tiap kelompok jadi <tbody> dengan baris judul sendiri.
    const table = node("table", "slrwa_notif_table", "slrwa-table");
    const caption = textNode("caption", "slrwa-sr", "Daftar notifikasi WA");
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    [["Notifikasi", "slrwa-col-name"], ["Kirim ke", "slrwa-col-to"], ["Status", "slrwa-col-status"], ["Atur", "slrwa-col-action"]].forEach(([label, className]) => {
      const th = textNode("th", className, label);
      th.scope = "col";
      headRow.append(th);
    });
    thead.append(headRow);
    table.append(caption, thead, ...groups.map((group) => {
      const section = node("tbody", `slrwa_notif_group_${safeId(group.key)}`, "slrwa-group");
      const groupRow = node("tr", "", "slrwa-group-row");
      const groupCell = document.createElement("th");
      groupCell.colSpan = 4;
      groupCell.scope = "colgroup";
      const groupHead = node("div", "", "slrwa-group-head");
      const count = node("span", `slrwa_notif_group_count_${safeId(group.key)}`, "slrwa-group-count");
      count.dataset.groupCount = group.key;
      groupHead.append(textNode("span", "slrwa-group-title", group.label), count);
      groupCell.append(groupHead);
      groupRow.append(groupCell);
      section.append(groupRow, ...group.events.map(eventRow));
      return section;
    }));
    const wrap = node("div", "", "slrwa-table-wrap");
    wrap.append(table);
    list.replaceChildren(wrap);
  }

  /**
   * Satu baris tabel per kejadian: nama (+ keterangan satu baris), Kirim ke,
   * saklar Status, dan tombol Atur yang membuka modal (tujuan + teks pesan).
   * Di layar sempit baris yang sama tersusun dua tingkat (lihat gaya
   * .slrwa-table).
   */
  function eventRow(event) {
    const id = safeId(event.key);
    const draft = state.draft.get(event.key);
    const row = document.createElement("tr");
    row.id = `slrwa_notif_${id}`;
    row.className = "slrwa-notif";

    const nameCell = node("td", "", "slrwa-cell-name");
    const title = textNode("strong", "", event.label);
    title.id = `slrwa_notif_title_${id}`;
    const description = textNode("span", "slrwa-cell-desc", event.description);
    description.title = event.description;
    const error = textNode("p", "slrwa-notif-error", "Pilih minimal satu tujuan.");
    error.id = `slrwa_notif_error_${id}`;
    error.hidden = true;
    nameCell.append(title, description, error);

    const toCell = node("td", "", "slrwa-cell-to");
    const summary = node("div", `slrwa_notif_summary_${id}`, "slrwa-notif-to");

    const statusCell = node("td", "", "slrwa-cell-status");
    const actionCell = node("td", "", "slrwa-cell-action");
    const open = document.createElement("button");
    open.type = "button";
    open.id = `slrwa_notif_open_${id}`;
    open.className = "slrwa-edit";
    open.setAttribute("aria-haspopup", "dialog");
    open.setAttribute("aria-label", `Atur tujuan dan teks ${event.label}`);
    open.append(createIcon("edit", { className: "h-3.5 w-3.5" }), textNode("span", "", "Atur"));
    actionCell.append(open);

    const paint = () => {
      row.classList.toggle("is-on", draft.is_enabled);
      const names = event.recipients.filter((recipient) => draft.recipients.has(recipient.key)).map((recipient) => recipient.label);
      const changed = event.recipients.some((recipient) => draft.recipients.has(recipient.key)
        && (draft.templates[recipient.key] ?? "") !== (event.default_templates?.[recipient.key] ?? ""));
      summary.replaceChildren(textNode("span", "slrwa-cell-key", "Kirim ke:"), document.createTextNode(" "));
      if (names.length) {
        // Koma tak terlihat supaya pembaca layar membaca nama tujuan terpisah.
        names.forEach((name, index) => summary.append(...(index ? [textNode("span", "slrwa-sr", ", ")] : []), textNode("span", "slrwa-to-name", name)));
      } else {
        summary.append(textNode("span", "slrwa-to-none", draft.is_enabled ? "Belum dipilih" : "-"));
      }
      if (changed) {
        summary.append(document.createTextNode(" "), textNode("span", "slrwa-notif-tag", "Teks diubah"));
      }
      summary.classList.toggle("is-empty", names.length === 0 && draft.is_enabled);
    };
    const toggle = switchInput(`slrwa_notif_on_${id}`, `Kirim notifikasi ${event.label}`, draft.is_enabled, (checked) => {
      draft.is_enabled = checked;
      error.hidden = true;
      paint();
      refresh();
      // Baru dinyalakan dan belum punya tujuan: langsung minta dipilih.
      if (checked && draft.recipients.size === 0) {
        openEventModal(event, { enabling: true, toggle: toggle.querySelector("input") });
        return;
      }
      keepAboveSaveBar(row);
    });
    open.addEventListener("click", () => openEventModal(event, { enabling: false, toggle: toggle.querySelector("input") }));
    toCell.append(summary);
    statusCell.append(toggle);
    paint();
    row.append(nameCell, toCell, statusCell, actionCell);
    return row;
  }

  /**
   * Modal Atur: tujuan pesan dan teksnya untuk satu kejadian. Bekerja pada
   * salinan; Simpan langsung menyimpan ke server (beserta perubahan lain yang
   * belum disimpan), Batal membuang salinannya. Keduanya di kaki modal; modal
   * hanya tertutup lewat tombolnya sendiri (aturan modal.js).
   */
  function openEventModal(event, { enabling, toggle }) {
    const id = safeId(event.key);
    const current = state.draft.get(event.key);
    const copy = {
      is_enabled: enabling ? true : current.is_enabled,
      recipients: new Set(current.recipients),
      templates: { ...current.templates },
    };
    const content = node("div", "slrwa_modal_body", "slrwa-modal");
    if (!copy.is_enabled) {
      content.append(textNode("p", "slrwa-alert", "Notifikasi ini sedang mati. Pengaturannya tetap disimpan dan dipakai saat dinyalakan."));
    }
    const recipients = node("fieldset", "slrwa_modal_to", "slrwa-to");
    recipients.append(textNode("legend", "", "Kirim ke"));
    const picks = node("div", "", "slrwa-picks");
    const messages = node("div", "", "slrwa-messages");
    const error = textNode("p", "slrwa-notif-error", "Pilih minimal satu tujuan.");
    error.id = "slrwa_modal_error";
    error.hidden = true;
    // Contoh di petunjuk diambil dari kejadian ini sendiri: isian pertamanya
    // dan judul tebal di teks awalnya.
    const sampleKey = event.placeholders?.[0]?.key ?? "nama_showroom";
    const sampleBold = Object.values(event.default_templates ?? {}).map((text) => String(text).match(/\*[^*\n]+\*/)?.[0]).find(Boolean) ?? "*Penting*";
    const hint = node("div", "slrwa_modal_hint", "slrwa-modal-hint");
    const hintText = node("p", "", "");
    hintText.append(
      textNode("code", "", `{${sampleKey}}`), document.createTextNode(" diisi otomatis saat pesan dikirim. "),
      textNode("code", "", sampleBold), document.createTextNode(" tampil tebal di WhatsApp."),
    );
    hint.append(createIcon("info", { className: "h-3.5 w-3.5 shrink-0" }), hintText);
    const empty = textNode("p", "slrwa-modal-empty", "Pilih tujuan di atas untuk menulis pesannya.");
    const syncEmpty = () => {
      empty.hidden = copy.recipients.size > 0;
      hint.hidden = copy.recipients.size === 0;
    };
    for (const recipient of event.recipients) {
      const block = messageBlock(event, recipient, copy);
      block.hidden = !copy.recipients.has(recipient.key);
      const label = node("label", "", "slrwa-pick");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = `slrwa_notif_to_${id}_${safeId(recipient.key)}`;
      input.checked = copy.recipients.has(recipient.key);
      const mark = node("span", "", "slrwa-pick-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.append(createIcon("circleCheck", { className: "h-3.5 w-3.5" }));
      const sync = () => label.classList.toggle("is-on", input.checked);
      input.addEventListener("change", () => {
        if (input.checked) {
          copy.recipients.add(recipient.key);
        } else {
          copy.recipients.delete(recipient.key);
        }
        block.hidden = !input.checked;
        sync();
        syncEmpty();
        error.hidden = true;
      });
      sync();
      label.append(input, mark, textNode("span", "", recipient.label));
      picks.append(label);
      messages.append(block);
    }
    syncEmpty();
    recipients.append(picks);
    content.append(recipients, error, empty, messages, hint);

    const actions = node("div", "slrwa_modal_actions", "slrwa-modal-actions");
    const cancel = Button({ id: "slrwa_modal_cancel_button", label: "Batal", variant: "ghost", onClick: () => close(false) });
    const submit = Button({ id: "slrwa_modal_save_button", label: "Simpan", variant: "ya", onClick: () => submitModal() });
    actions.append(cancel, submit);

    const focusRow = () => requestAnimationFrame(() => {
      const target = list.querySelector(`#slrwa_notif_open_${id}`);
      (target && !target.closest("[hidden]") ? target : list.querySelector(`#slrwa_notif_on_${id}`))?.focus();
    });
    function close(saved) {
      closeModal({ notify: false });
      // Dibatalkan saat baru dinyalakan: tanpa tujuan, saklarnya kembali mati.
      if (!saved && enabling && toggle && state.draft.get(event.key)?.recipients.size === 0) {
        toggle.checked = false;
        toggle.dispatchEvent(new Event("change"));
      }
      focusRow();
    }
    async function submitModal() {
      if (copy.is_enabled && copy.recipients.size === 0) {
        error.hidden = false;
        picks.querySelector("input")?.focus();
        return;
      }
      cancel.disabled = true;
      submit.disabled = true;
      submit.textContent = "Menyimpan...";
      const saved = await save({ key: event.key, draft: copy });
      if (saved) {
        close(true);
        return;
      }
      cancel.disabled = false;
      submit.disabled = false;
      submit.textContent = "Simpan";
    }

    openModal(content, {
      key: "seller-wa-notification-event",
      title: event.label,
      description: event.description,
      size: "md",
      // Batal + Simpan di kaki modal, di luar isi yang bisa digulir, jadi
      // selalu terlihat. Tanpa tanda silang: Batal satu-satunya jalan keluar.
      footerNode: actions,
      hideClose: true,
      panelId: "slrwa_notif_modal",
    });
    requestAnimationFrame(() => picks.querySelector("input")?.focus());
  }

  /**
   * Kotak tulis satu tujuan: kepala (tujuan + Teks awal), kotak teks, dan
   * bilah alat (Sisipkan isian, Tebal, hitungan huruf) dalam satu bingkai.
   */
  function messageBlock(event, recipient, draft) {
    const id = `${safeId(event.key)}_${safeId(recipient.key)}`;
    const max = Number(state.data?.template_max) || 1000;
    const fallback = event.default_templates?.[recipient.key] ?? "";
    const block = node("div", `slrwa_notif_text_block_${id}`, "slrwa-message");
    const box = node("div", "", "slrwa-compose");

    const head = node("div", "", "slrwa-compose-head");
    const label = node("label", "", "slrwa-compose-title");
    label.htmlFor = `slrwa_notif_text_${id}`;
    label.append(createIcon("whatsapp", { className: "h-3.5 w-3.5 shrink-0" }), textNode("span", "", `Pesan ke ${recipient.label}`));
    const reset = document.createElement("button");
    reset.type = "button";
    reset.id = `slrwa_notif_reset_${id}`;
    reset.className = "slrwa-tool";
    reset.title = "Kembalikan ke teks awal dari Carlynk";
    reset.append(createIcon("refresh", { className: "h-3 w-3" }), textNode("span", "", "Teks awal"));
    reset.setAttribute("aria-label", "Pakai teks awal");
    head.append(label, reset);

    const area = document.createElement("textarea");
    area.id = `slrwa_notif_text_${id}`;
    area.className = "slrwa-textarea";
    area.rows = 7;
    area.maxLength = max;
    area.value = draft.templates[recipient.key] ?? "";
    area.dataset.recipient = recipient.key;
    area.spellcheck = false;

    const tools = node("div", "", "slrwa-compose-tools");
    // Daftar isian sebagai pilihan bawaan HP/peramban: rapi, dan di HP
    // muncul sebagai daftar pilihan yang besar. Posisi kursor di kotak teks
    // tetap tersimpan walau fokus pindah ke pilihan ini.
    const insertWrap = node("label", "", "slrwa-tool slrwa-insert");
    const insert = document.createElement("select");
    insert.id = `slrwa_notif_insert_${id}`;
    insert.setAttribute("aria-label", `Sisipkan isian otomatis ke pesan untuk ${recipient.label}`);
    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Sisipkan isian";
    insert.append(first);
    for (const placeholder of event.placeholders ?? []) {
      const option = document.createElement("option");
      option.value = placeholder.key;
      option.textContent = placeholder.label;
      insert.append(option);
    }
    insert.addEventListener("change", () => {
      if (insert.value) {
        insertPlaceholder(area, `{${insert.value}}`);
      }
      insert.value = "";
    });
    const insertChevron = node("span", "", "slrwa-insert-chevron");
    insertChevron.append(createIcon("chevron-down", { className: "h-2.5 w-2.5" }));
    insertWrap.append(createIcon("plus", { className: "h-3 w-3" }), textNode("span", "", "Sisipkan isian"), insertChevron, insert);
    const bold = document.createElement("button");
    bold.type = "button";
    bold.id = `slrwa_notif_bold_${id}`;
    bold.className = "slrwa-tool slrwa-bold";
    bold.title = "Tebalkan teks yang dipilih";
    bold.setAttribute("aria-label", "Tebalkan teks yang dipilih");
    bold.append(textNode("strong", "", "B"), textNode("span", "", "Tebal"));
    bold.addEventListener("mousedown", (pointer) => pointer.preventDefault());
    bold.addEventListener("click", () => makeBold(area));
    const counter = textNode("span", "slrwa-count", "");
    tools.append(insertWrap, bold, counter);
    box.append(head, area, tools);

    const note = textNode("p", "slrwa-message-note", "");
    const sync = () => {
      draft.templates[recipient.key] = area.value;
      counter.textContent = `${area.value.length}/${max}`;
      counter.classList.toggle("is-near", area.value.length >= max * 0.9);
      reset.disabled = area.value === fallback;
      note.textContent = area.value.trim() === "" ? "Teks dikosongkan, jadi teks awal yang dikirim." : (area.value === fallback ? "" : "Teks sudah Anda ubah.");
      note.hidden = note.textContent === "";
    };
    area.addEventListener("input", () => sync());
    reset.addEventListener("click", () => {
      area.value = fallback;
      sync();
      area.focus();
    });
    sync();
    block.append(box, note);
    return block;
  }

  /** Bungkus teks terpilih dengan *...* (tebal di WhatsApp); tanpa pilihan, sisipkan contoh. */
  function makeBold(area) {
    const start = area.selectionStart ?? area.value.length;
    const end = area.selectionEnd ?? start;
    const picked = area.value.slice(start, end);
    const inner = picked || "teks tebal";
    const next = `${area.value.slice(0, start)}*${inner}*${area.value.slice(end)}`;
    if (next.length > area.maxLength) {
      showToast("Teks pesan sudah mencapai batas panjang.", { type: "error" });
      return;
    }
    area.value = next;
    area.focus();
    area.setSelectionRange(start + 1, start + 1 + inner.length);
    area.dispatchEvent(new Event("input"));
  }

  function insertPlaceholder(area, token) {
    const start = area.selectionStart ?? area.value.length;
    const end = area.selectionEnd ?? start;
    const next = area.value.slice(0, start) + token + area.value.slice(end);
    if (next.length > area.maxLength) {
      showToast("Teks pesan sudah mencapai batas panjang.", { type: "error" });
      return;
    }
    area.value = next;
    area.focus();
    area.setSelectionRange(start + token.length, start + token.length);
    area.dispatchEvent(new Event("input"));
  }

  /** Baris yang baru diubah jangan sampai tertutup bilah simpan yang melayang. */
  function keepAboveSaveBar(row) {
    requestAnimationFrame(() => {
      if (!footer.classList.contains("is-floating")) {
        return;
      }
      const barTop = footer.getBoundingClientRect().top;
      const rowBox = row.getBoundingClientRect();
      // Baris (sebagian atau seluruhnya) di belakang bilah: geser ke atasnya.
      if (rowBox.bottom > barTop - 8 && rowBox.top < window.innerHeight) {
        const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({ top: rowBox.bottom - barTop + 16, behavior: smooth ? "smooth" : "auto" });
      }
    });
  }

  function revert() {
    if (!state.data || state.saving) {
      return;
    }
    adopt(state.data);
    showToast("Perubahan dibatalkan.", { type: "info" });
  }

  async function load() {
    if (state.loading) {
      return;
    }
    state.loading = true;
    state.failed = false;
    if (!state.data) {
      buildList();
    }
    try {
      adopt(await showroomsResource.waNotifications(showroomId));
    } catch {
      state.failed = true;
      if (!state.data) {
        buildList();
      }
    } finally {
      state.loading = false;
      refresh();
    }
  }

  /** Menyimpan semua pengaturan; true bila tersimpan (atau tidak ada yang berubah). */
  async function save(override = null) {
    if (state.saving || !state.draft) {
      return false;
    }
    const payload = serialize(override);
    if (JSON.stringify(payload) === state.saved) {
      return true;
    }
    const missing = (state.data?.events ?? []).find((event) => {
      const draft = override?.key === event.key ? override.draft : state.draft.get(event.key);
      return draft.is_enabled && draft.recipients.size === 0;
    });
    if (missing) {
      const error = list.querySelector(`#slrwa_notif_error_${safeId(missing.key)}`);
      if (error && override?.key !== missing.key) {
        error.hidden = false;
        error.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      showToast(`Pilih minimal satu tujuan untuk "${missing.label}".`, { type: "error" });
      return false;
    }
    state.saving = true;
    refresh();
    try {
      adopt(await showroomsResource.waNotificationsUpdate(showroomId, payload));
      showToast("Pengaturan Notifikasi WA disimpan.", { type: "success" });
      return true;
    } catch (error) {
      showToast(errorMessage(error, "Pengaturan gagal disimpan. Coba lagi."), { type: "error" });
      return false;
    } finally {
      state.saving = false;
      refresh();
    }
  }

  buildList();
  refresh();

  return {
    node: card,
    load,
    isDirty: dirty,
    setGateway(gateway) {
      state.gateway = gateway ?? null;
      refresh();
    },
  };
}

const STATUS = {
  sent: { label: "Terkirim", icon: "circleCheck" },
  failed: { label: "Gagal", icon: "circleXmark" },
  skipped: { label: "Dilewati", icon: "info" },
};
const FILTERS = [["all", "Semua"], ["sent", "Terkirim"], ["failed", "Gagal"], ["skipped", "Dilewati"]];

/**
 * Riwayat kirim: 30 pesan terakhir showroom ini, paling baru di atas, dengan
 * saringan status. onSummary(pesanTerakhir|null) dipanggil setiap selesai
 * dimuat, untuk ringkasan di kartu nomor pengirim.
 */
export function createWaMessageHistory({ showroomId, onSummary = null }) {
  const state = { loading: false, messages: null, failed: false, filter: "all" };
  const reload = document.createElement("button");
  reload.type = "button";
  reload.id = "slrwa_history_reload_button";
  reload.className = "slrwa-refresh";
  reload.append(createIcon("refresh", { className: "h-3.5 w-3.5" }), textNode("span", "", "Muat ulang"));
  reload.addEventListener("click", () => load());
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_history_section",
    icon: "clock",
    title: "Riwayat kirim",
    note: "30 pesan terakhir dari nomor pengirim showroom ini.",
    aside: reload,
  });
  const filters = node("div", "slrwa_history_filters", "slrwa-filters");
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "Saring riwayat menurut status");
  const list = node("ol", "slrwa_history_list", "slrwa-history");
  body.append(filters, list);

  function renderFilters() {
    const messages = state.messages ?? [];
    filters.hidden = messages.length === 0;
    filters.replaceChildren(...FILTERS.map(([key, label]) => {
      const count = key === "all" ? messages.length : messages.filter((message) => message.status === key).length;
      const button = document.createElement("button");
      button.type = "button";
      button.id = `slrwa_history_filter_${key}`;
      button.className = `slrwa-filter${state.filter === key ? " is-active" : ""}`;
      button.setAttribute("aria-pressed", state.filter === key ? "true" : "false");
      button.append(textNode("span", "", label), textNode("span", "slrwa-filter-count", String(count)));
      button.addEventListener("click", () => {
        state.filter = key;
        render();
      });
      return button;
    }));
  }

  function render() {
    reload.disabled = state.loading;
    reload.classList.toggle("is-busy", state.loading);
    renderFilters();
    if (!state.messages) {
      list.replaceChildren(textNode("li", "slrwa-empty", state.failed ? "Riwayat belum bisa dimuat. Tekan Muat ulang." : "Memuat riwayat..."));
      return;
    }
    if (state.messages.length === 0) {
      list.replaceChildren(textNode("li", "slrwa-empty", "Belum ada pesan. Pesan muncul di sini setelah notifikasi yang aktif terjadi."));
      return;
    }
    const shown = state.filter === "all" ? state.messages : state.messages.filter((message) => message.status === state.filter);
    if (shown.length === 0) {
      list.replaceChildren(textNode("li", "slrwa-empty", "Tidak ada pesan dengan status ini."));
      return;
    }
    list.replaceChildren(...shown.map((message) => {
      const info = STATUS[message.status] ?? { label: message.status, icon: "info" };
      const item = node("li", `slrwa_history_${message.id}`, `slrwa-log is-${message.status}`);
      const icon = node("span", "", "slrwa-log-icon");
      icon.append(createIcon(info.icon, { className: "h-4 w-4" }));
      const main = node("div", "", "slrwa-log-main");
      const head = node("div", "", "slrwa-log-head");
      head.append(textNode("strong", "", message.event_label), textNode("span", "slrwa-badge", info.label));
      const to = [message.recipient_label, formatWaPhone(message.recipient_phone)].filter(Boolean).join(" · ");
      main.append(head, textNode("span", "slrwa-log-meta", `${to}${to ? " · " : ""}${formatDate(message.created_at)}`));
      if (message.error_message) {
        main.append(textNode("span", "slrwa-log-reason", message.error_message));
      }
      const details = document.createElement("details");
      details.className = "slrwa-log-text";
      details.append(textNode("summary", "", "Lihat isi pesan"), textNode("p", "", message.message_text));
      main.append(details);
      item.append(icon, main);
      return item;
    }));
  }

  async function load() {
    if (state.loading) {
      return;
    }
    state.loading = true;
    state.failed = false;
    render();
    try {
      state.messages = await showroomsResource.waMessages(showroomId);
    } catch {
      state.failed = true;
    } finally {
      state.loading = false;
      render();
      if (state.messages) {
        onSummary?.(state.messages[0] ?? null);
      }
    }
  }

  render();
  return { node: card, load };
}

function switchInput(id, ariaLabel, checked, onChange) {
  const wrap = document.createElement("label");
  wrap.className = "slrwa-switch";
  wrap.htmlFor = id;
  const input = document.createElement("input");
  input.type = "checkbox";
  input.id = id;
  input.checked = checked;
  input.setAttribute("role", "switch");
  input.setAttribute("aria-label", ariaLabel);
  const track = document.createElement("span");
  track.className = "slrwa-track";
  track.setAttribute("aria-hidden", "true");
  const caption = textNode("span", "slrwa-switch-caption", "");
  caption.setAttribute("aria-hidden", "true");
  const sync = () => {
    caption.textContent = input.checked ? "Aktif" : "Mati";
  };
  input.addEventListener("change", () => {
    sync();
    onChange(input.checked);
  });
  sync();
  wrap.append(input, track, caption);
  return wrap;
}

function errorMessage(error, fallback) {
  const errors = error?.errors ?? error?.response?.errors ?? null;
  const detail = errors && typeof errors === "object" ? Object.values(errors).flat().find((item) => typeof item === "string") : "";
  return String(detail || error?.message || fallback);
}

function safeId(value) {
  return String(value ?? "").replace(/[^a-z0-9_]/gi, "_");
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  if (className) {
    element.className = className;
  }
  return element;
}

function textNode(tagName, className, value) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = value ?? "";
  return element;
}

/** Gaya bagian Notifikasi WA dan Riwayat kirim (dipasang bersama gaya halaman WA Gateway). */
export const WA_NOTIFICATION_STYLE = `
  .slrwa-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .slrwa-info {
    display: flex; align-items: flex-start; gap: 0.5rem; margin-bottom: 1rem; padding: 0.625rem 0.75rem; border-radius: 0.75rem;
    background: var(--slrs-soft); font-size: 0.8125rem; line-height: 1.25rem; color: var(--slrs-muted);
  }
  .slrwa-info > :first-child { margin-top: 0.125rem; }
  .slrwa-info.is-ready { background: #effaf3; color: #1f5f3a; }
  /* Tabel notifikasi. Lebar: 4 kolom. Sempit (kartu < 36rem): tiap baris
     dua tingkat, nama + saklar di atas, Kirim ke + Atur di bawah. */
  .slrwa-table-wrap { overflow: hidden; border: 1px solid var(--slrs-line); border-radius: 1rem; background: #ffffff; }
  .slrwa-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 0.8125rem; }
  .slrwa-table thead th {
    padding: 0.625rem 1rem; border-bottom: 1px solid var(--slrs-line); background: var(--slrs-soft);
    font-size: 0.6875rem; font-weight: 700; color: var(--slrs-muted); text-align: left; white-space: nowrap;
  }
  .slrwa-col-to { width: 12.5rem; }
  .slrwa-col-status { width: 7rem; }
  .slrwa-col-action { width: 6rem; }
  .slrwa-table thead .slrwa-col-action { text-align: right; }
  .slrwa-group-row th { padding: 0.875rem 1rem 0.375rem; text-align: left; }
  .slrwa-group:not(:first-of-type) .slrwa-group-row th { border-top: 1px solid var(--slrs-line); }
  .slrwa-group-head { display: flex; align-items: center; gap: 0.5rem; }
  .slrwa-group-title { font-size: 0.75rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
  .slrwa-group-count { flex: none; padding: 0.0625rem 0.5rem; border-radius: 999px; background: var(--slrs-soft); font-size: 0.6875rem; font-weight: 600; color: var(--slrs-muted); }
  .slrwa-group-count.is-on { background: #e7f8ee; color: #1a7a43; }
  .slrwa-notif td { padding: 0.625rem 1rem; vertical-align: middle; }
  .slrwa-group-row + .slrwa-notif td { padding-top: 0.5rem; }
  .slrwa-notif + .slrwa-notif td { border-top: 1px solid color-mix(in srgb, var(--slrs-line) 60%, transparent); }
  .slrwa-notif:hover td { background: color-mix(in srgb, var(--slrs-soft) 55%, transparent); }
  .slrwa-cell-name { min-width: 0; }
  .slrwa-cell-name strong { display: block; font-size: 0.8125rem; font-weight: 600; color: var(--pb-text-strong, #2b2622); }
  .slrwa-cell-desc { display: block; overflow: hidden; font-size: 0.6875rem; line-height: 1.125rem; color: var(--slrs-muted); text-overflow: ellipsis; white-space: nowrap; }
  .slrwa-notif-to { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; min-width: 0; font-size: 0.75rem; line-height: 1.125rem; }
  .slrwa-cell-key { display: none; color: var(--slrs-muted); }
  .slrwa-to-name { width: 100%; overflow: hidden; color: var(--pb-text-strong, #2b2622); text-overflow: ellipsis; white-space: nowrap; }
  .slrwa-notif:not(.is-on) .slrwa-to-name { color: var(--slrs-muted); }
  .slrwa-to-none { color: var(--slrs-muted); }
  .slrwa-notif-to.is-empty .slrwa-to-none { font-weight: 600; color: #b42318; }
  .slrwa-notif-tag { padding: 0 0.375rem; border-radius: 999px; background: var(--slrs-soft); font-size: 0.625rem; font-weight: 600; color: var(--slrs-muted); }
  .slrwa-cell-action { text-align: right; }
  .slrwa-table .slrwa-switch { grid-auto-flow: column; justify-content: start; align-items: center; gap: 0.5rem; min-height: 40px; }
  .slrwa-table .slrwa-switch-caption { min-width: 2rem; font-size: 0.75rem; }
  .slrwa-table .slrwa-edit { min-height: 2rem; padding: 0 0.625rem; }
  @container slrs-sec (max-width: 36rem) {
    .slrwa-table, .slrwa-table tbody { display: block; }
    .slrwa-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
    .slrwa-group-row { display: block; }
    .slrwa-group-row th { display: block; padding: 0.875rem 0.875rem 0.25rem; }
    .slrwa-notif {
      display: grid; grid-template-columns: minmax(0, 1fr) auto auto; grid-template-areas: "name status action" "to to to";
      align-items: center; gap: 0.375rem 0.625rem; padding: 0.75rem 0.875rem;
    }
    .slrwa-notif:not(.is-on) { grid-template-areas: "name status action"; }
    .slrwa-notif:not(.is-on) .slrwa-cell-to { display: none !important; }
    .slrwa-table .slrwa-switch-caption { display: none; }
    .slrwa-table .slrwa-edit { justify-content: center; width: 2.25rem; height: 2.25rem; padding: 0; }
    .slrwa-table .slrwa-edit span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
    .slrwa-notif + .slrwa-notif { border-top: 1px solid color-mix(in srgb, var(--slrs-line) 60%, transparent); }
    .slrwa-notif td, .slrwa-group-row + .slrwa-notif td { display: block; padding: 0; border: 0 !important; background: none !important; }
    .slrwa-cell-name { grid-area: name; }
    .slrwa-cell-to { grid-area: to; }
    .slrwa-cell-status { grid-area: status; }
    .slrwa-cell-action { grid-area: action; }
    .slrwa-cell-key { display: inline; }
    .slrwa-to-name { width: auto; white-space: normal; }
    .slrwa-sr + .slrwa-to-name::before { content: "· "; color: var(--slrs-muted); }
  }
  /* Modal tampil di #modal-root, di luar .slrs yang memegang warna halaman
     seller; warna yang sama dipasang lagi di sini (sumber: .slrs di
     sellerShowroomView.js). */
  .slrwa-modal {
    --slrs-c: var(--slr-header-start, #1e81b0);
    --slrs-ink: color-mix(in srgb, var(--slrs-c) 74%, #000000);
    --slrs-tint: color-mix(in srgb, var(--slrs-c) 10%, #ffffff);
    --slrs-line: var(--pb-border, #e7dccd);
    --slrs-muted: var(--pb-text-muted, #6f665e);
    --slrs-soft: var(--pb-surface-muted, #faf4ed);
    --slrs-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    display: grid; gap: 0.875rem; min-width: 0;
  }
  .slrwa-modal .slrwa-alert { margin-bottom: 0; }
  .slrwa-modal-hint, .slrwa-modal-empty { font-size: 0.75rem; line-height: 1.125rem; color: var(--slrs-muted); }
  .slrwa-modal-hint { display: flex; align-items: flex-start; gap: 0.5rem; padding: 0.625rem 0.75rem; border-radius: 0.75rem; background: var(--slrs-soft); }
  .slrwa-modal-hint > :first-child { margin-top: 0.125rem; }
  .slrwa-modal-hint code {
    padding: 0.0625rem 0.3125rem; border: 1px solid var(--slrs-line); border-radius: 0.3125rem; background: #ffffff;
    font-family: var(--slrs-mono, monospace); font-size: 0.6875rem; color: var(--pb-text-strong, #2b2622); white-space: nowrap;
  }
  .slrwa-modal-empty { padding: 0.75rem; border: 1px dashed var(--slrs-line); border-radius: 0.75rem; text-align: center; }
  .slrwa-modal-actions { display: flex; flex: none; align-items: center; gap: 0.5rem; }
  .slrwa-notif-error[hidden], .slrwa-modal-empty[hidden], .slrwa-message[hidden], .slrwa-modal-hint[hidden] { display: none; }
  .slrwa-to { display: grid; gap: 0.375rem; margin: 0; padding: 0; border: 0; min-width: 0; }
  .slrwa-to legend { margin-bottom: 0.375rem; padding: 0; font-size: 0.75rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
  .slrwa-picks { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .slrwa-pick {
    position: relative; display: inline-flex; align-items: center; gap: 0.375rem; min-height: 40px; max-width: 100%; padding: 0 0.875rem 0 0.625rem;
    border: 1px solid var(--slrs-line); border-radius: 999px; background: #ffffff; font-size: 0.8125rem; font-weight: 600; color: var(--slrs-muted); cursor: pointer;
  }
  .slrwa-pick input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .slrwa-pick-mark { display: grid; place-items: center; width: 1.125rem; height: 1.125rem; border: 1.5px solid #cbd5e1; border-radius: 999px; background: #ffffff; }
  .slrwa-pick-mark > * { visibility: hidden; }
  .slrwa-pick.is-on { border-color: #16a34a; background: #effaf3; color: #14532d; }
  .slrwa-pick.is-on .slrwa-pick-mark { border-color: transparent; background: none; color: #16a34a; }
  .slrwa-pick.is-on .slrwa-pick-mark > * { visibility: visible; }
  .slrwa-pick:focus-within { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
  .slrwa-notif-error { font-size: 0.75rem; font-weight: 600; color: #b42318; }
  .slrwa-messages { display: grid; gap: 1rem; }
  .slrwa-message { display: grid; gap: 0.375rem; min-width: 0; }
  .slrwa-compose {
    display: grid; min-width: 0; overflow: hidden; border: 1px solid var(--pb-form-border, #d6cabb); border-radius: 0.875rem;
    background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05); transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .slrwa-compose:focus-within { border-color: var(--pb-form-focus, #1e81b0); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pb-form-focus, #1e81b0) 18%, transparent); }
  .slrwa-compose-head {
    display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; min-height: 2.5rem; padding: 0.25rem 0.375rem 0.25rem 0.75rem;
    border-bottom: 1px solid var(--slrs-line); background: var(--slrs-soft);
  }
  .slrwa-compose-title { display: flex; align-items: center; gap: 0.375rem; min-width: 0; font-size: 0.75rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
  .slrwa-compose-title > :first-child { color: #1a8a4a; }
  .slrwa-compose-tools {
    display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; min-height: 2.75rem; padding: 0.375rem;
    border-top: 1px solid var(--slrs-line); background: #ffffff;
  }
  .slrwa-tool {
    position: relative; display: inline-flex; flex: none; align-items: center; gap: 0.375rem; min-height: 2rem; padding: 0 0.625rem;
    border: 1px solid var(--slrs-line); border-radius: 0.625rem; background: #ffffff;
    font: inherit; font-size: 0.75rem; font-weight: 600; color: var(--pb-text-strong, #2b2622); cursor: pointer;
  }
  .slrwa-tool:hover:not(:disabled) { border-color: color-mix(in srgb, var(--slrs-ink) 35%, var(--slrs-line)); background: var(--slrs-tint); }
  .slrwa-tool:focus-visible, .slrwa-insert:focus-within { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
  .slrwa-tool:disabled { border-color: transparent; background: none; color: var(--slrs-muted); opacity: 0.6; cursor: default; }
  .slrwa-compose-head .slrwa-tool { border-color: transparent; background: none; color: var(--slrs-ink); }
  .slrwa-compose-head .slrwa-tool:disabled { color: var(--slrs-muted); }
  .slrwa-insert { padding-right: 0.5rem; }
  .slrwa-insert select {
    position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 1rem;
  }
  .slrwa-insert-chevron { display: inline-flex; color: var(--slrs-muted); }
  .slrwa-bold strong { display: grid; place-items: center; width: 1rem; font-size: 0.8125rem; font-weight: 800; }
  .slrwa-count { margin-left: auto; padding: 0 0.375rem; font-size: 0.6875rem; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
  .slrwa-count.is-near { color: #b45309; font-weight: 600; }
  .slrwa-edit {
    display: inline-flex; flex: none; align-items: center; gap: 0.375rem; min-height: 32px; padding: 0 0.75rem; border: 1px solid var(--slrs-line);
    border-radius: 999px; background: #ffffff; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer;
  }
  .slrwa-edit:focus-visible, .slrwa-refresh:focus-visible, .slrwa-filter:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
  .slrwa-message-note { padding: 0 0.25rem; font-size: 0.6875rem; color: var(--slrs-muted); }
  .slrwa-message-note[hidden] { display: none; }
  .slrwa-textarea {
    display: block; width: 100%; min-height: 10rem; padding: 0.75rem 0.875rem; border: 0; border-radius: 0;
    background: #ffffff; font-size: 0.875rem; line-height: 1.5rem; color: var(--pb-text-strong, #2b2622); resize: vertical;
  }
  .slrwa-textarea:focus, .slrwa-textarea:focus-visible { outline: none; box-shadow: none; }
  .slrwa-link { min-height: 32px; padding: 0 0.25rem; border: 0; background: none; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer; }
  .slrwa-link:disabled { color: var(--slrs-muted); cursor: default; }
  /* overflow: clip (bukan hidden) tetap memotong sudut kartu, tapi tidak
     menghalangi bilah simpan yang melayang. */
  #slrwa_notif_section { overflow: clip; }
  .slrwa-savebar {
    position: relative; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 0.75rem;
    margin-top: 1.25rem; padding: 0.75rem 0.875rem; border: 1px solid var(--slrs-line); border-radius: 1rem; background: #ffffff;
    box-shadow: 0 10px 24px -16px rgba(15, 23, 42, 0.45);
  }
  .slrwa-savebar[hidden] { display: none; }
  .slrwa-savebar.is-dirty { border-color: #f2c46d; background: #fffaf0; }
  .slrwa-savebar.is-floating {
    position: sticky; bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
    box-shadow: 0 18px 36px -12px rgba(15, 23, 42, 0.4), 0 2px 6px rgba(15, 23, 42, 0.08);
    animation: slrwa-float-in 0.2s ease-out;
  }
  @keyframes slrwa-float-in { from { opacity: 0; transform: translateY(0.5rem); } }
  @media (prefers-reduced-motion: reduce) { .slrwa-savebar.is-floating { animation: none; } }
  @container slrs-sec (max-width: 30rem) {
    .slrwa-savebar.is-floating .slrwa-savebar-status span { display: none; }
  }
  .slrwa-savebar-status { display: grid; gap: 0.125rem; min-width: 0; font-size: 0.8125rem; color: var(--slrs-muted); }
  .slrwa-savebar-status strong { color: var(--pb-text-strong, #2b2622); }
  .slrwa-savebar.is-dirty .slrwa-savebar-status strong { color: #8a5a00; }
  .slrwa-savebar-status span { font-size: 0.75rem; }
  .slrwa-savebar-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.5rem; margin-left: auto; }
  .slrwa-savebar-actions [hidden] { display: none; }
  .slrwa-switch { position: relative; display: grid; justify-items: center; gap: 0.125rem; flex: none; min-width: 44px; min-height: 44px; cursor: pointer; }
  .slrwa-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .slrwa-track { position: relative; width: 2.75rem; height: 1.5rem; border-radius: 999px; background: #cbd5e1; transition: background 0.15s ease; }
  .slrwa-track::after {
    content: ""; position: absolute; top: 0.1875rem; left: 0.1875rem; width: 1.125rem; height: 1.125rem; border-radius: 999px;
    background: #ffffff; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25); transition: transform 0.15s ease;
  }
  .slrwa-switch input:checked + .slrwa-track { background: #16a34a; }
  .slrwa-switch input:checked + .slrwa-track::after { transform: translateX(1.25rem); }
  .slrwa-switch input:focus-visible + .slrwa-track { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
  .slrwa-switch-caption { font-size: 0.6875rem; font-weight: 600; color: var(--slrs-muted); }
  .slrwa-switch input:checked ~ .slrwa-switch-caption { color: #15803d; }
  @media (prefers-reduced-motion: reduce) { .slrwa-track, .slrwa-track::after { transition: none; } }
  .slrwa-refresh {
    display: inline-flex; align-items: center; gap: 0.375rem; min-height: 36px; padding: 0 0.75rem; border: 1px solid var(--slrs-line);
    border-radius: 999px; background: #ffffff; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer;
  }
  .slrwa-refresh:disabled { opacity: 0.6; cursor: default; }
  .slrwa-refresh.is-busy svg, .slrwa-refresh.is-busy i { animation: slrwa-spin 0.9s linear infinite; }
  @keyframes slrwa-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .slrwa-refresh.is-busy svg, .slrwa-refresh.is-busy i { animation: none; } }
  .slrwa-filters { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-bottom: 0.75rem; }
  .slrwa-filters[hidden] { display: none; }
  .slrwa-filter {
    display: inline-flex; flex: none; align-items: center; gap: 0.375rem; min-height: 36px; padding: 0 0.75rem; border: 1px solid var(--slrs-line);
    border-radius: 999px; background: #ffffff; font-size: 0.75rem; font-weight: 600; color: var(--slrs-muted); cursor: pointer;
  }
  .slrwa-filter.is-active { border-color: var(--slrs-ink); background: var(--slrs-tint); color: var(--slrs-ink); }
  .slrwa-filter-count { min-width: 1.25rem; padding: 0 0.3125rem; border-radius: 999px; background: var(--slrs-soft); font-size: 0.6875rem; text-align: center; font-variant-numeric: tabular-nums; }
  .slrwa-history { display: grid; overflow: hidden; list-style: none; padding: 0; margin: 0; border: 1px solid var(--slrs-line); border-radius: 1rem; background: #ffffff; }
  .slrwa-empty { padding: 1.25rem 1rem; font-size: 0.8125rem; color: var(--slrs-muted); text-align: center; }
  .slrwa-log { display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.75rem 1rem; }
  .slrwa-log + .slrwa-log { border-top: 1px solid var(--slrs-line); }
  .slrwa-log-icon { display: grid; place-items: center; flex: none; width: 2rem; height: 2rem; border-radius: 999px; }
  .slrwa-log.is-sent .slrwa-log-icon { background: #e7f8ee; color: #1a7a43; }
  .slrwa-log.is-failed .slrwa-log-icon { background: #fdecea; color: #b42318; }
  .slrwa-log.is-skipped .slrwa-log-icon { background: #f1f5f9; color: #475569; }
  .slrwa-log-main { display: grid; gap: 0.1875rem; flex: 1 1 auto; min-width: 0; }
  .slrwa-log-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.8125rem; color: var(--pb-text-strong, #2b2622); }
  .slrwa-log-head strong { min-width: 0; }
  .slrwa-badge { flex: none; padding: 0.125rem 0.5rem; border-radius: 999px; font-size: 0.6875rem; font-weight: 700; }
  .slrwa-log.is-sent .slrwa-badge { background: #e7f8ee; color: #1a7a43; }
  .slrwa-log.is-failed .slrwa-badge { background: #fdecea; color: #b42318; }
  .slrwa-log.is-skipped .slrwa-badge { background: #f1f5f9; color: #475569; }
  .slrwa-log-meta { font-size: 0.75rem; color: var(--slrs-muted); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .slrwa-log-reason { font-size: 0.75rem; font-weight: 600; color: #b42318; }
  .slrwa-log.is-skipped .slrwa-log-reason { color: #475569; }
  .slrwa-log-text summary { display: inline-flex; align-items: center; min-height: 32px; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer; }
  .slrwa-log-text p { margin-top: 0.25rem; padding: 0.5rem 0.625rem; border-radius: 0.625rem; background: var(--slrs-soft); white-space: pre-wrap; font-size: 0.8125rem; line-height: 1.25rem; color: var(--pb-text-strong, #2b2622); overflow-wrap: anywhere; }
`;
