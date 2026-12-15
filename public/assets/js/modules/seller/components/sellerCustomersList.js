import { Button } from "../../../ui/primitives/button.js";
import { DataTable, DataTablePagination } from "../../../ui/composites/dataTable.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { sellerCustomerService } from "../services/sellerCustomerService.js";

/** Tabel Data Pelanggan. Presentasional: data dan aksi datang dari halaman. */
export function SellerCustomersList({
  contacts = [],
  totalItems = 0,
  sourceTotal = 0,
  loading = false,
  page = 1,
  perPage = 10,
  onPageChange = null,
  onPerPageChange = null,
  onChat = null,
} = {}) {
  const shell = document.createElement("section");
  shell.id = "slrcust_list_section";
  shell.className = "grid min-w-0 gap-4";
  shell.dataset.ds = "seller.customers.list";

  const pagination = totalItems > perPage
    ? DataTablePagination({
      page,
      totalPages: Math.max(1, Math.ceil(totalItems / Math.max(1, perPage))),
      totalItems,
      perPage,
      pageSizeOptions: [10, 20, 50, 100],
      itemLabel: "pelanggan",
      onChange: onPageChange,
      onPerPageChange,
      onJump: onPageChange,
      buttonIds: {
        previous: "slrcust_pagination_previous_button",
        next: "slrcust_pagination_next_button",
        jump: "slrcust_pagination_jump_button",
        page: (targetPage, isCurrent) => isCurrent
          ? `slrcust_pagination_page_current_${targetPage}`
          : `slrcust_pagination_page_button_${targetPage}`,
      },
    })
    : null;

  shell.append(DataTable({
    shellId: "slrcust_customers_table",
    title: "Daftar pelanggan",
    subtitle: sourceTotal === totalItems
      ? `${totalItems.toLocaleString("id-ID")} pelanggan`
      : `${totalItems.toLocaleString("id-ID")} dari ${sourceTotal.toLocaleString("id-ID")} pelanggan cocok dengan pencarian`,
    icon: tableIcon(),
    columns: [
      {
        label: "Pelanggan",
        key: "customer",
        render: (contact) => stacked(
          contact.customer_name,
          sellerCustomerService.displayPhone(contact.customer_phone),
          `slrcust_customer_${contact.id}_section`,
        ),
      },
      {
        label: "Chat ke",
        key: "target",
        render: (contact) => stacked(
          sellerCustomerService.targetLabel(contact),
          sellerCustomerService.displayPhone(contact.whatsapp_target),
          `slrcust_target_${contact.id}_section`,
        ),
      },
      {
        label: "Jumlah chat",
        key: "contact_count",
        render: (contact) => textNode("span", "text-xs font-semibold text-gray-700", countText(contact)),
      },
      {
        label: "Terakhir chat",
        key: "last_contacted_at",
        render: (contact) => stacked(
          sellerCustomerService.formatDateTime(contact.last_contacted_at),
          `Pertama: ${sellerCustomerService.formatDateTime(contact.first_contacted_at)}`,
          `slrcust_time_${contact.id}_section`,
        ),
      },
      {
        label: "Aksi",
        key: "actions",
        cellClassName: "px-4 py-4 align-top",
        render: (contact) => chatButton(contact, onChat, "slrcust_chat_button"),
      },
    ],
    rows: contacts,
    loading,
    emptyTitle: sourceTotal ? "Pelanggan tidak ditemukan" : "Belum ada data pelanggan",
    emptyDescription: sourceTotal
      ? "Coba kata kunci lain, misalnya sebagian nama atau nomor WhatsApp."
      : "Data muncul saat pengunjung katalog mengisi nama dan nomor WhatsApp di tombol Pesan.",
    tableMinWidth: "min-w-[860px]",
    mobileMode: "stack",
    getRowKey: (contact) => contact.id,
    mobileCardId: (contact) => `slrcust_customer_row_${contact.id}_section`,
    mobileCardTitle: (contact) => contact.customer_name,
    mobileCardSubtitle: (contact) => sellerCustomerService.displayPhone(contact.customer_phone),
    mobileCardFields: (contact) => [
      { label: "Chat ke", value: sellerCustomerService.targetLabel(contact) },
      { label: "Jumlah chat", value: countText(contact) },
      { label: "Terakhir chat", value: sellerCustomerService.formatDateTime(contact.last_contacted_at) },
    ],
    // Kartu HP punya tombol sendiri: id dibedakan supaya tetap unik di halaman.
    mobileCardActions: (contact) => chatButton(contact, onChat, "slrcust_card_chat_button"),
    pagination,
  }));

  return shell;
}

function chatButton(contact, onChat, idPrefix) {
  const button = Button({ label: "Chat WhatsApp", variant: "netral", onClick: () => onChat?.(contact) });
  button.id = `${idPrefix}_${contact?.id ?? "unknown"}`;
  button.prepend(createIcon("whatsapp", { className: "h-4 w-4" }));
  return button;
}

function countText(contact) {
  return `${Number(contact?.contact_count ?? 0).toLocaleString("id-ID")} kali`;
}

function stacked(primary, secondary, id) {
  const wrap = document.createElement("section");
  wrap.id = id;
  wrap.className = "grid min-w-0 gap-1";
  wrap.append(
    textNode("p", "break-words text-xs font-black text-gray-950", primary || "-"),
    textNode("p", "break-words text-[10px] font-semibold leading-5 text-gray-500", secondary || "-"),
  );
  return wrap;
}

function tableIcon() {
  const icon = document.createElement("span");
  icon.className = "grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--pb-brand-accent)_28%,white)] text-[var(--pb-brand-secondary)]";
  icon.append(createIcon("addressBook", { className: "h-4 w-4" }));
  return icon;
}

function textNode(tagName, className, text) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text ?? "";
  return node;
}
