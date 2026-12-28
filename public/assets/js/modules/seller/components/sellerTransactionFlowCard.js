import { Card } from "../../../ui/composites/card.js";
import { Button } from "../../../ui/primitives/button.js";
import { FLOW_STATUSES, TransactionFlowSteps, transactionFlowSteps } from "../../transactions/transactionFlow.js";

/**
 * Kartu "Alur transaksi" di detail transaksi showroom: langkah Booking Fee ->
 * Pelunasan -> Serah terima, dengan tombol langkah berikutnya ("Catat
 * Pelunasan" saat dp_paid, "Unit Sudah Diserahkan" saat paid).
 */
export function SellerTransactionFlowCard({
  transaction = null,
  isRecordingCompletion = false,
  onRecordCompletion = null,
  isMarkingDelivered = false,
  onMarkDelivered = null,
} = {}) {
  const status = String(transaction?.transaction_status ?? "");
  if (!FLOW_STATUSES.includes(status)) {
    return document.createDocumentFragment();
  }

  const card = Card();
  card.id = "slrtx_flow_card";
  card.classList.add("grid", "gap-4");

  const title = document.createElement("h2");
  title.className = "text-base font-bold tracking-normal text-gray-950";
  title.textContent = "Alur transaksi";
  card.append(title, TransactionFlowSteps(transactionFlowSteps(transaction, { audience: "seller" }), { idPrefix: "slrtx_flow" }));

  if (status === "dp_paid" && onRecordCompletion) {
    card.append(actionButton("slrtx_record_completion_button", isRecordingCompletion ? "Menyimpan..." : "Catat Pelunasan", isRecordingCompletion, onRecordCompletion));
  }

  if (status === "paid" && onMarkDelivered) {
    card.append(actionButton("slrtx_mark_delivered_button", isMarkingDelivered ? "Menyimpan..." : "Unit Sudah Diserahkan", isMarkingDelivered, onMarkDelivered));
  }

  return card;
}

function actionButton(id, label, disabled, onClick) {
  const button = Button({ label, variant: "ya", disabled, onClick });
  button.id = id;
  button.classList.add("w-full", "min-h-11", "rounded-full", "sm:w-fit", "sm:justify-self-end");
  return button;
}
