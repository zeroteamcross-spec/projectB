import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import {
  createPartnerAccountLayout,
  partnerBadge,
  partnerButtonClass,
  partnerMessage,
  partnerRetry,
  partnerShortDate,
  text,
} from "../components/partnerAccountLayout.js";
import {
  countUp,
  ensurePartnerHomeStyle,
  formatCount,
  prefersReducedMotion,
  revealOnView,
  ring,
} from "../components/partnerHomeCharts.js";
import {
  avatar,
  emptyState,
  filterPills,
  glassNote,
  glassSplit,
  heroCard,
  heroTop,
  pageSkeleton,
  softBox,
  staggerItems,
} from "../components/partnerPageParts.js";
import { PARTNER_HOME_PATH, PARTNER_SHOWROOMS_PATH, partnerService } from "../services/partnerService.js";

const FILTERS = [
  { value: "all", label: "Semua" },
  { value: "paid", label: "Sudah bayar" },
  { value: "unpaid", label: "Belum bayar" },
];

/**
 * Showroom bawaan Mitra (/mitra/showroom): ringkasan (jumlah, sudah bayar,
 * komisinya), pil filter status bayar, lalu kartu tiap showroom: nama, kota,
 * tanggal daftar dan bayar, status, komisinya. Kontak pemilik tidak tampil
 * (keputusan K7). Kartu beranimasi singkat saat masuk layar, sekali.
 */
export function PartnerShowroomsPage() {
  let layout = null;
  let disposed = false;
  let animated = false;
  let stops = [];
  const state = { loading: true, showrooms: [], error: "", filter: "all" };

  function stopReveals() {
    stops.forEach((stop) => stop());
    stops = [];
  }

  function render() {
    if (!layout || disposed) {
      return;
    }
    stopReveals();
    if (state.loading) {
      layout.setContent(pageSkeleton("partner_showrooms_loading", "Memuat showroom bawaan..."));
      return;
    }
    if (state.error) {
      layout.setContent(
        partnerMessage(state.error, "partner_showrooms_error", "error"),
        partnerRetry("partner_showrooms_retry_button", reload),
      );
      return;
    }
    const animate = !animated && !prefersReducedMotion();
    animated = true;
    const root = document.createElement("div");
    root.id = "partner_showrooms_view";
    root.className = `grid min-w-0 gap-4${animate ? " pmh-anim" : ""}`;

    if (!state.showrooms.length) {
      root.append(emptyCard());
    } else {
      const pillsHost = document.createElement("div");
      pillsHost.className = "grid min-w-0";
      const listHost = document.createElement("div");
      listHost.className = "grid min-w-0";
      const paint = (first) => {
        const bar = filters();
        // Ganti filter: pil diam, hanya kartu baru yang muncul singkat.
        if (!first) {
          bar.classList.remove("pmh-rise");
        }
        pillsHost.replaceChildren(bar);
        listHost.replaceChildren(showroomList(state.showrooms, state.filter));
        if (!first && animate) {
          stops.push(revealOnView(listHost));
        }
      };
      const filters = () => filterPills({
        id: "partner_showrooms_filter",
        label: "Filter status bayar",
        value: state.filter,
        options: FILTERS.map((option) => ({ ...option, count: countFor(state.showrooms, option.value) })),
        onChange: (value) => {
          state.filter = value;
          paint(false);
        },
      });
      root.append(summaryHero(state.showrooms, animate), pillsHost, listHost);
      paint(true);
    }
    layout.setContent(root);
    if (animate) {
      stops.push(revealOnView(root));
    }
  }

  function reload() {
    state.loading = true;
    state.error = "";
    render();
    load();
  }

  async function load() {
    try {
      state.showrooms = await partnerService.showrooms();
      state.error = "";
    } catch (error) {
      state.showrooms = [];
      state.error = error?.message || "Daftar showroom belum bisa dimuat.";
    }
    if (disposed) {
      return;
    }
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      animated = false;
      Object.assign(state, { loading: true, showrooms: [], error: "", filter: "all" });
    },
    mount() {
      ensurePartnerHomeStyle();
      layout = createPartnerAccountLayout({ activePath: PARTNER_SHOWROOMS_PATH, title: "Showroom bawaan", pageId: "partner_showrooms_page" });
      render();
      load();
      return layout.root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
      stopReveals();
      layout?.dispose();
      layout = null;
    },
  });
}

function isPaid(showroom) {
  return showroom?.payment_status === "paid";
}

function countFor(list, filter) {
  if (filter === "paid") {
    return list.filter(isPaid).length;
  }
  if (filter === "unpaid") {
    return list.filter((item) => !isPaid(item)).length;
  }
  return list.length;
}

/* ---------- Ringkasan ---------- */

function summaryHero(showrooms, animate) {
  const total = showrooms.length;
  const paid = showrooms.filter(isPaid).length;
  const commission = showrooms.reduce((sum, item) => sum + (isPaid(item) ? Number(item.commission_amount) || 0 : 0), 0);

  const card = heroCard("partner_showrooms_summary");
  const top = heroTop("Showroom dari link Anda");

  const figureRow = document.createElement("div");
  figureRow.className = "flex min-w-0 items-center justify-between gap-4";
  const figure = document.createElement("div");
  figure.id = "partner_showrooms_count";
  figure.className = "grid min-w-0 gap-1";
  const number = text("strong", "block text-[2.6rem] font-black leading-[1.05] tracking-[-0.02em] text-white", "");
  countUp(number, total, formatCount, { animate, delay: 60, duration: 700 });
  figure.append(number, text("span", "text-xs font-semibold text-white/75", `showroom mendaftar, ${formatCount(paid)} sudah bayar`));
  const share = total > 0 ? paid / total : 0;
  const ringWrap = document.createElement("div");
  ringWrap.className = "grid shrink-0 justify-items-center gap-1";
  ringWrap.append(
    ring({ ratio: share, color: "#6fe3b9", track: "rgba(255,255,255,0.18)", size: 78, stroke: 8, label: `${Math.round(share * 100)}%`, labelColor: "#ffffff", animate, delay: 160 }),
    text("span", "text-[10px] font-bold text-white/70", "sudah bayar"),
  );
  figureRow.append(figure, ringWrap);

  const paidNode = text("strong", "", "");
  countUp(paidNode, paid, formatCount, { animate, delay: 140 });
  const unpaidNode = text("strong", "", "");
  countUp(unpaidNode, total - paid, formatCount, { animate, delay: 220 });
  const split = glassSplit([
    { id: "partner_showrooms_paid_total", label: "Sudah bayar", valueNode: paidNode },
    { id: "partner_showrooms_unpaid_total", label: "Belum bayar", valueNode: unpaidNode },
  ]);

  const note = glassNote("wallet", commission > 0
    ? `Komisi dari showroom ini: ${formatCurrency(commission)}`
    : "Komisi tercatat saat showroom membayar paket pertamanya.", "partner_showrooms_commission_note");

  staggerItems([top, figureRow, split, note]);
  card.append(top, figureRow, split, note);
  return card;
}

/* ---------- Daftar ---------- */

function showroomList(showrooms, filter) {
  const rows = showrooms.map((showroom, index) => ({ showroom, index })).filter(({ showroom }) => (
    filter === "paid" ? isPaid(showroom) : filter === "unpaid" ? !isPaid(showroom) : true
  ));
  if (!rows.length) {
    const empty = partnerMessage(filter === "paid" ? "Belum ada showroom yang membayar." : "Semua showroom sudah membayar.", "partner_showrooms_filter_empty");
    empty.classList.add("text-center");
    return empty;
  }
  const list = document.createElement("ul");
  list.id = "partner_showrooms_list";
  list.className = "grid min-w-0 gap-3";
  rows.forEach(({ showroom, index }) => list.append(showroomCard(showroom, index)));
  return list;
}

function showroomCard(showroom, index) {
  const paid = isPaid(showroom);
  const item = document.createElement("li");
  item.id = `partner_showroom_${index}`;
  item.className = "pmh-rise pmh-card grid min-w-0 gap-3 rounded-[1.35rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-4 shadow-[0_10px_24px_rgba(47,42,38,0.07)]";
  item.style.setProperty("--pmh-tint", paid ? "rgba(0,184,148,.12)" : "rgba(242,166,0,.12)");

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-center gap-3";
  const title = document.createElement("div");
  title.className = "grid min-w-0 flex-1 gap-0.5";
  title.append(
    text("p", "text-sm font-black text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", showroom.name),
    text("p", "flex min-w-0 items-center gap-1 text-xs text-[var(--pb-text-muted)]", ""),
  );
  const meta = title.lastChild;
  if (showroom.city_name) {
    meta.append(createIcon("location", { className: "h-3 w-3 shrink-0" }), text("span", "truncate", showroom.city_name));
  } else {
    meta.append(text("span", "truncate", "Kota belum diisi"));
  }
  top.append(avatar(showroom.name), title, partnerBadge(paid ? "Sudah bayar" : "Belum bayar", paid, `partner_showroom_${index}_status`));

  item.append(top, progress(showroom, paid), commissionBox(showroom, paid, index));
  staggerItems([...item.children]);
  return item;
}

/** Dua langkah: Daftar → Bayar paket, dengan tanggalnya. */
function progress(showroom, paid) {
  const wrap = document.createElement("ol");
  wrap.className = "grid min-w-0 grid-cols-[auto_minmax(1.5rem,1fr)_auto] items-center gap-2";
  wrap.setAttribute("aria-label", "Tahap showroom");
  const step = (done, label, date) => {
    const li = document.createElement("li");
    li.className = "flex min-w-0 items-center gap-1.5";
    const dot = document.createElement("span");
    dot.className = `grid h-5 w-5 shrink-0 place-items-center rounded-full ${done ? "bg-[#008a17] text-white" : "border-2 border-dashed border-[#d6c9b8] bg-white"}`;
    dot.setAttribute("aria-hidden", "true");
    if (done) {
      dot.append(createIcon("circleCheck", { className: "h-3 w-3" }));
    }
    const words = document.createElement("span");
    words.className = "grid min-w-0 leading-tight";
    words.append(text("span", `text-[11px] font-black ${done ? "text-[var(--pb-text-strong)]" : "text-[var(--pb-text-muted)]"}`, label), text("span", "text-[10.5px] text-[var(--pb-text-muted)]", date));
    li.append(dot, words);
    return li;
  };
  const line = document.createElement("li");
  line.className = `h-[2px] rounded-full ${paid ? "bg-[#008a17]" : "bg-[repeating-linear-gradient(90deg,#d6c9b8_0_6px,transparent_6px_10px)]"}`;
  line.setAttribute("aria-hidden", "true");
  wrap.append(
    step(true, "Daftar", partnerShortDate(showroom.registered_at)),
    line,
    step(paid, "Bayar paket", paid ? partnerShortDate(showroom.paid_at) : "Menunggu"),
  );
  return wrap;
}

function commissionBox(showroom, paid, index) {
  const id = `partner_showroom_${index}_commission`;
  if (!paid) {
    return softBox({ id, icon: "clock", tone: "gold", children: [text("span", "min-w-0", "Komisi tercatat setelah pembayaran paket pertamanya berhasil.")] });
  }
  if (!showroom.commission_amount) {
    return softBox({ id, icon: "info", tone: "muted", children: [text("span", "min-w-0", "Tanpa komisi untuk paket yang dipilih.")] });
  }
  return softBox({
    id,
    icon: "wallet",
    tone: "green",
    children: [
      text("span", "min-w-0 flex-1", "Komisi Anda"),
      text("strong", "shrink-0 text-sm font-black text-[#0b5d1e]", formatCurrency(showroom.commission_amount)),
    ],
  });
}

function emptyCard() {
  const share = document.createElement("a");
  share.href = PARTNER_HOME_PATH;
  share.id = "partner_showrooms_share_link";
  share.className = partnerButtonClass(true);
  share.append(createIcon("link", { className: "h-4 w-4" }), text("span", "", "Bagikan link Mitra"));
  share.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(PARTNER_HOME_PATH);
  });
  return emptyState({
    id: "partner_showrooms_empty",
    icon: "showroom",
    tone: "orange",
    title: "Belum ada showroom",
    body: "Showroom yang mendaftar lewat link Anda akan tampil di sini, lengkap dengan status pembayaran dan komisinya.",
    action: share,
  });
}
