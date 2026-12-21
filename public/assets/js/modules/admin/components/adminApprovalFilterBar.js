import { Button } from "../../../ui/primitives/button.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { ensureApprovalsStyle } from "./adminApprovalsStyle.js";

/**
 * Saringan Approval Queue: cari, level user, status. Diterapkan lewat
 * Terapkan atau Enter, seperti sebelumnya. Di layar lebar satu baris.
 */
export function AdminApprovalFilterBar({ filters = {}, onSubmit = null } = {}) {
  ensureApprovalsStyle();
  const form = document.createElement("form");
  form.id = "adpv_filter_section";
  form.className = "adpv-card adpv-filter";
  form.setAttribute("role", "search");

  const search = document.createElement("label");
  search.className = "adpv-search";
  const searchIcon = createIcon("search");
  const keyword = inputField({
    id: "adpv_keyword_input",
    name: "keyword",
    value: filters.keyword ?? "",
    placeholder: "Cari nama, email, atau showroom",
  });
  keyword.type = "search";
  keyword.setAttribute("aria-label", "Cari nama, email, atau showroom");
  search.append(searchIcon, keyword);

  const role = selectField({
    id: "adpv_role_input",
    name: "role",
    label: "Level user",
    value: filters.role ?? "",
    options: [
      { value: "", label: "Semua level user" },
      { value: "seller", label: "Showroom" },
      { value: "buyer", label: "Buyer" },
      { value: "affiliate_admin", label: "Marketing" },
      { value: "admin", label: "Admin" },
    ],
  });

  const approvalState = selectField({
    id: "adpv_approval_state_input",
    name: "approval_state",
    label: "Status",
    value: filters.approvalState ?? "",
    options: [
      { value: "", label: "Semua status" },
      { value: "pending_approval", label: "Menunggu approval" },
      { value: "pending_account", label: "Akun belum aktif" },
    ],
  });

  const selects = document.createElement("div");
  selects.className = "adpv-selects";
  selects.append(role, approvalState);

  const actions = document.createElement("div");
  actions.className = "adpv-filter-actions";
  const submit = Button({ label: "Terapkan", variant: "ya" });
  submit.id = "adpv_apply_filter_button";
  submit.type = "submit";
  submit.prepend(createIcon("search", { className: "h-4 w-4" }));
  const reset = Button({ label: "Reset", variant: "tidak" });
  reset.id = "adpv_reset_filter_button";
  reset.type = "button";
  reset.addEventListener("click", () => {
    keyword.value = "";
    role.value = "";
    approvalState.value = "";
    onSubmit?.({ keyword: "", role: "", approvalState: "" });
  });
  actions.append(submit, reset);

  form.append(search, selects, actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit?.({
      keyword: keyword.value.trim(),
      role: role.value,
      approvalState: approvalState.value,
    });
  });

  return form;
}

function inputField({ id, name, value = "", placeholder = "" }) {
  const input = document.createElement("input");
  input.id = id;
  input.name = name;
  input.value = value;
  input.placeholder = placeholder;
  input.className = `${tw.form.control} adpv-control`;
  return input;
}

function selectField({ id, name, label, value = "", options = [] }) {
  const select = document.createElement("select");
  select.id = id;
  select.name = name;
  select.className = `${tw.form.control} adpv-control`;
  select.setAttribute("aria-label", label);

  options.forEach((option) => {
    const node = document.createElement("option");
    node.value = option.value;
    node.textContent = option.label;
    node.selected = option.value === value;
    select.append(node);
  });

  return select;
}
