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
 * Di bawah status nomor ada pengaturan Notifikasi WA dan Riwayat kirim
 * (tugas 084, components/waNotificationSettings.js) untuk paket yang
 * termasuk WA Gateway. Keduanya dibuat sekali per showroom dan tidak ikut
 * digambar ulang saat status atau QR berubah.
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
      Object.assign(state, { gateway: null, qr: null, loadFailed: false, qrSince: 0, expired: false, extras: null });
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
        const settings = createWaNotificationSettings({ showroomId: state.showroomId });
        const history = createWaMessageHistory({ showroomId: state.showroomId });
        const wrap = node("div", "slrwa_extras", "slrwa-extras");
        wrap.append(settings.node, history.node);
        state.extras = { settings, history, wrap };
        settings.load();
        history.load();
      }
      return state.extras;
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
    parts.push(notice(showroomLoading ? "Memuat data showroom..." : "Data showroom belum bisa dimuat. Muat ulang halaman ini."));
  } else if (!gateway) {
    if (state.loadFailed) {
      const box = notice("Status WhatsApp belum bisa dimuat.");
      box.append(Button({ id: "slrwa_retry_button", label: "Muat ulang", variant: "netral", onClick: actions.retry }));
      parts.push(box);
    } else {
      parts.push(notice("Memuat status WhatsApp..."));
    }
  } else if (!gateway.configured) {
    parts.push(notice("WA Gateway belum disiapkan di server Carlynk. Hubungi admin Carlynk."));
  } else if (!gateway.allowed) {
    parts.push(lockedCard(gateway, actions));
    if (gateway.status === "connected") {
      parts.push(connectedCard(gateway, state, actions));
    }
  } else {
    if (gateway.status === "connected") {
      parts.push(connectedCard(gateway, state, actions));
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
    textNode("p", "slrs-sub", "Sambungkan nomor WhatsApp showroom ini untuk mengirim notifikasi alur transaksi."),
  );
  return header;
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
  body.append(
    textNode("p", "slrwa-text", "Dengan WA Gateway, notifikasi alur transaksi dikirim dari nomor WhatsApp showroom Anda sendiri. Ganti ke paket yang termasuk WA Gateway di halaman Langganan."),
    actionsRow(Button({ id: "slrwa_billing_button", label: "Lihat Langganan", variant: "ya", onClick: actions.goBilling })),
  );
  return card;
}

function connectCard(gateway, state, actions) {
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_connect_section",
    icon: "whatsapp",
    title: "Belum tersambung",
    note: "Sambungkan WhatsApp dengan memindai QR dari HP yang memakai nomor showroom.",
  });
  if (state.expired) {
    body.append(textNode("p", "slrwa-alert", "QR sudah kedaluwarsa karena belum dipindai. Tekan tombol di bawah untuk menampilkan QR baru."));
  } else if (gateway.status === "failed") {
    body.append(textNode("p", "slrwa-alert", "Sambungan sebelumnya gagal. Sambungkan WhatsApp sekali lagi."));
  }
  const tips = node("ul", "slrwa_tips", "slrwa-tips");
  [
    "Pakai nomor WhatsApp khusus showroom, bukan nomor pribadi.",
    "Siapkan HP yang memakai nomor itu untuk memindai QR.",
    "Jangan dipakai untuk mengirim pesan massal, supaya nomor tidak diblokir WhatsApp.",
  ].forEach((tip) => tips.append(textNode("li", "", tip)));
  body.append(tips, actionsRow(Button({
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
    note: "QR berganti otomatis. Halaman ini tersambung sendiri begitu QR dipindai.",
  });
  const wrap = node("div", "slrwa_qr_wrap", "slrwa-qr-wrap");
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
  const steps = node("ol", "slrwa_steps", "slrwa-steps");
  [
    "Buka WhatsApp di HP yang memakai nomor showroom.",
    "Buka menu Perangkat tertaut (Android: ketuk titik tiga di kanan atas; iPhone: Setelan), lalu ketuk Tautkan perangkat.",
    "Arahkan kamera HP ke QR ini.",
  ].forEach((step) => steps.append(textNode("li", "", step)));
  wrap.append(frame, steps);
  body.append(wrap, actionsRow(Button({
    id: "slrwa_cancel_button",
    label: "Batal",
    variant: "tidak",
    disabled: state.busy,
    onClick: actions.cancel,
  })));
  return card;
}

function connectedCard(gateway, state, actions) {
  const { card, body } = ShowroomSectionCard({
    id: "slrwa_connected_section",
    icon: "whatsapp",
    title: "Tersambung",
    note: "Nomor ini dipakai untuk mengirim notifikasi alur transaksi showroom ini.",
  });
  const row = node("div", "slrwa_connected", "slrwa-connected");
  const tick = node("span", "", "slrwa-tick");
  tick.append(createIcon("circleCheck"));
  const copy = node("div", "", "slrwa-connected-copy");
  copy.append(
    textNode("strong", "slrwa-phone", formatWaPhone(gateway.phone) || "Nomor WhatsApp tersambung"),
    textNode("span", "slrwa-name", gateway.name ? `Nama WhatsApp: ${gateway.name}` : ""),
  );
  copy.querySelector("strong").id = "slrwa_phone";
  row.append(tick, copy);
  body.append(row, actionsRow(Button({
    id: "slrwa_disconnect_button",
    label: state.busy ? "Memutus..." : "Putuskan WhatsApp",
    variant: "tidak",
    disabled: state.busy,
    onClick: actions.disconnect,
  })));
  return card;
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
    .slrwa { max-width: 720px; }
    .slrwa .slrs-sec { margin-bottom: 1rem; }
    .slrwa-text { font-size: 0.875rem; line-height: 1.5rem; color: var(--slrs-muted); }
    .slrwa-alert {
      margin-bottom: 0.75rem; padding: 0.625rem 0.875rem; border-radius: 0.75rem;
      background: #fff7e6; color: #8a5a00; font-size: 0.8125rem; line-height: 1.25rem;
    }
    .slrwa-tips { display: grid; gap: 0.375rem; padding-left: 1.125rem; list-style: disc; font-size: 0.8125rem; line-height: 1.25rem; color: var(--slrs-muted); }
    .slrwa-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
    .slrwa-qr-wrap { display: grid; gap: 1rem; align-items: center; }
    @media (min-width: 640px) { .slrwa-qr-wrap { grid-template-columns: auto 1fr; } }
    .slrwa-qr {
      display: grid; place-items: center; width: 256px; height: 256px; margin: 0 auto;
      border: 1px solid var(--slrs-line); border-radius: 1rem; background: #ffffff;
    }
    .slrwa-qr img { width: 240px; height: 240px; image-rendering: pixelated; }
    .slrwa-qr-wait { font-size: 0.8125rem; color: var(--slrs-muted); }
    .slrwa-steps { display: grid; gap: 0.5rem; padding-left: 1.25rem; list-style: decimal; font-size: 0.875rem; line-height: 1.375rem; color: var(--pb-text-strong, #2b2622); }
    .slrwa-connected { display: flex; align-items: center; gap: 0.75rem; }
    .slrwa-tick {
      display: grid; place-items: center; flex: none; width: 2.5rem; height: 2.5rem; border-radius: 999px;
      background: #e7f8ee; color: #1a8a4a;
    }
    .slrwa-connected-copy { display: grid; gap: 0.125rem; }
    .slrwa-phone { font-size: 1rem; font-weight: 700; color: var(--pb-text-strong, #2b2622); font-variant-numeric: tabular-nums; }
    .slrwa-name { font-size: 0.8125rem; color: var(--slrs-muted); }
    .slrwa-notice {
      display: grid; gap: 0.75rem; justify-items: center; padding: 1rem; border: 1px dashed var(--slrs-line);
      border-radius: 1rem; font-size: 0.8125rem; color: var(--slrs-muted); text-align: center;
    }
    ${WA_NOTIFICATION_STYLE}
  `;
  document.head.append(style);
}
