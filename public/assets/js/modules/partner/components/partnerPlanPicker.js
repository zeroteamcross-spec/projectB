import { text } from "./partnerAccountLayout.js";

/**
 * Pilihan paket untuk promosi per paket di Tools Mitra (Pesan WhatsApp,
 * Gambar promosi, QR Code): "Semua paket" (harga mulai, link carlynk.id)
 * lalu setiap paket aktif dengan harganya. Berjajar dan bisa digeser ke
 * samping, seperti pilihan desain gambar.
 *
 * plans: hasil promoPlans(); value: id paket terpilih, "" = semua paket.
 * starting: startingPrice() untuk keterangan "Semua paket" (boleh null).
 * Tidak digambar bila tidak ada paket (harga gagal dimuat).
 */
export function planChoice(options) {
  const row = planPicker(options);
  return row ? [text("p", "-mb-1.5 text-[11px] font-bold text-[var(--pb-text-muted)]", "Paket"), row] : [];
}

export function planPicker({ id, plans = [], value = "", starting = null, onChange }) {
  if (!plans.length) {
    return null;
  }
  const row = document.createElement("div");
  row.id = id;
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Pilih paket");
  row.className = "-mx-5 flex min-w-0 snap-x gap-2 overflow-x-auto px-5 pb-1.5 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
  const choices = [
    { key: "semua", value: "", title: "Semua paket", price: starting?.label ?? "" },
    ...plans.map((plan) => ({ key: plan.id, value: plan.id, title: plan.title, price: `${plan.amount}${plan.period}` })),
  ];
  let selected = null;
  choices.forEach((choice) => {
    const active = choice.value === value;
    const option = document.createElement("button");
    option.type = "button";
    option.id = `${id}_${String(choice.key).replace(/[^a-z0-9_-]/gi, "-")}`;
    option.setAttribute("aria-pressed", active ? "true" : "false");
    option.className = `grid min-w-[7.5rem] max-w-[13.5rem] shrink-0 snap-start gap-0.5 rounded-[1rem] px-3 py-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)] ${active ? "bg-[#fff1e6] ring-2 ring-[#e07b39]" : "bg-white ring-1 ring-[rgba(47,42,38,0.08)] hover:ring-[rgba(47,42,38,0.18)]"}`;
    option.append(
      text("span", `truncate text-xs font-black ${active ? "text-[#b4541d]" : "text-[var(--pb-text-strong)]"}`, choice.title),
      text("span", "truncate text-[11px] font-semibold text-[var(--pb-text-muted)]", choice.price || "Harga belum dimuat"),
    );
    option.addEventListener("click", () => {
      if (!active) {
        onChange?.(choice.value);
      }
    });
    if (active) {
      selected = option;
    }
    row.append(option);
  });
  // Paket terpilih tetap terlihat saat kartu digambar ulang.
  (globalThis.requestAnimationFrame ?? ((callback) => callback()))(() => {
    if (selected?.isConnected && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = Math.max(0, selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2);
    }
  });
  return row;
}
