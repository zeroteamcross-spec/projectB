import { Button } from "../primitives/button.js";
import { showroomsResource } from "../../resources/showroomsResource.js";
import { adminMasterService } from "../../modules/admin/services/adminMasterService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { parseServerDateTime, subscriptionVaState } from "../../utils/subscriptionPaymentState.js";

const BANKS = [
  { value: "bca", label: "BCA" },
  { value: "bni", label: "BNI" },
  { value: "bri", label: "BRI" },
  { value: "mandiri", label: "Mandiri" },
];

const STYLE_ID = "pbva_panel_style";
const BANK_NAME_ALIASES = Object.freeze({
  bca: ["bca", "bankcentralasia"],
  bni: ["bni", "banknegaraindonesia"],
  bri: ["bri", "bankrakyatindonesia"],
  mandiri: ["mandiri", "bankmandiri"],
});
let bankIconsCache = null;
let bankIconsPromise = null;

/**
 * Jeda pemeriksaan otomatis. Rapat di menit-menit awal (biasanya orang
 * langsung membayar setelah menyalin nomor VA), lalu makin jarang supaya
 * tab yang dibiarkan terbuka tidak terus membebani server.
 */
export function subscriptionPollDelay(elapsedMs) {
  if (elapsedMs < 3 * 60 * 1000) {
    return 5000;
  }
  if (elapsedMs < 15 * 60 * 1000) {
    return 10000;
  }
  return 30000;
}

/**
 * Panel "bayar via Virtual Account (Midtrans)" -- dipakai di dua tempat
 * (halaman registrasi showroom & halaman Langganan/perpanjangan), jadi
 * ditulis sekali di sini sebagai widget mandiri, bukan diduplikasi.
 *
 * Pemeriksaan otomatis hanya berjalan selama VA siklus ini menunggu
 * pembayaran (subscriptionVaState "waiting"/"confirming"), hanya saat tab
 * sedang dibuka, dan berhenti begitu lunas, kedaluwarsa, atau panel ditutup.
 * onPaid() dipanggil setiap kali data pembayaran berubah (nama lama
 * dipertahankan); onPaymentSuccess() sekali saat pemeriksaan menemukan VA
 * yang ditunggu sudah lunas.
 *
 * Simpan satu instance selama panel tampil dan panggil refresh() saat
 * halaman merender ulang, supaya jadwal pemeriksaan tidak mulai dari awal.
 *
 * Pembayaran Virtual Account yang menerima callback settlement/capture yang
 * valid langsung dikonfirmasi oleh backend, termasuk approval owner untuk
 * pendaftaran pertama. Transfer manual tetap memakai alur verifikasi Admin.
 */
export function SubscriptionMidtransPanel({ getShowroom, getShowroomId = null, onPaid = null, onPaymentSuccess = null } = {}) {
  ensureStyle();

  const root = document.createElement("div");
  root.id = "sub_midtrans_panel";
  root.className = "grid gap-3";

  let isCharging = false;
  let error = "";
  let selectedBank = BANKS[0].value;
  let bankIcons = new Map();
  let disposed = false;
  // Tombol "Buat Virtual Account baru" saat VA lama masih menunggu: tampilkan
  // pilihan bank tanpa menghentikan pemeriksaan VA lama (masih bisa dibayar).
  let forceChooser = false;
  let poll = null;

  render();
  void loadBankIcons();

  return {
    element: root,
    refresh() {
      if (!disposed) {
        render();
      }
    },
    dispose() {
      disposed = true;
      stopPolling();
    },
  };

  function render() {
    const showroom = getShowroom();
    const vaState = subscriptionVaState(showroom);
    syncPolling(showroom, vaState);
    root.replaceChildren();

    if (vaState === "waiting" && !forceChooser) {
      root.append(vaSessionCard(showroom));
      return;
    }

    root.append(bankChooserCard(showroom, vaState));
  }

  function bankChooserCard(showroom, vaState) {
    const card = document.createElement("div");
    card.id = "sub_midtrans_choose_bank";
    card.className = "grid gap-3 rounded-2xl border border-[var(--pb-card-border)] bg-white/70 p-4";

    if (vaState === "expired") {
      const expired = document.createElement("p");
      expired.id = "sub_midtrans_expired_note";
      expired.className = "pbva-note is-warn";
      const bank = String(showroom?.subscription_midtrans_payment_data?.bank || "").toUpperCase();
      expired.textContent = `Virtual Account ${bank ? `${bank} ` : ""}sebelumnya sudah kedaluwarsa${showroom?.subscription_midtrans_expires_at ? ` pada ${formatDateTime(showroom.subscription_midtrans_expires_at)}` : ""} dan belum dibayar. Buat Virtual Account baru di bawah.`;
      card.append(expired);
    }

    const amount = Number(showroom?.selected_plan_price ?? 0);
    if (amount > 0) {
      const total = document.createElement("div");
      total.id = "sub_midtrans_amount_row";
      total.className = "pbva-total";
      const label = document.createElement("span");
      label.textContent = showroom?.selected_plan_name ? `Total tagihan paket ${showroom.selected_plan_name}` : "Total tagihan";
      const value = document.createElement("strong");
      value.textContent = formatCurrency(amount);
      total.append(label, value);
      card.append(total);
    }

    const label = document.createElement("p");
    label.className = "text-xs font-semibold text-gray-700";
    label.textContent = "Pilih bank Virtual Account";
    card.append(label);

    const bankRow = document.createElement("div");
    bankRow.id = "sub_midtrans_bank_row";
    bankRow.className = "grid grid-cols-2 gap-2 sm:grid-cols-4";
    BANKS.forEach((bank) => {
      const option = document.createElement("button");
      option.type = "button";
      option.dataset.bank = bank.value;
      const isSelected = selectedBank === bank.value;
      option.className = [
        "rounded-xl border px-3 py-2 text-xs font-bold transition",
        isSelected
          ? "border-[var(--pb-brand-primary)] bg-[color-mix(in_srgb,var(--pb-brand-primary)_8%,white)] text-[var(--pb-brand-secondary)]"
          : "border-[var(--pb-card-border)] bg-white text-gray-700 hover:border-[color-mix(in_srgb,var(--pb-brand-primary)_35%,var(--pb-card-border))]",
      ].join(" ");
      const iconUrl = bankIcons.get(bank.value);
      if (iconUrl) {
        const image = document.createElement("img");
        image.src = iconUrl;
        image.alt = "";
        image.setAttribute("aria-hidden", "true");
        image.className = "h-5 w-5 shrink-0 object-contain";
        image.addEventListener("error", () => image.remove(), { once: true });
        option.append(image);
      }
      const optionLabel = document.createElement("span");
      optionLabel.textContent = bank.label;
      option.append(optionLabel);
      option.addEventListener("click", () => {
        selectedBank = bank.value;
        render();
      });
      bankRow.append(option);
    });
    card.append(bankRow);

    if (error) {
      const message = document.createElement("p");
      message.id = "sub_midtrans_error";
      message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
      message.textContent = error;
      card.append(message);
    }

    const submit = Button({
      label: isCharging ? "Membuat Virtual Account..." : `Buat Virtual Account ${selectedBank.toUpperCase()}`,
      variant: "primary",
      disabled: isCharging,
      onClick: createCharge,
    });
    submit.id = "sub_midtrans_create_button";
    submit.classList.add("w-full");
    card.append(submit);

    if (forceChooser && vaState === "waiting") {
      const back = document.createElement("button");
      back.type = "button";
      back.id = "sub_midtrans_back_to_va_button";
      back.className = "pbva-link";
      back.textContent = "Kembali ke Virtual Account yang sudah dibuat";
      back.addEventListener("click", () => {
        forceChooser = false;
        render();
      });
      card.append(back);
    }

    return card;
  }

  function vaSessionCard(showroom) {
    const card = document.createElement("div");
    card.id = "sub_midtrans_va_card";
    card.className = "pbva-card";

    const head = document.createElement("div");
    head.className = "pbva-head";
    const badge = document.createElement("span");
    badge.id = "sub_midtrans_waiting_badge";
    badge.className = "pbva-badge";
    const dot = document.createElement("span");
    dot.className = "pbva-dot";
    dot.setAttribute("aria-hidden", "true");
    badge.append(dot, document.createTextNode("Belum dibayar"));
    const headText = document.createElement("p");
    headText.className = "pbva-head-text";
    const renewal = showroom.subscription_payment_status === "paid" && Boolean(showroom.subscription_is_due);
    headText.textContent = renewal
      ? "Menunggu pembayaran Anda. Masa aktif diperpanjang setelah pembayaran diterima."
      : "Menunggu pembayaran Anda. Paket baru aktif setelah pembayaran diterima.";
    head.append(badge, headText);
    card.append(head);

    const paymentData = showroom.subscription_midtrans_payment_data || {};
    const bankLabel = String(paymentData.bank || "").toUpperCase();
    const vaNumber = paymentData.va_number || "-";

    const rows = document.createElement("div");
    rows.className = "grid gap-2";
    rows.append(
      row("Bank", bankLabel || "-"),
      copyableRow("Nomor Virtual Account", vaNumber),
    );
    const amount = Number(showroom.selected_plan_price ?? 0);
    if (amount > 0) {
      rows.append(row("Total bayar", formatCurrency(amount), "sub_midtrans_amount_value"));
    }
    if (showroom.subscription_midtrans_expires_at) {
      rows.append(row("Bayar sebelum", formatDateTime(showroom.subscription_midtrans_expires_at)));
    }
    card.append(rows);

    const note = document.createElement("p");
    note.className = "text-xs leading-6 text-gray-600";
    note.textContent = "Transfer tepat sesuai total bayar ke nomor Virtual Account di atas lewat ATM, m-banking, atau internet banking.";
    card.append(note);

    const watch = document.createElement("div");
    watch.id = "sub_midtrans_watch_status";
    watch.className = "pbva-watch";
    watch.setAttribute("role", "status");
    const spinner = document.createElement("span");
    spinner.className = "pbva-spinner";
    spinner.setAttribute("aria-hidden", "true");
    const watchText = document.createElement("span");
    watchText.textContent = "Halaman ini memeriksa pembayaran secara otomatis. Begitu pembayaran masuk, paket langsung aktif.";
    const checkNow = document.createElement("button");
    checkNow.type = "button";
    checkNow.id = "sub_midtrans_check_now_button";
    checkNow.className = "pbva-link";
    checkNow.textContent = "Cek sekarang";
    checkNow.addEventListener("click", () => scheduleTick(0));
    watch.append(spinner, watchText, checkNow);
    card.append(watch);

    const retry = document.createElement("button");
    retry.type = "button";
    retry.id = "sub_midtrans_retry_button";
    retry.className = "pbva-link";
    retry.textContent = "Buat Virtual Account baru";
    retry.addEventListener("click", () => {
      // Bukan panggilan API -- cuma balik ke pemilihan bank. VA lama tetap
      // bisa dibayar sampai kedaluwarsa (dan tetap diperiksa); membuat sesi
      // baru lewat tombol di situ akan menimpa order_id-nya di server.
      forceChooser = true;
      render();
    });
    card.append(retry);

    return card;
  }

  async function createCharge() {
    isCharging = true;
    error = "";
    render();

    try {
      const showroomId = getShowroomId?.();
      const showroom = showroomId
        ? await showroomsResource.createSubscriptionMidtransChargeFor(showroomId, selectedBank)
        : await showroomsResource.createSubscriptionMidtransCharge(selectedBank);
      forceChooser = false;
      onPaid?.(showroom);
    } catch (submitError) {
      error = submitError?.message || "Gagal membuat Virtual Account.";
    } finally {
      isCharging = false;
      render();
    }
  }

  function syncPolling(showroom, vaState) {
    const shouldPoll = !disposed && (vaState === "waiting" || vaState === "confirming");
    if (!shouldPoll) {
      stopPolling();
      return;
    }

    const orderId = showroom.subscription_midtrans_order_id;
    if (poll?.orderId === orderId) {
      return;
    }

    stopPolling();
    poll = { orderId, startedAt: Date.now(), timer: 0, busy: false, signature: paymentSignature(showroom) };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    scheduleTick();
  }

  function scheduleTick(delay = null) {
    if (!poll) {
      return;
    }
    window.clearTimeout(poll.timer);
    poll.timer = 0;
    // Tab yang tidak sedang dibuka tidak memeriksa sama sekali; pemeriksaan
    // berlanjut begitu tab dibuka lagi (handleVisibilityChange).
    if (document.visibilityState === "hidden") {
      return;
    }
    poll.timer = window.setTimeout(tick, delay ?? subscriptionPollDelay(Date.now() - poll.startedAt));
  }

  function handleVisibilityChange() {
    if (!poll) {
      return;
    }
    if (document.visibilityState === "visible") {
      scheduleTick(0);
      return;
    }
    window.clearTimeout(poll.timer);
    poll.timer = 0;
  }

  async function tick() {
    const current = poll;
    if (!current || current.busy) {
      return;
    }

    current.busy = true;
    let showroom = null;
    try {
      const showroomId = getShowroomId?.();
      showroom = showroomId
        ? await showroomsResource.mineById(showroomId)
        : await showroomsResource.mine();
    } catch {
      // Diam -- coba lagi di jadwal berikutnya, jangan menutup panel karena
      // satu request gagal (mis. koneksi sempat putus).
    }
    current.busy = false;

    if (poll !== current || disposed) {
      return;
    }
    if (!showroom) {
      scheduleTick();
      return;
    }

    const vaState = subscriptionVaState(showroom);
    const signature = paymentSignature(showroom);
    const changed = signature !== current.signature;
    current.signature = signature;

    if (vaState === "paid") {
      stopPolling();
      onPaid?.(showroom);
      onPaymentSuccess?.(showroom);
      return;
    }

    if (vaState !== "waiting" && vaState !== "confirming") {
      // Kedaluwarsa, paket diganti, atau dibayar lewat cara lain.
      stopPolling();
      onPaid?.(showroom);
      return;
    }

    // Halaman hanya dirender ulang kalau datanya memang berubah.
    if (changed) {
      onPaid?.(showroom);
    }
    if (poll === current) {
      scheduleTick();
    }
  }

  function stopPolling() {
    if (!poll) {
      return;
    }
    window.clearTimeout(poll.timer);
    poll = null;
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }

  async function loadBankIcons() {
    try {
      bankIcons = await getSubscriptionBankIcons();
      if (disposed) {
        return;
      }
      render();
    } catch {
      // Bank labels and payment flow stay usable if the optional master icon
      // request fails.
    }
  }

  function row(label, value, valueId = "") {
    const node = document.createElement("div");
    node.className = "flex items-center justify-between gap-3 text-xs";
    const caption = document.createElement("span");
    caption.className = "text-gray-500";
    caption.textContent = label;
    const content = document.createElement("span");
    content.className = "font-bold text-gray-900";
    if (valueId) {
      content.id = valueId;
    }
    content.textContent = value;
    node.append(caption, content);
    return node;
  }

  function copyableRow(label, value) {
    const node = document.createElement("div");
    node.id = "sub_midtrans_va_row";
    node.className = "flex items-center justify-between gap-3 text-xs";
    const caption = document.createElement("span");
    caption.className = "text-gray-500";
    caption.textContent = label;
    const valueGroup = document.createElement("span");
    valueGroup.className = "flex items-center gap-2";
    const content = document.createElement("span");
    content.className = "font-bold text-gray-900";
    content.textContent = value;
    const copyButton = document.createElement("button");
    copyButton.id = "sub_midtrans_va_copy_button";
    copyButton.type = "button";
    copyButton.className = "rounded-lg border border-[var(--pb-card-border)] bg-white px-2 py-1 text-[10px] font-bold text-[var(--pb-brand-secondary)] transition hover:brightness-95";
    copyButton.textContent = "Copy";
    copyButton.addEventListener("click", () => copyToClipboard(value, copyButton));
    valueGroup.append(content, copyButton);
    node.append(caption, valueGroup);
    return node;
  }

  function copyToClipboard(value, button) {
    const restoreLabel = button.textContent;
    const onDone = (ok) => {
      button.textContent = ok ? "Tersalin" : "Gagal";
      window.setTimeout(() => {
        button.textContent = restoreLabel;
      }, 1500);
    };

    const fallbackCopy = () => {
      try {
        const helper = document.createElement("textarea");
        helper.value = String(value ?? "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.append(helper);
        helper.select();
        const ok = document.execCommand("copy");
        helper.remove();
        onDone(ok);
      } catch {
        onDone(false);
      }
    };

    if (navigator.clipboard?.writeText) {
      // Beberapa environment (mis. iframe dengan permission policy ketat) punya
      // navigator.clipboard.writeText tapi menolaknya -- jangan langsung
      // menyerah, coba execCommand sebagai jalan kedua.
      navigator.clipboard.writeText(String(value ?? "")).then(() => onDone(true)).catch(fallbackCopy);
      return;
    }

    fallbackCopy();
  }

  function formatDateTime(value) {
    const date = parseServerDateTime(value);
    if (!date) {
      return value;
    }
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }
}

/** Bagian data yang menentukan tampilan pembayaran; berubah = perlu render ulang. */
function paymentSignature(showroom) {
  return [
    showroom?.subscription_payment_status,
    showroom?.subscription_is_due,
    showroom?.subscription_midtrans_order_id,
    showroom?.subscription_midtrans_paid_at,
    showroom?.subscription_midtrans_expires_at,
    showroom?.subscription_next_due_at,
    showroom?.selected_plan_name,
  ].join("|");
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .pbva-card {
      --pbva-warn: var(--pb-warning, #b45309);
      display: grid; gap: 0.75rem; padding: 1rem; border-radius: 1rem;
      border: 1px solid color-mix(in srgb, var(--pbva-warn) 30%, #ffffff);
      background: color-mix(in srgb, var(--pbva-warn) 5%, #ffffff);
    }
    .pbva-head { display: grid; gap: 0.375rem; }
    .pbva-badge {
      display: inline-flex; align-items: center; gap: 0.4rem; width: fit-content; padding: 0.3rem 0.7rem; border-radius: 999px;
      background: color-mix(in srgb, var(--pbva-warn) 14%, #ffffff); color: color-mix(in srgb, var(--pbva-warn) 85%, #000000);
      font-size: 0.75rem; font-weight: 800;
    }
    .pbva-dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; background: currentColor; animation: pbva-pulse 1.6s ease-in-out infinite; }
    .pbva-head-text { font-size: 0.75rem; font-weight: 600; line-height: 1.5; color: color-mix(in srgb, var(--pbva-warn) 60%, #1c1917); }
    .pbva-watch {
      display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.5rem; padding: 0.625rem 0.75rem; border-radius: 0.75rem;
      background: #ffffff; font-size: 0.75rem; line-height: 1.5; color: var(--pb-text-muted, #57534e);
    }
    .pbva-watch > span:nth-child(2) { flex: 1 1 12rem; min-width: 0; }
    .pbva-spinner {
      width: 0.875rem; height: 0.875rem; flex: none; border-radius: 999px;
      border: 2px solid color-mix(in srgb, var(--pb-brand-primary, #1e81b0) 22%, #ffffff);
      border-top-color: var(--pb-brand-primary, #1e81b0); animation: pbva-spin 0.9s linear infinite;
    }
    .pbva-link {
      justify-self: start; padding: 0; border: 0; background: none; cursor: pointer;
      font-size: 0.75rem; font-weight: 800; color: var(--pb-brand-secondary, #0a5f9e); text-decoration: underline; text-underline-offset: 2px;
    }
    .pbva-total {
      display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.25rem 0.75rem;
      padding: 0.625rem 0.75rem; border-radius: 0.75rem; background: var(--pb-surface-muted, #faf4ed); font-size: 0.75rem; color: var(--pb-text-muted, #57534e);
    }
    .pbva-total strong { font-size: 0.9375rem; font-weight: 900; color: var(--pb-text-strong, #1c1917); }
    .pbva-note { padding: 0.625rem 0.75rem; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 600; line-height: 1.5; }
    .pbva-note.is-warn {
      background: color-mix(in srgb, var(--pb-warning, #b45309) 9%, #ffffff);
      color: color-mix(in srgb, var(--pb-warning, #b45309) 82%, #000000);
    }
    @keyframes pbva-spin { to { transform: rotate(360deg); } }
    @keyframes pbva-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
    @media (prefers-reduced-motion: reduce) {
      .pbva-spinner, .pbva-dot { animation: none; }
    }
  `;
  document.head.append(style);
}


function getSubscriptionBankIcons() {
  if (bankIconsCache) {
    return Promise.resolve(bankIconsCache);
  }
  if (!bankIconsPromise) {
    bankIconsPromise = adminMasterService.getBankMaster()
      .then(subscriptionBankIconsFromMaster)
      .then((icons) => {
        bankIconsCache = icons;
        return icons;
      })
      .finally(() => {
        bankIconsPromise = null;
      });
  }
  return bankIconsPromise;
}

export function subscriptionBankIconsFromMaster(master) {
  const records = master?.data?.banks ?? master?.banks ?? [];
  const result = new Map();

  for (const bank of Array.isArray(records) ? records : []) {
    if ((bank?.status ?? "active") !== "active") {
      continue;
    }
    const iconPath = String(bank?.icon_path ?? "").trim();
    if (!iconPath) {
      continue;
    }

    const identifiers = [bank?.slug, bank?.bank_name]
      .map(normalizeBankIdentifier)
      .filter(Boolean);
    for (const [bankKey, aliases] of Object.entries(BANK_NAME_ALIASES)) {
      if (!result.has(bankKey) && identifiers.some((identifier) => aliases.includes(identifier))) {
        result.set(bankKey, iconPath);
      }
    }
  }

  return result;
}

function normalizeBankIdentifier(value) {
  return String(value ?? "").trim().toLocaleLowerCase("id-ID").replace(/[^a-z0-9]/g, "");
}
