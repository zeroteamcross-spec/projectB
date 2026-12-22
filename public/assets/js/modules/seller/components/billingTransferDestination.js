import { Button } from "../../../ui/primitives/button.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";

/**
 * Rekening tujuan transfer manual di halaman Langganan: bank dan atas nama,
 * nomor rekening, dan jumlah yang harus ditransfer, masing-masing dengan
 * tombol Salin. Dipakai tagihan paket (pages/billingPage.js) dan add-on
 * (components/billingAddons.js); gayanya di billingPageStyle.js.
 *
 * amount 0 atau kosong: baris jumlah tidak tampil.
 */
export function BillingTransferDestination({ id, destination, amount = 0 } = {}) {
  const card = document.createElement("div");
  card.id = id;
  card.className = "slrbil-transfer";

  const head = document.createElement("div");
  head.className = "slrbil-transfer-head";
  const icon = document.createElement("span");
  icon.className = "slrbil-transfer-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.append(createIcon("bank"));
  const who = document.createElement("div");
  who.className = "slrbil-transfer-who";
  who.append(
    text("p", "slrbil-transfer-bank", destination?.bank_name || "Bank tujuan"),
    text("p", "slrbil-transfer-holder", `a.n. ${destination?.account_holder || "-"}`),
  );
  head.append(icon, who);

  const rows = document.createElement("dl");
  rows.className = "slrbil-transfer-rows";
  rows.append(copyRow({
    id: `${id}_account`,
    label: "Nomor rekening",
    value: String(destination?.account_number ?? ""),
    copyValue: String(destination?.account_number ?? "").replace(/\s+/g, ""),
    copyLabel: "Salin nomor rekening",
  }));
  const total = Number(amount);
  if (Number.isFinite(total) && total > 0) {
    const row = copyRow({
      id: `${id}_amount`,
      label: "Jumlah transfer",
      value: formatCurrency(total),
      // Angka saja, supaya bisa langsung ditempel di aplikasi bank.
      copyValue: String(Math.round(total)),
      copyLabel: "Salin jumlah transfer",
    });
    row.classList.add("is-amount");
    rows.append(row);
  }

  card.append(head, rows);
  return card;
}

function copyRow({ id, label, value, copyValue, copyLabel }) {
  const row = document.createElement("div");
  row.className = "slrbil-transfer-row";
  const copy = document.createElement("div");
  copy.className = "slrbil-transfer-copy";
  copy.append(text("dt", "slrbil-transfer-label", label));
  const valueNode = text("dd", "slrbil-transfer-value", value || "-");
  valueNode.id = `${id}_value`;
  copy.append(valueNode);

  const button = Button({ label: "Salin", variant: "netral" });
  button.id = `${id}_copy_button`;
  button.classList.add("slrbil-copy");
  button.setAttribute("aria-label", copyLabel);
  button.prepend(createIcon("clipboard"));
  const status = text("span", "slrbil-copy-status", "");
  status.setAttribute("role", "status");
  let timer = 0;
  button.addEventListener("click", async () => {
    const copied = await copyTextToClipboard(copyValue);
    status.textContent = copied ? `${label} disalin` : "Gagal menyalin";
    status.classList.toggle("is-bad", !copied);
    button.classList.toggle("is-done", copied);
    button.lastChild.textContent = copied ? "Tersalin" : "Salin";
    clearTimeout(timer);
    timer = setTimeout(() => {
      status.textContent = "";
      button.classList.remove("is-done");
      button.lastChild.textContent = "Salin";
    }, 2400);
  });
  button.disabled = !copyValue;

  row.append(copy, button, status);
  return row;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = value ?? "";
  return node;
}
