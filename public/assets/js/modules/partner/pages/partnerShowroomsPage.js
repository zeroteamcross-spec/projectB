import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import {
  PARTNER_CARD,
  createPartnerAccountLayout,
  partnerBadge,
  partnerButtonClass,
  partnerMessage,
  partnerRetry,
  partnerShortDate,
  text,
} from "../components/partnerAccountLayout.js";
import { PARTNER_HOME_PATH, PARTNER_SHOWROOMS_PATH, partnerService } from "../services/partnerService.js";

/**
 * Showroom bawaan Mitra (/mitra/showroom): nama, kota, tanggal daftar,
 * status bayar, dan komisinya. Kontak pemilik tidak tampil (keputusan K7).
 */
export function PartnerShowroomsPage() {
  let layout = null;
  let disposed = false;
  const state = { loading: true, showrooms: [], error: "" };

  function render() {
    if (!layout || disposed) {
      return;
    }
    if (state.loading) {
      layout.setContent(partnerMessage("Memuat showroom bawaan...", "partner_showrooms_loading"));
      return;
    }
    if (state.error) {
      layout.setContent(
        partnerMessage(state.error, "partner_showrooms_error", "error"),
        partnerRetry("partner_showrooms_retry_button", reload),
      );
      return;
    }
    if (!state.showrooms.length) {
      layout.setContent(emptyCard());
      return;
    }
    const paid = state.showrooms.filter((item) => item.payment_status === "paid").length;
    const intro = text("p", "px-1 text-sm text-[var(--pb-text-muted)]", `${state.showrooms.length} showroom mendaftar lewat link Anda, ${paid} sudah membayar paket pertamanya.`);
    intro.id = "partner_showrooms_count";
    const list = document.createElement("ul");
    list.id = "partner_showrooms_list";
    list.className = "grid min-w-0 gap-3";
    state.showrooms.forEach((showroom, index) => list.append(showroomCard(showroom, index)));
    layout.setContent(intro, list);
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
      Object.assign(state, { loading: true, showrooms: [], error: "" });
    },
    mount() {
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
      layout?.dispose();
      layout = null;
    },
  });
}

function showroomCard(showroom, index) {
  const paid = showroom.payment_status === "paid";
  const item = document.createElement("li");
  item.id = `partner_showroom_${index}`;
  item.className = "grid min-w-0 gap-2 rounded-[1.25rem] border border-[var(--pb-border)] bg-[var(--pb-surface-card)] p-4 shadow-[var(--pb-shadow-soft)]";

  const top = document.createElement("div");
  top.className = "flex min-w-0 items-start justify-between gap-3";
  const title = document.createElement("div");
  title.className = "grid min-w-0 gap-0.5";
  title.append(
    text("p", "text-sm font-black text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", showroom.name),
    text("p", "text-xs text-[var(--pb-text-muted)]", [showroom.city_name, `Daftar ${partnerShortDate(showroom.registered_at)}`].filter(Boolean).join(" · ")),
  );
  top.append(title, partnerBadge(paid ? "Sudah bayar" : "Belum bayar", paid, `partner_showroom_${index}_status`));

  let commission;
  if (!paid) {
    commission = "Komisi tercatat setelah pembayaran paket pertamanya berhasil.";
  } else if (showroom.commission_amount) {
    commission = `Komisi ${formatCurrency(showroom.commission_amount)} · bayar ${partnerShortDate(showroom.paid_at)}`;
  } else {
    commission = `Tanpa komisi untuk paket yang dipilih · bayar ${partnerShortDate(showroom.paid_at)}`;
  }
  const commissionLine = text("p", paid && showroom.commission_amount ? "text-xs font-bold text-[var(--pb-text-strong)]" : "text-xs text-[var(--pb-text-muted)]", commission);
  commissionLine.id = `partner_showroom_${index}_commission`;
  item.append(top, commissionLine);
  return item;
}

function emptyCard() {
  const card = document.createElement("section");
  card.id = "partner_showrooms_empty";
  card.className = PARTNER_CARD;
  const share = document.createElement("a");
  share.href = PARTNER_HOME_PATH;
  share.id = "partner_showrooms_share_link";
  share.className = partnerButtonClass(true);
  share.textContent = "Bagikan link Mitra";
  share.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(PARTNER_HOME_PATH);
  });
  card.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Belum ada showroom"),
    text("p", "text-sm leading-relaxed text-[var(--pb-text-muted)]", "Showroom yang mendaftar lewat link Anda akan tampil di sini, lengkap dengan status pembayaran dan komisinya."),
    share,
  );
  return card;
}
