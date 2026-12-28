import { showroomsResource } from "../../../resources/showroomsResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { showToast } from "../../../ui/primitives/toast.js";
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
 * Bagian ini dibuat sekali per showroom dan tidak digambar ulang saat
 * status WhatsApp berubah, supaya teks yang sedang diketik tidak hilang.
 */
export function createWaNotificationSettings({ showroomId }) {
  const state = { data: null, draft: null, saved: "", loading: false, failed: false, saving: false, gateway: null, lastFocus: new Map() };
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_notif_section",
    icon: "bell",
    title: "Notifikasi WA",
    note: "Pilih kejadian yang dikirim lewat WhatsApp showroom ini, tujuannya, dan teks pesannya. Semua mati sampai Anda menyalakannya.",
  });
  const info = node("p", "slrwa_notif_info", "slrwa-text slrwa-notif-info");
  const warning = node("p", "slrwa_notif_warning", "slrwa-alert");
  warning.hidden = true;
  const list = node("div", "slrwa_notif_list", "slrwa-notif-list");
  const footer = node("div", "slrwa_notif_footer", "slrwa-notif-footer");
  const status = node("p", "slrwa_notif_status", "slrwa-notif-status");
  status.setAttribute("aria-live", "polite");
  const saveButton = Button({ id: "slrwa_notif_save_button", label: "Simpan pengaturan", variant: "ya", disabled: true, onClick: () => save() });
  footer.append(status, saveButton);
  body.append(info, warning, list, footer);

  const serialize = () => (state.data?.events ?? []).map((event) => {
    const draft = state.draft.get(event.key);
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
    info.textContent = gateway?.status === "connected"
      ? "Pesan dikirim dari nomor WhatsApp yang tersambung di atas, hanya saat kejadiannya terjadi."
      : "Pengaturan bisa disiapkan sekarang. Pesan baru terkirim setelah WhatsApp tersambung.";

    const showroomPhone = state.data?.showroom_phone ?? null;
    let warningText = "";
    if (state.data && !showroomPhone) {
      warningText = "Nomor WA showroom belum diisi di Showroom Saya. Pesan ke Nomor WA showroom akan dilewati sampai nomornya diisi.";
    } else if (showroomPhone && gateway?.phone && gateway.phone === showroomPhone) {
      warningText = `Nomor WA showroom (${formatWaPhone(showroomPhone)}) sama dengan nomor yang tersambung di WA Gateway. Pesan ke Nomor WA showroom akan masuk sebagai chat ke diri sendiri dan HP tidak berbunyi. Ganti nomor WA showroom di Showroom Saya, atau sambungkan nomor pengirim lain.`;
    }
    warning.textContent = warningText;
    warning.hidden = warningText === "";

    const events = state.data?.events ?? [];
    const active = events.filter((event) => state.draft.get(event.key)?.is_enabled).length;
    const changed = dirty();
    status.textContent = state.saving
      ? "Menyimpan..."
      : changed
        ? "Ada perubahan yang belum disimpan."
        : active > 0 ? `${active} notifikasi aktif.` : "Belum ada notifikasi yang aktif.";
    status.classList.toggle("is-dirty", changed && !state.saving);
    saveButton.disabled = !changed || state.saving;
    saveButton.textContent = state.saving ? "Menyimpan..." : "Simpan pengaturan";
    footer.hidden = !state.data;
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
    list.replaceChildren(...groups.map((group) => {
      const section = node("section", `slrwa_notif_group_${safeId(group.key)}`, "slrwa-notif-group");
      section.append(textNode("h3", "slrwa-notif-group-title", group.label));
      section.append(...group.events.map(eventRow));
      return section;
    }));
  }

  function eventRow(event) {
    const id = safeId(event.key);
    const draft = state.draft.get(event.key);
    const row = node("div", `slrwa_notif_${id}`, "slrwa-notif");
    const head = node("div", "", "slrwa-notif-head");
    const copy = node("div", "", "slrwa-notif-copy");
    copy.append(textNode("strong", "", event.label), textNode("span", "", event.description));
    const detail = node("div", `slrwa_notif_detail_${id}`, "slrwa-notif-detail");
    const error = textNode("p", "slrwa-notif-error", "Pilih minimal satu tujuan.");
    error.id = `slrwa_notif_error_${id}`;
    error.hidden = true;

    const toggle = switchInput(`slrwa_notif_on_${id}`, `Kirim notifikasi ${event.label}`, draft.is_enabled, (checked) => {
      draft.is_enabled = checked;
      detail.hidden = !checked;
      row.classList.toggle("is-on", checked);
      error.hidden = true;
      refresh();
    });
    head.append(copy, toggle);
    row.classList.toggle("is-on", draft.is_enabled);
    detail.hidden = !draft.is_enabled;

    const recipients = node("fieldset", `slrwa_notif_to_${id}`, "slrwa-notif-to");
    recipients.append(textNode("legend", "", "Kirim ke"));
    const texts = node("div", "", "slrwa-notif-texts");
    for (const recipient of event.recipients) {
      const textBlock = templateBlock(event, recipient, draft);
      textBlock.hidden = !draft.recipients.has(recipient.key);
      const label = node("label", "", "slrwa-check");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = `slrwa_notif_to_${id}_${safeId(recipient.key)}`;
      input.checked = draft.recipients.has(recipient.key);
      input.addEventListener("change", () => {
        if (input.checked) {
          draft.recipients.add(recipient.key);
        } else {
          draft.recipients.delete(recipient.key);
        }
        textBlock.hidden = !input.checked;
        error.hidden = true;
        refresh();
      });
      label.append(input, textNode("span", "", recipient.label));
      recipients.append(label);
      texts.append(textBlock);
    }

    const chips = node("div", `slrwa_notif_chips_${id}`, "slrwa-chips");
    chips.append(textNode("span", "slrwa-chips-title", "Sisipkan isian:"));
    for (const placeholder of event.placeholders ?? []) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "slrwa-chip";
      chip.textContent = placeholder.label;
      chip.title = `{${placeholder.key}}`;
      chip.setAttribute("aria-label", `Sisipkan isian ${placeholder.label}`);
      // Tetap di kotak teks yang sedang diketik.
      chip.addEventListener("mousedown", (pointer) => pointer.preventDefault());
      chip.addEventListener("click", () => insertPlaceholder(event, row, `{${placeholder.key}}`));
      chips.append(chip);
    }
    detail.append(recipients, error, texts, chips);
    row.append(head, detail);
    return row;
  }

  function templateBlock(event, recipient, draft) {
    const id = `${safeId(event.key)}_${safeId(recipient.key)}`;
    const max = Number(state.data?.template_max) || 1000;
    const block = node("div", `slrwa_notif_text_block_${id}`, "slrwa-notif-text");
    const label = textNode("label", "slrwa-notif-text-label", `Teks untuk ${recipient.label}`);
    label.htmlFor = `slrwa_notif_text_${id}`;
    const area = document.createElement("textarea");
    area.id = `slrwa_notif_text_${id}`;
    area.className = "slrwa-textarea";
    area.rows = 6;
    area.maxLength = max;
    area.value = draft.templates[recipient.key] ?? "";
    area.dataset.recipient = recipient.key;
    const counter = textNode("span", "slrwa-notif-count", "");
    const reset = document.createElement("button");
    reset.type = "button";
    reset.id = `slrwa_notif_reset_${id}`;
    reset.className = "slrwa-link";
    reset.textContent = "Pakai teks awal";
    const sync = () => {
      draft.templates[recipient.key] = area.value;
      counter.textContent = `${area.value.length}/${max}`;
      reset.disabled = area.value === (event.default_templates?.[recipient.key] ?? "");
    };
    area.addEventListener("input", () => {
      sync();
      refresh();
    });
    area.addEventListener("focus", () => state.lastFocus.set(event.key, area));
    reset.addEventListener("click", () => {
      area.value = event.default_templates?.[recipient.key] ?? "";
      sync();
      refresh();
    });
    sync();
    const foot = node("div", "", "slrwa-notif-text-foot");
    foot.append(counter, reset);
    block.append(label, area, foot);
    return block;
  }

  function insertPlaceholder(event, row, token) {
    let area = state.lastFocus.get(event.key);
    if (!area || area.closest("[hidden]") || !row.contains(area)) {
      area = [...row.querySelectorAll("textarea")].find((candidate) => !candidate.closest("[hidden]")) ?? null;
    }
    if (!area) {
      showToast("Centang tujuan dulu, lalu sisipkan isian ke teksnya.", { type: "info" });
      return;
    }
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

  async function save() {
    if (state.saving || !dirty()) {
      return;
    }
    const missing = (state.data?.events ?? []).find((event) => {
      const draft = state.draft.get(event.key);
      return draft.is_enabled && draft.recipients.size === 0;
    });
    if (missing) {
      const error = list.querySelector(`#slrwa_notif_error_${safeId(missing.key)}`);
      if (error) {
        error.hidden = false;
        error.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      showToast(`Pilih minimal satu tujuan untuk "${missing.label}".`, { type: "error" });
      return;
    }
    state.saving = true;
    refresh();
    try {
      adopt(await showroomsResource.waNotificationsUpdate(showroomId, serialize()));
      showToast("Pengaturan Notifikasi WA disimpan.", { type: "success" });
    } catch (error) {
      showToast(errorMessage(error, "Pengaturan gagal disimpan. Coba lagi."), { type: "error" });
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

const STATUS_LABELS = { sent: "Terkirim", failed: "Gagal", skipped: "Dilewati" };

/** Riwayat kirim: 30 pesan terakhir showroom ini, paling baru di atas. */
export function createWaMessageHistory({ showroomId }) {
  const state = { loading: false, messages: null, failed: false };
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_history_section",
    icon: "clock",
    title: "Riwayat kirim",
    note: "30 pesan terakhir: terkirim, gagal, atau dilewati karena nomor tujuannya kosong.",
  });
  const list = node("ol", "slrwa_history_list", "slrwa-history");
  const reload = Button({ id: "slrwa_history_reload_button", label: "Muat ulang riwayat", variant: "netral", onClick: () => load() });
  const actions = node("div", "", "slrwa-actions");
  actions.append(reload);
  body.append(list, actions);

  function render() {
    reload.disabled = state.loading;
    if (!state.messages) {
      list.replaceChildren(textNode("li", "slrwa-history-empty", state.failed ? "Riwayat belum bisa dimuat." : "Memuat riwayat..."));
      return;
    }
    if (state.messages.length === 0) {
      list.replaceChildren(textNode("li", "slrwa-history-empty", "Belum ada pesan yang dikirim."));
      return;
    }
    list.replaceChildren(...state.messages.map((message) => {
      const item = node("li", `slrwa_history_${message.id}`, `slrwa-log is-${message.status}`);
      const head = node("div", "", "slrwa-log-head");
      head.append(textNode("strong", "", message.event_label), textNode("span", "slrwa-badge", STATUS_LABELS[message.status] ?? message.status));
      const meta = [formatDate(message.created_at), message.recipient_label, formatWaPhone(message.recipient_phone)].filter(Boolean).join(" · ");
      item.append(head, textNode("span", "slrwa-log-meta", meta));
      if (message.error_message) {
        item.append(textNode("span", "slrwa-log-error", message.error_message));
      }
      const details = document.createElement("details");
      details.className = "slrwa-log-text";
      details.append(textNode("summary", "", "Lihat pesan"), textNode("p", "", message.message_text));
      item.append(details);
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
  input.addEventListener("change", () => onChange(input.checked));
  const track = document.createElement("span");
  track.className = "slrwa-track";
  track.setAttribute("aria-hidden", "true");
  const caption = textNode("span", "slrwa-switch-caption", "Aktif");
  caption.setAttribute("aria-hidden", "true");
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
  .slrwa-notif-info { margin-bottom: 0.75rem; font-size: 0.8125rem; line-height: 1.25rem; }
  .slrwa-notif-list { display: grid; gap: 1rem; }
  .slrwa-notif-group { display: grid; gap: 0.5rem; }
  .slrwa-notif-group-title { font-size: 0.75rem; font-weight: 700; color: var(--slrs-muted); }
  .slrwa-notif {
    display: grid; gap: 0.75rem; padding: 0.75rem; border: 1px solid var(--slrs-line); border-radius: 1rem; background: var(--slrs-soft);
  }
  .slrwa-notif.is-on { background: #ffffff; border-color: color-mix(in srgb, #16a34a 35%, var(--slrs-line)); }
  .slrwa-notif-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; }
  .slrwa-notif-copy { display: grid; gap: 0.125rem; min-width: 0; }
  .slrwa-notif-copy strong { font-size: 0.875rem; color: var(--pb-text-strong, #2b2622); }
  .slrwa-notif-copy span { font-size: 0.75rem; line-height: 1.125rem; color: var(--slrs-muted); }
  .slrwa-notif-detail { display: grid; gap: 0.75rem; }
  .slrwa-notif-detail[hidden], .slrwa-notif-text[hidden] { display: none; }
  .slrwa-notif-to { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; margin: 0; padding: 0; border: 0; }
  .slrwa-notif-to legend { width: 100%; margin-bottom: 0.25rem; font-size: 0.75rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
  .slrwa-check { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 44px; font-size: 0.8125rem; cursor: pointer; }
  .slrwa-check input { width: 1.125rem; height: 1.125rem; accent-color: #16a34a; }
  .slrwa-notif-error { font-size: 0.75rem; font-weight: 600; color: #b42318; }
  .slrwa-notif-texts { display: grid; gap: 0.75rem; }
  .slrwa-notif-text { display: grid; gap: 0.25rem; }
  .slrwa-notif-text-label { font-size: 0.75rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
  .slrwa-textarea {
    width: 100%; min-height: 8rem; padding: 0.625rem 0.75rem; border: 1px solid var(--pb-form-border, #d6cabb); border-radius: 0.75rem;
    background: #ffffff; font-size: 0.875rem; line-height: 1.375rem; color: var(--pb-text-strong, #2b2622); resize: vertical;
  }
  .slrwa-textarea:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 1px; }
  .slrwa-notif-text-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .slrwa-notif-count { font-size: 0.6875rem; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
  .slrwa-link { min-height: 32px; padding: 0 0.25rem; border: 0; background: none; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer; }
  .slrwa-link:disabled { color: var(--slrs-muted); cursor: default; }
  .slrwa-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; }
  .slrwa-chips-title { width: 100%; font-size: 0.75rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
  .slrwa-chip {
    min-height: 32px; padding: 0 0.625rem; border: 1px solid var(--slrs-line); border-radius: 999px; background: var(--slrs-tint);
    font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer;
  }
  .slrwa-chip:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
  .slrwa-notif-footer {
    position: sticky; bottom: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem;
    margin: 1rem -0.25rem 0; padding: 0.75rem 0.25rem; border-top: 1px solid var(--slrs-line); background: #ffffff;
  }
  .slrwa-notif-footer[hidden] { display: none; }
  .slrwa-notif-status { font-size: 0.8125rem; color: var(--slrs-muted); }
  .slrwa-notif-status.is-dirty { font-weight: 700; color: #8a5a00; }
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
  .slrwa-history { display: grid; gap: 0.5rem; list-style: none; padding: 0; margin: 0; }
  .slrwa-history-empty { padding: 0.75rem; border: 1px dashed var(--slrs-line); border-radius: 0.75rem; font-size: 0.8125rem; color: var(--slrs-muted); text-align: center; }
  .slrwa-log { display: grid; gap: 0.25rem; padding: 0.625rem 0.75rem; border: 1px solid var(--slrs-line); border-radius: 0.75rem; background: #ffffff; }
  .slrwa-log-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.8125rem; }
  .slrwa-badge { flex: none; padding: 0.125rem 0.5rem; border-radius: 999px; font-size: 0.6875rem; font-weight: 700; }
  .slrwa-log.is-sent .slrwa-badge { background: #e7f8ee; color: #1a7a43; }
  .slrwa-log.is-failed .slrwa-badge { background: #fdecea; color: #b42318; }
  .slrwa-log.is-skipped .slrwa-badge { background: #f1f5f9; color: #475569; }
  .slrwa-log-meta { font-size: 0.75rem; color: var(--slrs-muted); font-variant-numeric: tabular-nums; }
  .slrwa-log-error { font-size: 0.75rem; font-weight: 600; color: #b42318; }
  .slrwa-log-text summary { min-height: 32px; display: flex; align-items: center; font-size: 0.75rem; font-weight: 600; color: var(--slrs-ink); cursor: pointer; }
  .slrwa-log-text p { white-space: pre-wrap; font-size: 0.8125rem; line-height: 1.25rem; color: var(--pb-text-strong, #2b2622); }
`;
