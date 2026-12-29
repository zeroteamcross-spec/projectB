import { appStore } from "../../../state/store.js";
import { Button } from "../../../ui/primitives/button.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { apiErrorMessage } from "../../../utils/apiErrorMessage.js";
import { formatDate } from "../../../utils/formatDate.js";
import { bankAccountLine } from "../../../utils/bankAccountLine.js";
import { affiliateApplicationService } from "../../affiliate/services/affiliateApplicationService.js";
import { sellerAffiliateService } from "../services/sellerAffiliateService.js";
import { ShowroomPill, ShowroomSectionCard } from "./sellerShowroomView.js";
import { fillSettingTile } from "./sellerAffiliateSettingTiles.js";
import { menuTitleNode } from "../state/sellerMenuLabels.js";

const MODAL_KEY = "slraf-application-modal";
const STYLE_ID = "slrafapp_style";
const TABS = [
  ["pending", "Menunggu"],
  ["approved", "Disetujui"],
  ["rejected", "Ditolak"],
];

/**
 * Bagian "Pendaftar Marketing" di menu Marketing dasbor showroom
 * (docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md): link pendaftaran untuk
 * dibagikan, daftar pendaftar per status (Menunggu, Disetujui, Ditolak), dan
 * detail pendaftar dengan foto KTP serta tombol Setujui dan Tolak.
 *
 * Saklar buka/tutup pendaftaran ada di baris pengaturan bawah Ringkasan
 * (SellerAffiliateApplicationsOpenTile). Kartu pendaftar hanya tampil saat
 * pendaftaran dibuka, atau saat ditutup tetapi masih ada pendaftar Menunggu
 * yang perlu diproses.
 *
 * Halaman Marketing digambar ulang setiap ada perubahan data; bagian ini
 * memegang keadaannya sendiri dan elemen yang sama dipasang ulang, supaya
 * daftar, tab, dan isian di modal tidak hilang.
 */
const controller = {
  node: null,
  tile: null,
  state: null,
  onApproved: null,
};

export function SellerAffiliateApplicationsSection({ showroomSlug = "", focusPending = false, onApproved = null } = {}) {
  ensureApplicationStyle();
  controller.onApproved = onApproved;
  if (!controller.node) {
    controller.node = document.createElement("div");
    controller.node.id = "slraf_applications_wrap";
    controller.state = freshState();
  }
  const state = controller.state;
  state.showroomSlug = showroomSlug || state.showroomSlug;
  if (focusPending && !state.focusHandled) {
    state.focusHandled = true;
    state.status = "pending";
    // Kartu baru tampil setelah pengaturannya termuat.
    if (state.loaded) {
      scrollToCard();
    } else {
      state.scrollOnLoad = true;
    }
  }
  if (!state.loaded && !state.loading) {
    load();
  }
  paint();
  return controller.node;
}

/**
 * Petak saklar "Pendaftaran Marketing" untuk baris pengaturan. Panggil
 * setelah SellerAffiliateApplicationsSection, yang menyiapkan keadaannya.
 */
export function SellerAffiliateApplicationsOpenTile() {
  if (!controller.state) {
    return null;
  }
  if (!controller.tile) {
    controller.tile = document.createElement("div");
  }
  paintTile();
  return controller.tile;
}

/** Halaman Marketing ditinggalkan: keadaan dibuang, data dimuat lagi saat dibuka. */
export function disposeSellerAffiliateApplications() {
  closeApplicationModal();
  controller.node = null;
  controller.tile = null;
  controller.state = null;
  controller.onApproved = null;
}

function freshState() {
  return {
    loaded: false,
    loading: false,
    error: "",
    status: "pending",
    applications: [],
    counts: { pending: 0, approved: 0, rejected: 0 },
    settings: null,
    toggling: false,
    showroomSlug: "",
    focusHandled: false,
    scrollOnLoad: false,
    refocus: false,
    modal: null,
  };
}

function scrollToCard() {
  requestAnimationFrame(() => {
    if (controller.node && !controller.node.hidden) {
      controller.node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

async function load({ fresh = false } = {}) {
  const state = controller.state;
  if (!state) {
    return;
  }
  state.loading = true;
  state.error = "";
  paint();
  try {
    const result = await affiliateApplicationService.sellerList({ status: state.status }, { fresh });
    if (controller.state !== state) {
      return;
    }
    state.applications = result.applications;
    state.counts = result.counts;
    state.settings = result.settings;
    state.loaded = true;
  } catch (error) {
    if (controller.state !== state) {
      return;
    }
    state.error = apiErrorMessage(error, "Daftar pendaftar belum bisa dimuat. Muat ulang halaman ini.");
    state.loaded = true;
  } finally {
    if (controller.state === state) {
      state.loading = false;
      paint();
      if (state.scrollOnLoad) {
        state.scrollOnLoad = false;
        scrollToCard();
      }
    }
  }
}

/** Kata "Marketing" mengikuti nama menu Marketing pilihan showroom (Master Menu). */
function marketingWord() {
  return menuTitleNode(appStore, "span", "", "seller.affiliates", "Marketing");
}

/** Kartu tampil saat pendaftaran dibuka, atau ditutup tapi masih ada yang menunggu. */
function cardVisible(state) {
  if (!state.loaded) {
    return false;
  }
  if (!state.settings) {
    return Boolean(state.error);
  }
  return Boolean(state.settings.is_open) || (state.counts.pending ?? 0) > 0;
}

function paintTile() {
  const state = controller.state;
  const tile = controller.tile;
  if (!state || !tile) {
    return;
  }
  const wantFocus = state.refocus || document.activeElement?.id === "slraf_applications_open_input";
  const settings = state.settings;
  const isOpen = Boolean(settings?.is_open);
  let note = "Link pendaftaran aktif";
  let tone = "";
  if (!state.loaded) {
    note = "Memuat pengaturan...";
  } else if (!settings) {
    note = "Pengaturan belum bisa dimuat";
    tone = "warn";
  } else if (!isOpen) {
    note = "Link pendaftaran ditutup";
  } else if (settings.closed_reason) {
    note = "Dibuka, tapi link belum bisa dipakai";
    tone = "warn";
  }
  fillSettingTile(tile, {
    id: "slraf_applications_open_tile",
    icon: "idCard",
    title: ["Pendaftaran ", marketingWord()],
    titleId: "slraf_applications_open_title",
    inputId: "slraf_applications_open_input",
    checked: isOpen,
    disabled: !settings || state.toggling,
    onChange: (checked) => toggleOpen(checked),
    note,
    noteId: "slraf_applications_open_note",
    tone,
  });
  // Saklar yang sedang menyimpan terkunci; fokus kembali setelah terbuka lagi.
  const input = document.getElementById("slraf_applications_open_input");
  if (wantFocus && input && !input.disabled) {
    input.focus();
    state.refocus = false;
  }
}

function paint() {
  const state = controller.state;
  const wrap = controller.node;
  if (!state || !wrap) {
    return;
  }
  paintTile();

  if (!cardVisible(state)) {
    wrap.hidden = true;
    wrap.replaceChildren();
    return;
  }
  wrap.hidden = false;

  const pending = state.counts.pending ?? 0;
  const pill = pending > 0 ? ShowroomPill(`${pending} menunggu`, "warn") : null;
  if (pill) {
    pill.id = "slraf_applications_pending_count";
  }
  const { card, body } = ShowroomSectionCard({
    id: "slraf_applications_section",
    icon: "idCard",
    title: "Pendaftar Marketing",
    note: "Calon Marketing yang mendaftar sendiri lewat link pendaftaran showroom Anda.",
    aside: pill,
  });
  card.dataset.ds = "seller.affiliates.applications";
  // Kata "Marketing" di judul dan keterangan kartu mengikuti nama menu
  // Marketing pilihan showroom (Master Menu). Tulisan lain di kartu tetap.
  card.querySelector(".slrs-sec-title")?.replaceChildren("Pendaftar ", marketingWord());
  card.querySelector(".slrs-sec-note")?.replaceChildren("Calon ", marketingWord(), " yang mendaftar sendiri lewat link pendaftaran showroom Anda.");

  if (state.settings?.is_open) {
    body.append(linkBox(state));
  }
  if (state.settings) {
    notices(state.settings).forEach(({ id, tone, text }) => body.append(message(id, tone, text)));
  }
  if (state.error) {
    body.append(message("slraf_applications_error", "error", state.error));
  }

  body.append(tabs(state), list(state));
  wrap.replaceChildren(card);
}

function linkBox(state) {
  const settings = state.settings;
  const url = affiliateApplicationService.signupUrl(settings.link_path);
  const box = element("div", "slrafapp-link");
  box.id = "slraf_applications_link_section";

  const head = element("div", "slrafapp-link-head");
  const title = element("p", "slrafapp-link-title", "Link pendaftaran Marketing");
  head.append(title);

  const address = element("p", "slrafapp-link-url");
  address.id = "slraf_applications_link_url";
  address.append(createIcon("link"), element("span", "", url ? url.replace(/^https?:\/\//, "") : "-"));

  const actions = element("div", "slrafapp-link-actions");
  const copy = Button({ id: "slraf_applications_copy_link_button", label: "Salin link", variant: "netral", disabled: !url, onClick: () => copyText(url, "Link pendaftaran disalin.") });
  copy.classList.add("slraf-row-btn");
  copy.prepend(createIcon("link", { className: "h-4 w-4" }));
  const share = Button({ id: "slraf_applications_share_button", label: "Bagikan ke WA", variant: "netral", disabled: !url, onClick: () => shareToWhatsApp(url) });
  share.classList.add("slraf-row-btn");
  share.prepend(createIcon("whatsapp", { className: "h-4 w-4" }));
  actions.append(copy, share);

  box.append(head, address, actions, element("p", "slrafapp-note", "Bagikan link ini ke calon Marketing. Mereka mengisi data diri dan foto KTP, lalu Anda menyetujui atau menolaknya di sini."));
  return box;
}

/** Pemberitahuan di bawah link: alasan link belum bisa dipakai, batas penuh. */
function notices(settings) {
  const list = [];
  switch (settings.closed_reason) {
    case "closed_by_owner":
      list.push({ id: "slraf_applications_notice", tone: "warn", text: "Pendaftaran ditutup, link ini tidak menerima pendaftar baru. Pendaftar yang masih menunggu tetap bisa Anda proses." });
      break;
    case "plan_without_marketing":
      list.push({ id: "slraf_applications_notice", tone: "warn", text: "Paket showroom Anda belum termasuk Marketing, jadi link ini belum bisa dipakai mendaftar. Ganti paket untuk membuka pendaftaran." });
      break;
    case "showroom_not_live":
      list.push({ id: "slraf_applications_notice", tone: "warn", text: "Halaman showroom Anda belum tayang, jadi link ini belum bisa dipakai mendaftar." });
      break;
    default:
      break;
  }
  if (settings.is_limit_full && (!settings.closed_reason || settings.closed_reason === "closed_by_owner")) {
    list.push({ id: "slraf_applications_limit_notice", tone: "warn", text: `Batas Marketing aktif paket Anda sudah penuh (${settings.marketing_limit}). Pendaftar tetap bisa masuk, tetapi baru bisa disetujui setelah ada tempat: nonaktifkan Marketing lain atau tambah Add-on Marketing.` });
  }
  return list;
}

async function toggleOpen(isOpen) {
  const state = controller.state;
  if (!state || state.toggling) {
    return;
  }
  state.toggling = true;
  state.refocus = document.activeElement?.id === "slraf_applications_open_input";
  paint();
  try {
    state.settings = await affiliateApplicationService.updateSettings(isOpen) ?? state.settings;
    showToast(isOpen ? "Pendaftaran Marketing dibuka." : "Pendaftaran Marketing ditutup.", { type: "success" });
  } catch (error) {
    showToast(apiErrorMessage(error, "Pengaturan pendaftaran gagal disimpan."), { type: "error" });
  } finally {
    state.toggling = false;
    paint();
  }
}

function tabs(state) {
  const group = element("div", "slraf-chips");
  group.id = "slraf_applications_tabs";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Saring pendaftar");
  TABS.forEach(([value, label]) => {
    const active = state.status === value;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.id = `slraf_applications_tab_${value}`;
    chip.className = active ? "slraf-chip is-active" : "slraf-chip";
    chip.setAttribute("aria-pressed", active ? "true" : "false");
    chip.append(document.createTextNode(label), element("span", "slraf-chip-count", String(state.counts[value] ?? 0)));
    chip.addEventListener("click", () => {
      if (state.status === value) {
        return;
      }
      state.status = value;
      state.applications = [];
      load({ fresh: true });
    });
    group.append(chip);
  });
  return group;
}

function list(state) {
  const rows = element("div", "slraf-rows");
  rows.id = "slraf_applications_list";
  if (state.loading) {
    rows.setAttribute("aria-busy", "true");
    rows.append(Skeleton({ lines: 2 }));
    return rows;
  }
  if (!state.applications.length) {
    const empty = element("div", "slraf-empty");
    empty.id = "slraf_applications_empty";
    const tile = element("span", "slraf-empty-icon");
    tile.append(createIcon(state.status === "pending" ? "idCard" : state.status === "approved" ? "circleCheck" : "circleXmark"));
    const texts = {
      pending: ["Belum ada pendaftar baru", "Pendaftar yang masuk lewat link pendaftaran tampil di sini untuk Anda periksa."],
      approved: ["Belum ada pendaftar yang disetujui", "Pendaftar yang Anda setujui langsung menjadi Marketing aktif."],
      rejected: ["Belum ada pendaftar yang ditolak", "Foto KTP pendaftar yang ditolak dihapus otomatis 30 hari setelah ditolak."],
    }[state.status];
    empty.append(tile, element("p", "slraf-empty-title", texts[0]), element("p", "slraf-empty-text", texts[1]));
    rows.append(empty);
    return rows;
  }
  state.applications.forEach((application) => rows.append(applicationRow(application)));
  return rows;
}

function applicationRow(application) {
  const id = application.id;
  const row = element("article", "slraf-row");
  row.id = `slraf_application_row_${id}`;

  const main = document.createElement("button");
  main.type = "button";
  main.id = `slraf_application_open_button_${id}`;
  main.className = "slraf-row-main has-avatar";
  main.title = "Lihat data pendaftar";
  main.addEventListener("click", () => openApplicationModal(application));
  const avatar = element("span", application.status === "approved" ? "slraf-row-avatar is-active" : "slraf-row-avatar", initials(application.name));
  avatar.setAttribute("aria-hidden", "true");
  const head = element("span", "slraf-row-head");
  head.append(element("span", "slraf-row-name", application.name || "-"), statusPill(application.status));
  main.append(
    avatar,
    head,
    element("span", "slraf-row-sub", [application.phone_number, application.email].filter(Boolean).join(" · ")),
    createIcon("chevronRight", { className: "slraf-row-go" }),
  );

  const when = element("p", "slrafapp-row-when");
  when.append(createIcon("clock"), element("span", "", application.status === "pending"
    ? `Mendaftar ${formatDate(application.created_at)}`
    : `${application.status === "approved" ? "Disetujui" : "Ditolak"} ${formatDate(application.decided_at || application.created_at)}`));

  row.append(main, when);
  if (application.status === "pending") {
    const tools = element("div", "slraf-tools-row");
    const check = Button({ id: `slraf_application_check_button_${id}`, label: "Periksa", variant: "netral", onClick: () => openApplicationModal(application) });
    check.classList.add("slraf-row-btn");
    check.prepend(createIcon("eye", { className: "h-4 w-4" }));
    tools.append(check);
    row.append(tools);
  }
  return row;
}

function statusPill(status) {
  if (status === "approved") {
    return ShowroomPill("Disetujui", "ok");
  }
  if (status === "rejected") {
    return ShowroomPill("Ditolak", "bad");
  }
  return ShowroomPill("Menunggu", "warn");
}

function openApplicationModal(application) {
  const state = controller.state;
  if (!state) {
    return;
  }
  state.modal = {
    application,
    referralCode: application.suggested_referral_code || "",
    rejecting: false,
    reason: "",
    busy: false,
    error: "",
  };
  renderModal();
}

function renderModal() {
  const state = controller.state;
  const modal = state?.modal;
  if (!modal) {
    return;
  }
  const application = modal.application;
  const content = element("section", "slraf-modal slrafapp-modal");
  content.id = "slraf_application_modal_content";

  const identity = element("div", "slraf-id");
  const tags = element("div", "slraf-id-tags");
  tags.append(statusPill(application.status));
  identity.append(
    element("p", "slraf-id-name", application.name || "-"),
    element("p", "slraf-id-sub", [application.phone_number, application.email].filter(Boolean).join(" · ")),
    tags,
  );
  content.append(identity, ktpBlock(application), facts(application));

  const whatsapp = waChatUrl(application.phone_number);
  if (whatsapp) {
    const chat = document.createElement("a");
    chat.id = "slraf_application_chat_button";
    chat.href = whatsapp;
    chat.target = "_blank";
    chat.rel = "noopener noreferrer";
    chat.className = "slrafapp-chat";
    chat.append(createIcon("whatsapp"), document.createTextNode("Chat WA pendaftar"));
    content.append(chat);
  }

  if (application.status === "pending") {
    content.append(decisionBlock(modal));
  }

  openModal(content, {
    key: MODAL_KEY,
    title: application.status === "pending" ? "Periksa Pendaftar" : "Data Pendaftar",
    description: application.status === "pending"
      ? "Periksa data dan foto KTP, lalu setujui atau tolak."
      : "",
    size: "lg",
    footer: null,
    panelId: "slraf_application_modal",
    headerId: "slraf_application_modal_header",
    bodyId: "slraf_application_modal_body",
    closeButtonId: "slraf_application_modal_close_button",
    onClose: () => {
      if (controller.state) {
        controller.state.modal = null;
      }
    },
  });
}

function closeApplicationModal() {
  const modal = appStore.get("ui.modal", null);
  if (modal?.key === MODAL_KEY) {
    closeModal({ notify: false });
  }
  if (controller.state) {
    controller.state.modal = null;
  }
}

function ktpBlock(application) {
  const block = element("figure", "slrafapp-ktp");
  block.id = "slraf_application_ktp";
  if (!application.has_ktp || !application.ktp_url) {
    block.classList.add("is-empty");
    block.append(createIcon("idCard"), element("figcaption", "", application.ktp_deleted_at
      ? `Foto KTP sudah dihapus otomatis (${formatDate(application.ktp_deleted_at)}).`
      : "Foto KTP tidak tersedia."));
    return block;
  }
  const link = document.createElement("a");
  link.href = application.ktp_url;
  link.target = "_blank";
  link.rel = "noopener";
  link.id = "slraf_application_ktp_link";
  link.title = "Buka foto KTP ukuran penuh";
  const image = document.createElement("img");
  image.src = application.ktp_url;
  image.alt = `Foto KTP ${application.name || "pendaftar"}`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    block.classList.add("is-empty");
    block.replaceChildren(createIcon("idCard"), element("figcaption", "", "Foto KTP belum bisa dimuat."));
  });
  link.append(image);
  block.append(link, element("figcaption", "", "Ketuk foto untuk membuka ukuran penuh."));
  return block;
}

function facts(application) {
  const listNode = element("dl", "slrs-rows");
  listNode.id = "slraf_application_facts";
  [
    ["name", "Nama lengkap", application.name],
    ["phone", "Nomor WA", application.phone_number],
    ["email", "Email", application.email],
    ["address", "Alamat", application.address],
    // Rekening komisi dari Daftar Marketing (tugas 085); pendaftaran lama tanpa rekening.
    ["bank", "Rekening komisi", bankAccountLine(application, appStore.get("snapshot.seller.masterBank.data", null)?.data?.banks ?? [])],
    ["created_at", "Mendaftar", application.created_at ? formatDate(application.created_at) : ""],
    ...(application.status !== "pending" ? [["decided_at", application.status === "approved" ? "Disetujui" : "Ditolak", application.decided_at ? formatDate(application.decided_at) : ""]] : []),
    ...(application.status === "rejected" ? [["reason", "Alasan", application.rejection_reason || "Tanpa alasan"]] : []),
  ].forEach(([key, label, value]) => {
    const item = element("div", "slrs-row");
    item.id = `slraf_application_fact_${key}`;
    item.append(element("dt", "slrs-label", label), element("dd", value ? "slrs-value" : "slrs-value is-empty", value || "-"));
    listNode.append(item);
  });
  return listNode;
}

function decisionBlock(modal) {
  const block = element("div", "slrafapp-decide");
  block.id = "slraf_application_decision";
  const showroomSlug = controller.state?.showroomSlug ?? "";

  if (modal.error) {
    block.append(message("slraf_application_decision_error", "error", modal.error));
  }

  if (modal.rejecting) {
    const field = document.createElement("label");
    field.className = "slraf-field";
    field.append(document.createTextNode("Alasan penolakan (boleh dikosongkan)"));
    const textarea = document.createElement("textarea");
    textarea.id = "slraf_application_reason_input";
    textarea.className = "slraf-input slrafapp-textarea";
    textarea.rows = 3;
    textarea.maxLength = 255;
    textarea.placeholder = "Contoh: Domisili terlalu jauh dari showroom.";
    textarea.value = modal.reason;
    textarea.addEventListener("input", () => {
      modal.reason = textarea.value;
    });
    field.append(textarea, element("span", "slraf-field-note", "Alasan ini dikirim ke email pendaftar."));

    const actions = element("div", "slrafapp-decide-actions");
    const back = Button({ id: "slraf_application_reject_cancel_button", label: "Kembali", variant: "ghost", disabled: modal.busy, onClick: () => {
      modal.rejecting = false;
      modal.error = "";
      renderModal();
    } });
    back.classList.add("slrs-btn-quiet");
    const send = Button({ id: "slraf_application_reject_confirm_button", label: modal.busy ? "Memproses..." : "Tolak pendaftaran", variant: "tidak", disabled: modal.busy, onClick: () => decide("reject") });
    send.classList.add("slraf-main-btn");
    actions.append(back, send);
    block.append(field, actions);
    return block;
  }

  const field = document.createElement("label");
  field.className = "slraf-field";
  field.append(document.createTextNode("URL marketing"));
  const input = document.createElement("input");
  input.id = "slraf_application_referral_input";
  input.className = "slraf-input is-mono";
  input.value = modal.referralCode;
  input.maxLength = 50;
  input.autocomplete = "off";
  input.spellcheck = false;
  const preview = element("span", "slraf-field-note");
  const paintPreview = () => {
    const code = sellerAffiliateService.normalizeSlug(input.value);
    const url = code ? sellerAffiliateService.landingUrl(code, showroomSlug) : "";
    preview.textContent = url ? `Link Marketing-nya: ${url.replace(/^https?:\/\//, "")}` : "Isi URL marketing: huruf, angka, garis bawah, atau tanda hubung.";
  };
  // Sama dengan form Tambah Marketing: kolom langsung menampilkan URL yang
  // akan disimpan (huruf kecil, spasi jadi garis bawah, simbol dibuang).
  input.addEventListener("input", () => {
    const raw = input.value;
    const cleaned = sellerAffiliateService.typingSlug(raw);
    if (cleaned !== raw) {
      const caret = input.selectionStart ?? raw.length;
      const caretAfter = sellerAffiliateService.typingSlug(raw.slice(0, caret)).length;
      input.value = cleaned;
      input.setSelectionRange?.(caretAfter, caretAfter);
    }
    modal.referralCode = input.value;
    paintPreview();
  });
  paintPreview();
  field.append(input, preview);

  const actions = element("div", "slrafapp-decide-actions");
  const reject = Button({ id: "slraf_application_reject_button", label: "Tolak", variant: "tidak", disabled: modal.busy, onClick: () => {
    modal.rejecting = true;
    modal.error = "";
    renderModal();
  } });
  reject.classList.add("slraf-main-btn");
  reject.prepend(createIcon("circleXmark", { className: "h-4 w-4" }));
  const approve = Button({ id: "slraf_application_approve_button", label: modal.busy ? "Memproses..." : "Setujui", variant: "ya", disabled: modal.busy, onClick: () => decide("approve") });
  approve.classList.add("slraf-main-btn");
  if (!modal.busy) {
    approve.prepend(createIcon("circleCheck", { className: "h-4 w-4" }));
  }
  actions.append(reject, approve);

  block.append(field, element("p", "slrafapp-note", "Setujui = akun Marketing langsung aktif dan pendaftar menerima email cara masuk. Komisinya mengikuti aturan komisi showroom Anda."), actions);
  return block;
}

async function decide(kind) {
  const state = controller.state;
  const modal = state?.modal;
  if (!modal || modal.busy) {
    return;
  }
  const application = modal.application;
  const code = sellerAffiliateService.normalizeSlug(modal.referralCode);
  if (kind === "approve" && !code) {
    modal.error = "Isi URL marketing dulu.";
    renderModal();
    return;
  }

  modal.busy = true;
  modal.error = "";
  renderModal();
  try {
    if (kind === "approve") {
      const result = await affiliateApplicationService.approve(application.id, code);
      if (result?.affiliate && typeof controller.onApproved === "function") {
        controller.onApproved(result.affiliate);
      }
      showToast("Pendaftar disetujui. Akun Marketing sudah aktif.", { type: "success" });
    } else {
      await affiliateApplicationService.reject(application.id, modal.reason.trim());
      showToast("Pendaftaran ditolak. Pendaftar menerima email pemberitahuan.", { type: "success" });
    }
    closeApplicationModal();
    load({ fresh: true });
  } catch (error) {
    if (controller.state?.modal !== modal) {
      return;
    }
    modal.busy = false;
    modal.error = apiErrorMessage(error, kind === "approve" ? "Pendaftar gagal disetujui." : "Pendaftaran gagal ditolak.");
    renderModal();
  }
}

async function copyText(text, success) {
  if (!text) {
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast(success, { type: "success" });
  } catch (error) {
    showToast("Browser ini tidak bisa menyalin link secara otomatis.", { type: "error" });
  }
}

function shareToWhatsApp(url) {
  if (!url) {
    return;
  }
  const text = `Ingin jadi Marketing showroom kami? Daftar lewat link ini: ${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
}

/** Nomor WA pendaftar dalam bentuk wa.me (08xx -> 628xx). */
function waChatUrl(phone) {
  let digits = String(phone ?? "").replace(/\D+/g, "");
  if (!digits) {
    return "";
  }
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  return `https://wa.me/${digits}`;
}

function initials(name) {
  return String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function message(id, tone, text) {
  const node = element("p", `slraf-msg is-${tone}`, text);
  node.id = id;
  node.setAttribute("role", tone === "error" ? "alert" : "status");
  return node;
}

function element(tag, className = "", text = null) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== null) {
    node.textContent = text;
  }
  return node;
}

function ensureApplicationStyle() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrafapp-link { display: grid; gap: 0.75rem; padding: 0.875rem 1rem; border: 1px solid var(--slrs-line, #e2e8f0); border-radius: 0.875rem; background: var(--slrs-soft, #f8fafc); min-width: 0; }
    .slrafapp-link-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.625rem; }
    .slrafapp-link-title { font-size: 0.8125rem; font-weight: 700; color: var(--slrs-ink, #0f172a); }
    .slrafapp-link-url { display: flex; align-items: center; gap: 0.5rem; min-width: 0; padding: 0.625rem 0.75rem; border-radius: 0.625rem; background: #ffffff; border: 1px dashed var(--slrs-line, #cbd5e1); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.75rem; color: var(--slrs-ink, #0f172a); }
    .slrafapp-link-url > span { min-width: 0; overflow-wrap: anywhere; }
    .slrafapp-link-url > i { flex: none; color: var(--slrs-muted, #64748b); }
    .slrafapp-link-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .slrafapp-note { font-size: 0.75rem; line-height: 1.5; color: var(--slrs-muted, #64748b); }

    .slrafapp-row-when { display: flex; align-items: center; gap: 0.375rem; font-size: 0.75rem; color: var(--slrs-muted, #64748b); }
    .slrafapp-row-when > i { font-size: 0.6875rem; }
    .slrafapp-modal { display: grid; gap: 1rem; }
    .slrafapp-ktp { display: grid; gap: 0.375rem; margin: 0; }
    .slrafapp-ktp a { display: block; border-radius: 0.75rem; overflow: hidden; border: 1px solid var(--slrs-line, #e2e8f0); background: #f1f5f9; }
    .slrafapp-ktp img { display: block; width: 100%; max-height: 18rem; object-fit: contain; }
    .slrafapp-ktp figcaption { font-size: 0.75rem; color: var(--slrs-muted, #64748b); }
    .slrafapp-ktp.is-empty { grid-auto-flow: column; justify-content: start; align-items: center; gap: 0.5rem; padding: 0.875rem 1rem; border-radius: 0.75rem; background: #f1f5f9; color: var(--slrs-muted, #64748b); }
    .slrafapp-chat { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.75rem; padding: 0 1rem; border-radius: 0.75rem; background: #e8f8ee; color: #0f6b35; font-size: 0.875rem; font-weight: 700; text-decoration: none; }
    .slrafapp-chat:hover { background: #d6f2e1; }
    .slrafapp-decide { display: grid; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--slrs-line, #e2e8f0); }
    .slrafapp-decide-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.625rem; }
    .slrafapp-textarea { min-height: 5rem; resize: vertical; padding-top: 0.625rem; padding-bottom: 0.625rem; }
  `;
  document.head.append(style);
}
