import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { parseServerDateTime, subscriptionBillAddons, subscriptionBillTotal, subscriptionMidtransMethod, subscriptionVaState } from "../../../utils/subscriptionPaymentState.js";
import { activeAddonQuantity } from "../../../utils/planAddons.js";
import { billingCycleMonths, billingCycleText } from "../../../utils/billingCycle.js";
import { marketingLimitText, normalizeMarketingLimit } from "../../../utils/marketingLimit.js";
import { customDomainText } from "../../../utils/planCustomDomain.js";
import { showroomSliderLimitText } from "../../../utils/showroomSliderLimit.js";

const STYLE_ID = "slrbil_plan_style";
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Harus sama dengan ShowroomService::AUTO_SUSPEND_GRACE_DAYS: showroom yang
 * jatuh temponya lewat sekian hari dinonaktifkan otomatis oleh cron harian
 * /api/internal/cron/showrooms/suspend-overdue.
 */
const AUTO_SUSPEND_GRACE_DAYS = 14;

/**
 * Kartu "Paket aktif" di halaman Langganan showroom. Hanya tampilan, dari
 * data showroom yang sudah dimuat halaman (selected_plan_*,
 * subscription_*). Masa aktif dihitung seperti server (BillingCycle::months):
 * satu siklus paket ("/bulan", "/3 bulan", "/6 bulan", "/tahun") sampai
 * subscription_next_due_at.
 */
export function BillingActivePlanCard({ showroom, pricingMaster }) {
  ensureStyle();

  const now = new Date();
  const status = showroom.subscription_payment_status || "unpaid";
  const dueAt = parseServerDateTime(showroom.subscription_next_due_at);
  const isDue = Boolean(showroom.subscription_is_due) || Boolean(dueAt && dueAt <= now);
  const activeNow = Boolean(dueAt && !isDue && ["paid", "pending_verification", "rejected"].includes(status));
  const cycleMonths = billingCycleMonths(showroom.selected_plan_billing_period);
  const vaState = subscriptionVaState(showroom, now.getTime());
  const state = planState(status, isDue, vaState);

  const card = document.createElement("section");
  card.id = "slrbil_status_card";
  card.className = "slrbil-plan";

  const top = document.createElement("div");
  top.className = "slrbil-plan-top";
  const mark = document.createElement("span");
  mark.className = "slrbil-plan-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.append(createIcon("crown"));
  const title = document.createElement("div");
  title.className = "slrbil-plan-title";
  title.append(
    text("p", "slrbil-plan-eyebrow", activeNow ? "Paket aktif saat ini" : "Paket Anda"),
    text("h2", "slrbil-plan-name", showroom.selected_plan_name || "Belum memilih paket"),
  );
  if (showroom.selected_plan_price) {
    title.append(text("p", "slrbil-plan-price", `${formatCurrency(showroom.selected_plan_price)}${showroom.selected_plan_billing_period ? ` ${showroom.selected_plan_billing_period}` : ""}`));
  }
  const pills = document.createElement("div");
  pills.className = "slrbil-plan-pills";
  pills.append(pill(state.label, state.tone));
  if (showroom.is_active === false) {
    pills.append(pill("Showroom nonaktif", "bad"));
  }
  top.append(mark, title, pills);

  const body = document.createElement("div");
  body.className = "slrbil-plan-body";
  const unpaid = unpaidNotice(showroom, { status, isDue, vaState });
  if (unpaid) {
    body.append(unpaid);
  }
  body.append(periodBlock({ dueAt, isDue, activeNow, cycleMonths, now, status, inactive: showroom.is_active === false }));

  notes(showroom, status).forEach((note) => body.append(note));
  body.append(facts(showroom, vaState));
  const bill = billBreakdown(showroom);
  if (bill) {
    body.append(bill);
  }

  const features = currentPlanFeatures(showroom, pricingMaster);
  if (features.length) {
    const list = document.createElement("div");
    list.className = "slrbil-plan-features";
    list.append(text("p", "slrbil-label", "Fasilitas paket"));
    const chips = document.createElement("ul");
    chips.className = "slrbil-chips";
    features.forEach((feature) => {
      const chip = document.createElement("li");
      chip.append(createIcon("circleCheck"), document.createTextNode(feature));
      chips.append(chip);
    });
    list.append(chips);
    body.append(list);
  }

  card.append(top, body);
  return card;
}

function planState(status, isDue, vaState) {
  if (vaState === "waiting") {
    return { label: "Menunggu pembayaran", tone: "warn" };
  }
  if (status === "paid") {
    return isDue ? { label: "Jatuh tempo", tone: "bad" } : { label: "Aktif", tone: "ok" };
  }
  if (status === "pending_verification") {
    return { label: "Menunggu verifikasi", tone: "warn" };
  }
  if (status === "rejected") {
    return { label: "Bukti ditolak", tone: "bad" };
  }
  return { label: "Belum dibayar", tone: "warn" };
}

/**
 * Keterangan paling atas saat siklus ini belum dibayar, supaya tidak ada
 * yang mengira paketnya sudah aktif. Null kalau tidak ada yang perlu dibayar.
 */
function unpaidNotice(showroom, { status, isDue, vaState }) {
  const renewal = status === "paid" && isDue;
  if (!renewal && status !== "unpaid" && status !== "rejected") {
    return null;
  }

  // VA/QRIS yang sudah dibuat: jumlah yang tercatat padanya. Lainnya: total
  // tagihan paket ditambah add-on yang ikut ditagih.
  const recorded = Number(showroom.subscription_midtrans_payment_data?.amount);
  const amount = vaState === "waiting" && recorded > 0 ? recorded : subscriptionBillTotal(showroom);
  const amountText = amount > 0 ? formatCurrency(amount) : "";
  const result = renewal ? "Masa aktif diperpanjang" : "Paket aktif";
  let detail;
  if (!showroom.selected_plan_name) {
    detail = "Pilih paket dulu, lalu lakukan pembayaran agar showroom aktif.";
  } else if (vaState === "waiting") {
    const method = subscriptionMidtransMethod(showroom);
    const expiresAt = parseServerDateTime(showroom.subscription_midtrans_expires_at);
    detail = `${method.kind === "qris" ? "Kode QRIS" : method.label} sudah dibuat dan menunggu pembayaran${amountText ? ` ${amountText}` : ""}${expiresAt ? ` sampai ${dayLabel(expiresAt)} ${timeLabel(expiresAt)}` : ""}. ${result} setelah pembayaran diterima.`;
  } else if (vaState === "expired") {
    detail = `${subscriptionMidtransMethod(showroom).kind === "qris" ? "Kode QRIS" : "Virtual Account"} sebelumnya kedaluwarsa sebelum dibayar. Pilih metode pembayaran lagi di bagian pembayaran di bawah.`;
  } else {
    detail = `${amountText ? `Bayar ${amountText}` : "Lakukan pembayaran"} di bagian pembayaran di bawah. ${result} setelah pembayaran dikonfirmasi.`;
  }

  const notice = note(renewal ? "bad" : "warn", renewal ? "triangleWarning" : "clock", renewal ? "Tagihan perpanjangan belum dibayar" : "Paket ini belum dibayar", detail);
  notice.id = "slrbil_unpaid_notice";
  return notice;
}

function periodBlock({ dueAt, isDue, activeNow, cycleMonths, now, status, inactive }) {
  const block = document.createElement("div");
  block.id = "slrbil_active_period";
  block.className = "slrbil-period";

  const length = billingCycleText(cycleMonths);

  if (!dueAt) {
    block.classList.add("is-empty");
    block.append(
      iconTile("calendar"),
      text("p", "slrbil-period-note", status === "pending_verification"
        ? `Masa aktif ${length} dimulai saat pembayaran Anda dikonfirmasi.`
        : `Paket belum aktif. Masa aktif ${length} dimulai saat pembayaran dikonfirmasi.`),
    );
    return block;
  }

  const startAt = minusPeriod(dueAt, cycleMonths);
  const grid = document.createElement("div");
  grid.className = "slrbil-period-grid";

  if (activeNow) {
    const daysLeft = Math.ceil((dueAt - now) / DAY_MS);
    grid.append(
      stat("Aktif sampai", dayLabel(dueAt), timeLabel(dueAt)),
      stat("Sisa masa aktif", daysLeft <= 1 ? "Kurang dari 1 hari" : `${daysLeft} hari`, `dari ${length}`),
    );
  } else {
    const daysLate = Math.floor((now - dueAt) / DAY_MS);
    grid.append(
      stat("Masa aktif berakhir", dayLabel(dueAt), timeLabel(dueAt)),
      stat("Terlambat", daysLate < 1 ? "Hari ini" : `${daysLate} hari`, "sejak jatuh tempo"),
    );
  }
  block.append(grid);

  const bar = document.createElement("div");
  bar.className = isDue ? "slrbil-bar is-late" : "slrbil-bar";
  const fill = document.createElement("span");
  const total = dueAt - startAt;
  const ratio = isDue || total <= 0 ? 1 : Math.min(1, Math.max(0, (now - startAt) / total));
  fill.style.width = `${Math.round(ratio * 100)}%`;
  bar.append(fill);
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", isDue ? "Masa aktif sudah berakhir" : `Masa aktif sudah berjalan ${Math.round(ratio * 100)} persen`);
  block.append(bar);

  const range = text("p", "slrbil-period-note", `${activeNow ? "Periode" : "Periode terakhir"}: ${dayLabel(startAt)} – ${dayLabel(dueAt)}.`);
  if (activeNow) {
    range.append(document.createTextNode(` Tagihan perpanjangan muncul di halaman ini mulai ${dayLabel(dueAt)}.`));
  } else if (!inactive) {
    // Showroom yang sudah nonaktif dijelaskan di catatan merah di bawah.
    const suspendAt = new Date(dueAt.getTime() + AUTO_SUSPEND_GRACE_DAYS * DAY_MS);
    range.append(document.createTextNode(suspendAt > now
      ? ` Bila pembayaran belum dikonfirmasi sampai ${dayLabel(suspendAt)}, showroom dinonaktifkan otomatis.`
      : ` Batas ${AUTO_SUSPEND_GRACE_DAYS} hari setelah jatuh tempo sudah lewat, showroom dapat dinonaktifkan otomatis.`));
  }
  block.append(range);
  return block;
}

function notes(showroom, status) {
  const list = [];
  if (showroom.is_active === false) {
    list.push(note("bad", "triangleWarning", "Showroom sedang dinonaktifkan. Katalog showroom tidak tampil untuk pengunjung.", showroom.deactivated_reason ? `Alasan: ${showroom.deactivated_reason}` : ""));
  }
  if (status === "rejected" && showroom.subscription_rejected_reason) {
    list.push(note("bad", "circleXmark", "Bukti pembayaran sebelumnya ditolak.", showroom.subscription_rejected_reason));
  }
  if (status === "pending_verification") {
    list.push(note("warn", "clock", showroom.subscription_payment_method === "midtrans"
      ? `Pembayaran ${subscriptionMidtransMethod(showroom).name} sedang dikonfirmasi otomatis.`
      : "Bukti transfer Anda sedang ditinjau Admin."));
  }
  return list;
}

function facts(showroom, vaState) {
  const wrap = document.createElement("dl");
  wrap.className = "slrbil-facts";
  const limit = Number(showroom.selected_plan_listing_limit ?? 0);
  const rows = [];
  // Pembayaran pertama (harga opsi) yang belum lunas: setelah lunas,
  // perpanjangan memakai harga ini, menurut Master Harga sekarang
  // (ShowroomService::planPricesFor(), PromoRenewalPricing).
  const renewalPrice = Number(showroom.selected_plan_renewal_price ?? 0);
  if (renewalPrice > 0) {
    rows.push(["history", "Harga perpanjangan", `${formatCurrency(renewalPrice)}${showroom.selected_plan_billing_period ? ` ${showroom.selected_plan_billing_period}` : ""}`]);
  }
  // Batas dengan add-on aktif: batas paket + jumlah add-on (server
  // menghitung yang sama, lihat CarService::enforceListingLimit()).
  const listingAddon = activeAddonQuantity(showroom, "listing");
  rows.push(["car", "Batas listing", limit > 0
    ? listingAddon > 0 ? `Maks ${limit + listingAddon} mobil (${limit} paket + ${listingAddon} add-on)` : `Maks ${limit} mobil`
    : "Tanpa batas"]);
  // Hanya untuk paket yang membatasi marketing (Master Harga "Batasi jumlah
  // marketing"); paket lain tidak menyebut marketing sama sekali.
  const marketingLimit = normalizeMarketingLimit(showroom.selected_plan_marketing_limit);
  if (marketingLimit !== null) {
    const marketingAddon = activeAddonQuantity(showroom, "marketing");
    rows.push(["affiliate", "Batas marketing", marketingAddon > 0
      ? `Maks ${marketingLimit + marketingAddon} aktif (${marketingLimit} paket + ${marketingAddon} add-on)`
      : marketingLimitText(showroom.selected_plan_marketing_limit)]);
  }
  rows.push(["showroom", "Cabang", showroom.selected_plan_allows_multi_branch ? "Bisa tambah cabang" : "1 showroom"]);
  rows.push(["globe", "Domain Custom", customDomainText(showroom.custom_domain_allowed)]);
  // 1 slider gratis untuk semua paket + Add-on Slider (ShowroomSliderLimit).
  rows.push(["image", "Batas slider", showroomSliderLimitText(showroom)]);
  const paidAt = parseServerDateTime(showroom.subscription_confirmed_at);
  if (paidAt) {
    // VA baru untuk siklus ini mengganti subscription_payment_method, jadi
    // saat itu cara bayar terakhir tidak bisa dibaca dari sini.
    const newVa = vaState === "waiting" || vaState === "expired";
    const method = showroom.subscription_payment_method === "midtrans" ? subscriptionMidtransMethod(showroom).name : "Transfer manual";
    rows.push(["circleCheck", "Pembayaran terakhir", newVa ? dayLabel(paidAt) : `${dayLabel(paidAt)} · ${method}`]);
  }
  // Jumlah kotak menentukan kolomnya, supaya baris terakhir tidak tersisa satu.
  wrap.dataset.count = String(rows.length);
  rows.forEach(([icon, label, value]) => {
    const item = document.createElement("div");
    item.className = "slrbil-fact";
    const copy = document.createElement("div");
    copy.append(text("dt", "slrbil-label", label), text("dd", "slrbil-fact-value", value));
    item.append(iconTile(icon), copy);
    wrap.append(item);
  });
  return wrap;
}

/**
 * Rincian tagihan paket + add-on (subscription_bill), hanya kalau ada add-on
 * yang ikut ditagih: tagihan yang harus dibayar sekarang, atau tagihan
 * perpanjangan berikutnya selama paket masih aktif.
 */
function billBreakdown(showroom) {
  const lines = subscriptionBillAddons(showroom);
  const bill = showroom.subscription_bill;
  if (!bill || !lines.length) {
    return null;
  }
  const wrap = document.createElement("div");
  wrap.id = "slrbil_bill_breakdown";
  wrap.className = "slrbil-bill";
  wrap.append(text("p", "slrbil-label", bill.is_upcoming ? "Rincian tagihan perpanjangan berikutnya" : "Rincian tagihan"));
  const list = document.createElement("dl");
  list.className = "slrbil-bill-rows";
  const row = (label, value, hint = "", total = false) => {
    const item = document.createElement("div");
    item.className = total ? "slrbil-bill-row is-total" : "slrbil-bill-row";
    const term = text("dt", "", label);
    if (hint) {
      term.append(text("span", "slrbil-bill-hint", hint));
    }
    item.append(term, text("dd", "", value));
    list.append(item);
  };
  row(`Paket ${showroom.selected_plan_name || ""}`.trim(), formatCurrency(bill.plan_amount ?? 0), showroom.selected_plan_billing_period || "");
  lines.forEach((line) => {
    const credited = Number(line.credited_months ?? 0);
    row(
      `${line.type_label} ${line.label}`,
      formatCurrency(line.amount ?? 0),
      credited > 0
        ? Number(line.months) > 0 ? `${line.months} bulan, ${credited} bulan sudah dibayar` : `${credited} bulan sudah dibayar`
        : `${formatCurrency(line.monthly_price ?? 0)} x ${line.months} bulan`,
    );
  });
  row("Total", formatCurrency(bill.total_amount ?? 0), "", true);
  wrap.append(list);
  return wrap;
}

/** Fasilitas dari Master Harga, dicari dengan nama paket (termasuk paket yang sudah tidak dijual). */
function currentPlanFeatures(showroom, pricingMaster) {
  const name = String(showroom.selected_plan_name ?? "").trim().toLowerCase();
  if (!name) {
    return [];
  }
  const plan = (pricingMaster?.data?.plans ?? []).find((item) => String(item?.name ?? "").trim().toLowerCase() === name);
  return (plan?.features ?? []).map((feature) => String(feature ?? "").trim()).filter(Boolean);
}

function stat(label, value, hint) {
  const item = document.createElement("div");
  item.className = "slrbil-stat";
  item.append(text("p", "slrbil-label", label), text("p", "slrbil-stat-value", value), text("p", "slrbil-stat-hint", hint));
  return item;
}

function note(tone, icon, message, detail = "") {
  const item = document.createElement("p");
  item.className = `slrbil-note is-${tone}`;
  const copy = document.createElement("span");
  copy.append(text("strong", "", message));
  if (detail) {
    copy.append(text("span", "slrbil-note-detail", detail));
  }
  item.append(createIcon(icon), copy);
  return item;
}

function pill(label, tone) {
  const node = document.createElement("span");
  node.className = `slrbil-pill is-${tone}`;
  node.append(text("span", "slrbil-dot", ""), document.createTextNode(label));
  return node;
}

function iconTile(icon) {
  const tile = document.createElement("span");
  tile.className = "slrbil-icon";
  tile.append(createIcon(icon));
  return tile;
}

function minusPeriod(date, months) {
  const start = new Date(date.getTime());
  const day = start.getDate();
  start.setMonth(start.getMonth() - months);
  if (start.getDate() !== day) {
    start.setDate(0);
  }
  return start;
}

function dayLabel(date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function timeLabel(date) {
  return `pukul ${new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date)}`;
}

function text(tagName, className, value) {
  const node = document.createElement(tagName);
  if (className) {
    node.className = className;
  }
  node.textContent = value ?? "";
  return node;
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .slrbil-plan {
      --slrbil-c: var(--slr-header-start, #1e81b0);
      --slrbil-c2: var(--slr-header-end, #0a5f9e);
      --slrbil-fg: var(--slr-header-fg, #ffffff);
      --slrbil-ink: color-mix(in srgb, var(--slrbil-c) 74%, #000000);
      --slrbil-tint: color-mix(in srgb, var(--slrbil-c) 10%, #ffffff);
      --slrbil-line: var(--pb-border, #e7dccd);
      --slrbil-muted: var(--pb-text-muted, #6f665e);
      --slrbil-ok: var(--pb-success, #15803d);
      --slrbil-warn: var(--pb-warning, #b45309);
      --slrbil-bad: var(--pb-danger, #b91c1c);
      container: slrbil / inline-size;
      min-width: 0; overflow: hidden; border: 1px solid var(--slrbil-line); border-radius: 1.25rem;
      background: var(--pb-surface-card, #ffffff); color: var(--pb-text, #1c1917);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -24px rgba(15, 23, 42, 0.3);
    }
    .slrbil-plan i { line-height: 1; }
    .slrbil-plan-top {
      position: relative; isolation: isolate; overflow: hidden;
      display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.875rem;
      padding: 1.25rem; color: var(--slrbil-fg);
      background: linear-gradient(120deg, var(--slrbil-c) 0%, color-mix(in srgb, var(--slrbil-c) 80%, #000000) 60%, var(--slrbil-c2) 100%);
    }
    /* Hiasan: cahaya lembut dan dua lingkaran tipis di kanan. */
    .slrbil-plan-top::before, .slrbil-plan-top::after {
      content: ""; position: absolute; z-index: -1; border-radius: 999px; pointer-events: none;
    }
    .slrbil-plan-top::before {
      right: -4rem; top: -6rem; width: 18rem; height: 18rem;
      background: radial-gradient(closest-side, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0));
    }
    .slrbil-plan-top::after {
      right: 3rem; bottom: -7rem; width: 11rem; height: 11rem;
      border: 1px solid rgba(255, 255, 255, 0.16); box-shadow: 0 0 0 2.5rem rgba(255, 255, 255, 0.04);
    }
    .slrbil-plan-mark {
      flex: none; display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 1rem;
      border: 1px solid rgba(255, 255, 255, 0.28); background: rgba(255, 255, 255, 0.14); font-size: 1.25rem;
    }
    .slrbil-plan-title { display: grid; gap: 0.2rem; min-width: 0; flex: 1 1 8rem; }
    .slrbil-plan-eyebrow { font-size: 0.75rem; font-weight: 700; opacity: 0.85; }
    .slrbil-plan-name { font-size: 1.75rem; line-height: 1.15; font-weight: 800; overflow-wrap: anywhere; }
    .slrbil-plan-price { font-size: 0.875rem; font-weight: 700; opacity: 0.92; }
    .slrbil-plan-pills { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-left: auto; }
    .slrbil-pill {
      display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.35rem 0.75rem; border-radius: 999px;
      background: #ffffff; font-size: 0.75rem; font-weight: 800; box-shadow: 0 4px 12px -6px rgba(15, 23, 42, 0.4);
    }
    .slrbil-pill.is-ok { color: color-mix(in srgb, var(--slrbil-ok) 88%, #000000); }
    .slrbil-pill.is-warn { color: color-mix(in srgb, var(--slrbil-warn) 85%, #000000); }
    .slrbil-pill.is-bad { color: var(--slrbil-bad); }
    .slrbil-pill.is-muted { color: #44403c; }
    .slrbil-dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; background: currentColor; }

    .slrbil-plan-body { display: grid; gap: 1rem; padding: 1.25rem; }
    .slrbil-label { font-size: 0.6875rem; font-weight: 700; color: var(--slrbil-muted); }

    .slrbil-period { display: grid; gap: 0.75rem; padding: 1rem; border-radius: 1.125rem; background: var(--slrbil-tint); }
    .slrbil-period.is-empty { grid-template-columns: auto minmax(0, 1fr); align-items: center; }
    .slrbil-period-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; }
    .slrbil-stat { display: grid; gap: 0.125rem; min-width: 0; }
    .slrbil-stat-value { font-size: 1.25rem; line-height: 1.2; font-weight: 900; color: var(--slrbil-ink); overflow-wrap: anywhere; }
    .slrbil-stat-hint { font-size: 0.75rem; font-weight: 600; color: var(--slrbil-muted); }
    .slrbil-bar { height: 0.5rem; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--slrbil-c) 18%, #ffffff); }
    .slrbil-bar span { display: block; height: 100%; border-radius: 999px; background: var(--slrbil-c); }
    .slrbil-bar.is-late { background: color-mix(in srgb, var(--slrbil-bad) 18%, #ffffff); }
    .slrbil-bar.is-late span { background: var(--slrbil-bad); }
    .slrbil-period-note { font-size: 0.75rem; font-weight: 600; line-height: 1.5; color: var(--pb-text-strong, #2f2a26); }

    .slrbil-note {
      display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.75rem 0.875rem; border-radius: 1rem;
      font-size: 0.75rem; line-height: 1.5;
    }
    .slrbil-note i { margin-top: 0.15rem; }
    .slrbil-note span { display: grid; gap: 0.125rem; }
    .slrbil-note strong { font-weight: 800; }
    .slrbil-note-detail { font-weight: 500; }
    .slrbil-note.is-bad { background: color-mix(in srgb, var(--slrbil-bad) 8%, #ffffff); color: color-mix(in srgb, var(--slrbil-bad) 88%, #000000); }
    .slrbil-note.is-warn { background: color-mix(in srgb, var(--slrbil-warn) 9%, #ffffff); color: color-mix(in srgb, var(--slrbil-warn) 82%, #000000); }

    /* HP: dua kotak per baris, ikon di atas teks. */
    .slrbil-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin: 0; }
    /* HP: ikon di kiri, label + isi di kanan, jadi petak lebih pendek dan
       sejajar (dulu ikon di atas membuat petak tinggi dan tidak rata). */
    .slrbil-fact {
      display: grid; grid-template-columns: 2rem minmax(0, 1fr); align-items: center; gap: 0.5rem;
      padding: 0.625rem 0.625rem 0.625rem 0.5rem; border: 1px solid var(--slrbil-line); border-radius: 1rem;
    }
    .slrbil-fact > .slrbil-icon { width: 2rem; height: 2rem; border-radius: 0.625rem; font-size: 0.8125rem; }
    .slrbil-fact > div { min-width: 0; }
    .slrbil-fact-value { display: block; margin-top: 0.0625rem; line-height: 1.3; }
    /* HP kecil (lebar petak < 150px): ikon dan jarak diperkecil supaya isi
       seperti "Bisa tambah cabang" cukup dua baris. */
    .slrbil-facts { container-type: inline-size; }
    @container (max-width: 300px) {
      .slrbil-fact { grid-template-columns: 1.625rem minmax(0, 1fr); gap: 0.4375rem; padding: 0.5625rem 0.5rem 0.5625rem 0.4375rem; }
      .slrbil-fact > .slrbil-icon { width: 1.625rem; height: 1.625rem; border-radius: 0.5rem; font-size: 0.75rem; }
      .slrbil-fact-value { font-size: 0.8125rem; }
    }
    .slrbil-fact:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .slrbil-fact dd { margin: 0; }
    .slrbil-fact-value { font-size: 0.875rem; font-weight: 800; overflow-wrap: anywhere; }
    .slrbil-icon {
      display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 0.75rem;
      background: var(--slrbil-tint); color: var(--slrbil-ink); font-size: 0.875rem;
    }
    .slrbil-period.is-empty .slrbil-icon { background: #ffffff; }

    .slrbil-bill { display: grid; gap: 0.5rem; padding: 0.875rem 1rem; border-radius: 1rem; border: 1px solid var(--slrbil-line); }
    .slrbil-bill-rows { display: grid; gap: 0.375rem; margin: 0; }
    .slrbil-bill-row { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.125rem 0.75rem; font-size: 0.75rem; }
    .slrbil-bill-row dt { display: grid; font-weight: 700; }
    .slrbil-bill-row dd { margin: 0; font-weight: 800; }
    .slrbil-bill-hint { font-size: 0.6875rem; font-weight: 600; color: var(--slrbil-muted); }
    .slrbil-bill-row.is-total { padding-top: 0.5rem; border-top: 1px dashed var(--slrbil-line); font-size: 0.875rem; }
    .slrbil-bill-row.is-total dd { font-weight: 900; color: var(--slrbil-ink); }
    .slrbil-plan-features { display: grid; gap: 0.5rem; padding-top: 0.875rem; border-top: 1px solid var(--slrbil-line); }
    .slrbil-chips { display: flex; flex-wrap: wrap; gap: 0.375rem; margin: 0; padding: 0; list-style: none; }
    .slrbil-chips li {
      display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.35rem 0.7rem; border-radius: 999px;
      border: 1px solid var(--slrbil-line); background: var(--pb-surface-muted, #faf4ed); font-size: 0.75rem; font-weight: 700;
    }
    .slrbil-chips i { color: var(--slrbil-ok); font-size: 0.75rem; }

    @container slrbil (min-width: 560px) {
      .slrbil-plan-top { padding: 1.5rem; }
      .slrbil-plan-body { padding: 1.5rem; }
      .slrbil-plan-name { font-size: 2rem; }
      .slrbil-stat-value { font-size: 1.5rem; }
      .slrbil-facts { gap: 0.75rem; }
      .slrbil-facts[data-count="3"], .slrbil-facts[data-count="6"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .slrbil-facts[data-count="3"] .slrbil-fact, .slrbil-facts[data-count="6"] .slrbil-fact { grid-column: auto; }
      .slrbil-fact { grid-template-columns: 2.25rem minmax(0, 1fr); align-items: center; justify-items: stretch; gap: 0.625rem; padding: 0.75rem; }
      .slrbil-fact > .slrbil-icon { width: 2.25rem; height: 2.25rem; border-radius: 0.75rem; font-size: 0.875rem; }
    }
    @container slrbil (min-width: 880px) {
      .slrbil-facts[data-count="4"] { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .slrbil-facts[data-count="5"] { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      .slrbil-facts[data-count="4"] .slrbil-fact, .slrbil-facts[data-count="5"] .slrbil-fact { grid-column: auto; }
    }
  `;
  document.head.append(style);
}
