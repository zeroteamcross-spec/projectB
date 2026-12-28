import { AdminFilterBar } from "./adminUi.js";

export function AdminTransactionsFilterBar({ filters = {}, showrooms = [], onSubmit = null } = {}) {
  return AdminFilterBar({
    id: "adtr_filter_section",
    search: {
      id: "adtr_keyword_input",
      name: "keyword",
      value: filters.keyword ?? "",
      placeholder: "Cari kode transaksi, buyer, showroom, atau mobil",
    },
    selects: [
      {
        id: "adtr_status_input",
        name: "status",
        label: "Status",
        value: filters.status ?? "",
        options: [
          { value: "", label: "Semua status" },
          { value: "pending_payment", label: "Menunggu pembayaran" },
          { value: "dp_paid", label: "Menunggu pelunasan" },
          { value: "paid", label: "Lunas, tunggu serah terima" },
          { value: "completed", label: "Selesai" },
          { value: "expired", label: "Kadaluarsa" },
          { value: "cancelled", label: "Dibatalkan" },
          { value: "returned", label: "Diretur" },
        ],
      },
      {
        id: "adtr_payment_type_input",
        name: "payment_type",
        label: "Tipe pembayaran",
        value: filters.paymentType ?? "",
        options: [
          { value: "", label: "Semua tipe" },
          { value: "dp", label: "DP" },
          { value: "full", label: "Full" },
        ],
      },
      {
        id: "adtr_showroom_input",
        name: "showroom_id",
        label: "Showroom",
        value: String(filters.showroomId ?? ""),
        options: [
          { value: "", label: "Semua showroom" },
          ...showrooms.map((showroom) => ({ value: String(showroom.id), label: showroom.name })),
        ],
      },
    ],
    applyId: "adtr_apply_filter_button",
    resetId: "adtr_reset_filter_button",
    onApply: (values) => onSubmit?.({
      keyword: values.keyword ?? "",
      status: values.status ?? "",
      paymentType: values.payment_type ?? "",
      showroomId: values.showroom_id ?? "",
      transactionId: filters.transactionId ?? "",
    }),
  });
}
