import { Button } from "../../../ui/primitives/button.js";
import { titipkanAksiModal } from "../../../ui/composites/modalHeaderFormActions.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { adminMasterService } from "../services/adminMasterService.js";
import { CAR_BODY_TYPES, normalizeCarBodyType } from "../../../core/carBodyTypes.js";

export function AdminMasterBrandForm({
  brand = null,
  mode = "create",
  onSubmit = null,
  onDelete = null,
  onCancel = null,
} = {}) {
  const draft = cloneBrand(brand);
  const section = document.createElement("section");
  section.id = "admst_brand_form_section";
  section.className = "grid min-w-0 gap-5";
  section.dataset.ds = "admin.master.brand.form";

  const form = document.createElement("form");
  form.id = "admst_brand_form_input_section";
  form.className = "grid min-w-0 gap-5";

  const fields = document.createElement("section");
  fields.id = "admst_brand_fields_section";
  fields.className = "grid gap-4 sm:grid-cols-2";

  const name = inputField({
    id: "admst_brand_name_input",
    label: "Nama Brand",
    value: draft.name,
    placeholder: "Contoh: Toyota",
  });
  const status = selectField({
    id: "admst_brand_status_input",
    label: "Status",
    value: draft.status,
    options: [
      ["active", "Aktif"],
      ["inactive", "Nonaktif"],
    ],
  });
  const description = inputField({
    id: "admst_brand_description_input",
    label: "Deskripsi",
    value: draft.description,
    placeholder: "Catatan singkat brand",
  });
  description.wrap.classList.add("sm:col-span-2");
  fields.append(name.wrap, status.wrap, description.wrap);

  const modelsSection = document.createElement("section");
  modelsSection.id = "admst_models_section";
  modelsSection.className = "grid gap-3 rounded-[1.5rem] border border-[var(--pb-card-border)] bg-white/78 p-4 shadow-sm";

  const modelsHeader = document.createElement("div");
  modelsHeader.className = "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between";
  const copy = document.createElement("div");
  copy.className = "grid gap-1";
  copy.append(
    textNode("p", "text-[10px] font-black uppercase tracking-[0.16em] text-[var(--pb-brand-secondary)]", "Child models"),
    textNode("p", "text-xs text-gray-600", "Model disimpan sebagai array di JSON payload brand."),
  );

  const addModel = Button({ label: "Tambah model", variant: "secondary" });
  addModel.id = "admst_add_model_button";
  addModel.type = "button";
  addModel.prepend(createIcon("sparkles", { className: "h-4 w-4" }));
  // addModel ikut pindah ke header modal bersama aksi lainnya, jadi di sini
  // hanya keterangannya yang tersisa.
  modelsHeader.append(copy);

  const modelRows = document.createElement("section");
  modelRows.id = "admst_model_rows_section";
  modelRows.className = "grid gap-3";

  const renderModels = () => {
    modelRows.replaceChildren();
    if (!draft.models.length) {
      const empty = document.createElement("section");
      empty.id = "admst_models_empty_section";
      empty.className = "rounded-[1.25rem] border border-dashed border-[var(--pb-border)] bg-white/70 px-4 py-5 text-xs font-semibold text-gray-500";
      empty.textContent = "Belum ada model. Tambahkan model agar brand siap dipakai di katalog.";
      modelRows.append(empty);
      return;
    }

    draft.models.forEach((model, index) => {
      modelRows.append(modelRow({ model, index, onRemove: () => {
        syncDraftModels();
        draft.models.splice(index, 1);
        renderModels();
      } }));
    });
  };

  addModel.addEventListener("click", () => {
    // Simpan nilai yang baru saja diketik sebelum render ulang. Tanpa sync ini,
    // menambah model kedua membangun ulang semua row dari draft lama dan
    // membuang nama/status model sebelumnya.
    syncDraftModels();
    draft.models.push(adminMasterService.createEmptyModel());
    renderModels();
  });

  function syncDraftModels() {
    const valuesById = new Map(Array.from(modelRows.querySelectorAll("[data-model-id]")).map((row) => {
      const name = row.querySelector('[id^="admst_model_name_input_"]')?.value ?? "";
      const status = row.querySelector('[id^="admst_model_status_input_"]')?.value ?? "active";
      const bodyType = normalizeCarBodyType(row.querySelector('[id^="admst_model_body_type_input_"]')?.value);
      return [String(row.dataset.modelId ?? ""), { name: name.trim(), slug: slugify(name), status, body_type: bodyType }];
    }));

    draft.models = draft.models.map((model) => ({
      ...model,
      ...(valuesById.get(String(model.id)) ?? {}),
    }));
  }

  modelsSection.append(modelsHeader, modelRows);
  renderModels();

  const actions = document.createElement("section");
  actions.id = "admst_brand_form_actions_section";
  actions.className = "flex w-full min-w-0 flex-wrap items-center justify-end gap-2";

  const cancel = Button({ label: "Batal", variant: "secondary", onClick: () => onCancel?.() });
  cancel.id = "admst_cancel_brand_form_button";
  cancel.type = "button";

  actions.append(addModel);

  if (mode === "edit") {
    const remove = Button({ label: "Hapus brand", variant: "secondary", onClick: () => onDelete?.(draft) });
    remove.id = "admst_delete_brand_form_button";
    remove.type = "button";
    actions.append(remove);
  }

  const submit = Button({ label: mode === "edit" ? "Simpan perubahan" : "Simpan brand", variant: "primary" });
  submit.id = "admst_save_brand_button";
  submit.type = "submit";
  // Tombolnya berada di luar <form> karena tayang di header modal, jadi
  // formnya ditunjuk lewat atribut form, bukan lewat hubungan induk-anak.
  submit.setAttribute("form", form.id);
  submit.prepend(createIcon("sparkles", { className: "h-4 w-4" }));
  actions.append(cancel, submit);

  form.append(fields, modelsSection);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit?.({
      ...draft,
      name: name.input.value.trim(),
      slug: slugify(name.input.value),
      status: status.input.value,
      description: description.input.value.trim(),
      models: readModelRows(modelRows),
    });
  });

  section.append(form);
  return titipkanAksiModal(section, actions);
}

function modelRow({ model, index, onRemove }) {
  const row = document.createElement("section");
  row.id = `admst_model_row_${index}_section`;
  row.className = "grid min-w-0 gap-3 rounded-[1.25rem] border border-[var(--pb-border)] bg-white/82 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(130px,0.4fr)_minmax(130px,0.4fr)]";

  const name = inputField({
    id: `admst_model_name_input_${index}`,
    label: "Nama model",
    value: model.name,
    placeholder: "Avanza",
  });
  const status = selectField({
    id: `admst_model_status_input_${index}`,
    label: "Status",
    value: model.status,
    options: [
      ["active", "Aktif"],
      ["inactive", "Nonaktif"],
    ],
  });
  // Jenis bodi dipakai tombol filter jenis (SUV, MPV, ...) di katalog
  // showroom. Kosong = mobil model ini masuk tombol "Lainnya".
  const bodyType = selectField({
    id: `admst_model_body_type_input_${index}`,
    label: "Jenis mobil",
    value: normalizeCarBodyType(model.body_type),
    options: [
      ["", "Belum diatur"],
      ...CAR_BODY_TYPES.map((type) => [type.value, type.label]),
    ],
  });
  const remove = Button({ label: "Hapus", variant: "secondary", onClick: onRemove });
  remove.id = `admst_remove_model_button_${index}`;
  remove.type = "button";
  remove.classList.add("w-full", "sm:col-span-3", "sm:w-auto", "sm:justify-self-start");

  row.dataset.modelId = model.id;
  row.append(name.wrap, bodyType.wrap, status.wrap, remove);
  return row;
}

function readModelRows(modelRows) {
  return Array.from(modelRows.querySelectorAll("[data-model-id]")).map((row) => {
    const name = row.querySelector('[id^="admst_model_name_input_"]')?.value ?? "";
    const status = row.querySelector('[id^="admst_model_status_input_"]')?.value ?? "active";
    const bodyType = normalizeCarBodyType(row.querySelector('[id^="admst_model_body_type_input_"]')?.value);
    return {
      id: row.dataset.modelId,
      name: name.trim(),
      slug: slugify(name),
      status,
      body_type: bodyType,
    };
  }).filter((model) => model.name);
}

function inputField({ id, label, value = "", placeholder = "" }) {
  const wrap = document.createElement("label");
  wrap.className = "grid min-w-0 gap-1 text-xs font-semibold text-gray-700";
  wrap.textContent = label;
  const input = document.createElement("input");
  input.id = id;
  input.value = value ?? "";
  input.placeholder = placeholder;
  input.className = "min-h-10 w-full min-w-0 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 py-2 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  wrap.append(input);
  return { wrap, input };
}

function selectField({ id, label, value = "", options = [] }) {
  const wrap = document.createElement("label");
  wrap.className = "grid min-w-0 gap-1 text-xs font-semibold text-gray-700";
  wrap.textContent = label;
  const input = document.createElement("select");
  input.id = id;
  input.className = "min-h-10 w-full min-w-0 rounded-[var(--pb-radius-xl)] border border-[var(--pb-form-border)] bg-[var(--pb-form-input-bg)] px-3 py-2 text-xs text-[var(--pb-text)] outline-none transition focus:border-[var(--pb-form-focus)] focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  options.forEach(([optionValue, labelText]) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = labelText;
    option.selected = optionValue === value;
    input.append(option);
  });
  wrap.append(input);
  return { wrap, input };
}

function cloneBrand(brand) {
  return {
    ...adminMasterService.createEmptyBrand(),
    ...(brand ? JSON.parse(JSON.stringify(brand)) : {}),
    models: brand?.models ? JSON.parse(JSON.stringify(brand.models)) : [],
  };
}

function slugify(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}
