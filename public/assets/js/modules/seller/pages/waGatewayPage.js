import { createPageLifecycle } from "../../../core/lifecycle.js";
import { appStore } from "../../../state/store.js";
import { showroomsResource } from "../../../resources/showroomsResource.js";
import { Button } from "../../../ui/primitives/button.js";
import { confirmDialog } from "../../../ui/primitives/confirmDialog.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { ShowroomSectionCard, ensureShowroomPageStyle } from "../components/sellerShowroomView.js";
import { SELLER_WA_GATEWAY_KEY, menuTitleNode } from "../state/sellerMenuLabels.js";
import { formatWaPhone } from "../../../utils/planWaGateway.js";
import { formatDate } from "../../../utils/formatDate.js";
import { SellerPageTabs } from "../components/sellerAffiliateSalesReport.js";
import { WA_NOTIFICATION_STYLE, createWaMessageHistory, createWaNotificationSettings } from "../components/waNotificationSettings.js";

const WORKING_KEY = "sellerWaGateway";
const STYLE_ID = "slrwa_style";
// QR di WAHA berganti sendiri setiap beberapa detik; halaman menanyakan QR
// dan status terbaru sesering ini selama menunggu dipindai.
const POLL_MS = 4000;
// Lewat dari ini tanpa dipindai, sesi menunggu QR dihentikan supaya tidak
// menggantung di server; pemilik menekan "Tampilkan QR lagi".
const QR_WINDOW_MS = 3 * 60 * 1000;
const WAITING = new Set(["starting", "scan_qr"]);

/**
 * WA Gateway (khusus pemilik showroom, keputusan pemilik produk
 * 2026-12-28): menyambungkan nomor WhatsApp showroom ini dengan memindai QR
 * WAHA, untuk notifikasi alur transaksi. Hanya paket yang dicentang
 * "Termasuk WA Gateway" di Master Harga; paket lain melihat halaman
 * terkunci dengan jalan ke Langganan. Setiap showroom (cabang) punya
 * nomornya sendiri. Aturan server di
 * app/Modules/Showrooms/Services/ShowroomWaGatewayService.php.
 *
 * Di bawah kartu nomor pengirim ada dua tab, Notifikasi dan Riwayat kirim
 * (tugas 084, components/waNotificationSettings.js), untuk paket yang
 * termasuk WA Gateway. Keduanya dibuat sekali per showroom dan tidak ikut
 * digambar ulang saat status atau QR berubah; pindah tab tidak membuang
 * perubahan yang belum disimpan. Kartu nomor pengirim meringkas jumlah
 * notifikasi aktif dan pesan terakhir dari kedua tab itu.
 */
export function SellerWaGatewayPage() {
  let root = null;
  let currentContext = null;
  let unsubscribe = null;
  let timer = null;
  const state = {
    showroomId: null,
    hydratedAt: 0,
    gateway: null,
    qr: null,
    loading: false,
    loadFailed: false,
    busy: false,
    qrSince: 0,
    expired: false,
    extras: null,
    tab: "notif",
    summary: { active: null, total: null, last: undefined },
  };

  const rerender = () => render(root, currentContext, state, actions);

  const stopPolling = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const schedulePoll = () => {
    stopPolling();
    timer = setTimeout(poll, POLL_MS);
  };

  const adopt = (gateway, qr = state.qr) => {
    const wasConnected = state.gateway?.status === "connected";
    state.gateway = gateway ?? null;
    state.qr = gateway?.status === "scan_qr" ? qr : null;
    if (!wasConnected && gateway?.status === "connected" && state.qrSince) {
      state.qrSince = 0;
      showToast("WhatsApp showroom sudah tersambung.", { type: "success" });
    }
  };

  // Menunggu QR dipindai: ambil QR dan status terbaru, berhenti begitu
  // tersambung, batal, atau waktunya habis.
  const poll = async () => {
    timer = null;
    const showroomId = state.showroomId;
    if (!showroomId || !WAITING.has(state.gateway?.status)) {
      return;
    }
    if (state.qrSince && Date.now() - state.qrSince > QR_WINDOW_MS) {
      state.expired = true;
      state.qrSince = 0;
      try {
        adopt(await showroomsResource.waGatewayDisconnect(showroomId), null);
      } catch {
        // Sesi yang menggantung dibersihkan saat pemilik menekan lagi.
      }
      rerender();
      return;
    }
    try {
      const result = await showroomsResource.waGatewayQr(showroomId);
      if (showroomId !== state.showroomId) {
        return;
      }
      adopt(result.gateway, result.qr);
    } catch {
      // Gangguan sesaat: coba lagi di putaran berikutnya.
    }
    rerender();
    if (WAITING.has(state.gateway?.status)) {
      schedulePoll();
    }
  };

  const loadStatus = async () => {
    const showroomId = state.showroomId;
    if (!showroomId) {
      return;
    }
    state.loading = true;
    state.loadFailed = false;
    rerender();
    try {
      const gateway = await showroomsResource.waGateway(showroomId);
      if (showroomId !== state.showroomId) {
        return;
      }
      adopt(gateway, null);
      if (WAITING.has(gateway?.status) && gateway?.allowed) {
        // Kembali ke halaman ini saat QR masih menunggu: lanjutkan.
        state.qrSince = Date.now();
        poll();
      }
    } catch {
      state.loadFailed = true;
    } finally {
      state.loading = false;
      rerender();
    }
  };

  const adoptShowroom = () => {
    const showroom = currentShowroom();
    const showroomId = showroom?.id ? Number(showroom.id) : null;
    const hydratedAt = Number(appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0)) || 0;
    if (showroomId === state.showroomId && hydratedAt === state.hydratedAt) {
      return false;
    }
    const changed = showroomId !== state.showroomId;
    state.showroomId = showroomId;
    state.hydratedAt = hydratedAt;
    if (changed) {
      stopPolling();
      Object.assign(state, { gateway: null, qr: null, loadFailed: false, qrSince: 0, expired: false, extras: null, tab: "notif", summary: { active: null, total: null, last: undefined } });
      loadStatus();
    }
    return changed;
  };

  const run = async (task, failMessage) => {
    if (!state.showroomId || state.busy) {
      return;
    }
    state.busy = true;
    rerender();
    try {
      await task(state.showroomId);
    } catch (error) {
      showToast(errorMessage(error, failMessage), { type: "error" });
    } finally {
      state.busy = false;
      rerender();
    }
  };

  const actions = {
    // Notifikasi WA + Riwayat kirim showroom ini, dibuat dan dimuat sekali.
    extras() {
      if (!state.extras && state.showroomId) {
        const summaryChanged = () => updateSummary(root, state);
        const settings = createWaNotificationSettings({
          showroomId: state.showroomId,
          onSummary: ({ active, total }) => {
            state.summary.active = active;
            state.summary.total = total;
            summaryChanged();
          },
        });
        const history = createWaMessageHistory({
          showroomId: state.showroomId,
          onSummary: (last) => {
            state.summary.last = last;
            summaryChanged();
          },
        });
        const wrap = node("div", "slrwa_extras", "slrwa-extras");
        const tabsHost = node("div", "slrwa_tabs_host", "slrwa-tabs");
        const notifPanel = node("div", "slrwa_panel_notif", "slrwa-panel");
        const historyPanel = node("div", "slrwa_panel_history", "slrwa-panel");
        notifPanel.setAttribute("role", "tabpanel");
        historyPanel.setAttribute("role", "tabpanel");
        notifPanel.append(settings.node);
        historyPanel.append(history.node);
        wrap.append(tabsHost, notifPanel, historyPanel);
        state.extras = { settings, history, wrap, tabsHost, panels: { notif: notifPanel, history: historyPanel } };
        actions.showTab(state.tab, { reload: false });
        settings.load();
        history.load();
      }
      return state.extras;
    },
    // Pindah tab di halaman ini saja (tanpa pindah alamat), supaya perubahan
    // Notifikasi yang belum disimpan tidak hilang.
    showTab(key, { reload = true } = {}) {
      const extras = state.extras;
      if (!extras) {
        return;
      }
      state.tab = key === "history" ? "history" : "notif";
      extras.tabsHost.replaceChildren(SellerPageTabs({
        id: "slrwa_tabs",
        label: "Bagian WA Gateway",
        active: state.tab,
        tabs: [
          { key: "notif", label: "Notifikasi", icon: "bell" },
          { key: "history", label: "Riwayat kirim", icon: "clock" },
        ],
        onChange: (next) => actions.showTab(next),
      }));
      extras.panels.notif.hidden = state.tab !== "notif";
      extras.panels.history.hidden = state.tab !== "history";
      if (reload && state.tab === "history") {
        extras.history.load();
      }
    },
    openTab(key) {
      actions.showTab(key);
      root?.querySelector("#slrwa_tabs_host")?.scrollIntoView({ block: "start", behavior: "smooth" });
    },
    goHome: () => currentContext?.router?.navigate("/seller"),
    goBilling: () => currentContext?.router?.navigate("/seller/billing"),
    retry: () => loadStatus(),
    connect: () => run(async (showroomId) => {
      state.expired = false;
      const gateway = await showroomsResource.waGatewayConnect(showroomId);
      adopt(gateway, null);
      if (WAITING.has(gateway?.status)) {
        state.qrSince = Date.now();
        poll();
      }
    }, "QR WhatsApp gagal disiapkan. Coba lagi."),
    cancel: () => run(async (showroomId) => {
      stopPolling();
      state.qrSince = 0;
      adopt(await showroomsResource.waGatewayDisconnect(showroomId), null);
    }, "Gagal membatalkan. Coba lagi."),
    async disconnect() {
      if (state.busy) {
        return;
      }
      const confirmed = await confirmDialog({
        key: "slrwa-disconnect-confirm",
        title: "Putuskan WhatsApp showroom?",
        message: "Notifikasi alur transaksi tidak bisa dikirim dari nomor ini lagi sampai WhatsApp disambungkan kembali.",
        confirmLabel: "Ya, putuskan",
        cancelLabel: "Batal",
        tone: "danger",
      });
      if (!confirmed) {
        return;
      }
      run(async (showroomId) => {
        stopPolling();
        adopt(await showroomsResource.waGatewayDisconnect(showroomId), null);
        showToast("WhatsApp showroom sudah diputus.", { type: "success" });
      }, "WhatsApp gagal diputus. Coba lagi.");
    },
  };

  return createPageLifecycle({
    mount(context) {
      currentContext = context;
      ensureShowroomPageStyle();
      ensureWaGatewayStyle();
      root = document.createElement("div");
      adoptShowroom();
      rerender();
      return root;
    },
    hydrate(context) {
      currentContext = context;
      adoptShowroom();
      rerender();
    },
    bindEvents(context) {
      currentContext = context;
      let last = appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0);
      unsubscribe = appStore.subscribe(() => {
        const now = appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0);
        if (now !== last) {
          last = now;
          adoptShowroom();
          rerender();
        }
      });
      return () => {
        unsubscribe?.();
        stopPolling();
      };
    },
    dispose() {
      unsubscribe = null;
      stopPolling();
    },
  });
}

function currentShowroom() {
  return appStore.get(`working.${WORKING_KEY}.showroom.data`, null);
}

// Kerangka halaman per root: judul, tempat status nomor (digambar ulang),
// dan tempat Notifikasi WA (dipasang sekali, tidak digambar ulang).
const FRAMES = new WeakMap();

function render(root, context, state, actions) {
  if (!root || !context) {
    return;
  }

  let frame = FRAMES.get(root);
  if (!frame) {
    const layout = node("div", "slrwa_page", "slrs slrwa");
    frame = { statusSlot: node("div", "slrwa_status_slot", ""), extrasSlot: node("div", "slrwa_extras_slot", "") };
    layout.append(pageHeader(actions), frame.statusSlot, frame.extrasSlot);
    root.replaceChildren(layout);
    FRAMES.set(root, frame);
  }

  const parts = [];
  let extras = null;
  const gateway = state.gateway;
  const showroomLoading = !appStore.get(`working.${WORKING_KEY}.showroom.hydratedAt`, 0);
  if (!state.showroomId) {
    parts.push(showroomLoading ? loadingCard("Memuat data showroom...") : notice("Data showroom belum bisa dimuat. Muat ulang halaman ini."));
  } else if (!gateway) {
    if (state.loadFailed) {
      const box = notice("Status WhatsApp belum bisa dimuat.");
      box.append(Button({ id: "slrwa_retry_button", label: "Muat ulang", variant: "netral", onClick: actions.retry }));
      parts.push(box);
    } else {
      parts.push(loadingCard("Memuat status WhatsApp..."));
    }
  } else if (!gateway.configured) {
    parts.push(notice("WA Gateway belum disiapkan di server Carlynk. Hubungi admin Carlynk."));
  } else if (!gateway.allowed) {
    parts.push(lockedCard(gateway, actions));
    if (gateway.status === "connected") {
      parts.push(connectedCard(gateway, state, actions, { summary: false }));
    }
  } else {
    if (gateway.status === "connected") {
      parts.push(connectedCard(gateway, state, actions, { summary: true }));
    } else if (WAITING.has(gateway.status)) {
      parts.push(qrCard(gateway, state, actions));
    } else {
      parts.push(connectCard(gateway, state, actions));
    }
    extras = actions.extras();
    extras?.settings.setGateway(gateway);
  }

  frame.statusSlot.replaceChildren(...parts);
  if (extras) {
    if (frame.extrasSlot.firstChild !== extras.wrap) {
      frame.extrasSlot.replaceChildren(extras.wrap);
    }
  } else if (frame.extrasSlot.firstChild) {
    frame.extrasSlot.replaceChildren();
  }
  updateSummary(root, state);
}

function pageHeader(actions) {
  const header = node("header", "slrwa_page_header", "slrs-head");
  const crumb = textNode("p", "slrs-crumb", "");
  const home = document.createElement("button");
  home.type = "button";
  home.id = "slrwa_dashboard_button";
  home.className = "slrs-crumb-link";
  home.textContent = "Home";
  home.addEventListener("click", actions.goHome);
  crumb.append(home, document.createTextNode(" / "), menuTitleNode(appStore, "span", "", SELLER_WA_GATEWAY_KEY, "WA Gateway"));
  header.append(
    crumb,
    menuTitleNode(appStore, "h1", "slrs-title", SELLER_WA_GATEWAY_KEY, "WA Gateway"),
    textNode("p", "slrs-sub", "Kirim pesan WhatsApp otomatis dari nomor showroom Anda saat ada booking, pembayaran, kunjungan, dan kegiatan Marketing."),
  );
  return header;
}

function statusPill(label, tone) {
  const pill = node("span", "slrwa_status_pill", `slrwa-pill is-${tone}`);
  pill.append(node("span", "", "slrwa-pill-dot"), document.createTextNode(label));
  return pill;
}

function lockedCard(gateway, actions) {
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_locked_section",
    icon: "lock",
    title: "Belum termasuk paket Anda",
    note: gateway.plan_name
      ? `${/^paket\b/i.test(gateway.plan_name) ? gateway.plan_name : `Paket ${gateway.plan_name}`} belum termasuk WA Gateway.`
      : "Paket showroom Anda belum termasuk WA Gateway.",
  });
  const perks = node("ul", "slrwa_locked_perks", "slrwa-perks");
  [
    "Pesan dikirim dari nomor WhatsApp showroom Anda sendiri.",
    "Notifikasi otomatis saat Booking Fee dibayar, pelunasan, serah terima, dan Visit Dealer.",
    "Marketing ikut mendapat kabar pembeli dan komisinya.",
  ].forEach((perk) => {
    const item = node("li", "", "");
    item.append(createIcon("circleCheck", { className: "h-4 w-4 shrink-0" }), textNode("span", "", perk));
    perks.append(item);
  });
  body.append(
    perks,
    textNode("p", "slrwa-text", "Ganti ke paket yang termasuk WA Gateway di halaman Langganan."),
    actionsRow(Button({ id: "slrwa_billing_button", label: "Lihat Langganan", variant: "ya", onClick: actions.goBilling })),
  );
  return card;
}

function connectCard(gateway, state, actions) {
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_connect_section",
    icon: "whatsapp",
    title: "Sambungkan WhatsApp showroom",
    note: "Sekitar 1 menit. Setelah tersambung, pesan dikirim otomatis dari nomor itu.",
    aside: statusPill("Belum tersambung", "muted"),
  });
  if (state.expired) {
    body.append(textNode("p", "slrwa-alert", "QR sudah kedaluwarsa karena belum dipindai. Tekan Tampilkan QR lagi untuk mencoba lagi."));
  } else if (gateway.status === "failed") {
    body.append(textNode("p", "slrwa-alert", "Sambungan sebelumnya gagal. Sambungkan WhatsApp sekali lagi."));
  }
  const steps = node("ol", "slrwa_setup_steps", "slrwa-setup");
  [
    ["Siapkan HP", "Pakai HP dengan nomor WhatsApp khusus showroom, bukan nomor pribadi."],
    ["Pindai QR", "Tekan Hubungkan WhatsApp, lalu pindai QR yang muncul memakai HP itu."],
    ["Pilih notifikasi", "Nyalakan pesan yang ingin dikirim di tab Notifikasi di bawah, lalu simpan."],
  ].forEach(([title, text], index) => {
    const item = node("li", `slrwa_setup_step_${index + 1}`, "slrwa-setup-step");
    item.append(textNode("span", "slrwa-setup-num", String(index + 1)), stepCopy(title, text));
    steps.append(item);
  });
  const tip = node("p", "slrwa_tip", "slrwa-tip");
  tip.append(createIcon("triangleWarning", { className: "h-4 w-4 shrink-0" }), textNode("span", "", "Jangan dipakai untuk mengirim pesan massal, supaya nomor tidak diblokir WhatsApp."));
  body.append(steps, tip, actionsRow(Button({
    id: "slrwa_connect_button",
    label: state.busy ? "Menyiapkan QR..." : (state.expired ? "Tampilkan QR lagi" : "Hubungkan WhatsApp"),
    variant: "ya",
    disabled: state.busy,
    onClick: actions.connect,
  })));
  return card;
}

function qrCard(gateway, state, actions) {
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_qr_section",
    icon: "whatsapp",
    title: "Pindai QR dari HP",
    note: "Halaman ini tersambung sendiri begitu QR dipindai.",
    aside: statusPill("Menunggu dipindai", "wait"),
  });
  const wrap = node("div", "slrwa_qr_wrap", "slrwa-qr-wrap");
  const side = node("div", "", "slrwa-qr-side");
  const frame = node("div", "slrwa_qr_frame", "slrwa-qr");
  if (state.qr) {
    const image = document.createElement("img");
    image.id = "slrwa_qr_image";
    image.src = state.qr;
    image.alt = "QR WhatsApp untuk menyambungkan nomor showroom";
    image.width = 240;
    image.height = 240;
    frame.append(image);
  } else {
    frame.append(textNode("span", "slrwa-qr-wait", "Menyiapkan QR..."));
  }
  side.append(frame, textNode("p", "slrwa-qr-caption", "QR berganti otomatis setiap beberapa detik. Batas waktunya 3 menit."));
  const steps = node("ol", "slrwa_steps", "slrwa-setup");
  [
    [["Buka ", "WhatsApp", " di HP yang memakai nomor showroom."]],
    [["Ketuk ", "titik tiga", " di kanan atas (Android) atau ", "Setelan", " (iPhone), lalu pilih ", "Perangkat tertaut", "."]],
    [["Ketuk ", "Tautkan perangkat", ", lalu arahkan kamera HP ke QR ini."]],
  ].forEach(([parts], index) => {
    const item = node("li", `slrwa_step_${index + 1}`, "slrwa-setup-step");
    const copy = node("p", "", "slrwa-setup-text");
    parts.forEach((part, partIndex) => copy.append(partIndex % 2 === 1 ? textNode("strong", "", part) : document.createTextNode(part)));
    item.append(textNode("span", "slrwa-setup-num", String(index + 1)), copy);
    steps.append(item);
  });
  wrap.append(side, steps);
  body.append(wrap, actionsRow(Button({
    id: "slrwa_cancel_button",
    label: "Batal",
    variant: "tidak",
    disabled: state.busy,
    onClick: actions.cancel,
  })));
  return card;
}

function connectedCard(gateway, state, actions, { summary }) {
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_connected_section",
    icon: "whatsapp",
    title: "Nomor pengirim",
    note: "Semua notifikasi WA showroom ini dikirim dari nomor ini.",
    aside: statusPill("Tersambung", "ok"),
  });
  const row = node("div", "slrwa_connected", "slrwa-connected");
  const tick = node("span", "", "slrwa-tick");
  tick.append(createIcon("whatsapp"));
  const copy = node("div", "", "slrwa-connected-copy");
  const phone = textNode("strong", "slrwa-phone", formatWaPhone(gateway.phone) || "Nomor WhatsApp tersambung");
  phone.id = "slrwa_phone";
  copy.append(phone);
  if (gateway.name) {
    copy.append(textNode("span", "slrwa-name", `Nama WhatsApp: ${gateway.name}`));
  }
  row.append(tick, copy);
  body.append(row);
  if (summary) {
    body.append(summaryGrid(actions));
  }
  const disconnect = Button({
    id: "slrwa_disconnect_button",
    label: state.busy ? "Memutus..." : "Putuskan WhatsApp",
    variant: "ghost",
    disabled: state.busy,
    onClick: actions.disconnect,
  });
  disconnect.classList.add("slrwa-danger-ghost");
  body.append(actionsRow(disconnect));
  return card;
}

/** Ringkasan di kartu nomor pengirim; angkanya diisi updateSummary(). */
function summaryGrid(actions) {
  const grid = node("div", "slrwa_summary", "slrwa-summary");
  const item = (id, label, onClick) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.className = "slrwa-summary-item";
    button.append(textNode("span", "slrwa-summary-label", label), textNode("strong", "slrwa-summary-value", "..."), textNode("span", "slrwa-summary-sub", ""));
    const chevron = node("span", "", "slrwa-summary-go");
    chevron.append(createIcon("chevronRight", { className: "h-3.5 w-3.5" }));
    button.append(chevron);
    button.addEventListener("click", onClick);
    return button;
  };
  grid.append(
    item("slrwa_summary_active", "Notifikasi aktif", () => actions.openTab("notif")),
    item("slrwa_summary_last", "Pesan terakhir", () => actions.openTab("history")),
  );
  return grid;
}

const LAST_STATUS = { sent: "Terkirim", failed: "Gagal", skipped: "Dilewati" };

function updateSummary(root, state) {
  const active = root?.querySelector("#slrwa_summary_active");
  const last = root?.querySelector("#slrwa_summary_last");
  if (active) {
    const { active: on, total } = state.summary;
    active.querySelector(".slrwa-summary-value").textContent = on === null ? "..." : `${on} dari ${total}`;
    active.querySelector(".slrwa-summary-sub").textContent = on === null ? "" : (on > 0 ? "Atur di tab Notifikasi" : "Belum ada yang dinyalakan");
    active.classList.toggle("is-warn", on === 0);
  }
  if (last) {
    const message = state.summary.last;
    last.querySelector(".slrwa-summary-value").textContent = message === undefined ? "..." : (message ? (LAST_STATUS[message.status] ?? message.status) : "Belum ada");
    last.querySelector(".slrwa-summary-sub").textContent = message ? `${message.event_label} · ${formatDate(message.created_at)}` : (message === null ? "Belum ada pesan terkirim" : "");
    last.dataset.status = message?.status ?? "";
  }
}

function stepCopy(title, text) {
  const copy = node("div", "", "slrwa-setup-copy");
  copy.append(textNode("strong", "", title), textNode("span", "", text));
  return copy;
}

function loadingCard(message) {
  const box = node("div", "slrwa_loading", "slrwa-loading");
  box.setAttribute("aria-busy", "true");
  box.append(node("span", "", "slrwa-skel is-title"), node("span", "", "slrwa-skel"), node("span", "", "slrwa-skel is-short"), textNode("span", "slrwa-sr", message));
  return box;
}

function actionsRow(...buttons) {
  const row = node("div", "", "slrwa-actions");
  row.append(...buttons);
  return row;
}

function errorMessage(error, fallback) {
  const errors = error?.errors ?? error?.response?.errors ?? null;
  const detail = errors && typeof errors === "object" ? Object.values(errors).flat().find((item) => typeof item === "string") : "";
  return String(detail || error?.message || fallback);
}

function notice(message) {
  const box = node("div", "slrwa_notice", "slrwa-notice");
  box.append(textNode("p", "", message));
  return box;
}

function node(tagName, id, className) {
  const element = document.createElement(tagName);
  if (id) {
    element.id = id;
  }
  if (className) {
    element.className = className;
  }
  return element;
}

function textNode(tagName, className, value) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = value ?? "";
  return element;
}

function ensureWaGatewayStyle() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    /* Lebar standar halaman seller (.slrs, 1080px), sama dengan halaman lain. */
    .slrwa .slrs-sec { margin-bottom: 1rem; }
    .slrwa-text { font-size: 0.8125rem; line-height: 1.375rem; color: var(--slrs-muted); }
    .slrwa-alert {
      margin-bottom: 0.875rem; padding: 0.625rem 0.875rem; border-radius: 0.75rem;
      background: #fff7e6; color: #8a5a00; font-size: 0.8125rem; line-height: 1.25rem;
    }
    .slrwa-alert[hidden] { display: none; }
    .slrwa-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
    .slrwa-pill {
      display: inline-flex; align-items: center; gap: 0.375rem; flex: none; padding: 0.25rem 0.625rem; border-radius: 999px;
      font-size: 0.6875rem; font-weight: 700; white-space: nowrap;
    }
    .slrwa-pill-dot { width: 0.4375rem; height: 0.4375rem; border-radius: 999px; background: currentColor; }
    .slrwa-pill.is-ok { background: #e7f8ee; color: #1a7a43; }
    .slrwa-pill.is-muted { background: #f1f5f9; color: #475569; }
    .slrwa-pill.is-wait { background: #fff4db; color: #8a5a00; }
    .slrwa-pill.is-wait .slrwa-pill-dot { animation: slrwa-pulse 1.4s ease-in-out infinite; }
    @keyframes slrwa-pulse { 50% { opacity: 0.25; } }
    @media (prefers-reduced-motion: reduce) { .slrwa-pill.is-wait .slrwa-pill-dot { animation: none; } }
    .slrwa-connected { display: flex; align-items: center; gap: 0.875rem; }
    .slrwa-tick {
      display: grid; place-items: center; flex: none; width: 3rem; height: 3rem; border-radius: 999px;
      background: #e7f8ee; color: #1a8a4a; font-size: 1.375rem;
    }
    .slrwa-connected-copy { display: grid; gap: 0.125rem; min-width: 0; }
    .slrwa-phone { font-size: 1.125rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); font-variant-numeric: tabular-nums; }
    .slrwa-name { font-size: 0.8125rem; color: var(--slrs-muted); overflow-wrap: anywhere; }
    .slrwa-summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; margin-top: 1rem; }
    .slrwa-summary-item {
      position: relative; display: grid; gap: 0.125rem; min-width: 0; padding: 0.75rem 2rem 0.75rem 0.875rem; border: 1px solid var(--slrs-line);
      border-radius: 0.875rem; background: var(--slrs-soft); text-align: left; cursor: pointer;
    }
    .slrwa-summary-item:hover { border-color: color-mix(in srgb, var(--slrs-ink) 35%, var(--slrs-line)); }
    .slrwa-summary-item:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .slrwa-summary-label { font-size: 0.6875rem; font-weight: 600; color: var(--slrs-muted); }
    .slrwa-summary-value { font-size: 0.9375rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); }
    .slrwa-summary-sub { min-height: 1rem; font-size: 0.6875rem; line-height: 1rem; color: var(--slrs-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .slrwa-summary-go { position: absolute; top: 50%; right: 0.75rem; transform: translateY(-50%); color: var(--slrs-muted); }
    .slrwa-summary-item.is-warn .slrwa-summary-value { color: #8a5a00; }
    .slrwa-summary-item[data-status="sent"] .slrwa-summary-value { color: #1a7a43; }
    .slrwa-summary-item[data-status="failed"] .slrwa-summary-value { color: #b42318; }
    .slrwa .slrwa-danger-ghost { padding-left: 0.75rem; padding-right: 0.75rem; border-color: #f4c7c3; color: #b42318; }
    .slrwa .slrwa-danger-ghost:hover { background: #fdecea; }
    .slrwa-setup { display: grid; gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
    .slrwa-setup-step { display: flex; align-items: flex-start; gap: 0.75rem; }
    .slrwa-setup-num {
      display: grid; place-items: center; flex: none; width: 1.75rem; height: 1.75rem; border-radius: 999px;
      background: var(--slrs-tint); color: var(--slrs-ink); font-size: 0.8125rem; font-weight: 700;
    }
    .slrwa-setup-copy { display: grid; gap: 0.125rem; min-width: 0; padding-top: 0.125rem; }
    .slrwa-setup-copy strong { font-size: 0.875rem; color: var(--pb-text-strong, #2b2622); }
    .slrwa-setup-copy span, .slrwa-setup-text { font-size: 0.8125rem; line-height: 1.375rem; color: var(--slrs-muted); }
    .slrwa-setup-text { padding-top: 0.1875rem; }
    .slrwa-setup-text strong { font-weight: 700; color: var(--pb-text-strong, #2b2622); }
    .slrwa-tip {
      display: flex; align-items: flex-start; gap: 0.5rem; margin-top: 1rem; padding: 0.625rem 0.75rem; border-radius: 0.75rem;
      background: #fff7e6; color: #8a5a00; font-size: 0.75rem; line-height: 1.125rem;
    }
    .slrwa-tip > :first-child { margin-top: 0.0625rem; }
    .slrwa-perks { display: grid; gap: 0.5rem; margin: 0 0 0.75rem; padding: 0; list-style: none; }
    .slrwa-perks li { display: flex; align-items: flex-start; gap: 0.5rem; font-size: 0.8125rem; line-height: 1.25rem; color: var(--pb-text-strong, #2b2622); }
    .slrwa-perks li > :first-child { margin-top: 0.125rem; color: #1a8a4a; }
    .slrwa-qr-wrap { display: grid; gap: 1.25rem; align-items: center; }
    @media (min-width: 640px) { .slrwa-qr-wrap { grid-template-columns: auto minmax(0, 1fr); } }
    .slrwa-qr-side { display: grid; justify-items: center; gap: 0.5rem; }
    .slrwa-qr {
      display: grid; place-items: center; width: 256px; height: 256px; max-width: 100%;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: #ffffff; box-shadow: 0 10px 24px -18px rgba(15, 23, 42, 0.5);
    }
    .slrwa-qr img { width: 240px; height: 240px; max-width: 100%; image-rendering: pixelated; }
    .slrwa-qr-wait { font-size: 0.8125rem; color: var(--slrs-muted); }
    .slrwa-qr-caption { max-width: 256px; font-size: 0.6875rem; line-height: 1rem; color: var(--slrs-muted); text-align: center; }
    .slrwa-notice {
      display: grid; gap: 0.75rem; justify-items: center; padding: 1rem; border: 1px dashed var(--slrs-line);
      border-radius: 1rem; font-size: 0.8125rem; color: var(--slrs-muted); text-align: center;
    }
    .slrwa-loading { display: grid; gap: 0.625rem; margin-bottom: 1rem; padding: 1.25rem; border: 1px solid var(--slrs-line); border-radius: 1.25rem; background: #ffffff; }
    .slrwa-skel { display: block; height: 0.75rem; width: 70%; border-radius: 999px; background: linear-gradient(90deg, #f1ece6, #faf6f1, #f1ece6); background-size: 200% 100%; animation: slrwa-skel 1.4s ease-in-out infinite; }
    .slrwa-skel.is-title { height: 1rem; width: 40%; }
    .slrwa-skel.is-short { width: 45%; }
    @keyframes slrwa-skel { to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .slrwa-skel { animation: none; } }
    .slrwa-tabs { margin: 0.25rem 0 1rem; }
    .slrwa-panel[hidden] { display: none; }
    ${WA_NOTIFICATION_STYLE}
  `;
  document.head.append(style);
}
