import { createPageLifecycle } from "../../../core/lifecycle.js";
import { navigateTo } from "../../../core/router.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { copyTextToClipboard } from "../../../utils/copyTextToClipboard.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { createPartnerAccountLayout, partnerMessage, partnerRetry, text } from "../components/partnerAccountLayout.js";
import { PMH_TONES, ensurePartnerHomeStyle, prefersReducedMotion, revealOnView, toneChip } from "../components/partnerHomeCharts.js";
import { glassNote, heroCard, heroTop, pageSkeleton } from "../components/partnerPageParts.js";
import { promoMakerCard, qrCard } from "../components/partnerPromoMaker.js";
import { closePhotoViewer } from "../../public/components/publicPhotoViewer.js";
import { commissionCard, landingCard, messagesCard, settingsCard } from "../components/partnerToolsPanels.js";
import { PARTNER_PROFILE_PATH, PARTNER_TOOLS_PATH, partnerService } from "../services/partnerService.js";
import { printableLink, readableWhatsapp, startingPrice } from "../services/partnerToolsContent.js";

/**
 * Tools Mitra (/mitra/tools): alat pendukung promosi untuk Mitra Carlynk.
 * Pesan WhatsApp siap kirim, gambar promosi (Status WA, postingan, flyer),
 * QR code, pratinjau tombol WhatsApp "Butuh info lebih lanjut?" di carlynk.id, hitung
 * komisi per paket, dan data promosi (sapaan serta nomor WhatsApp).
 * docs/RANCANGAN_MITRA_CARLYNK.md bagian 11.
 *
 * Satu alat tampil sekaligus; ubin di atas memilih alatnya. ?alat=<id>
 * membuka alat tertentu (dipakai kartu Tools di Beranda).
 */
export const PARTNER_TOOLS = Object.freeze([
  { id: "pesan", icon: "whatsapp", tone: "green", title: "Pesan WhatsApp", info: "Teks siap kirim" },
  { id: "gambar", icon: "image", tone: "orange", title: "Gambar promosi", info: "Status WA dan flyer" },
  { id: "qr", icon: "qr", tone: "navy", title: "QR Code", info: "Untuk dicetak" },
  { id: "halaman", icon: "globe", tone: "blue", title: "Halaman promosi", info: "Nama Anda di carlynk.id" },
  { id: "komisi", icon: "percent", tone: "gold", title: "Hitung komisi", info: "Komisi tiap paket" },
  { id: "data", icon: "settings", tone: "sand", title: "Data promosi", info: "Sapaan dan nomor WA" },
]);

const GREETING_MAX_LENGTH = 80;

/** Alat dari ?alat=, atau alat pertama. */
export function toolFromSearch(search = "") {
  try {
    const wanted = new URLSearchParams(String(search ?? "")).get("alat");
    return PARTNER_TOOLS.some((tool) => tool.id === wanted) ? wanted : PARTNER_TOOLS[0].id;
  } catch {
    return PARTNER_TOOLS[0].id;
  }
}

export function PartnerToolsPage() {
  let layout = null;
  let disposed = false;
  let stopReveal = null;
  let stopPanelReveal = null;
  let animateCards = false;
  let toolsHost = null;
  let panelHost = null;
  const state = freshState();

  function freshState() {
    return {
      loading: true,
      partner: null,
      price: null,
      error: "",
      tool: PARTNER_TOOLS[0].id,
      choice: { format: "status", theme: "teal" },
      rates: { list: null, loading: false, error: "" },
      draft: { promo_greeting: "", is_phone_public: true },
      errors: {},
      saving: false,
      saveError: "",
    };
  }

  function render() {
    if (!layout || disposed) {
      return;
    }
    stopReveal?.();
    stopReveal = null;
    stopPanelReveal?.();
    stopPanelReveal = null;
    if (state.loading) {
      layout.setContent(pageSkeleton("partner_tools_loading", "Memuat Tools Mitra...", ["h-40 rounded-[1.75rem]", "h-56", "h-72"]));
      return;
    }
    if (!state.partner) {
      layout.setContent(
        partnerMessage(state.error || "Data Mitra belum bisa dimuat.", "partner_tools_error", "error"),
        partnerRetry("partner_tools_retry_button", reload),
      );
      return;
    }
    const animate = !prefersReducedMotion();
    animateCards = animate;
    const root = document.createElement("div");
    root.id = "partner_tools_view";
    root.className = `grid min-w-0 gap-4${animate ? " pmh-anim" : ""}`;
    toolsHost = document.createElement("section");
    toolsHost.id = "partner_tools_menu";
    toolsHost.setAttribute("aria-label", "Pilih alat");
    panelHost = document.createElement("div");
    panelHost.id = "partner_tools_panel";
    panelHost.className = "grid min-w-0 gap-4 scroll-mt-4";
    root.append(hero(), toolsHost, panelHost);
    layout.setContent(root);
    paintTools({ first: true });
    paintPanel("first");
    if (animate) {
      stopReveal = revealOnView(root);
    }
  }

  function hero() {
    const card = heroCard("partner_tools_hero");
    card.append(
      heroTop("Alat promosi Mitra", state.partner.referral_code),
      text("p", "text-[1.35rem] font-black leading-tight text-white", "Promosikan Carlynk dengan nama Anda"),
      text("p", "-mt-2 text-xs leading-relaxed text-white/75", "Setiap pesan, gambar, dan QR di sini memuat link Mitra Anda. Showroom yang mendaftar lewat link itu tercatat sebagai showroom Anda."),
      glassNote("link", data().linkText, "partner_tools_hero_link"),
    );
    return card;
  }

  function paintTools({ first = false } = {}) {
    if (!toolsHost) {
      return;
    }
    const grid = document.createElement("div");
    grid.className = "grid min-w-0 grid-cols-2 gap-2.5";
    PARTNER_TOOLS.forEach((tool, index) => {
      const active = tool.id === state.tool;
      const colors = PMH_TONES[tool.tone] ?? PMH_TONES.blue;
      const tile = document.createElement("button");
      tile.type = "button";
      tile.id = `partner_tools_tile_${tool.id}`;
      tile.setAttribute("aria-pressed", active ? "true" : "false");
      tile.style.setProperty("--pmh-i", String(index));
      tile.className = `pmh-item grid min-h-[5.75rem] min-w-0 content-between gap-2.5 rounded-[1.15rem] border p-3.5 text-left transition hover:shadow-[0_8px_20px_rgba(47,42,38,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)] ${active ? "border-transparent shadow-[0_10px_24px_rgba(47,42,38,0.12)]" : "border-[rgba(47,42,38,0.06)]"}`;
      tile.style.background = `linear-gradient(160deg, ${colors.soft}, #ffffff 85%)`;
      if (active) {
        tile.style.boxShadow = `inset 0 0 0 2px ${colors.ink}, 0 10px 24px rgba(47,42,38,0.12)`;
      }
      const chip = toneChip(tool.icon === "qr" ? "image" : tool.icon, tool.tone, "md");
      if (tool.icon === "qr") {
        chip.replaceChildren(qrGlyph());
      }
      const words = document.createElement("span");
      words.className = "grid min-w-0 gap-0.5";
      words.append(
        text("span", "truncate text-sm font-black text-[var(--pb-text-strong)]", tool.title),
        text("span", "truncate text-[11px] font-semibold text-[var(--pb-text-muted)]", tool.info),
      );
      tile.append(chip, words);
      tile.addEventListener("click", () => openTool(tool.id, { scroll: true }));
      grid.append(tile);
    });
    toolsHost.replaceChildren(grid);
    if (!first) {
      // Ubin hanya berganti tanda aktif: tanpa animasi masuk lagi.
      settle(toolsHost);
    }
  }

  /**
   * mode: "first" (ikut animasi halaman), "reveal" (alat baru dibuka:
   * kartunya muncul saat terlihat), atau "settle" (isi kartu yang sama
   * berganti, mis. ukuran gambar: langsung tampil tanpa animasi ulang).
   * Kartu (.pmh-rise) di halaman beranimasi diam tersembunyi sampai
   * diamati revealOnView(), jadi kartu yang diganti harus diurus di sini.
   */
  function paintPanel(mode = "settle") {
    if (!panelHost) {
      return;
    }
    const partner = state.partner;
    const info = data();
    let node = null;
    if (state.tool === "pesan") {
      node = messagesCard({ data: info });
    } else if (state.tool === "gambar") {
      node = promoMakerCard({
        data: info,
        choice: state.choice,
        phoneHidden: !partner.is_phone_public,
        onChoice: (choice) => {
          state.choice = choice;
          paintPanel("settle");
        },
        onOpenSettings: () => openTool("data", { scroll: true }),
      });
    } else if (state.tool === "qr") {
      node = qrCard({ data: info });
    } else if (state.tool === "halaman") {
      node = landingCard({ data: info, partner, onOpenSettings: () => openTool("data", { scroll: true }), onCopyLink: copyLink });
    } else if (state.tool === "komisi") {
      // Dimuat saat alat ini pertama kali dibuka.
      if (state.rates.list === null && !state.rates.loading && !state.rates.error) {
        void loadRates();
      }
      node = commissionCard({ rates: state.rates.list, loading: state.rates.loading, error: state.rates.error, onRetry: () => loadRates({ repaint: true }) });
    } else {
      node = settingsCard({
        partner,
        draft: state.draft,
        errors: state.errors,
        saving: state.saving,
        error: state.saveError,
        maxLength: GREETING_MAX_LENGTH,
        // Mengetik tidak menggambar ulang kartu, supaya kursor tidak hilang.
        onChange: (patch) => Object.assign(state.draft, patch),
        onSave: save,
        onOpenProfile: () => navigateTo(PARTNER_PROFILE_PATH),
      });
    }
    panelHost.replaceChildren(node);
    stopPanelReveal?.();
    stopPanelReveal = null;
    if (mode === "first" || !animateCards) {
      return;
    }
    if (mode === "reveal") {
      stopPanelReveal = revealOnView(panelHost);
    } else {
      settle(panelHost);
    }
  }

  function openTool(id, { scroll = false } = {}) {
    if (!PARTNER_TOOLS.some((tool) => tool.id === id)) {
      return;
    }
    state.tool = id;
    paintTools();
    paintPanel("reveal");
    rememberTool(id);
    if (scroll && panelHost) {
      panelHost.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }

  /** Data Mitra untuk pesan, gambar, dan QR. */
  function data() {
    const partner = state.partner ?? {};
    const link = partnerService.referralLink(partner.referral_code ?? "");
    return {
      code: partner.referral_code ?? "",
      name: String(partner.full_name ?? "").trim(),
      city: String(partner.city_name ?? "").trim(),
      whatsapp: partner.is_phone_public ? readableWhatsapp(partner.phone_number) : "",
      greeting: String(partner.promo_greeting ?? "").trim(),
      link,
      linkText: printableLink(link),
      price: state.price?.label ?? "",
      priceText: state.price?.text ?? "",
    };
  }

  async function copyLink() {
    const copied = await copyTextToClipboard(data().link);
    showToast(copied ? "Link Mitra disalin." : "Link belum bisa disalin. Tekan lama link di atas untuk menyalin.", { type: copied ? "success" : "error" });
  }

  async function loadRates({ repaint = false } = {}) {
    state.rates = { list: null, loading: true, error: "" };
    if (repaint && state.tool === "komisi") {
      paintPanel();
    }
    try {
      const list = await partnerService.commissionRates();
      state.rates = { list, loading: false, error: "" };
    } catch (error) {
      state.rates = { list: null, loading: false, error: error?.message || "Komisi per paket belum bisa dimuat." };
    }
    if (!disposed && state.tool === "komisi") {
      paintPanel();
    }
  }

  async function save() {
    if (state.saving) {
      return;
    }
    state.saving = true;
    state.saveError = "";
    state.errors = {};
    paintPanel();
    try {
      const partner = await partnerService.updatePromo({
        promo_greeting: String(state.draft.promo_greeting ?? ""),
        is_phone_public: Boolean(state.draft.is_phone_public),
      });
      if (disposed) {
        return;
      }
      if (partner) {
        state.partner = partner;
      }
      resetDraft();
      state.saving = false;
      showToast("Data promosi tersimpan.", { type: "success" });
    } catch (error) {
      if (disposed) {
        return;
      }
      state.saving = false;
      const errors = error?.errors && !Array.isArray(error.errors) ? error.errors : {};
      state.errors = Object.fromEntries(Object.entries(errors).map(([key, value]) => [key, Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "")]));
      state.saveError = Object.keys(state.errors).length ? "" : error?.message || "Data promosi belum tersimpan. Coba lagi.";
    }
    paintPanel();
    if (state.errors.promo_greeting) {
      panelHost?.querySelector("#partner_tools_settings_greeting")?.focus();
    }
  }

  function resetDraft() {
    state.draft = {
      promo_greeting: String(state.partner?.promo_greeting ?? ""),
      is_phone_public: state.partner?.is_phone_public !== false,
    };
  }

  function reload() {
    state.loading = true;
    state.error = "";
    render();
    load();
  }

  async function load() {
    const [partner, pricing] = await Promise.allSettled([partnerService.me(), adminMasterService.getPricingMaster()]);
    if (disposed) {
      return;
    }
    state.partner = partner.status === "fulfilled" ? partner.value : null;
    state.error = partner.status === "rejected" ? partner.reason?.message || "" : "";
    // Harga gagal dimuat: pesan dan gambar dibuat tanpa kalimat harga.
    state.price = pricing.status === "fulfilled" ? startingPrice(pricing.value?.data?.plans) : null;
    resetDraft();
    state.loading = false;
    render();
  }

  return createPageLifecycle({
    bootstrap() {
      disposed = false;
      Object.assign(state, freshState(), { tool: toolFromSearch(globalThis.window?.location?.search) });
    },
    mount() {
      ensurePartnerHomeStyle();
      layout = createPartnerAccountLayout({ activePath: PARTNER_TOOLS_PATH, title: "Tools Mitra", pageId: "partner_tools_page" });
      render();
      load();
      return layout.root;
    },
    hydrate() {
      render();
    },
    dispose() {
      disposed = true;
      // Gambar layar penuh dipasang di <body>; ikut ditutup saat halaman ditinggal.
      closePhotoViewer();
      stopReveal?.();
      stopReveal = null;
      stopPanelReveal?.();
      stopPanelReveal = null;
      toolsHost = null;
      panelHost = null;
      layout?.dispose();
      layout = null;
    },
  });
}

/** Kartu dan isinya langsung tampil, tanpa animasi masuk. */
function settle(host) {
  host.querySelectorAll(".pmh-rise, .pmh-item").forEach((node) => {
    node.style.animation = "none";
    node.classList.add("pmh-in");
  });
}

/** ?alat= mengikuti alat yang dibuka, supaya muat ulang dan tombol kembali membuka alat yang sama. */
function rememberTool(id) {
  try {
    const url = new URL(globalThis.window.location.href);
    url.searchParams.set("alat", id);
    globalThis.window.history.replaceState(globalThis.window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Alamat tidak bisa diubah: alatnya tetap terbuka di halaman ini.
  }
}

/** Ikon QR kecil (pustaka ikon aplikasi tidak memuat ikon QR). */
function qrGlyph() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("class", "h-4 w-4");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "currentColor");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M1 1h6v6H1V1zm1.5 1.5v3h3v-3h-3zM9 1h6v6H9V1zm1.5 1.5v3h3v-3h-3zM1 9h6v6H1V9zm1.5 1.5v3h3v-3h-3zM3 3h2v2H3zM11 3h2v2h-2zM3 11h2v2H3zM9 9h2v2H9zM11 11h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM13 13h2v2h-2z");
  svg.append(path);
  return svg;
}

