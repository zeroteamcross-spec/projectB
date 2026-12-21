import { roleLabel } from "../../../core/roleLabels.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { formatDate } from "../../../utils/formatDate.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminApprovalQueueService } from "../services/adminApprovalQueueService.js";
import { accountStatusLabel, ensureApprovalsStyle, initials } from "./adminApprovalsStyle.js";

const SUBSCRIPTION_STATUS = {
  unpaid: { label: "Belum bayar", tone: "" },
  pending_verification: { label: "Menunggu verifikasi", tone: "warning" },
  paid: { label: "Lunas", tone: "success" },
  rejected: { label: "Bukti ditolak", tone: "danger" },
};

/**
 * Isi modal pratinjau Approval Queue: siapa user-nya, data akun, showroom,
 * dan pembayaran paket, lalu keputusan (Approve user). Tombol dan perilaku
 * sama dengan sebelumnya; hanya susunan dan bahasanya yang dirapikan.
 */
export function AdminApprovalDetailPanel({
  user = null,
  isHydrating = false,
  hasRequestedUser = false,
  approvingUserId = null,
  confirmingPaymentUserId = null,
  onApprove = null,
  onConfirmPayment = null,
  onRejectPayment = null,
  onOpenUserManagement = null,
} = {}) {
  ensureApprovalsStyle();
  const panel = document.createElement("section");
  panel.id = "adpv_review_detail_section";
  panel.className = "adpv-modal";

  if (!user) {
    panel.append(EmptyState({
      title: isHydrating
        ? "Memuat data akun"
        : hasRequestedUser
          ? "Data akun tidak tersedia"
          : "Pilih akun dari antrean",
      description: isHydrating
        ? "Data user dan showroom sedang diambil."
        : hasRequestedUser
          ? "Akun ini tidak bisa dimuat lagi. Mungkin sudah keluar dari antrean."
          : "Tekan Approve pada salah satu akun untuk melihat datanya.",
    }));
    return panel;
  }

  const meta = adminApprovalQueueService.approvalMeta(user);
  const approvable = adminApprovalQueueService.isApprovable(user);

  panel.append(identity(user));

  panel.append(section("Akun", "user", [
    ["Telepon", user.phone_number],
    ["Alamat", user.address],
    ["Terdaftar", user.created_at ? formatDate(user.created_at) : ""],
    ["Diperbarui", user.updated_at ? formatDate(user.updated_at) : ""],
  ]));

  if (user.showroom) {
    const showroom = user.showroom;
    const plan = showroom.selected_plan_name
      ? `${showroom.selected_plan_name} · ${formatCurrency(showroom.selected_plan_price || 0)}${showroom.selected_plan_billing_period ? ` ${showroom.selected_plan_billing_period}` : ""}`
      : "Belum memilih paket";
    panel.append(section("Showroom", "showroom", [
      ["Nama", showroom.name],
      ["Alamat", showroom.address],
      ["Telepon", showroom.phone_number],
      ["Paket dipilih", plan],
    ]));
    panel.append(paymentSection(user, { confirmingPaymentUserId, onConfirmPayment, onRejectPayment }));
  }

  const note = textNode("p", `adpv-decide-note${approvable ? "" : " is-done"}`, approvable
    ? meta.description
    : "Approval akun ini sudah diproses. Tidak perlu tindakan approval lagi.");
  note.id = "adpv_review_decide_note";

  const buttons = document.createElement("div");
  buttons.id = "adpv_review_decide_section";
  buttons.className = "adpv-decide-actions";
  if (approvable) {
    const approve = Button({
      label: approvingUserId === user.id ? "Memproses approval..." : "Approve user",
      variant: "ya",
      disabled: approvingUserId !== null,
      onClick: () => onApprove?.(user),
    });
    approve.id = `adpv_modal_approve_button_${user.id}`;
    approve.prepend(createIcon("sparkles", { className: "h-4 w-4" }));
    buttons.append(approve);
  }
  const management = Button({
    label: "Buka di user management",
    variant: "netral",
    onClick: () => onOpenUserManagement?.(user),
  });
  management.id = `adpv_modal_user_management_button_${user.id}`;
  management.prepend(createIcon("user", { className: "h-4 w-4" }));
  buttons.append(management);
  panel.append(note, buttons);

  return panel;
}

function identity(user) {
  const wrap = document.createElement("div");
  wrap.className = "adpv-modal-who";
  const avatar = textNode("span", "adpv-avatar", initials(user));
  avatar.setAttribute("aria-hidden", "true");
  const copy = document.createElement("div");
  copy.className = "adpv-who";
  copy.append(
    textNode("p", "adpv-modal-name", user.name || user.email || `User #${user.id}`),
    textNode("p", "adpv-modal-email", [user.email, `ID ${user.id}`].filter(Boolean).join(" · ")),
  );
  const tags = document.createElement("div");
  tags.className = "adpv-tags";
  tags.append(textNode("span", "adpv-pill", roleLabel(user.role)));
  adminApprovalQueueService.statusTags(user).forEach((tag) => tags.append(textNode("span", `adpv-pill is-${tag.tone}`, tag.label)));
  // Status akun hanya ditulis bila belum terwakili label di atas.
  const accountStatus = String(user.account_status ?? "").toLowerCase();
  if (accountStatus && accountStatus !== "pending") {
    tags.append(textNode("span", `adpv-pill${accountStatus === "active" ? " is-success" : ""}`, accountStatusLabel(accountStatus)));
  }
  wrap.append(avatar, copy, tags);
  return wrap;
}

function section(title, icon, rows) {
  const card = document.createElement("section");
  card.className = "adpv-sec";
  const heading = textNode("h3", "adpv-sec-title", "");
  heading.append(createIcon(icon), document.createTextNode(title));
  const list = document.createElement("dl");
  list.className = "adpv-dl";
  rows.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.append(textNode("dt", "", label), textNode("dd", "", String(value ?? "").trim() || "-"));
    list.append(item);
  });
  card.append(heading, list);
  return card;
}

function paymentSection(user, { confirmingPaymentUserId, onConfirmPayment, onRejectPayment }) {
  const showroom = user.showroom;
  const status = showroom.subscription_payment_status || "unpaid";
  const meta = SUBSCRIPTION_STATUS[status] ?? { label: status, tone: "" };

  const card = document.createElement("section");
  card.id = "adpv_review_payment_section";
  card.className = "adpv-sec";
  const heading = textNode("h3", "adpv-sec-title", "");
  heading.append(createIcon("creditCard"), document.createTextNode("Pembayaran paket"));
  card.append(heading);

  const body = document.createElement("div");
  body.className = "adpv-pay";
  const statusRow = document.createElement("div");
  statusRow.className = "adpv-pay-row";
  statusRow.append(textNode("span", "", "Status"), textNode("span", `adpv-pill${meta.tone ? ` is-${meta.tone}` : ""}`, meta.label));
  body.append(statusRow);

  if (showroom.subscription_proof_path) {
    const proof = document.createElement("a");
    proof.href = showroom.subscription_proof_path;
    proof.target = "_blank";
    proof.rel = "noopener";
    proof.className = "adpv-proof";
    proof.append(createIcon("file"), document.createTextNode("Lihat bukti transfer"));
    body.append(proof);
  }
  if (showroom.subscription_proof_note) {
    body.append(textNode("p", "adpv-pay-note", `Catatan showroom: ${showroom.subscription_proof_note}`));
  }
  if (status === "rejected" && showroom.subscription_rejected_reason) {
    body.append(textNode("p", "adpv-pay-note is-danger", `Alasan ditolak: ${showroom.subscription_rejected_reason}`));
  }

  if (status === "pending_verification") {
    const busy = confirmingPaymentUserId === user.id;
    const actions = document.createElement("div");
    actions.className = "adpv-pay-actions";
    const confirm = Button({
      label: busy ? "Memproses..." : "Konfirmasi pembayaran",
      variant: "ya",
      disabled: busy,
      onClick: () => onConfirmPayment?.(user),
    });
    confirm.id = `adpv_confirm_payment_button_${user.id}`;
    const reject = Button({
      label: "Tolak bukti",
      variant: "tidak",
      disabled: busy,
      onClick: () => onRejectPayment?.(user),
    });
    reject.id = `adpv_reject_payment_button_${user.id}`;
    actions.append(confirm, reject);
    body.append(actions);
  }

  card.append(body);
  return card;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = text ?? "";
  return node;
}
