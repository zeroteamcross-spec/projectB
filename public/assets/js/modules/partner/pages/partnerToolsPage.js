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
import { createToolSheet } from "../components/partnerToolSheet.js";
import { PARTNER_PROFILE_PATH, PARTNER_TOOLS_PATH, partnerService } from "../services/partnerService.js";
import { printableLink, promoPlans, readableWhatsapp, startingPrice } from "../services/partnerToolsContent.js";

/**
 * Tools Mitra (/mitra/tools): alat pendukung promosi untuk Mitra Carlynk.
 * Pesan WhatsApp siap kirim, gambar promosi (Status WA, postingan, flyer),
 * QR code, pratinjau tombol WhatsApp "Butuh info lebih lanjut?" di carlynk.id, hitung
 * komisi per paket, dan data promosi (sapaan serta nomor WhatsApp).
 * docs/RANCANGAN_MITRA_CARLYNK.md bagian 11.
 *
 * Ubin membuka alatnya di popup layar penuh (keputusan pemilik produk
 * 2026-12-24); hanya tombol X yang menutupnya.
 *
 * Promosi per paket (2026-12-24): Pesan WhatsApp, Gambar promosi, dan QR Code
 * punya pilihan paket yang sama. "Semua paket" = harga mulai dan link
 * carlynk.id; satu paket = harga opsi utama paket itu dari Master Harga
 * (dimuat setiap halaman dibuka) dan link Daftar Showroom dengan paket itu
 * terpilih. ?alat=<id> langsung membuka
 * popup alat itu (dipakai kartu Tools di Beranda, dan muat ulang).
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

/** Alat dari ?alat=, atau "" (tanpa popup) bila tidak ada atau tidak dikenal. */
export function toolFromSearch(search = "") {
  try {
    const wanted = new URLSearchParams(String(search ?? "")).get("alat");
    return PARTNER_TOOLS.some((tool) => tool.id === wanted) ? wanted : "";
  } catch {
    return "";
  }
}

export function PartnerToolsPage() {
  let layout = null;
  let disposed = false;
  let stopReveal = null;
  let toolsHost = null;
  let sheet = null;
  const state = freshState();

  function freshState() {
    return {
      loading: true,
      partner: null,
      price: null,
      // Paket yang bisa dipromosikan (promoPlans) dan yang dipilih; "" = semua paket.
      plans: [],
      planId: "",
      error: "",
      // Alat yang popupnya terbuka, "" bila tidak ada.
      tool: "",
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
    const root = document.createElement("div");
    root.id = "partner_tools_view";
    root.className = `grid min-w-0 gap-4${animate ? " pmh-anim" : ""}`;
    toolsHost = document.createElement("section");
    toolsHost.id = "partner_tools_menu";
    toolsHost.setAttribute("aria-label", "Pilih alat");
    root.append(hero(), toolsHost);
    layout.setContent(root);
    paintTools();
    if (animate) {
      stopReveal = revealOnView(root);
    }
    if (state.tool) {
      openTool(state.tool);
    }
  }

  function hero() {
    const card = heroCard("partner_tools_hero");
    card.append(
      heroTop("Alat promosi Mitra", state.partner.referral_code),
      text("p", "text-[1.35rem] font-black leading-tight text-white", "Promosikan Carlynk dengan nama Anda"),
      text("p", "-mt-2 text-xs leading-relaxed text-white/75", "Setiap pesan, gambar, dan QR di sini memuat link Mitra Anda. Showroom yang mendaftar lewat link itu tercatat sebagai showroom Anda."),
      glassNote("link", data({ general: true }).linkText, "partner_tools_hero_link"),
    );
    return card;
  }

  function paintTools() {
    if (!toolsHost) {
      return;
    }
    const grid = document.createElement("div");
    grid.className = "grid min-w-0 grid-cols-2 gap-2.5";
    PARTNER_TOOLS.forEach((tool, index) => {
      const colors = PMH_TONES[tool.tone] ?? PMH_TONES.blue;
      const tile = document.createElement("button");
      tile.type = "button";
      tile.id = `partner_tools_tile_${tool.id}`;
      tile.setAttribute("aria-haspopup", "dialog");
      tile.style.setProperty("--pmh-i", String(index));
      tile.className = "pmh-item grid min-h-[5.75rem] min-w-0 content-between gap-2.5 rounded-[1.15rem] border border-[rgba(47,42,38,0.06)] p-3.5 text-left transition hover:shadow-[0_8px_20px_rgba(47,42,38,0.08)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-form-focus)]";
      tile.style.background = `linear-gradient(160deg, ${colors.soft}, #ffffff 85%)`;
      const chip = toolChip(tool);
      const words = document.createElement("span");
      words.className = "grid min-w-0 gap-0.5";
      words.append(
        text("span", "truncate text-sm font-black text-[var(--pb-text-strong)]", tool.title),
        text("span", "truncate text-[11px] font-semibold text-[var(--pb-text-muted)]", tool.info),
      );
      tile.append(chip, words);
      tile.addEventListener("click", () => openTool(tool.id));
      grid.append(tile);
    });
    toolsHost.replaceChildren(grid);
  }

  /**
   * Isi popup untuk alat yang terbuka. Popup ada di luar akar halaman yang
   * beranimasi (.pmh-anim), jadi kartunya langsung tampil tanpa menunggu
   * revealOnView().
   */
  function paintPanel() {
    const panelHost = sheet?.isOpen ? sheet.body : null;
    if (!panelHost || !state.tool) {
      return;
    }
    const partner = state.partner;
    const info = data();
    // Pilihan paket, sama untuk Pesan, Gambar, dan QR.
    const plan = {
      plans: state.plans,
      planId: info.plan?.id ?? "",
      starting: state.price,
      onPlan: (id) => {
        state.planId = id;
        paintPanel();
      },
    };
    let node = null;
    if (state.tool === "pesan") {
      node = messagesCard({ data: info, ...plan });
    } else if (state.tool === "gambar") {
      node = promoMakerCard({
        data: info,
        ...plan,
        choice: state.choice,
        phoneHidden: !partner.is_phone_public,
        onChoice: (choice) => {
          state.choice = choice;
          paintPanel();
        },
        onOpenSettings: () => openTool("data"),
      });
    } else if (state.tool === "qr") {
      node = qrCard({ data: info, ...plan });
    } else if (state.tool === "halaman") {
      node = landingCard({ data: data({ general: true }), partner, onOpenSettings: () => openTool("data"), onCopyLink: copyLink });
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
    // Nama alat sudah ada di kepala popup: judul kartu dilepas, keterangannya
    // pindah ke kepala supaya tidak tertulis dua kali.
    const tool = PARTNER_TOOLS.find((item) => item.id === state.tool);
    sheet.setInfo(liftTitle(node, tool?.title) || tool?.info || "");
    panelHost.replaceChildren(node);
  }

  /** Buka popup alat id; popup yang sudah terbuka berganti isi (mis. ke Data promosi). */
  function openTool(id) {
    const tool = PARTNER_TOOLS.find((item) => item.id === id);
    if (!tool || !layout || disposed) {
      return;
    }
    state.tool = id;
    sheet ??= createToolSheet({ background: layout.root, onClose: closeTool });
    sheet.setTool(tool, toolChip(tool));
    sheet.open();
    paintPanel();
    rememberTool(id);
  }

  function closeTool() {
    const id = state.tool;
    state.tool = "";
    sheet?.close();
    rememberTool("");
    toolsHost?.querySelector(`#partner_tools_tile_${id}`)?.focus({ preventScroll: true });
  }

  /**
   * Data Mitra untuk pesan, gambar, dan QR, untuk paket yang dipilih.
   * general: link carlynk.id dan harga mulai, apa pun paket yang dipilih
   * (kartu atas, Halaman promosi, salin link).
   */
  function data({ general = false } = {}) {
    const partner = state.partner ?? {};
    const code = partner.referral_code ?? "";
    const plan = general ? null : state.plans.find((item) => item.id === state.planId) ?? null;
    const link = plan ? partnerService.planLink(code, plan.name) : partnerService.referralLink(code);
    const offer = plan ?? state.price;
    return {
      code,
      name: String(partner.full_name ?? "").trim(),
      city: String(partner.city_name ?? "").trim(),
      whatsapp: partner.is_phone_public ? readableWhatsapp(partner.phone_number) : "",
      greeting: String(partner.promo_greeting ?? "").trim(),
      link,
      linkText: printableLink(link),
      // Lencana harga di gambar; priceText untuk kalimat "mulai ..." di pesan.
      price: offer?.label ?? "",
      priceText: state.price?.text ?? "",
      // Bagian harga untuk gambar (nama paket, harga coret, angka besar).
      offer: offer ?? null,
      // Paket yang dipromosikan (planOffer), null = semua paket.
      plan,
    };
  }

  async function copyLink() {
    const copied = await copyTextToClipboard(data({ general: true }).link);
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
      sheet?.body.querySelector("#partner_tools_settings_greeting")?.focus();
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
    // Harga gagal dimuat: pesan dan gambar dibuat tanpa kalimat harga, tanpa pilihan paket.
    const plans = pricing.status === "fulfilled" ? pricing.value?.data?.plans : [];
    state.price = startingPrice(plans);
    state.plans = promoPlans(plans);
    // Paket yang dipilih tidak aktif lagi (dimuat ulang): kembali ke semua paket.
    if (!state.plans.some((item) => item.id === state.planId)) {
      state.planId = "";
    }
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
      sheet?.close();
      sheet = null;
      toolsHost = null;
      layout?.dispose();
      layout = null;
    },
  });
}

/**
 * Lepas judul kartu (sectionTitle, anak langsung kartu) yang sama dengan
 * nama alat; kembalikan keterangannya, atau "" bila tidak ada.
 */
function liftTitle(card, title) {
  const head = [...card.children].find((child) => child.querySelector(":scope > div > h2")?.textContent === title);
  if (!head) {
    return "";
  }
  const subtitle = head.querySelector(":scope > div > p")?.textContent ?? "";
  head.remove();
  return subtitle;
}

/** Ikon alat: chip warna alat; QR memakai gambar QR kecil. */
function toolChip(tool) {
  const chip = toneChip(tool.icon === "qr" ? "image" : tool.icon, tool.tone, "md");
  if (tool.icon === "qr") {
    chip.replaceChildren(qrGlyph());
  }
  return chip;
}

/**
 * ?alat= mengikuti popup yang terbuka (dihapus saat ditutup), supaya muat
 * ulang dan tombol kembali membuka alat yang sama.
 */
function rememberTool(id) {
  try {
    const url = new URL(globalThis.window.location.href);
    if (id) {
      url.searchParams.set("alat", id);
    } else {
      url.searchParams.delete("alat");
    }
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

