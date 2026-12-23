import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";
import {
  PARTNER_CARD,
  createPartnerAccountLayout,
  partnerButtonClass,
  partnerMessage,
  partnerRetry,
  text,
} from "../components/partnerAccountLayout.js";
import { commissionFigures, payoutNote } from "../components/partnerCommissionParts.js";
import { PARTNER_COMMISSIONS_PATH, PARTNER_HOME_PATH, PARTNER_PROFILE_PATH, PARTNER_SHOWROOMS_PATH, partnerService } from "../services/partnerService.js";

/**
 * Beranda akun Mitra Carlynk (/mitra): link Mitra untuk dibagikan, angka
 * ringkas (klik, showroom mendaftar, sudah bayar), dan komisi (total, siap
 * dicairkan, sudah ditransfer). docs/RANCANGAN_MITRA_CARLYNK.md bagian 5.
 */
export function PartnerHomePage() {
  let layout = null;
  let disposed = false;
  const state = { loading: true, partner: null, summary: null, error: "", summaryError: "" };

  function render() {
    if (!layout || disposed) {
      return;
    }
    if (state.loading) {
      layout.setContent(partnerMessage("Memuat data Mitra...", "partner_home_loading"));
      return;
    }
    if (!state.partner) {
      layout.setContent(
        partnerMessage(state.error || "Data Mitra belum bisa dimuat.", "partner_home_error", "error"),
        partnerRetry("partner_home_retry_button", reload),
      );
      return;
    }
    layout.setContent(
      greeting(state.partner),
      linkCard(state.partner),
      state.summary ? statsCard(state.summary) : null,
      state.summary ? commissionCard(state.summary) : null,
      state.summary ? null : partnerMessage(state.summaryError || "Ringkasan Anda belum bisa dimuat.", "partner_home_summary_error", "error"),
      state.summary ? null : partnerRetry("partner_home_summary_retry_button", reload),
      stepsCard(),
    );
  }

  function reload() {
    state.loading = true;
    render();
    load();
  }

  async function load() {
    const [partner, summary] = await Promise.allSettled([partnerService.me(), partnerService.summary()]);
    if (disposed) {
      return;
    }
    state.partner = partner.status === "fulfilled" ? partner.value : null;
    state.error = partner.status === "rejected" ? partner.reason?.message || "" : "";
    state.summary = summary.status === "fulfilled" ? summary.value : null;
    state.summaryError = summary.status === "rejected" ? summary.reason?.message || "" : "";
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      Object.assign(state, { loading: true, partner: null, summary: null, error: "", summaryError: "" });
    },
    mount() {
      layout = createPartnerAccountLayout({ activePath: PARTNER_HOME_PATH, title: "Beranda", pageId: "partner_home_page" });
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

function greeting(partner) {
  const card = document.createElement("section");
  card.id = "partner_home_greeting";
  card.className = "grid min-w-0 gap-1 px-1";
  card.append(
    text("p", "text-base font-black leading-tight text-[var(--pb-text-strong)]", `Halo, ${partner.full_name}`),
    text("p", "text-sm text-[var(--pb-text-muted)]", "Bagikan link Mitra Anda ke pemilik showroom mobil."),
  );
  if (partner.status === "inactive") {
    card.append(partnerMessage("Akun Mitra Anda sedang dinonaktifkan admin. Link Anda tidak mencatat showroom baru, tetapi komisi dari showroom yang sudah tercatat tetap dibayar.", "partner_home_inactive_notice", "warning"));
  }
  // Daftar Mitra tidak meminta rekening; komisi menunggu sampai diisi di Profil.
  if (partner.has_bank_account === false) {
    const notice = document.createElement("div");
    notice.id = "partner_home_bank_notice";
    notice.className = "mt-2 grid min-w-0 gap-2";
    notice.append(
      partnerMessage("Rekening Anda belum diisi. Komisi baru bisa ditransfer setelah rekening diisi di Profil.", "partner_home_bank_notice_text", "warning"),
      linkButton("partner_home_bank_link", "Isi rekening", PARTNER_PROFILE_PATH),
    );
    card.append(notice);
  }
  return card;
}

function linkCard(partner) {
  const link = partnerService.referralLink(partner.referral_code);
  const card = document.createElement("section");
  card.id = "partner_home_link_card";
  card.className = PARTNER_CARD;

  const linkBox = text("p", "min-w-0 rounded-[1rem] bg-[var(--pb-surface-muted)] px-4 py-3 text-sm font-bold text-[var(--pb-text-strong)] [overflow-wrap:anywhere]", link);
  linkBox.id = "partner_home_link_text";

  const copy = document.createElement("button");
  copy.type = "button";
  copy.id = "partner_home_copy_button";
  copy.className = partnerButtonClass(true);
  copy.append(createIcon("link", { className: "h-4 w-4" }), text("span", "", "Salin link"));
  copy.addEventListener("click", async () => {
    const copied = await copyTextToClipboard(link);
    showToast(copied ? "Link Mitra disalin." : "Link belum bisa disalin. Tekan lama link di atas untuk menyalin.", { type: copied ? "success" : "error" });
  });

  const share = document.createElement("a");
  share.id = "partner_home_share_whatsapp_link";
  share.href = partnerService.whatsappShareUrl(link);
  share.target = "_blank";
  share.rel = "noopener noreferrer";
  share.className = partnerButtonClass(false);
  share.append(createIcon("whatsapp", { className: "h-4 w-4" }), text("span", "", "Bagikan ke WhatsApp"));

  const actions = document.createElement("div");
  actions.className = "grid min-w-0 gap-2";
  actions.append(copy, share);
  card.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Link Mitra Anda"),
    linkBox,
    actions,
    text("p", "text-xs leading-relaxed text-[var(--pb-text-muted)]", `Kode Mitra: ${partner.referral_code}. Showroom yang membuka link ini lalu mendaftar dari perangkat yang sama tercatat sebagai showroom bawaan Anda.`),
  );
  return card;
}

function statsCard(summary) {
  const card = document.createElement("section");
  card.id = "partner_home_stats_card";
  card.className = PARTNER_CARD;
  const grid = document.createElement("div");
  grid.className = "grid min-w-0 grid-cols-3 gap-2";
  [
    ["clicks", "Klik link", summary.total_clicks],
    ["registered", "Showroom mendaftar", summary.showrooms_registered],
    ["paid", "Sudah bayar", summary.showrooms_paid],
  ].forEach(([key, label, value]) => {
    const box = document.createElement("div");
    box.id = `partner_home_stat_${key}`;
    box.className = "grid min-w-0 content-start gap-1 rounded-[1rem] bg-[var(--pb-surface-muted)] px-3 py-3";
    box.append(
      text("strong", "text-xl font-black leading-none text-[var(--pb-text-strong)]", new Intl.NumberFormat("id-ID").format(Number(value) || 0)),
      text("span", "text-[11px] font-semibold leading-tight text-[var(--pb-text-muted)]", label),
    );
    grid.append(box);
  });
  card.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Ringkasan"),
    grid,
    linkButton("partner_home_showrooms_link", "Lihat showroom bawaan", PARTNER_SHOWROOMS_PATH),
  );
  return card;
}

function commissionCard(summary) {
  const card = document.createElement("section");
  card.id = "partner_home_commission_card";
  card.className = PARTNER_CARD;
  card.append(
    text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Komisi Anda"),
    commissionFigures(summary.commission, "partner_home"),
    payoutNote(summary.next_payout, summary.commission, "partner_home_payout_note"),
    linkButton("partner_home_commissions_link", "Lihat riwayat komisi", PARTNER_COMMISSIONS_PATH),
  );
  return card;
}

function stepsCard() {
  const card = document.createElement("section");
  card.id = "partner_home_steps_card";
  card.className = PARTNER_CARD;
  const list = document.createElement("ol");
  list.className = "grid min-w-0 gap-2 text-sm text-[var(--pb-text)]";
  [
    "Pemilik showroom membuka link Anda, lalu mendaftar di Carlynk.",
    "Saat pembayaran paket pertamanya berhasil, komisi Anda tercatat.",
    "Komisi ditransfer admin ke rekening Anda setiap Senin, minimal Rp50.000.",
  ].forEach((item, index) => {
    const row = document.createElement("li");
    row.className = "grid min-w-0 grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3";
    row.append(
      text("span", "grid h-7 w-7 place-items-center rounded-full bg-[color-mix(in_srgb,var(--pb-brand-primary)_14%,white)] text-xs font-black text-[var(--pb-brand-secondary)]", String(index + 1)),
      text("span", "pt-0.5 leading-relaxed", item),
    );
    list.append(row);
  });
  card.append(text("h2", "text-sm font-black text-[var(--pb-text-strong)]", "Cara mendapat komisi"), list);
  return card;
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
