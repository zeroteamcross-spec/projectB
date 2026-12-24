import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { notificationService } from "../../notifications/services/notificationService.js";
import {
  createPartnerAccountLayout,
  partnerBadge,
  partnerButtonClass,
  partnerLongDate,
  partnerMessage,
  partnerRetry,
  text,
} from "../components/partnerAccountLayout.js";
import { payoutNote } from "../components/partnerCommissionParts.js";
import {
  PMH_TONES,
  PMH_TREND,
  cardClass,
  clicksChartCard,
  commissionChartCard,
  compactRupiah,
  countUp,
  ensurePartnerHomeStyle,
  formatCount,
  funnelCard,
  monthLong,
  prefersReducedMotion,
  revealOnView,
  sectionTitle,
  shortDay,
  showroomStatusBar,
  sparkline,
  tintCard,
  toneChip,
  weekdayCard,
} from "../components/partnerHomeCharts.js";
import {
  PARTNER_COMMISSIONS_PATH,
  PARTNER_HOME_PATH,
  PARTNER_NOTIFICATIONS_PATH,
  PARTNER_PROFILE_PATH,
  PARTNER_SHOWROOMS_PATH,
  PARTNER_TOOLS_PATH,
  partnerService,
} from "../services/partnerService.js";

/**
 * Beranda akun Mitra Carlynk (/mitra): komisi, link Mitra, angka ringkas,
 * menu cepat, grafik klik 30 hari, hari paling ramai, komisi 6 bulan, alur
 * klik sampai bayar, showroom dan komisi terbaru. Tiap kartu beranimasi
 * singkat saat masuk layar (sekali, setelah data pertama tampil), dan tidak
 * beranimasi bila perangkat meminta gerakan dikurangi. docs/RANCANGAN_MITRA_CARLYNK.md bagian 5.
 */
export function PartnerHomePage() {
  let layout = null;
  let disposed = false;
  let animated = false;
  let unsubscribeNotifications = null;
  let stopReveal = null;
  const state = { loading: true, partner: null, summary: null, stats: null, error: "", summaryError: "", statsError: "" };

  function render() {
    if (!layout || disposed) {
      return;
    }
    stopReveal?.();
    stopReveal = null;
    if (state.loading) {
      layout.setContent(loadingSkeleton());
      return;
    }
    if (!state.partner) {
      layout.setContent(
        partnerMessage(state.error || "Data Mitra belum bisa dimuat.", "partner_home_error", "error"),
        partnerRetry("partner_home_retry_button", reload),
      );
      return;
    }
    const animate = !animated && !prefersReducedMotion();
    animated = true;
    const { partner, summary, stats } = state;
    const nodes = [
      heroCard(partner, summary, stats, animate),
      ...notices(partner),
      linkCard(partner),
      toolsCard(),
      summary ? statsGrid(summary, stats, animate) : null,
      shortcutsCard(partner),
      summary ? null : partnerMessage(state.summaryError || "Ringkasan Anda belum bisa dimuat.", "partner_home_summary_error", "error"),
      stats ? clicksChartCard(stats.daily, { animate }) : null,
      stats ? weekdayCard(stats.daily, { animate }) : null,
      stats ? commissionChartCard(stats.monthly, { animate }) : null,
      stats ? null : partnerMessage(state.statsError || "Grafik Anda belum bisa dimuat.", "partner_home_stats_error", "error"),
      summary && stats ? null : partnerRetry("partner_home_summary_retry_button", reload),
      summary ? funnelCard(summary, { animate }) : null,
      stats ? recentShowroomsCard(stats.recent_showrooms, summary, animate) : null,
      stats ? recentCommissionsCard(stats.recent_commissions, summary) : null,
      stepsCard(),
    ].filter(Boolean);

    const root = document.createElement("div");
    root.id = "partner_home_dashboard";
    root.className = `grid min-w-0 gap-4${animate ? " pmh-anim" : ""}`;
    root.append(...nodes);
    layout.setContent(root);
    if (animate) {
      stopReveal = revealOnView(root);
    }
  }

  function reload() {
    state.loading = true;
    render();
    load();
  }

  async function load() {
    const [partner, summary, stats] = await Promise.allSettled([partnerService.me(), partnerService.summary(), partnerService.stats()]);
    if (disposed) {
      return;
    }
    state.partner = partner.status === "fulfilled" ? partner.value : null;
    state.error = partner.status === "rejected" ? partner.reason?.message || "" : "";
    state.summary = summary.status === "fulfilled" ? summary.value : null;
    state.summaryError = summary.status === "rejected" ? summary.reason?.message || "" : "";
    state.stats = stats.status === "fulfilled" ? stats.value : null;
    state.statsError = stats.status === "rejected" ? stats.reason?.message || "" : "";
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      animated = false;
      Object.assign(state, { loading: true, partner: null, summary: null, stats: null, error: "", summaryError: "", statsError: "" });
    },
    mount() {
      ensurePartnerHomeStyle();
      layout = createPartnerAccountLayout({ activePath: PARTNER_HOME_PATH, title: "Beranda", pageId: "partner_home_page" });
      render();
      load();
      // Jumlah notifikasi belum dibaca di menu cepat mengikuti lonceng.
      unsubscribeNotifications = notificationService.subscribe?.(() => paintUnread()) ?? null;
      return layout.root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
      stopReveal?.();
      stopReveal = null;
      unsubscribeNotifications?.();
      unsubscribeNotifications = null;
      layout?.dispose();
      layout = null;
    },
  });
}

/* ---------- Kartu utama: komisi ---------- */

function heroCard(partner, summary, stats, animate) {
  const card = document.createElement("section");
  card.id = "partner_home_hero";
  card.className = "pmh-hero pmh-rise grid min-w-0 gap-4 rounded-[1.75rem] p-5 shadow-[0_22px_48px_rgba(13,63,88,0.32)]";

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-center justify-between gap-3";
  const hello = text("p", "min-w-0 truncate text-sm font-bold text-white/85", `Halo, ${partner.full_name}`);
  hello.id = "partner_home_greeting";
  const active = partner.status !== "inactive";
  const pill = document.createElement("span");
  pill.id = "partner_home_status_pill";
  pill.className = "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-white/20";
  const dot = document.createElement("span");
  dot.className = `h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-300" : "bg-amber-300"}`;
  pill.append(dot, text("span", "", active ? "Mitra aktif" : "Nonaktif"));
  top.append(hello, pill);

  const commission = summary?.commission ?? {};
  const figure = document.createElement("div");
  figure.className = "grid min-w-0 gap-1";
  const total = text("strong", "block min-w-0 truncate text-[2.6rem] font-black leading-[1.05] tracking-[-0.02em] text-white", "");
  total.id = "partner_home_commission_total";
  countUp(total, commission.total, (value) => formatCurrency(value), { animate, delay: 60, duration: 750 });
  figure.append(text("p", "text-xs font-semibold text-white/70", "Total komisi Anda"), total);

  const monthly = Array.isArray(stats?.monthly) ? stats.monthly : [];
  let trend = null;
  if (monthly.length > 1) {
    const totals = monthly.map((row) => (Number(row.accrued) || 0) + (Number(row.paid_out) || 0));
    trend = document.createElement("div");
    trend.id = "partner_home_hero_trend";
    trend.className = "grid min-w-0 gap-1";
    const labels = document.createElement("div");
    labels.className = "flex min-w-0 items-center justify-between gap-2 text-[10px] font-semibold text-white/60";
    labels.append(
      text("span", "", "Komisi 6 bulan terakhir"),
      text("span", "", `${monthLong(monthly[0].month).split(" ")[0]} – ${monthLong(monthly[monthly.length - 1].month).split(" ")[0]}`),
    );
    trend.append(sparkline(totals, "#f3c58f", { animate, delay: 250, height: 46, label: `Komisi per bulan: ${monthly.map((row, i) => `${monthLong(row.month)} ${formatCurrency(totals[i])}`).join(", ")}` }), labels);
  }

  const split = document.createElement("div");
  split.className = "grid min-w-0 grid-cols-2 overflow-hidden rounded-[1.1rem] bg-[rgba(6,34,50,0.38)] ring-1 ring-white/15 backdrop-blur-[2px]";
  [
    ["ready", "Siap dicairkan", commission.ready],
    ["paid_out", "Sudah ditransfer", commission.paid_out],
  ].forEach(([key, label, value], index) => {
    const box = document.createElement("div");
    box.id = `partner_home_commission_${key}`;
    box.className = `grid min-w-0 gap-0.5 px-3.5 py-3${index ? " border-l border-white/15" : ""}`;
    const amount = text("strong", "min-w-0 truncate text-base font-black text-white", "");
    countUp(amount, value, (n) => formatCurrency(n), { animate, delay: 140 + index * 80 });
    box.append(text("span", "truncate text-[11px] font-semibold text-white/70", label), amount);
    split.append(box);
  });

  // Isi kartu muncul berurutan.
  [top, figure, trend, split].filter(Boolean).forEach((node, index) => {
    node.classList.add("pmh-item");
    node.style.setProperty("--pmh-i", String(index));
  });
  const chip = payoutChip(partner, summary);
  chip.classList.add("pmh-item");
  chip.style.setProperty("--pmh-i", "4");
  // Garis hiasan hanya tampil bila grafik komisi kecil tidak ada.
  card.append(...(trend ? [] : [routeArt()]), top, figure, ...(trend ? [trend] : []), split, chip);
  return card;
}

function payoutChip(partner, summary) {
  const chip = document.createElement("div");
  chip.id = "partner_home_payout_chip";
  chip.className = "flex min-w-0 items-center gap-2.5 rounded-[1rem] bg-[rgba(6,34,50,0.42)] px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#fbe6c9] ring-1 ring-[rgba(234,182,118,0.35)]";
  const ready = Number(summary?.commission?.ready) || 0;
  const next = summary?.next_payout ?? null;
  const minimum = formatCurrency(Number(next?.minimum) || 50000);
  let message;
  if (!summary) {
    message = "Komisi ditransfer setiap Senin.";
  } else if (ready <= 0) {
    message = `Komisi ditransfer setiap Senin, minimal ${minimum}.`;
  } else if (partner.has_bank_account === false) {
    message = "Isi rekening di Profil supaya komisi Anda bisa ditransfer.";
  } else if (next?.meets_minimum) {
    message = `Transfer berikutnya ${partnerLongDate(next.date)}: ${formatCurrency(next.amount)}.`;
  } else {
    message = `Transfer dimulai setelah komisi mencapai ${minimum}.`;
  }
  chip.append(createIcon("calendar", { className: "h-4 w-4 shrink-0 text-[#eab676]" }), text("span", "min-w-0", message));
  return chip;
}

/** Garis jalan tipis yang tergambar sendiri di latar kartu utama. */
function routeArt() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "pmh-route");
  svg.setAttribute("viewBox", "0 0 400 160");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  [
    "M-10 150 C 70 140, 90 95, 160 98 S 260 120, 300 70 S 370 20, 420 28",
    "M-10 160 C 80 158, 120 128, 190 126 S 290 140, 330 102 S 390 64, 420 70",
  ].forEach((d) => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    path.setAttribute("pathLength", "1");
    svg.append(path);
  });
  return svg;
}

/* ---------- Pemberitahuan ---------- */

function notices(partner) {
  const nodes = [];
  if (partner.status === "inactive") {
    nodes.push(partnerMessage("Akun Mitra Anda sedang dinonaktifkan admin. Link Anda tidak mencatat showroom baru, tetapi komisi dari showroom yang sudah tercatat tetap dibayar.", "partner_home_inactive_notice", "warning"));
  }
  // Daftar Mitra tidak meminta rekening; komisi menunggu sampai diisi di Profil.
  if (partner.has_bank_account === false) {
    const notice = document.createElement("div");
    notice.id = "partner_home_bank_notice";
    notice.className = "pmh-rise grid min-w-0 gap-2";
    notice.append(
      partnerMessage("Rekening Anda belum diisi. Komisi baru bisa ditransfer setelah rekening diisi di Profil.", "partner_home_bank_notice_text", "warning"),
      linkButton("partner_home_bank_link", "Isi rekening", PARTNER_PROFILE_PATH),
    );
    nodes.push(notice);
  }
  return nodes;
}

/* ---------- Link Mitra ---------- */

function linkCard(partner) {
  const link = partnerService.referralLink(partner.referral_code);
  const card = document.createElement("section");
  card.id = "partner_home_link_card";
  card.className = cardClass();
  tintCard(card, "sand");

  const head = sectionTitle({ icon: "link", tone: "sand", title: "Link Mitra Anda" });

  const linkBox = document.createElement("div");
  linkBox.className = "flex min-w-0 items-center gap-2.5 rounded-[1rem] border border-dashed border-[#e2c9a6] bg-[var(--pb-surface-muted)] px-3.5 py-3";
  const linkText = text("p", "min-w-0 text-sm font-bold text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", link);
  linkText.id = "partner_home_link_text";
  linkBox.append(createIcon("globe", { className: "h-4 w-4 shrink-0 text-[#b07a37]" }), linkText);

  const copy = document.createElement("button");
  copy.type = "button";
  copy.id = "partner_home_copy_button";
  copy.className = partnerButtonClass(true);
  const copyLabel = text("span", "", "Salin link");
  copy.append(createIcon("link", { className: "h-4 w-4" }), copyLabel);
  copy.addEventListener("click", async () => {
    const copied = await copyTextToClipboard(link);
    showToast(copied ? "Link Mitra disalin." : "Link belum bisa disalin. Tekan lama link di atas untuk menyalin.", { type: copied ? "success" : "error" });
    if (copied) {
      copyLabel.textContent = "Tersalin";
      window.setTimeout(() => { copyLabel.textContent = "Salin link"; }, 1800);
    }
  });

  copy.classList.add("w-full");

  const shareRow = document.createElement("div");
  shareRow.id = "partner_home_share_row";
  shareRow.className = "grid min-w-0 grid-cols-4 gap-2";
  shareRow.setAttribute("role", "group");
  shareRow.setAttribute("aria-label", "Bagikan link Mitra");
  shareRow.append(
    shareTile({ id: "partner_home_share_whatsapp_link", label: "WhatsApp", icon: "whatsapp", tone: "bg-[#25d366]", href: partnerService.whatsappShareUrl(link) }),
    shareTile({ id: "partner_home_share_instagram_button", label: "Instagram", icon: "instagram", tone: "bg-[linear-gradient(45deg,#f9a33b,#e1306c_55%,#833ab4)]", onClick: () => shareWithSheet("Instagram", link) }),
    shareTile({ id: "partner_home_share_tiktok_button", label: "TikTok", icon: "tiktok", tone: "bg-[#111111]", onClick: () => shareWithSheet("TikTok", link) }),
    shareTile({ id: "partner_home_share_facebook_link", label: "Facebook", icon: "facebook", tone: "bg-[#1877f2]", href: partnerService.facebookShareUrl(link) }),
  );

  [linkBox, copy, shareRow].forEach((node, index) => {
    node.classList.add("pmh-item");
    node.style.setProperty("--pmh-i", String(index));
  });
  card.append(head, linkBox, copy, shareRow);
  return card;
}

/** Tombol bagikan: lingkaran warna aplikasinya + nama aplikasi. href: link biasa; onClick: tombol. */
function shareTile({ id, label, icon, tone, href = "", onClick = null }) {
  const tile = document.createElement(href ? "a" : "button");
  tile.id = id;
  if (href) {
    tile.href = href;
    tile.target = "_blank";
    tile.rel = "noopener noreferrer";
  } else {
    tile.type = "button";
    tile.addEventListener("click", onClick);
  }
  tile.className = "group flex min-w-0 flex-col items-center gap-1.5 rounded-[1rem] bg-white px-1 pb-2 pt-2.5 text-[11px] font-bold leading-tight text-[var(--pb-text)] no-underline ring-1 ring-[var(--pb-border)] transition hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  const circle = document.createElement("span");
  circle.className = `grid h-10 w-10 place-items-center rounded-full text-white shadow-[0_6px_14px_-6px_rgba(15,23,42,0.55)] transition group-hover:scale-105 group-active:scale-95 ${tone}`;
  circle.setAttribute("aria-hidden", "true");
  circle.append(createIcon(icon, { className: "text-lg leading-none" }));
  tile.append(circle, text("span", "block max-w-full truncate", label));
  return tile;
}

/**
 * Instagram dan TikTok tidak menerima link dari situs web: buka menu bagikan
 * bawaan HP, Mitra memilih aplikasinya sendiri (keputusan pemilik produk
 * 2026-12-24). Tanpa menu itu (umumnya laptop): link disalin saja.
 */
async function shareWithSheet(app, link) {
  const data = { title: "Carlynk", text: partnerService.shareMessage(), url: link };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function" && (typeof navigator.canShare !== "function" || navigator.canShare(data));
  if (canShare) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error?.name === "AbortError") {
        return;
      }
    }
  }
  const copied = await copyTextToClipboard(link);
  showToast(copied ? `Link Mitra disalin. Tempel di ${app}.` : "Link belum bisa disalin. Tekan lama link di atas untuk menyalin.", { type: copied ? "success" : "error" });
}

/* ---------- Angka ringkas ---------- */

function statsGrid(summary, stats, animate) {
  const daily = Array.isArray(stats?.daily) ? stats.daily : [];
  const last30 = (key) => daily.reduce((sum, row) => sum + (Number(row[key]) || 0), 0);
  const monthly = Array.isArray(stats?.monthly) ? stats.monthly : [];
  const thisMonth = monthly[monthly.length - 1] ?? null;
  const lastMonth = monthly[monthly.length - 2] ?? null;
  const monthTotal = (row) => (Number(row?.accrued) || 0) + (Number(row?.paid_out) || 0);

  const section = document.createElement("section");
  section.id = "partner_home_stats_card";
  section.className = "grid min-w-0 grid-cols-2 gap-3";
  section.setAttribute("aria-label", "Ringkasan");
  // Garis tren: jumlah berjalan 30 hari (klik, daftar, bayar) dan komisi per bulan.
  const running = (key) => {
    let sum = 0;
    return daily.map((row) => (sum += Number(row[key]) || 0));
  };
  const lastMonthName = lastMonth ? monthLong(lastMonth.month).split(" ")[0].slice(0, 3) : "";
  const tiles = [
    { key: "clicks", icon: "link", tone: "blue", label: "Klik link", value: summary.total_clicks, format: formatCount, delta: stats ? last30("clicks") : null, trend: daily.length ? running("clicks") : null, color: PMH_TREND.clicks },
    { key: "registered", icon: "showroom", tone: "orange", label: "Showroom mendaftar", value: summary.showrooms_registered, format: formatCount, delta: stats ? last30("registered") : null, trend: daily.length ? running("registered") : null, color: PMH_TREND.registered },
    { key: "paid", icon: "circleCheck", tone: "green", label: "Sudah bayar", value: summary.showrooms_paid, format: formatCount, delta: stats ? last30("paid") : null, trend: daily.length ? running("paid") : null, color: PMH_TREND.paid },
    thisMonth
      ? { key: "month", icon: "wallet", tone: "gold", label: `Komisi ${monthLong(thisMonth.month).split(" ")[0]}`, value: monthTotal(thisMonth), format: (n) => formatCurrency(n), delta: lastMonth ? monthTotal(thisMonth) - monthTotal(lastMonth) : null, deltaFormat: (n) => `Rp ${compactRupiah(n)}`, deltaNote: lastMonth ? `dari ${lastMonthName}` : "", small: true, trend: monthly.map(monthTotal), color: PMH_TREND.month }
      : { key: "count", icon: "wallet", tone: "gold", label: "Jumlah komisi", value: summary.commission?.count, format: formatCount, delta: null },
  ];
  tiles.forEach((tile) => {
    const tone = PMH_TONES[tile.tone] ?? PMH_TONES.blue;
    const box = document.createElement("div");
    box.id = `partner_home_stat_${tile.key}`;
    box.className = "pmh-rise pmh-card grid min-w-0 content-start gap-2 rounded-[1.25rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-4 shadow-[0_10px_24px_rgba(47,42,38,0.07)]";
    box.style.setProperty("--pmh-tint", tone.tint);
    box.style.background = `linear-gradient(180deg, #ffffff 40%, ${tone.soft} 140%)`;

    // Urutan tulisan: angka dulu (pembaca layar), tampilan: ikon dan label di atas.
    const value = text("strong", `block min-w-0 truncate font-black leading-none tracking-[-0.01em] text-[var(--pb-text-strong)] ${tile.small ? "text-xl" : "text-[1.85rem]"}`, "");
    countUp(value, tile.value, tile.format, { animate, delay: 60 });
    const head = document.createElement("div");
    head.className = "order-first flex min-w-0 items-center gap-2";
    head.append(toneChip(tile.icon, tile.tone, "sm"), text("span", "min-w-0 text-xs font-bold leading-tight text-[var(--pb-text)]", tile.label));
    box.append(value, head);

    if (tile.delta !== null && tile.delta !== undefined) {
      const change = document.createElement("div");
      change.className = "flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1";
      const up = tile.delta > 0;
      const down = tile.delta < 0;
      const pill = document.createElement("span");
      pill.className = "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-black";
      pill.style.background = up || down ? tone.soft : "#f1ece5";
      pill.style.color = up || down ? tone.ink : "#6f665e";
      if (up || down) {
        pill.append(createIcon("arrowRight", { className: `h-3 w-3 ${up ? "-rotate-45" : "rotate-45"}` }));
      }
      const amount = (tile.deltaFormat ?? formatCount)(Math.abs(tile.delta));
      pill.append(text("span", "", `${up ? "+" : down ? "−" : ""}${amount}`));
      change.append(pill, text("span", "whitespace-nowrap text-[11px] font-semibold text-[var(--pb-text-muted)]", tile.deltaNote ?? "30 hari"));
      box.append(change);
    }
    if (tile.trend && tile.trend.length > 1) {
      const spark = sparkline(tile.trend, tile.color, { animate, delay: 160, height: 44, bleed: true, label: `Tren ${tile.label.toLowerCase()}` });
      spark.classList.add("-mx-4", "-mb-4", "mt-1");
      box.append(spark);
    }
    section.append(box);
  });
  return section;
}

/* ---------- Menu cepat ---------- */

/** Tools Mitra: tiga alat yang paling sering dipakai, langsung terbuka di alatnya. */
function toolsCard() {
  const card = document.createElement("section");
  card.id = "partner_home_tools";
  card.className = cardClass();
  tintCard(card, "orange");
  const all = document.createElement("a");
  all.id = "partner_home_tools_all";
  all.href = PARTNER_TOOLS_PATH;
  all.className = "inline-flex shrink-0 items-center gap-1 text-xs font-black text-[var(--pb-text-strong)] no-underline hover:underline";
  all.append(text("span", "", "Semua"), createIcon("chevronRight", { className: "h-3 w-3" }));
  all.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(PARTNER_TOOLS_PATH);
  });
  const grid = document.createElement("div");
  grid.className = "grid min-w-0 grid-cols-3 gap-2";
  [
    { key: "pesan", icon: "whatsapp", tone: "green", title: "Pesan WA" },
    { key: "gambar", icon: "image", tone: "orange", title: "Status WA" },
    { key: "halaman", icon: "globe", tone: "blue", title: "Halaman promosi" },
  ].forEach((item, index) => {
    const path = `${PARTNER_TOOLS_PATH}?alat=${item.key}`;
    const link = document.createElement("a");
    link.id = `partner_home_tools_${item.key}`;
    link.href = path;
    link.style.setProperty("--pmh-i", String(index));
    link.className = "pmh-item grid min-w-0 justify-items-center gap-2 rounded-[1.05rem] border border-[rgba(47,42,38,0.06)] px-2 py-3 text-center no-underline hover:shadow-[0_8px_20px_rgba(47,42,38,0.08)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
    link.style.background = `linear-gradient(160deg, ${(PMH_TONES[item.tone] ?? PMH_TONES.blue).soft}, #ffffff 85%)`;
    link.append(toneChip(item.icon, item.tone), text("span", "min-w-0 text-[11px] font-black leading-tight text-[var(--pb-text-strong)]", item.title));
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigateTo(path);
    });
    grid.append(link);
  });
  card.append(sectionTitle({ icon: "tools", tone: "orange", title: "Tools Mitra", subtitle: "Bahan promosi siap pakai", aside: all }), grid);
  return card;
}

function shortcutsCard(partner) {
  const card = document.createElement("section");
  card.id = "partner_home_shortcuts";
  card.className = cardClass();
  tintCard(card, "blue");
  const grid = document.createElement("div");
  grid.className = "grid min-w-0 grid-cols-2 gap-2.5";
  const bankInfo = partner.has_bank_account === false
    ? "Rekening belum diisi"
    : partner.bank_name
      ? `${partner.bank_name} ${maskAccount(partner.bank_account_number)}`
      : "Data diri dan rekening";
  [
    { key: "showrooms", icon: "showroom", tone: "orange", title: "Showroom", info: "Daftar dan status bayar", path: PARTNER_SHOWROOMS_PATH },
    { key: "commissions", icon: "wallet", tone: "green", title: "Komisi", info: "Riwayat transfer", path: PARTNER_COMMISSIONS_PATH },
    { key: "notifications", icon: "bell", tone: "blue", title: "Notifikasi", info: unreadText(), path: PARTNER_NOTIFICATIONS_PATH },
    { key: "profile", icon: partner.has_bank_account === false ? "triangleWarning" : "bank", tone: partner.has_bank_account === false ? "gold" : "navy", title: "Profil", info: bankInfo, path: PARTNER_PROFILE_PATH, warn: partner.has_bank_account === false },
  ].forEach((item, index) => {
    const link = document.createElement("a");
    link.id = `partner_home_shortcut_${item.key}`;
    link.style.setProperty("--pmh-i", String(index));
    link.href = item.path;
    link.className = "pmh-item pmh-tile grid min-h-[6.25rem] min-w-0 content-between gap-3 rounded-[1.15rem] border border-[rgba(47,42,38,0.06)] p-3.5 no-underline hover:shadow-[0_8px_20px_rgba(47,42,38,0.08)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
    link.style.background = `linear-gradient(160deg, ${(PMH_TONES[item.tone] ?? PMH_TONES.blue).soft}, #ffffff 85%)`;
    const top = document.createElement("div");
    top.className = "flex min-w-0 items-start justify-between gap-2";
    top.append(toneChip(item.icon, item.tone, "lg"), createIcon("chevronRight", { className: "mt-1 h-3.5 w-3.5 text-[var(--pb-text-muted)]" }));
    const bottom = document.createElement("div");
    bottom.className = "grid min-w-0 gap-0.5";
    const info = text("span", `min-w-0 truncate text-[11px] font-semibold ${item.warn ? "text-amber-800" : "text-[var(--pb-text-muted)]"}`, item.info);
    if (item.key === "notifications") {
      info.id = "partner_home_shortcut_notifications_info";
    }
    bottom.append(text("span", "text-sm font-black text-[var(--pb-text-strong)]", item.title), info);
    link.append(top, bottom);
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigateTo(item.path);
    });
    grid.append(link);
  });
  card.append(sectionTitle({ icon: "bolt", tone: "blue", title: "Menu cepat" }), grid);
  return card;
}

function unreadText() {
  const count = Number(notificationService.snapshot?.()?.unreadCount ?? 0);
  return count > 0 ? `${formatCount(count)} belum dibaca` : "Tidak ada yang baru";
}

function paintUnread() {
  const node = typeof document === "undefined" ? null : document.getElementById("partner_home_shortcut_notifications_info");
  if (node) {
    node.textContent = unreadText();
  }
}

function maskAccount(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits ? `••${digits.slice(-4)}` : "";
}

/* ---------- Terbaru ---------- */

function recentShowroomsCard(rows = [], summary = null, animate = false) {
  const card = document.createElement("section");
  card.id = "partner_home_recent_showrooms";
  card.className = cardClass();
  tintCard(card, "orange");
  card.append(sectionHead("Showroom terbaru", "partner_home_showrooms_link", "Lihat semua", PARTNER_SHOWROOMS_PATH, { icon: "showroom", tone: "orange" }));
  const status = showroomStatusBar(summary, { animate });
  if (status) {
    status.classList.add("pmh-item");
    card.append(status);
  }
  const list = Array.isArray(rows) ? rows : [];
  if (!list.length) {
    card.append(text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Belum ada showroom dari link Anda. Bagikan link Mitra ke pemilik showroom mobil."));
    return card;
  }
  const ul = document.createElement("ul");
  ul.className = "grid min-w-0 divide-y divide-[var(--pb-border)]";
  list.forEach((row, index) => {
    const li = document.createElement("li");
    li.id = `partner_home_recent_showroom_${index}`;
    li.style.setProperty("--pmh-i", String(index + 1));
    li.className = "pmh-item flex min-w-0 items-center gap-3 py-2.5 first:pt-0 last:pb-0";
    const avatar = text("span", "grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]", initials(row.name));
    avatar.style.background = avatarTone(row.name).chip;
    const body = document.createElement("div");
    body.className = "grid min-w-0 flex-1 gap-0.5";
    body.append(
      text("span", "truncate text-sm font-bold text-[var(--pb-text-strong)]", row.name),
      text("span", "truncate text-[11px] text-[var(--pb-text-muted)]", [row.city_name, `daftar ${shortDay(row.registered_at)}`].filter(Boolean).join(" · ")),
    );
    li.append(avatar, body, partnerBadge(row.payment_status === "paid" ? "Sudah bayar" : "Belum bayar", row.payment_status === "paid"));
    ul.append(li);
  });
  card.append(ul);
  return card;
}

function recentCommissionsCard(rows = [], summary = null) {
  const card = document.createElement("section");
  card.id = "partner_home_recent_commissions";
  card.className = cardClass();
  tintCard(card, "green");
  card.append(sectionHead("Komisi terbaru", "partner_home_commissions_link", "Riwayat", PARTNER_COMMISSIONS_PATH, { icon: "wallet", tone: "green" }));
  const list = Array.isArray(rows) ? rows : [];
  if (!list.length) {
    card.append(text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", "Belum ada komisi. Komisi tercatat saat showroom dari link Anda membayar paket pertamanya."));
  } else {
    const ul = document.createElement("ul");
    ul.className = "grid min-w-0 divide-y divide-[var(--pb-border)]";
    list.forEach((row, index) => {
      const li = document.createElement("li");
      li.id = `partner_home_recent_commission_${index}`;
      li.style.setProperty("--pmh-i", String(index));
      li.className = "pmh-item flex min-w-0 items-center gap-3 py-2.5 first:pt-0 last:pb-0";
      const paidOut = row.status === "paid_out";
      const mark = document.createElement("span");
      mark.className = `grid h-10 w-10 shrink-0 place-items-center rounded-full ${paidOut ? "bg-[#e3f4e6] text-[#006b12]" : "bg-[#e6f0fc] text-[#1757ac]"}`;
      mark.setAttribute("aria-hidden", "true");
      mark.append(createIcon(paidOut ? "circleCheck" : "clock", { className: "h-4 w-4" }));
      const body = document.createElement("div");
      body.className = "grid min-w-0 flex-1 gap-0.5";
      body.append(
        text("span", "truncate text-sm font-bold text-[var(--pb-text-strong)]", row.showroom_name || "Showroom"),
        text("span", "truncate text-[11px] text-[var(--pb-text-muted)]", [[row.plan_name, row.plan_billing_period].filter(Boolean).join(" "), shortDay(row.accrued_at)].filter(Boolean).join(" · ")),
      );
      const right = document.createElement("div");
      right.className = "grid shrink-0 justify-items-end gap-1";
      right.append(
        text("strong", "text-sm font-black text-[var(--pb-text-strong)]", formatCurrency(row.commission_amount)),
        partnerBadge(row.status === "paid_out" ? "Sudah ditransfer" : "Belum ditransfer", row.status === "paid_out"),
      );
      li.append(mark, body, right);
      ul.append(li);
    });
    card.append(ul);
  }
  if (summary) {
    card.append(payoutNote(summary.next_payout, summary.commission, "partner_home_payout_note"));
  }
  return card;
}

function sectionHead(title, linkId, linkLabel, path, { icon = "list", tone = "blue" } = {}) {
  const link = document.createElement("a");
  link.id = linkId;
  link.href = path;
  link.className = "inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-black text-[var(--pb-brand-secondary)] no-underline hover:bg-[var(--pb-surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--pb-form-focus)]";
  link.append(text("span", "", linkLabel), createIcon("chevronRight", { className: "h-3.5 w-3.5" }));
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(path);
  });
  return sectionTitle({ icon, tone, title, aside: link });
}

/* ---------- Cara mendapat komisi ---------- */

function stepsCard() {
  const card = document.createElement("section");
  card.id = "partner_home_steps_card";
  card.className = cardClass();
  tintCard(card, "gold");
  const list = document.createElement("ol");
  list.className = "relative grid min-w-0 gap-4 before:absolute before:bottom-6 before:left-[1.35rem] before:top-6 before:w-[2px] before:rounded-full before:bg-gradient-to-b before:from-[#43a3e8] before:via-[#34c9a2] before:to-[#f7c552]";
  [
    ["link", "blue", "Bagikan link", "Pemilik showroom membuka link Anda, lalu mendaftar di Carlynk."],
    ["circleCheck", "green", "Showroom membayar", "Saat pembayaran paket pertamanya berhasil, komisi Anda tercatat."],
    ["wallet", "gold", "Komisi ditransfer", "Admin mentransfer komisi ke rekening Anda setiap Senin, minimal Rp50.000."],
  ].forEach(([icon, tone, title, body], index) => {
    const row = document.createElement("li");
    row.style.setProperty("--pmh-i", String(index));
    row.className = "pmh-item relative grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-3";
    const body2 = document.createElement("div");
    body2.className = "grid min-w-0 gap-0.5 pt-0.5";
    body2.append(text("span", "text-sm font-black text-[var(--pb-text-strong)]", title), text("span", "text-xs leading-relaxed text-[var(--pb-text-muted)]", body));
    const chip = toneChip(icon, tone, "lg");
    chip.classList.add("relative", "ring-4", "ring-[var(--pb-surface-card)]");
    row.append(chip, body2);
    list.append(row);
  });
  card.append(sectionTitle({ icon: "sparkles", tone: "gold", title: "Cara mendapat komisi", subtitle: "Tiga langkah sederhana" }), list);
  return card;
}

/* ---------- Bagian kecil ---------- */

const AVATAR_TONES = ["blue", "orange", "green", "gold", "navy"];

/** Warna avatar tetap untuk satu nama showroom. */
function avatarTone(name) {
  const value = String(name ?? "");
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return PMH_TONES[AVATAR_TONES[hash % AVATAR_TONES.length]];
}

function initials(name) {
  const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "S").slice(0, 2)).toUpperCase();
}

function linkButton(id, label, path) {
  const link = document.createElement("a");
  link.id = id;
  link.href = path;
  link.className = partnerButtonClass(false);
  link.append(text("span", "", label), createIcon("chevronRight", { className: "h-4 w-4" }));
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(path);
  });
  return link;
}

function loadingSkeleton() {
  const wrap = document.createElement("div");
  wrap.id = "partner_home_loading";
  wrap.className = "grid min-w-0 gap-4";
  wrap.setAttribute("aria-label", "Memuat data Mitra...");
  wrap.setAttribute("role", "status");
  const block = (className) => {
    const node = document.createElement("div");
    node.className = `animate-pulse rounded-[1.5rem] bg-[color-mix(in_srgb,var(--pb-brand-primary)_9%,white)] ${className}`;
    return node;
  };
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-2 gap-3";
  grid.append(block("h-28"), block("h-28"), block("h-28"), block("h-28"));
  wrap.append(block("h-56 rounded-[1.75rem]"), block("h-40"), grid, block("h-56"));
  return wrap;
}
