import { Button } from "../../../ui/primitives/button.js";
import { Input } from "../../../ui/primitives/input.js";
import { closeModal, openModal } from "../../../ui/primitives/modal.js";
import { ModalHeaderFormActions } from "../../../ui/composites/modalHeaderFormActions.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { appStore } from "../../../state/store.js";
import { ShowroomPill, ShowroomSectionCard } from "./sellerShowroomView.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { activeShowroom } from "../state/activeShowroom.js";

const ADD_MODAL_KEY = "seller-branch-add-modal";
const ADD_FORM_ID = "slrbrn_add_form";

/**
 * Widget mandiri (pola sama dengan SubscriptionMidtransPanel) -- dipasang di
 * halaman Showroom seller. Tampil kalau seller punya lebih dari satu cabang,
 * atau kalau paket cabang pertamanya mendukung multi-cabang (supaya tombol
 * Tambah Cabang bisa ditemukan). Seller lain tidak melihat apa-apa.
 *
 * Tambah Cabang mengikuti syarat server (ShowroomService::createBranch()):
 * hanya pemilik akun, paket cabang pertama mendukung multi-cabang, dan
 * tagihan cabang pertama lunas serta belum jatuh tempo. Syarat yang sama
 * dibaca di sini hanya untuk menentukan tombol aktif atau tidak; server
 * tetap yang memutuskan. Cabang baru hanya meminta nama; sisanya dilengkapi
 * lewat Edit Showroom setelah seller dipindahkan ke cabang itu.
 *
 * Ganti cabang aktif memuat ulang seluruh halaman (window.location.reload())
 * daripada mencoba menyegarkan tiap slot preload satu-satu -- berpindah
 * cabang adalah aksi yang jarang dan disengaja, bukan alur cepat yang perlu
 * dioptimalkan, jadi reload penuh jauh lebih sederhana dan lebih kecil
 * risikonya daripada melacak ulang semua state yang bergantung pada cabang
 * sebelumnya.
 */
export function SellerBranchSwitcher() {
  const root = document.createElement("div");
  root.id = "slrbrn_switcher_section";
  root.className = "grid min-w-0";

  let branches = [];
  let loaded = false;

  showroomsResource.mineList()
    .then((result) => {
      branches = Array.isArray(result) ? result : [];
    })
    .catch(() => {
      branches = [];
    })
    .finally(() => {
      loaded = true;
      render();
    });

  return {
    element: root,
    dispose() {},
  };

  function render() {
    root.replaceChildren();

    if (!loaded || branches.length === 0) {
      return;
    }

    const gate = addBranchGate(branches);
    if (branches.length <= 1 && !gate.planAllows) {
      return;
    }

    const activeId = activeShowroom.id() ?? branches[0].id;

    const { card: frame, body: card } = ShowroomSectionCard({
      id: "slrbrn_switcher_card",
      icon: "sitemap",
      title: "Cabang Showroom",
      note: branches.length > 1
        ? "Pilih cabang yang ingin Anda kelola."
        : "Paket Anda mendukung lebih dari satu cabang.",
      aside: textNode("span", "slrs-count", `${branches.length} cabang`),
    });

    const grid = document.createElement("div");
    grid.id = "slrbrn_branch_list";
    grid.className = "slrs-branches";
    grid.append(...branches.map((branch) => branchCard(branch, activeId)));
    card.append(grid);

    if (gate.isOwner) {
      const addButton = Button({
        label: "Tambah Cabang",
        variant: "secondary",
        disabled: !gate.canAdd,
        onClick: gate.canAdd ? () => openAddBranchModal() : null,
      });
      addButton.id = "slrbrn_add_branch_button";
      addButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
      const addRow = document.createElement("div");
      addRow.className = "slrs-branch-add";
      addRow.append(addButton, textNode("p", "slrs-hint", gate.hint));
      card.append(addRow);
    }

    root.append(frame);
  }

  function branchCard(branch, activeId) {
    const isActive = Number(branch.id) === Number(activeId);

    const card = document.createElement("button");
    card.type = "button";
    card.id = `slrbrn_branch_card_${branch.id}`;
    card.className = isActive ? "slrs-branch is-active" : "slrs-branch";
    if (isActive) {
      card.setAttribute("aria-current", "true");
    }
    card.append(textNode("p", "slrs-branch-name", branch.name || `Showroom #${branch.id}`));
    if (isActive) {
      card.append(ShowroomPill("Sedang dikelola", "ok"));
    } else {
      const go = document.createElement("span");
      go.className = "slrs-branch-go";
      go.append(createIcon("chevronRight"));
      card.append(go);
    }
    card.append(textNode("p", "slrs-branch-slug", branch.slug || "-"));

    card.addEventListener("click", () => {
      if (isActive) {
        return;
      }
      activeShowroom.set(branch.id);
      window.location.reload();
    });

    return card;
  }
}

/**
 * Syarat Tambah Cabang, dibaca dari cabang pertama akun ini -- urutan
 * mineList() sama dengan yang dipakai server saat memeriksa.
 */
function addBranchGate(branches) {
  const first = branches[0] ?? {};
  const isOwner = (appStore.get("auth.role", "") || "") === "seller";
  const planAllows = Boolean(first.selected_plan_allows_multi_branch);
  const paid = first.subscription_payment_status === "paid" && first.subscription_is_due !== true;
  const firstName = first.name || "cabang pertama";

  let hint = "Cabang baru belum punya paket langganan. Setelah dibuat, Anda langsung pindah ke cabang itu untuk melengkapi datanya.";
  if (!planAllows) {
    hint = "Upgrade ke paket yang mendukung multi-cabang untuk menambah cabang baru.";
  } else if (!paid) {
    hint = `Lunasi tagihan ${firstName} dulu sebelum menambah cabang baru.`;
  }

  return { isOwner, planAllows, canAdd: isOwner && planAllows && paid, hint };
}

function openAddBranchModal() {
  const form = document.createElement("form");
  form.id = ADD_FORM_ID;
  form.className = "grid min-w-0 gap-3";
  form.noValidate = true;

  const field = Input({
    id: "slrbrn_add_name_input",
    name: "name",
    label: "Nama cabang",
    placeholder: "Contoh: Nama Showroom Cabang Bekasi",
  });

  const note = textNode(
    "p",
    "text-xs leading-5 text-[var(--pb-text-muted)]",
    "Cabang baru mendapat halaman publik sendiri. Alamat, kontak, rekening, dan logo dilengkapi lewat Edit Showroom setelah cabang dibuat.",
  );

  const errorNode = textNode(
    "p",
    "rounded-xl bg-[color-mix(in_srgb,var(--pb-danger)_10%,white)] px-3 py-2 text-xs font-bold text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]",
    "",
  );
  errorNode.id = "slrbrn_add_error";
  errorNode.hidden = true;

  form.append(field, note, errorNode);

  let saving = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (saving) {
      return;
    }

    const name = String(new FormData(form).get("name") ?? "").trim();
    if (!name) {
      showError("Nama cabang wajib diisi.");
      return;
    }

    saving = true;
    setSubmitting(true);
    showError("");

    try {
      const created = await showroomsResource.createBranch({ name });
      if (!created?.id) {
        throw new Error("Cabang gagal dibuat. Coba lagi.");
      }
      // Pindah ke cabang baru, sama seperti memilih cabang di daftar.
      activeShowroom.set(created.id);
      window.location.reload();
    } catch (error) {
      saving = false;
      setSubmitting(false);
      showError(apiErrorMessage(error, "Cabang gagal dibuat. Coba lagi."));
    }
  });

  openModal(form, {
    key: ADD_MODAL_KEY,
    title: "Tambah Cabang",
    size: "md",
    closeLabel: "Tutup",
    panelId: "slrbrn_add_modal_section",
    bodyId: "slrbrn_add_modal_body_section",
    headerId: "slrbrn_add_modal_header_section",
    footerNode: () => ModalHeaderFormActions({
      formId: ADD_FORM_ID,
      idPrefix: "slrbrn_add_modal",
      submitLabel: "Buat Cabang",
      savingLabel: "Membuat cabang...",
      onCancel: () => closeModal(),
    }),
  });

  queueMicrotask(() => document.getElementById("slrbrn_add_name_input")?.focus());

  function showError(message) {
    errorNode.textContent = message;
    errorNode.hidden = !message;
  }

  function setSubmitting(isSaving) {
    const submit = document.getElementById("slrbrn_add_modal_submit_button");
    const cancel = document.getElementById("slrbrn_add_modal_cancel_button");
    if (submit) {
      submit.disabled = isSaving;
      submit.textContent = isSaving ? "Membuat cabang..." : "Buat Cabang";
    }
    if (cancel) {
      cancel.disabled = isSaving;
    }
  }
}

function apiErrorMessage(error, fallback) {
  const errors = error?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors)[0];
    if (typeof first === "string" && first) {
      return first;
    }
    if (Array.isArray(first) && typeof first[0] === "string") {
      return first[0];
    }
  }
  return error?.message || fallback;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
