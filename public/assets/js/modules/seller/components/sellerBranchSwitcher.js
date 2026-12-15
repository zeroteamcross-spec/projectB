import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { ShowroomPill, ShowroomSectionCard } from "./sellerShowroomView.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { activeShowroom } from "../state/activeShowroom.js";

/**
 * Widget mandiri (pola sama dengan SubscriptionMidtransPanel) -- dipasang di
 * halaman Showroom seller. Sengaja RENDER KOSONG kalau seller cuma punya satu
 * cabang, supaya mayoritas seller (semua yang belum punya paket multi-cabang)
 * sama sekali tidak melihat UI ini berubah.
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

    if (!loaded || branches.length <= 1) {
      return;
    }

    const activeId = activeShowroom.id() ?? branches[0].id;

    const { card: frame, body: card } = ShowroomSectionCard({
      id: "slrbrn_switcher_card",
      icon: "sitemap",
      title: "Cabang Showroom",
      note: "Pilih cabang yang ingin Anda kelola.",
      aside: ShowroomPill(`${branches.length} cabang`),
    });

    const grid = document.createElement("div");
    grid.id = "slrbrn_branch_list";
    grid.className = "slrs-branches";
    grid.append(...branches.map((branch) => branchCard(branch, activeId)));
    card.append(grid);

    const addButton = Button({
      label: "Tambah Cabang",
      variant: "secondary",
      disabled: true,
      onClick: () => {},
    });
    addButton.id = "slrbrn_add_branch_button";
    addButton.prepend(createIcon("plus", { className: "h-4 w-4" }));
    const addRow = document.createElement("div");
    addRow.className = "slrs-branch-add";
    addRow.append(
      addButton,
      textNode("p", "slrs-hint", "Upgrade ke paket yang mendukung multi-cabang untuk menambah cabang baru."),
    );
    card.append(addRow);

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

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
