import { Card } from "../../../ui/composites/card.js";
import { Button } from "../../../ui/primitives/button.js";
import { Badge } from "../../../ui/primitives/badge.js";
import { formatDate } from "../../../utils/formatDate.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { SellerCommissionRuleStatusBadge } from "./sellerCommissionRuleStatusBadge.js";
import { sellerAffiliateCommissionService } from "../services/sellerAffiliateCommissionService.js";
import { SellerCommissionValueField } from "./sellerCommissionValueField.js";

export function SellerCommissionGlobalForm({
  rule = null,
  saving = false,
  error = "",
  pending = null,
  onSubmit = null,
} = {}) {
  const saved = rule ?? sellerAffiliateCommissionService.emptyGlobalRule();
  // Isian terakhir yang dikirim tetap tampil selama menyimpan dan setelah
  // gagal, jadi pengguna tidak perlu mengetik ulang.
  const draft = pending ? { ...saved, ...pending } : saved;
  const card = Card();
  card.classList.add("grid", "gap-4", "rounded-[1.75rem]", "bg-[var(--pb-surface-card)]", "p-5", "shadow-[var(--pb-shadow-card)]", "md:p-6");

  const header = document.createElement("div");
  header.className = "grid gap-2 rounded-[1.5rem] border border-[color-mix(in_srgb,var(--pb-brand-secondary)_20%,white)] bg-[linear-gradient(115deg,color-mix(in_srgb,var(--pb-brand-secondary)_12%,white),color-mix(in_srgb,var(--pb-brand-accent)_16%,white))] p-4 sm:p-5";
  header.append(
    textBlock("w-fit rounded-full border border-[color-mix(in_srgb,var(--pb-brand-secondary)_20%,white)] bg-white/80 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[var(--pb-brand-secondary)]", "Aturan komisi umum"),
    textBlock("text-lg font-black text-[var(--pb-text)]", "Atur komisi dasar seluruh mobil showroom"),
    textBlock(`text-xs ${tw.text.muted}`, sellerAffiliateCommissionService.priorityCopy()),
  );

  const meta = document.createElement("div");
  meta.className = "flex flex-wrap items-center gap-2";
  meta.append(
    SellerCommissionRuleStatusBadge(saved.status ?? "inactive"),
    Badge(sellerAffiliateCommissionService.typeMeta(saved.commission_type)),
  );
  if (saved.created_at) {
    meta.append(textBlock("text-[10px] font-medium text-gray-500", `Dibuat ${formatDate(saved.created_at)}`));
  }
  header.append(meta);
  card.append(header);

  if (error) {
    const errorNode = document.createElement("div");
    errorNode.className = "rounded-lg border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-4 py-3 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    errorNode.textContent = error;
    card.append(errorNode);
  }

  const form = document.createElement("form");
  form.className = "grid gap-4";

  const typeField = document.createElement("label");
  typeField.className = tw.form.label;
  typeField.append(document.createTextNode("Tipe komisi"));
  const typeSelect = document.createElement("select");
  typeSelect.id = "slrafc_global_commission_type_input";
  typeSelect.name = "commission_type";
  typeSelect.className = tw.form.control;
  [
    { value: "percent", label: "Persentase" },
    { value: "flat", label: "Nominal tetap" },
  ].forEach((option) => {
    const node = document.createElement("option");
    node.value = option.value;
    node.textContent = option.label;
    node.selected = (draft.commission_type ?? "percent") === option.value;
    typeSelect.append(node);
  });
  typeField.append(typeSelect);

  const valueControl = SellerCommissionValueField({
    id: "slrafc_global_commission_value_input",
    errorId: "slrafc_global_commission_value_error",
    value: draft.commission_value ?? 0,
    placeholder: "Contoh: 5 atau 500000",
  });
  const valueField = valueControl.field;

  const valueHint = textBlock(`text-xs ${tw.text.muted}`, draft.commission_type === "percent"
    ? "Gunakan angka 0 sampai 100 untuk persen komisi."
    : "Gunakan nominal rupiah tetap yang berlaku untuk seluruh mobil showroom.");

  typeSelect.addEventListener("change", () => {
    valueHint.textContent = typeSelect.value === "percent"
      ? "Gunakan angka 0 sampai 100 untuk persen komisi."
      : "Gunakan nominal rupiah tetap yang berlaku untuk seluruh mobil showroom.";
  });

  const statusField = document.createElement("label");
  statusField.className = tw.form.label;
  statusField.append(document.createTextNode("Status aturan umum"));
  const statusSelect = document.createElement("select");
  statusSelect.id = "slrafc_global_status_input";
  statusSelect.name = "status";
  statusSelect.className = tw.form.control;
  [
    { value: "active", label: "Aktif" },
    { value: "inactive", label: "Nonaktif" },
  ].forEach((option) => {
    const node = document.createElement("option");
    node.value = option.value;
    node.textContent = option.label;
    node.selected = (draft.status ?? "active") === option.value;
    statusSelect.append(node);
  });
  statusField.append(statusSelect);

  form.append(typeField, valueField, valueHint, statusField);

  const actions = document.createElement("div");
  actions.className = "flex flex-col gap-2 sm:flex-row";
  const submitButton = Button({
    label: saving ? "Menyimpan..." : "Simpan aturan umum",
    disabled: saving,
    designHook: "shared.button.primary",
    onClick: () => form.requestSubmit(),
  });
  submitButton.id = "slrafc_global_submit_button";
  actions.append(submitButton);
  form.append(actions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const commissionValue = valueControl.read();
    if (commissionValue === null) {
      return;
    }
    const formData = new FormData(form);
    onSubmit?.({
      commission_type: String(formData.get("commission_type") ?? "percent"),
      commission_value: commissionValue,
      status: String(formData.get("status") ?? "active"),
    });
  });

  card.append(form);
  return card;
}

function textBlock(className, text) {
  const node = document.createElement("p");
  node.className = className;
  node.textContent = text;
  return node;
}
