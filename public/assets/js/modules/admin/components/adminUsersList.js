import { roleLabel } from "../../../core/roleLabels.js";
import { formatDate } from "../../../utils/formatDate.js";
import { adminUserManagementService } from "../services/adminUserManagementService.js";
import { AdminList, adminAction, adminActions, adminInitials, adminMain, adminPagerFor, adminPill, adminStack, formatCount } from "./adminUi.js";

const TONE = { success: "success", warning: "warning", danger: "danger", info: "info" };

export function AdminUsersList({
  loading = false,
  users = [],
  page = 1,
  perPage = 10,
  totalItems = 0,
  selectedUserId = "",
  activeUserId = null,
  approvingUserId = null,
  onSelect = null,
  onApprove = null,
  onImpersonate = null,
  onPageChange = null,
  onPerPageChange = null,
} = {}) {
  return AdminList({
    id: "adusr_users_table_section",
    title: "Daftar user",
    count: `${formatCount(totalItems)} user`,
    loading,
    rows: users,
    rowId: (user) => `adusr_user_row_${user.id}`,
    rowClassName: (user) => (Number(selectedUserId) === Number(user.id) ? "is-selected" : ""),
    template: `minmax(0, 1.9fr) 7rem 8.5rem minmax(0, 1.3fr) 8.75rem ${users.some((user) => adminUserManagementService.isPendingApproval(user)) || users.some((user) => adminUserManagementService.isImpersonatable(user)) ? "13rem" : "6.5rem"}`,
    columns: [
      {
        label: "User",
        render: (user) => adminMain({
          lead: { initials: adminInitials(user.name || user.email) },
          title: user.name || user.email || `User #${user.id}`,
          subtitle: user.email || "-",
        }),
      },
      { label: "Level user", render: (user) => adminPill(roleLabel(user.role), "info") },
      // Satu label status: "Menunggu approval" lebih penting dari status akun,
      // dan "Disetujui" tidak perlu ditulis di setiap baris.
      { label: "Status", render: (user) => statusPill(userStatusMeta(user)) },
      { label: "Kontak", render: (user) => contactStack(user) },
      { label: "Dibuat", render: (user) => formatDate(user.created_at) },
      {
        label: "Aksi",
        actions: true,
        render: (user) => actionGroup({ user, selected: Number(selectedUserId) === Number(user.id), activeUserId, approvingUserId, onSelect, onApprove, onImpersonate }),
      },
    ],
    emptyTitle: "User tidak ditemukan",
    emptyText: "Coba ubah filter atau kata pencarian.",
    emptyIcon: "users",
    pager: adminPagerFor("adusr", { page, perPage, totalItems, itemLabel: "user", onPageChange, onPerPageChange }),
  });
}

function statusPill(meta) {
  return adminPill(meta.label, TONE[meta.variant] ?? "neutral");
}

function userStatusMeta(user) {
  if (adminUserManagementService.isPendingApproval(user)) {
    return adminUserManagementService.approvalMeta(user);
  }
  return adminUserManagementService.statusMeta(user.account_status);
}

function contactStack(user) {
  const stack = adminStack(user.phone_number || "-", "");
  if (user.showroom?.name) {
    const showroom = document.createElement("span");
    showroom.className = "adu-stack-sub adusr-showroom";
    showroom.textContent = user.showroom.name;
    showroom.title = user.showroom.name;
    stack.append(showroom);
  }
  return stack;
}

function actionGroup({ user, selected, activeUserId, approvingUserId, onSelect, onApprove, onImpersonate }) {
  const buttons = [
    adminAction({
      id: `adusr_detail_button_desktop_${user.id}`,
      label: selected ? "Detail aktif" : "Detail",
      icon: "eye",
      variant: "netral",
      onClick: () => onSelect?.(user),
    }),
  ];

  if (adminUserManagementService.isPendingApproval(user)) {
    buttons.push(adminAction({
      id: `adusr_approve_button_desktop_${user.id}`,
      label: approvingUserId === user.id ? "Proses..." : "Approve",
      icon: "circleCheck",
      variant: "ya",
      disabled: approvingUserId !== null,
      onClick: () => onApprove?.(user),
    }));
  }

  if (adminUserManagementService.isImpersonatable(user)) {
    const impersonate = adminAction({
      id: `adusr_impersonate_button_desktop_${user.id}`,
      label: activeUserId === user.id ? "Masuk..." : `Login sebagai ${adminUserManagementService.impersonationLabel(user)}`,
      icon: "user",
      variant: "netral",
      disabled: activeUserId !== null,
    });
    impersonate.onclick = () => onImpersonate?.(user);
    buttons.push(impersonate);
  }

  return adminActions(buttons);
}
