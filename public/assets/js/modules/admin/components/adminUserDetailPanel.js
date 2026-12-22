import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { roleLabel } from "../../../core/roleLabels.js";
import { formatDate } from "../../../utils/formatDate.js";
import { adminUserManagementService } from "../services/adminUserManagementService.js";
import { adminAction, adminInitials, adminPill, adminPills, ensureAdminUiStyle } from "./adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };

const CUSTOM_DOMAIN_STATUS_LABEL = {
  pending_dns: "Menunggu DNS",
  verified: "DNS Terverifikasi",
  active: "Aktif",
};

/**
 * Isi modal Detail di User Management: identitas, data akun, data
 * showroom, lalu tindakan admin. Tombol: hijau = setujui/aktifkan,
 * merah = nonaktifkan, biru = netral.
 */
export function AdminUserDetailPanel({
  user = null,
  isHydrating = false,
  activeUserId = null,
  approvingUserId = null,
  togglingShowroomId = null,
  onApprove = null,
  onImpersonate = null,
  onDeactivateShowroom = null,
  onActivateShowroom = null,
  activatingCustomDomainId = null,
  onActivateCustomDomain = null,
} = {}) {
  ensureAdminUiStyle();
  const panel = document.createElement("section");
  panel.id = "adusr_detail_section";
  panel.className = "adud";

  if (!user) {
    panel.append(EmptyState({
      title: isHydrating ? "Memuat detail user" : "Pilih user",
      description: "Pilih salah satu user dari daftar untuk melihat detailnya.",
    }));
    return panel;
  }

  panel.append(identity(user), accountFacts(user));
  if (user.showroom) {
    panel.append(showroomFacts(user));
  }
  const actions = actionsBlock({
    user,
    activeUserId,
    approvingUserId,
    togglingShowroomId,
    activatingCustomDomainId,
    onApprove,
    onImpersonate,
    onDeactivateShowroom,
    onActivateShowroom,
    onActivateCustomDomain,
  });
  if (actions) {
    panel.append(actions);
  }
  return panel;
}

function identity(user) {
  const head = document.createElement("div");
  head.className = "adud-head";
  const avatar = text("span", "adud-avatar", adminInitials(user.name || user.email));
  avatar.setAttribute("aria-hidden", "true");
  const copy = document.createElement("div");
  copy.className = "adud-head-copy";
  copy.append(
    text("p", "adud-name", user.name || user.email || `User #${user.id}`),
    text("p", "adud-email", user.email || "-"),
  );
  const pills = [adminPill(roleLabel(user.role), "info"), pill(adminUserManagementService.statusMeta(user.account_status))];
  if (adminUserManagementService.isPendingApproval(user)) {
    pills.push(pill(adminUserManagementService.approvalMeta(user)));
  }
  copy.append(adminPills(pills));
  head.append(avatar, copy);
  return head;
}

function accountFacts(user) {
  return factsBlock("Akun", [
    ["ID user", `#${user.id}`],
    ["Telepon", user.phone_number || "-"],
    ["Dibuat", formatDate(user.created_at)],
    ["Diubah", formatDate(user.updated_at)],
    ["Alamat", user.address || "-", true],
  ]);
}

function showroomFacts(user) {
  const showroom = user.showroom;
  const rows = [
    ["Nama", showroom.name || "-"],
    ["Status", showroom.is_active === false ? "Nonaktif" : "Aktif"],
  ];
  if (showroom.is_active === false && showroom.deactivated_reason) {
    rows.push(["Alasan nonaktif", showroom.deactivated_reason, true]);
  }
  if (showroom.custom_domain) {
    const lockedByPlan = showroom.custom_domain_allowed === false ? ", paket tidak termasuk Domain Custom" : "";
    rows.push(["Domain Custom", `${showroom.custom_domain} (${CUSTOM_DOMAIN_STATUS_LABEL[showroom.custom_domain_status] ?? showroom.custom_domain_status}${lockedByPlan})`, true]);
  }
  // Mitra Carlynk yang membawa showroom ini lewat linknya (hanya untuk admin).
  const partner = showroom.partner;
  if (partner) {
    rows.push([
      "Dibawa oleh Mitra",
      `${partner.full_name} (${partner.referral_code})${partner.status === "inactive" ? ", Mitra nonaktif" : ""}`,
      true,
      `adusr_detail_partner_${user.id}`,
    ]);
  }
  return factsBlock("Showroom", rows);
}

function factsBlock(title, rows) {
  const block = document.createElement("div");
  block.className = "adud-block";
  block.append(text("p", "adud-block-title", title));
  const list = document.createElement("dl");
  list.className = "adud-facts";
  rows.forEach(([label, value, wide, id]) => {
    const row = document.createElement("div");
    row.className = wide ? "adud-fact is-wide" : "adud-fact";
    if (id) row.id = id;
    row.append(text("dt", "", label), text("dd", "", value));
    list.append(row);
  });
  block.append(list);
  return block;
}

function actionsBlock({
  user,
  activeUserId,
  approvingUserId,
  togglingShowroomId,
  activatingCustomDomainId,
  onApprove,
  onImpersonate,
  onDeactivateShowroom,
  onActivateShowroom,
  onActivateCustomDomain,
}) {
  const buttons = [];
  const notes = [];

  if (adminUserManagementService.isPendingApproval(user)) {
    buttons.push(adminAction({
      id: `adusr_modal_approve_button_${user.id}`,
      label: approvingUserId === user.id ? "Memproses..." : "Approve",
      icon: "circleCheck",
      variant: "ya",
      disabled: approvingUserId !== null,
      onClick: () => onApprove?.(user),
    }));
  }

  if (adminUserManagementService.isImpersonatable(user)) {
    const impersonate = adminAction({
      id: `adusr_modal_impersonate_button_${user.id}`,
      label: activeUserId === user.id ? "Memproses..." : `Login sebagai ${adminUserManagementService.impersonationLabel(user)}`,
      icon: "user",
      variant: "netral",
      disabled: activeUserId !== null,
    });
    impersonate.onclick = () => onImpersonate?.(user);
    buttons.push(impersonate);
  }

  if (user.showroom) {
    const isTogglingThis = togglingShowroomId === user.showroom.id;
    const isActive = user.showroom.is_active !== false;
    const toggle = adminAction({
      id: `adusr_modal_${isActive ? "deactivate" : "activate"}_showroom_button_${user.id}`,
      label: isTogglingThis ? "Memproses..." : (isActive ? "Nonaktifkan showroom" : "Aktifkan showroom"),
      icon: isActive ? "circleXmark" : "circleCheck",
      variant: isActive ? "tidak" : "ya",
      disabled: isTogglingThis,
      onClick: () => (isActive ? onDeactivateShowroom?.(user) : onActivateShowroom?.(user)),
    });
    buttons.push(toggle);
  }

  // Paket tanpa Domain Custom: server menolak aktivasinya, jadi tombolnya
  // tidak ditampilkan.
  if (user.showroom?.custom_domain_status === "verified" && user.showroom.custom_domain_allowed !== false) {
    const isActivatingThis = activatingCustomDomainId === user.showroom.id;
    buttons.push(adminAction({
      id: `adusr_modal_activate_custom_domain_button_${user.id}`,
      label: isActivatingThis ? "Memproses..." : "Aktifkan domain",
      icon: "globe",
      variant: "ya",
      disabled: isActivatingThis,
      onClick: () => onActivateCustomDomain?.(user),
    }));
    notes.push("Siapkan nginx & SSL untuk domain ini di server sebelum menekan Aktifkan domain.");
  }

  if (!buttons.length) {
    return null;
  }
  const block = document.createElement("div");
  block.className = "adud-actions";
  notes.forEach((note) => block.append(text("p", "adud-note", note)));
  const row = document.createElement("div");
  row.className = "adud-buttons";
  row.append(...buttons);
  block.append(row);
  return block;
}

function pill(meta) {
  return adminPill(meta.label, TONE[meta.variant] ?? "neutral");
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value;
  return node;
}
