import { AdminFilterBar } from "./adminUi.js";

export function AdminUsersFilterBar({ filters = {}, onSubmit = null } = {}) {
  return AdminFilterBar({
    id: "adusr_filter_section",
    search: {
      id: "adusr_keyword_input",
      name: "keyword",
      value: filters.keyword ?? "",
      placeholder: "Cari nama, email, atau nomor telepon",
    },
    selects: [
      {
        id: "adusr_role_input",
        name: "role",
        label: "Level user",
        value: filters.role ?? "",
        options: [
          { value: "", label: "Semua level user" },
          { value: "buyer", label: "Buyer" },
          { value: "seller", label: "Showroom" },
          { value: "affiliate_admin", label: "Marketing Admin" },
          { value: "admin", label: "Admin" },
        ],
      },
      {
        id: "adusr_status_input",
        name: "status",
        label: "Status",
        value: filters.status ?? "",
        options: [
          { value: "", label: "Semua status" },
          { value: "pending_approval", label: "Pending approvals" },
          { value: "active", label: "Active" },
          { value: "pending", label: "Pending account" },
          { value: "suspended", label: "Suspended" },
          { value: "approved", label: "Approved" },
        ],
      },
    ],
    applyId: "adusr_apply_filter_button",
    resetId: "adusr_reset_filter_button",
    onApply: (values) => onSubmit?.({ keyword: values.keyword ?? "", role: values.role ?? "", status: values.status ?? "" }),
  });
}
