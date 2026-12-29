import { Button } from "../../../ui/primitives/button.js";
import { ShowroomPill } from "./sellerShowroomView.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

/**
 * Isi kartu "Daftar pelanggan". Presentasional: data dan aksi datang dari
 * halaman (pages/customersPage.js). Gaya: sellerCustomersStyle.js.
 *
 * Satu baris per pelanggan, dipakai untuk HP dan layar lebar (lihat catatan
 * di sellerCustomersStyle.js), jadi tiap pelanggan hanya punya satu tombol
 * Chat WhatsApp.
 */
export function SellerCustomersList({
  contacts = [],
  totalItems = 0,
  sourceTotal = 0,
  loading = false,
  loadFailed = false,
  page = 1,
  perPage = 10,
  onPageChange = null,
  onPerPageChange = null,
  onChat = null,
} = {}) {
  const shell = el("div", "slrcust_customers_table", "slrcust-list");

  if (loadFailed) {
    shell.append(emptyBlock({
      id: "slrcust_load_failed_section",
      icon: "triangleWarning",
      title: "Data pelanggan gagal dimuat",
      text: "Koneksi atau server sedang bermasalah. Data Anda tetap aman, silakan coba lagi.",
      // Sama seperti PageLoadFailed: muat ulang halaman (sekaligus ke login
      // bila sesinya ternyata sudah habis).
      action: Button({ id: "slrcust_retry_button", label: "Coba lagi", onClick: () => window.location.reload() }),
    }));
    return shell;
  }

  if (loading) {
    // Teks "Memuat data pelanggan..." ada di catatan kartu (halaman).
    shell.setAttribute("aria-busy", "true");
    for (let index = 0; index < 3; index += 1) {
      shell.append(skeletonRow());
    }
    return shell;
  }

  if (!contacts.length) {
    shell.append(sourceTotal
      ? emptyBlock({
        id: "slrcust_empty_section",
        icon: "search",
        title: "Pelanggan tidak ditemukan",
        text: "Coba kata kunci lain, misalnya sebagian nama atau nomor WhatsApp.",
      })
      : emptyBlock({
        id: "slrcust_empty_section",
        icon: "addressBook",
        title: "Belum ada data pelanggan",
        text: "Data muncul saat pengunjung katalog mengisi nama dan nomor WhatsApp di tombol Pesan.",
      }));
    return shell;
  }

  const head = el("div", "slrcust_list_head", "slrcust-head");
  head.setAttribute("aria-hidden", "true");
  ["Pelanggan", "Chat ke", "Jumlah chat", "Terakhir chat", ""].forEach((label) => head.append(text("span", "", label)));

  const list = el("ul", "slrcust_customers_list", "slrcust-list-body");
  list.setAttribute("aria-label", "Daftar pelanggan");
  contacts.forEach((contact) => list.append(customerRow(contact, onChat)));

  shell.append(head, list);

  if (totalItems > perPage) {
    shell.append(pager({ page, perPage, totalItems, onPageChange, onPerPageChange }));
  }
  return shell;
}

function customerRow(contact, onChat) {
  const id = contact?.id ?? "unknown";
  const name = String(contact?.customer_name ?? "").trim();
  const row = el("li", `slrcust_customer_row_${id}_section`, "slrcust-row");

  const who = el("div", `slrcust_customer_${id}_section`, "slrcust-who");
  const avatar = text("span", "slrcust-avatar", initials(name));
  avatar.setAttribute("aria-hidden", "true");
  if (!avatar.textContent) {
    avatar.append(createIcon("user"));
  }
  const copy = el("div", "", "slrcust-who-copy");
  copy.append(
    text("p", "slrcust-name", name || "Tanpa nama"),
    text("p", "slrcust-phone", sellerCustomerService.displayPhone(contact?.customer_phone)),
  );
  who.append(avatar, copy);

  const meta = el("div", "", "slrcust-meta");

  const target = el("div", `slrcust_target_${id}_section`, "slrcust-target");
  target.append(
    text("span", "slrcust-target-key", "Chat ke"),
    ShowroomPill(sellerCustomerService.targetLabel(contact), contact?.affiliate && contact.affiliate.is_chat_target !== false ? "info" : "muted"),
    text("span", "slrcust-target-num slrcust-num", sellerCustomerService.displayPhone(contact?.whatsapp_target)),
  );
  const referrer = sellerCustomerService.referrerLabel(contact);
  const via = referrer ? el("div", `slrcust_via_${id}_section`, "slrcust-target slrcust-via") : null;
  via?.append(text("span", "slrcust-target-key", "Dari"), ShowroomPill(referrer, "info"));
  // Satu sel untuk "Chat ke" dan "Dari": di layar lebar keduanya bertumpuk di kolom Chat ke.
  const targets = el("div", "", "slrcust-targets");
  targets.append(...[target, via].filter(Boolean));

  const count = el("p", "", "slrcust-count");
  const countValue = text("span", "slrcust-num", countText(contact));
  const unit = text("span", "slrcust-count-unit", " chat");
  unit.setAttribute("aria-hidden", "true");
  countValue.prepend(srText("Jumlah chat: "));
  countValue.append(unit);
  count.append(metaIcon("message"), countValue);

  const time = el("div", `slrcust_time_${id}_section`, "slrcust-time");
  const last = text("p", "slrcust-num", sellerCustomerService.formatDateTime(contact?.last_contacted_at));
  last.prepend(srText("Terakhir chat: "));
  time.append(
    metaIcon("clock"),
    last,
    text("p", "slrcust-first slrcust-num", `Pertama: ${sellerCustomerService.formatDateTime(contact?.first_contacted_at)}`),
  );

  meta.append(targets, count, time);

  const action = el("div", "", "slrcust-act");
  action.append(chatButton(contact, name, onChat));

  row.append(who, action, meta);
  return row;
}

/**
 * Aksi yang sama seperti sebelumnya (membuka wa.me nomor pelanggan lewat
 * halaman), hanya tampilannya garis tipis supaya kartu tidak penuh tombol
 * biru. Di HP labelnya disembunyikan dan tinggal ikon WhatsApp.
 */
function chatButton(contact, name, onChat) {
  const button = Button({
    id: `slrcust_chat_button_${contact?.id ?? "unknown"}`,
    label: "Chat WhatsApp",
    variant: "ghost",
    onClick: () => onChat?.(contact),
  });
  button.classList.add("slrs-btn-quiet", "slrcust-chat");
  button.textContent = "";
  button.append(createIcon("whatsapp"), text("span", "slrcust-chat-label", "Chat WhatsApp"));
  if (name) {
    button.setAttribute("aria-label", `Chat WhatsApp ${name}`);
  }
  return button;
}

function pager({ page, perPage, totalItems, onPageChange, onPerPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));
  const nav = el("nav", "slrcust_pagination_section", "slrcust-pager");
  nav.setAttribute("aria-label", "Halaman daftar pelanggan");

  const row = el("div", "", "slrcust-pager-nav");
  const previous = pagerButton({
    id: "slrcust_pagination_previous_button",
    label: "Sebelumnya",
    icon: "arrowLeft",
    disabled: page <= 1,
    onClick: () => onPageChange?.(page - 1),
  });
  const next = pagerButton({
    id: "slrcust_pagination_next_button",
    label: "Berikutnya",
    icon: "arrowRight",
    iconAfter: true,
    disabled: page >= totalPages,
    onClick: () => onPageChange?.(page + 1),
  });

  const pages = el("div", "", "slrcust-pager-pages");
  pageWindow(page, totalPages).forEach((item) => {
    if (item === "gap") {
      const gap = text("span", "slrcust-pager-gap", "…");
      gap.setAttribute("aria-hidden", "true");
      pages.append(gap);
      return;
    }
    const isCurrent = item === page;
    const button = pagerButton({
      id: isCurrent ? `slrcust_pagination_page_current_${item}` : `slrcust_pagination_page_button_${item}`,
      label: String(item),
      onClick: () => {
        if (!isCurrent) {
          onPageChange?.(item);
        }
      },
    });
    button.classList.add("slrcust-page-btn");
    button.setAttribute("aria-label", `Halaman ${item}`);
    if (isCurrent) {
      button.setAttribute("aria-current", "page");
    }
    pages.append(button);
  });

  const status = text("p", "slrcust-pager-status", `Halaman ${page} dari ${totalPages}`);
  row.append(previous, pages, status, next);

  const tools = el("div", "", "slrcust-pager-tools");
  const from = ((page - 1) * perPage) + 1;
  const to = Math.min(page * perPage, totalItems);
  const range = text("p", "slrcust-num", `${number(from)}–${number(to)} dari ${number(totalItems)} pelanggan`);

  const sizeField = text("label", "slrcust-pager-field", "Per halaman");
  const size = document.createElement("select");
  size.id = "slrcust_pagination_per_page_select";
  PAGE_SIZE_OPTIONS.forEach((option) => {
    const item = document.createElement("option");
    item.value = String(option);
    item.textContent = String(option);
    item.selected = option === Number(perPage);
    size.append(item);
  });
  size.addEventListener("change", () => onPerPageChange?.(Number(size.value)));
  sizeField.append(size);

  const jump = el("div", "", "slrcust-pager-jump");
  const jumpField = text("label", "slrcust-pager-field", "Ke halaman");
  const jumpInput = document.createElement("input");
  jumpInput.id = "slrcust_pagination_jump_input";
  jumpInput.type = "number";
  jumpInput.inputMode = "numeric";
  jumpInput.min = "1";
  jumpInput.max = String(totalPages);
  jumpInput.value = String(page);
  jumpField.append(jumpInput);
  const goToPage = () => onPageChange?.(clampPage(Number(jumpInput.value), totalPages));
  jumpInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      goToPage();
    }
  });
  const jumpButton = pagerButton({ id: "slrcust_pagination_jump_button", label: "Buka", onClick: goToPage });
  jump.append(jumpField, jumpButton);

  tools.append(range, sizeField, jump);
  nav.append(row, tools);
  return nav;
}

function pagerButton({ id, label, icon = "", iconAfter = false, disabled = false, onClick }) {
  const button = Button({ id, label, variant: "ghost", disabled, onClick });
  button.classList.add("slrs-btn-quiet", "slrcust-pager-btn");
  if (icon) {
    button.classList.add("has-icon");
    button.textContent = "";
    const glyph = createIcon(icon);
    const labelNode = text("span", "slrcust-pager-label", label);
    button.append(...(iconAfter ? [labelNode, glyph] : [glyph, labelNode]));
  }
  return button;
}

/** Nomor halaman yang ditampilkan: semua bila sedikit, selain itu ujung dan sekitar halaman aktif. */
function pageWindow(page, totalPages) {
  if (totalPages <= 8) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const keep = new Set([1, 2, totalPages - 1, totalPages, page - 1, page, page + 1]);
  const items = [];
  for (let item = 1; item <= totalPages; item += 1) {
    if (keep.has(item)) {
      items.push(item);
    } else if (items[items.length - 1] !== "gap") {
      items.push("gap");
    }
  }
  return items;
}

function clampPage(value, totalPages) {
  if (!Number.isFinite(value)) {
    return 1;
  }
  return Math.max(1, Math.min(totalPages, Math.trunc(value)));
}

function emptyBlock({ id, icon, title, text: message, action = null }) {
  const section = el("div", id, "slrcust-empty");
  const tile = el("span", "", "slrcust-empty-icon");
  tile.append(createIcon(icon));
  section.append(tile, text("p", "slrcust-empty-title", title), text("p", "slrcust-empty-text", message));
  if (action) {
    section.append(action);
  }
  return section;
}

function skeletonRow() {
  const row = el("div", "", "slrcust-skel");
  row.setAttribute("aria-hidden", "true");
  const lines = el("div", "", "slrcust-skel-lines");
  lines.append(el("span", "", "slrcust-skel-line"), el("span", "", "slrcust-skel-line"));
  row.append(el("span", "", "slrcust-skel-dot"), lines);
  return row;
}

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

function countText(contact) {
  return `${number(Number(contact?.contact_count ?? 0))} kali`;
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

/** Ikon kecil di baris HP. Dibungkus span karena createIcon memberi display inline. */
function metaIcon(name) {
  const wrap = el("span", "", "slrcust-meta-icon");
  wrap.setAttribute("aria-hidden", "true");
  wrap.append(createIcon(name));
  return wrap;
}

function srText(value) {
  return text("span", "slrcust-sr", value);
}

function el(tagName, id, className) {
  const node = document.createElement(tagName);
  if (id) {
    node.id = id;
  }
  if (className) {
    node.className = className;
  }
  return node;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}
