import { roleLabel } from "../../../core/roleLabels.js";
import { Button } from "../../../ui/primitives/button.js";
import { formatDate } from "../../../utils/formatDate.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminApprovalQueueService } from "../services/adminApprovalQueueService.js";
import { ensureApprovalsStyle, initials } from "./adminApprovalsStyle.js";

const PAGE_SIZES = [10, 20, 50, 100];

/**
 * Daftar Approval Queue: satu baris per akun (nama, email, level, tanggal
 * daftar, status) dengan satu tombol "Approve" yang membuka modal
 * pratinjau. Approval-nya sendiri dari tombol "Approve user" di modal itu.
 */
export function AdminApprovalQueueList({
  users = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  sourceTotal = 0,
  selectedUserId = "",
  approvingUserId = null,
  reviewingUserId = null,
  loading = false,
  onReview = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  ensureApprovalsStyle();
  const card = document.createElement("section");
  card.id = "adpv_queue_table_section";
  card.className = "adpv-card";

  const head = document.createElement("header");
  head.className = "adpv-list-head";
  head.append(textNode("h2", "adpv-list-title", "Daftar antrean"));
  if (!loading) {
    const count = textNode("span", "adpv-pill is-count", totalItems === sourceTotal
      ? `${number(totalItems)} akun`
      : `${number(totalItems)} dari ${number(sourceTotal)} akun`);
    count.id = "adpv_queue_count";
    head.append(count);
  }
  card.append(head);

  if (loading) {
    const skeleton = document.createElement("div");
    skeleton.id = "adpv_loading_section";
    skeleton.setAttribute("aria-label", "Memuat antrean approval");
    skeleton.className = "adpv-rows";
    for (let index = 0; index < 4; index += 1) {
      skeleton.append(textNode("div", "adpv-skeleton", ""));
    }
    card.append(skeleton);
    return card;
  }

  if (!users.length) {
    card.append(emptyState(sourceTotal > 0));
    return card;
  }

  const list = document.createElement("ul");
  list.id = "adpv_queue_rows";
  list.className = "adpv-rows";
  users.forEach((user) => list.append(row(user, {
    selected: Number(selectedUserId) === Number(user.id),
    approvingUserId,
    reviewingUserId,
    onReview,
  })));
  card.append(list, pager({ page, perPage, totalItems, onPageChange, onPerPageChange }));
  return card;
}

function row(user, { selected, approvingUserId, reviewingUserId, onReview }) {
  const item = document.createElement("li");
  item.id = `adpv_row_${user.id}`;
  item.className = `adpv-row${selected ? " is-selected" : ""}`;

  const avatar = textNode("span", "adpv-avatar", initials(user));
  avatar.setAttribute("aria-hidden", "true");

  const who = document.createElement("div");
  who.className = "adpv-who";
  who.append(
    textNode("p", "adpv-name", user.name || user.email || `User #${user.id}`),
    textNode("p", "adpv-email", user.email || "Email belum diisi"),
  );
  const meta = document.createElement("p");
  meta.className = "adpv-meta";
  [
    roleLabel(user.role),
    user.showroom?.name ? user.showroom.name : "",
    user.created_at ? `Daftar ${formatDate(user.created_at)}` : "",
  ].filter(Boolean).forEach((text) => meta.append(textNode("span", "", text)));
  who.append(meta);

  const tags = document.createElement("div");
  tags.className = "adpv-tags";
  adminApprovalQueueService.statusTags(user).forEach((tag) => tags.append(textNode("span", `adpv-pill is-${tag.tone}`, tag.label)));

  const action = document.createElement("div");
  action.className = "adpv-row-action";
  const approve = Button({
    label: reviewingUserId === user.id ? "Membuka..." : approvingUserId === user.id ? "Proses..." : "Approve",
    variant: "ya",
    disabled: reviewingUserId !== null || approvingUserId !== null,
    onClick: () => onReview?.(user),
  });
  approve.id = `adpv_approve_button_${user.id}`;
  approve.setAttribute("aria-label", `Approve ${user.name || user.email || `user #${user.id}`}: buka pratinjau`);
  approve.prepend(createIcon("sparkles", { className: "h-4 w-4" }));
  action.append(approve);

  item.append(avatar, who, tags, action);
  return item;
}

function pager({ page, perPage, totalItems, onPageChange, onPerPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));
  const first = totalItems ? (page - 1) * perPage + 1 : 0;
  const last = Math.min(totalItems, page * perPage);

  const wrap = document.createElement("nav");
  wrap.id = "adpv_pagination_section";
  wrap.className = "adpv-pager";
  wrap.setAttribute("aria-label", "Halaman antrean");
  wrap.append(textNode("span", "", `${number(first)}–${number(last)} dari ${number(totalItems)}`));

  const tools = document.createElement("div");
  tools.className = "adpv-pager-tools";

  const size = document.createElement("select");
  size.id = "adpv_rows_per_page_input";
  size.setAttribute("aria-label", "Baris per halaman");
  PAGE_SIZES.forEach((value) => {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = `${value} baris`;
    option.selected = value === Number(perPage);
    size.append(option);
  });
  size.addEventListener("change", () => onPerPageChange?.(Number(size.value)));

  const previous = pageButton("adpv_pagination_previous_button", "Halaman sebelumnya", "is-prev", page <= 1, () => onPageChange?.(page - 1));
  const now = textNode("span", "adpv-page-now", `${page} / ${totalPages}`);
  const next = pageButton("adpv_pagination_next_button", "Halaman berikutnya", "is-next", page >= totalPages, () => onPageChange?.(page + 1));

  tools.append(size, previous, now, next);
  wrap.append(tools);
  return wrap;
}

function pageButton(id, label, className, disabled, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = `adpv-page-btn ${className}`;
  button.disabled = disabled;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.append(createIcon("chevronRight"));
  button.addEventListener("click", onClick);
  return button;
}

function emptyState(filtered) {
  const wrap = document.createElement("div");
  wrap.id = "adpv_queue_empty_section";
  wrap.className = "adpv-empty";
  const icon = textNode("span", "adpv-empty-icon", "");
  icon.append(createIcon(filtered ? "search" : "circleCheck"));
  wrap.append(
    icon,
    textNode("p", "adpv-empty-title", filtered ? "Tidak ada yang cocok" : "Antrean kosong"),
    textNode("p", "adpv-empty-text", filtered
      ? "Tidak ada akun yang cocok dengan saringan ini. Ubah kata kunci atau tekan Reset."
      : "Semua akun baru sudah diproses. Akun yang mendaftar berikutnya akan muncul di sini."),
  );
  return wrap;
}

function number(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text;
  return node;
}
