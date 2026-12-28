import { Button } from "../primitives/button.js";
import { createIcon } from "../../theme/iconRegistry.js";
import { showroomsResource } from "../../resources/showroomsResource.js";
import { adminMasterService } from "../../modules/admin/services/adminMasterService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import {
  parseServerDateTime,
  subscriptionBillAddons,
  subscriptionBillTotal,
  subscriptionMidtransMethod,
  subscriptionNeedsPayment,
  subscriptionVaState,
} from "../../utils/subscriptionPaymentState.js";
import { desktopRules } from "../../layout/mobileFrame.js";

const BANKS = [
  { value: "bca", label: "BCA" },
  { value: "bni", label: "BNI" },
  { value: "bri", label: "BRI" },
  { value: "mandiri", label: "Mandiri" },
];

/** Nilai "bank" untuk QRIS (ShowroomService::SUBSCRIPTION_QRIS); kodenya berlaku 15 menit. */
const QRIS = "qris";
const QRIS_MINUTES = 15;

/* Tanda QRIS (tidak ada di Master Bank): bingkai pindai + tulisan QRIS. */
const QRIS_MARK = '<svg class="pbva-qris-mark" viewBox="0 0 72 26" aria-hidden="true" focusable="false"><path d="M2 9V2h7M63 2h7v7M70 17v7h-7M9 24H2v-7" fill="none" stroke="currentColor" stroke-width="2.6"/><text x="36" y="18.5" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="900" letter-spacing="1.5" fill="currentColor">QRIS</text></svg>';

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
 * Pembayaran Virtual Account atau QRIS yang menerima callback
 * settlement/capture yang valid langsung dikonfirmasi oleh backend, termasuk
 * approval owner untuk pendaftaran pertama. Transfer manual tetap memakai
 * alur verifikasi Admin.
 *
 * Alurnya: daftar metode (Virtual Account per bank dan QRIS) -> layar
 * metode yang dipilih (langkah 1-3, "Proses transaksi") -> nomor VA atau
 * kode QR yang menunggu dibayar. `purpose` "registration" untuk Daftar
 * Showroom: langkah terakhirnya "Akun langsung aktif".
 *
 * `purpose` "addon" untuk membeli add-on di Langganan: `getShowroom`
 * mengembalikan data pembayaran add-on dengan bentuk kolom subscription_*
 * yang sama, `charge(method)` membuat VA/QRIS-nya, `reload()` membaca ulang
 * datanya, dan `totalLabel(data)` teks baris total. Tanpa ketiganya panel
 * memakai jalur paket showroom seperti biasa.
 *
 * `purpose` "booking" untuk Booking Fee pembeli (checkout dan halaman
 * status pembayaran): data transaksi dibentuk ke kolom subscription_* oleh
 * modules/transactions/bookingPaymentView.js. Booking tidak bisa ganti
 * metode setelah dibuat, jadi `allowMethodChange: false`; `processLabel`
 * mengganti "Proses transaksi", `vaMinutes`/`qrisMinutes` batas waktunya,
 * dan `showStatusCheck: false` menyembunyikan "Cek status" di checkout.
 *
 * `purpose` "completion" untuk pelunasan pembeli setelah Booking Fee
 * (modules/transactions/completionPaymentView.js): hanya Virtual Account
 * (`showQris: false`), dan VA yang masih aktif dibatalkan lewat
 * `onCancelPayment()` sebelum memilih bank lain (server menolak dua tagihan
 * pelunasan sekaligus). `onCancelPayment` mengembalikan true bila batal.
 *
 * Mandiri dibayar dengan kode perusahaan + kode pembayaran (Mandiri Bill
 * Payment, data `bill_key`/`biller_code`), bukan nomor VA.
 */
export function SubscriptionMidtransPanel({
  getShowroom,
  getShowroomId = null,
  onPaid = null,
  onPaymentSuccess = null,
  purpose = "billing",
  charge = null,
  reload = null,
  totalLabel = null,
  processLabel = "Proses transaksi",
  vaMinutes = 0,
  qrisMinutes = QRIS_MINUTES,
  allowMethodChange = true,
  showStatusCheck = true,
  showQris = true,
  onCancelPayment = null,
} = {}) {
  ensureStyle();

  const root = document.createElement("div");
  root.id = "sub_midtrans_panel";
  root.className = "grid gap-3";

  let isCharging = false;
  let isChecking = false;
  let error = "";
  let statusNote = "";
  // Metode yang sedang dibuka layarnya ("bca" ... atau "qris"); null = daftar metode.
  let pickedMethod = null;
  let bankIcons = new Map();
  let disposed = false;
  // Tombol "Ganti metode pembayaran" saat VA/QRIS lama masih menunggu: tampilkan
  // daftar metode tanpa menghentikan pemeriksaan yang lama (masih bisa dibayar).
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
      pickedMethod = null;
      root.append(subscriptionMidtransMethod(showroom).kind === "qris" ? qrisSessionCard(showroom) : vaSessionCard(showroom));
      return;
    }

    // Booking yang sudah dibuat: tidak ada daftar metode lagi; yang
    // kedaluwarsa tidak bisa dibuat ulang di sini.
    if (!allowMethodChange && showroom?.subscription_midtrans_order_id) {
      pickedMethod = null;
      if (vaState === "expired") {
        root.append(expiredCard(showroom));
      }
      return;
    }

    root.append(pickedMethod ? methodDetailCard(showroom, vaState, pickedMethod) : methodChooserCard(showroom, vaState));
  }

  /** Teks hasil pembayaran: add-on, pendaftaran, perpanjangan, atau paket biasa. */
  function outcome(showroom) {
    if (purpose === "completion") {
      return {
        short: "pelunasan langsung tercatat",
        title: "Pelunasan tercatat",
        text: "Begitu pembayaran masuk, halaman ini berubah dan mobil lunas. Tinggal serah terima unit dengan showroom.",
      };
    }
    if (purpose === "booking") {
      return {
        short: "booking langsung terkonfirmasi",
        title: "Booking terkonfirmasi",
        text: "Begitu pembayaran masuk, halaman ini berubah dan mobil dipesan untuk Anda.",
      };
    }
    if (purpose === "addon") {
      return {
        short: "add-on langsung aktif",
        title: "Add-on langsung aktif",
        text: "Begitu pembayaran masuk, halaman ini berubah dan batas paket Anda langsung bertambah.",
      };
    }
    if (showroom?.subscription_payment_status === "paid" && showroom?.subscription_is_due) {
      return {
        short: "masa aktif langsung diperpanjang",
        title: "Masa aktif langsung diperpanjang",
        text: "Begitu pembayaran masuk, halaman ini berubah dan masa aktif paket Anda bertambah.",
      };
    }
    if (purpose === "registration") {
      return {
        short: "akun langsung aktif",
        title: "Akun langsung aktif",
        text: "Begitu pembayaran masuk, halaman ini berubah dan Anda bisa langsung masuk.",
      };
    }
    return {
      short: "paket langsung aktif",
      title: "Paket langsung aktif",
      text: "Begitu pembayaran masuk, halaman ini berubah dan paket Anda langsung aktif.",
    };
  }

  function methodChooserCard(showroom, vaState) {
    const card = document.createElement("div");
    card.id = "sub_midtrans_choose_bank";
    card.className = "pbva-pick";

    const title = document.createElement("h3");
    title.className = "pbva-title";
    title.textContent = "Pilih metode pembayaran";
    const sub = document.createElement("p");
    sub.className = "pbva-sub";
    sub.textContent = showQris
      ? `Virtual account dan QRIS terkonfirmasi otomatis: ${outcome(showroom).short}.`
      : `Virtual account terkonfirmasi otomatis: ${outcome(showroom).short}.`;
    card.append(title, sub);

    if (vaState === "expired") {
      const expired = document.createElement("p");
      expired.id = "sub_midtrans_expired_note";
      expired.className = "pbva-note is-warn";
      const previous = subscriptionMidtransMethod(showroom);
      const when = showroom?.subscription_midtrans_expires_at ? ` pada ${formatDateTime(showroom.subscription_midtrans_expires_at)}` : "";
      expired.textContent = previous.kind === "qris"
        ? `Kode QRIS sebelumnya sudah kedaluwarsa${when} dan belum dibayar. Pilih metode di bawah untuk membuat pembayaran baru.`
        : `${previous.label} sebelumnya sudah kedaluwarsa${when} dan belum dibayar. Pilih metode di bawah untuk membuat pembayaran baru.`;
      card.append(expired);
    }

    // Tagihan paket ikut menghitung add-on yang ditagih bersama paket.
    const amount = subscriptionBillTotal(showroom);
    if (amount > 0) {
      const total = document.createElement("div");
      total.id = "sub_midtrans_amount_row";
      total.className = "pbva-total";
      const label = document.createElement("span");
      const withAddons = subscriptionBillAddons(showroom).length > 0;
      label.textContent = totalLabel
        ? totalLabel(showroom)
        : showroom?.selected_plan_name
        ? `Total tagihan paket ${showroom.selected_plan_name}${withAddons ? " + add-on" : ""}`
        : "Total tagihan";
      const value = document.createElement("strong");
      value.textContent = formatCurrency(amount);
      total.append(label, value);
      card.append(total);
    }

    card.append(methodGroup("Virtual Account", "sub_midtrans_bank_row", BANKS.map((bank) => methodButton(bank.value, bank.label, "m-banking / ATM"))));
    if (showQris) {
      card.append(methodGroup("QRIS", "sub_midtrans_qris_row", [methodButton(QRIS, "QRIS", "E-wallet atau m-banking")]));
    }

    appendError(card);

    if (forceChooser && vaState === "waiting") {
      const back = document.createElement("button");
      back.type = "button";
      back.id = "sub_midtrans_back_to_va_button";
      back.className = "pbva-link";
      const current = subscriptionMidtransMethod(showroom);
      back.textContent = current.kind === "qris"
        ? "Kembali ke kode QRIS yang sudah dibuat"
        : "Kembali ke Virtual Account yang sudah dibuat";
      back.addEventListener("click", () => {
        forceChooser = false;
        render();
      });
      card.append(back);
    }

    return card;
  }

  function methodGroup(label, id, buttons) {
    const group = document.createElement("section");
    group.className = "pbva-group";
    const heading = document.createElement("p");
    heading.className = "pbva-group-label";
    const badge = document.createElement("span");
    badge.className = "pbva-auto";
    badge.textContent = "Otomatis";
    heading.append(document.createTextNode(label), badge);
    const list = document.createElement("div");
    list.id = id;
    list.className = "pbva-list";
    list.append(...buttons);
    group.append(heading, list);
    return group;
  }

  function methodButton(value, name, hint) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pbva-method";
    button.dataset.bank = value;
    button.setAttribute("aria-label", `${methodName(value)}, ${hint}`);
    const text = document.createElement("span");
    text.className = "pbva-method-text";
    const title = document.createElement("b");
    title.textContent = name;
    const sub = document.createElement("span");
    sub.textContent = hint;
    text.append(title, sub);
    button.append(methodLogo(value), text, createIcon("chevronRight", { className: "pbva-chevron" }));
    button.addEventListener("click", () => {
      pickedMethod = value;
      error = "";
      statusNote = "";
      render();
      root.querySelector("#sub_midtrans_change_method_button")?.focus();
    });
    return button;
  }

  /** Logo bank dari Master Bank (nama bank kalau belum ada), atau tanda QRIS. */
  function methodLogo(value) {
    const box = document.createElement("span");
    box.className = "pbva-logo";
    box.setAttribute("aria-hidden", "true");
    if (value === QRIS) {
      box.innerHTML = QRIS_MARK;
      return box;
    }
    const label = BANKS.find((bank) => bank.value === value)?.label ?? value.toUpperCase();
    const fallback = () => {
      const text = document.createElement("span");
      text.className = "pbva-logo-text";
      text.textContent = label;
      box.replaceChildren(text);
    };
    const iconUrl = bankIcons.get(value);
    if (!iconUrl) {
      fallback();
      return box;
    }
    const image = document.createElement("img");
    image.src = iconUrl;
    image.alt = "";
    image.addEventListener("error", fallback, { once: true });
    box.append(image);
    return box;
  }

  function methodName(value) {
    if (value === QRIS) {
      return "QRIS";
    }
    const label = BANKS.find((bank) => bank.value === value)?.label ?? value.toUpperCase();
    return `${label} Virtual Account`;
  }

  /** Layar satu metode: langkah bayar, "Proses transaksi", dan cek status. */
  function methodDetailCard(showroom, vaState, method) {
    const isQris = method === QRIS;
    const bankLabel = BANKS.find((bank) => bank.value === method)?.label ?? "";

    const card = document.createElement("div");
    card.id = "sub_midtrans_method_detail";
    card.className = "pbva-pick";
    card.dataset.method = method;

    const back = document.createElement("button");
    back.type = "button";
    back.id = "sub_midtrans_change_method_button";
    back.className = "pbva-back";
    back.disabled = isCharging;
    back.append(createIcon("arrowLeft"), document.createTextNode("Ganti metode"));
    back.addEventListener("click", () => {
      pickedMethod = null;
      error = "";
      statusNote = "";
      render();
    });

    const head = document.createElement("div");
    head.className = "pbva-detail-head";
    const headText = document.createElement("div");
    const title = document.createElement("h3");
    title.id = "sub_midtrans_method_title";
    title.className = "pbva-detail-title";
    title.textContent = methodName(method);
    const badge = document.createElement("span");
    badge.className = "pbva-auto";
    badge.textContent = "Terkonfirmasi otomatis";
    headText.append(title, badge);
    head.append(methodLogo(method), headText);

    const result = outcome(showroom);
    const clickStep = `Klik ${processLabel}`;
    const vaValidity = vaMinutes > 0 ? ` dan berlaku ${durationText(vaMinutes)}` : "";
    const steps = isQris
      ? [
        [clickStep, `Kode QRIS muncul di halaman ini dan berlaku ${qrisMinutes} menit.`],
        ["Scan dan bayar", "Scan kode QR dengan aplikasi e-wallet atau m-banking, sesuai total tagihan."],
        [result.title, result.text],
      ]
      : method === "mandiri"
      ? [
        [clickStep, `Kode perusahaan dan kode pembayaran Mandiri muncul di halaman ini${vaValidity}. Catat atau salin kodenya.`],
        ["Bayar lewat Mandiri", "Lewat Livin' by Mandiri atau ATM Mandiri: pilih menu bayar (Multi Payment), lalu masukkan kode perusahaan dan kode pembayaran, sesuai total tagihan."],
        [result.title, result.text],
      ]
      : [
        [clickStep, `Nomor VA ${bankLabel} muncul di halaman ini${vaValidity}. Catat atau salin nomornya.`],
        [`Bayar lewat ${bankLabel}`, `Lewat m-banking, internet banking, atau ATM ${bankLabel}, sesuai total tagihan.`],
        [result.title, result.text],
      ];
    const list = document.createElement("ol");
    list.className = "pbva-steps";
    steps.forEach(([stepTitle, stepText], index) => {
      const item = document.createElement("li");
      const number = document.createElement("span");
      number.className = "pbva-step-no";
      number.textContent = String(index + 1);
      const copy = document.createElement("div");
      const strong = document.createElement("b");
      strong.textContent = stepTitle;
      const text = document.createElement("p");
      text.textContent = stepText;
      copy.append(strong, text);
      item.append(number, copy);
      list.append(item);
    });

    card.append(back, head, list);
    appendError(card);

    const submit = Button({
      label: isCharging ? "Memproses..." : processLabel,
      variant: "primary",
      disabled: isCharging,
      onClick: () => createCharge(method),
    });
    submit.id = "sub_midtrans_create_button";
    submit.classList.add("pbva-submit");
    card.append(submit);

    if (!showStatusCheck) {
      return card;
    }

    const check = document.createElement("button");
    check.type = "button";
    check.id = "sub_midtrans_check_status_button";
    check.className = "pbva-link pbva-check";
    check.disabled = isChecking;
    check.textContent = isChecking ? "Memeriksa status pembayaran..." : "Sudah membayar? Cek status pembayaran";
    check.addEventListener("click", () => void checkStatus());
    card.append(check);

    if (statusNote) {
      const note = document.createElement("p");
      note.id = "sub_midtrans_status_note";
      note.className = "pbva-status-note";
      note.setAttribute("role", "status");
      note.textContent = statusNote;
      card.append(note);
    }

    return card;
  }

  function appendError(card) {
    if (!error) {
      return;
    }
    const message = document.createElement("p");
    message.id = "sub_midtrans_error";
    message.className = "rounded-xl border border-[color-mix(in_srgb,var(--pb-danger)_26%,white)] bg-[color-mix(in_srgb,var(--pb-danger)_8%,white)] px-3 py-2 text-xs font-medium text-[color-mix(in_srgb,var(--pb-danger)_84%,black)]";
    message.textContent = error;
    card.append(message);
  }

  /** Kode QRIS yang menunggu dibayar: gambar QR, total, dan batas waktunya. */
  function qrisSessionCard(showroom) {
    const card = document.createElement("div");
    card.id = "sub_midtrans_qris_card";
    card.className = "pbva-card";
    card.append(waitingHead(showroom));

    const paymentData = showroom.subscription_midtrans_payment_data || {};
    const qr = document.createElement("div");
    qr.id = "sub_midtrans_qris_code";
    qr.className = "pbva-qr";
    const qrUrl = String(paymentData.qr_code_url || "").trim();
    const missing = () => {
      const text = document.createElement("p");
      text.className = "pbva-qr-missing";
      text.textContent = allowMethodChange
        ? "Kode QR tidak bisa ditampilkan. Pilih \"Ganti metode pembayaran\" di bawah untuk membuat kode QRIS baru."
        : "Kode QR tidak bisa ditampilkan. Muat ulang halaman ini untuk mencoba lagi.";
      qr.replaceChildren(text);
    };
    if (/^https:\/\//i.test(qrUrl)) {
      const image = document.createElement("img");
      image.src = qrUrl;
      image.alt = purpose === "booking"
        ? "Kode QRIS untuk membayar Booking Fee"
        : purpose === "addon" ? "Kode QRIS untuk membayar add-on" : "Kode QRIS untuk membayar paket";
      image.addEventListener("error", missing, { once: true });
      qr.append(image);
    } else {
      missing();
    }
    card.append(qr);

    const rows = document.createElement("div");
    rows.className = "grid gap-2";
    rows.append(row("Metode", "QRIS"));
    const amount = waitingAmount(showroom);
    if (amount > 0) {
      rows.append(row("Total bayar", formatCurrency(amount), "sub_midtrans_amount_value"));
    }
    if (showroom.subscription_midtrans_expires_at) {
      rows.append(row("Berlaku sampai", formatDateTime(showroom.subscription_midtrans_expires_at)));
    }
    card.append(rows);

    const note = document.createElement("p");
    note.className = "text-xs leading-6 text-gray-600";
    note.textContent = `Scan kode QR di atas dengan aplikasi e-wallet atau m-banking yang mendukung QRIS, lalu bayar tepat sesuai total bayar. Kode ini berlaku ${qrisMinutes} menit.`;
    card.append(note, watchStatus(showroom));
    if (allowMethodChange) {
      card.append(changeMethodLink());
    }
    return card;
  }

  function waitingHead(showroom) {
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
    headText.textContent = purpose === "completion"
      ? "Menunggu pelunasan Anda. Mobil lunas setelah pembayaran diterima."
      : purpose === "booking"
      ? "Menunggu pembayaran Anda. Mobil dipesan untuk Anda setelah pembayaran diterima."
      : purpose === "addon"
      ? "Menunggu pembayaran Anda. Add-on aktif setelah pembayaran diterima."
      : renewal
      ? "Menunggu pembayaran Anda. Masa aktif diperpanjang setelah pembayaran diterima."
      : "Menunggu pembayaran Anda. Paket baru aktif setelah pembayaran diterima.";
    head.append(badge, headText);
    return head;
  }

  function watchStatus(showroom) {
    const watch = document.createElement("div");
    watch.id = "sub_midtrans_watch_status";
    watch.className = "pbva-watch";
    watch.setAttribute("role", "status");
    const spinner = document.createElement("span");
    spinner.className = "pbva-spinner";
    spinner.setAttribute("aria-hidden", "true");
    const watchText = document.createElement("span");
    watchText.textContent = `Halaman ini memeriksa pembayaran secara otomatis. Begitu pembayaran masuk, ${outcome(showroom).short}.`;
    const checkNow = document.createElement("button");
    checkNow.type = "button";
    checkNow.id = "sub_midtrans_check_now_button";
    checkNow.className = "pbva-link";
    checkNow.textContent = "Cek sekarang";
    checkNow.addEventListener("click", () => scheduleTick(0));
    watch.append(spinner, watchText, checkNow);
    return watch;
  }

  function changeMethodLink() {
    if (onCancelPayment) {
      return cancelPaymentLink();
    }
    const retry = document.createElement("button");
    retry.type = "button";
    retry.id = "sub_midtrans_retry_button";
    retry.className = "pbva-link";
    retry.textContent = "Ganti metode pembayaran";
    retry.addEventListener("click", () => {
      // Bukan panggilan API -- cuma balik ke daftar metode. Pembayaran lama
      // tetap bisa dibayar sampai kedaluwarsa (dan tetap diperiksa); membuat
      // pembayaran baru lewat "Proses transaksi" menimpa order_id-nya di server.
      forceChooser = true;
      pickedMethod = null;
      render();
    });
    return retry;
  }

  /**
   * "Batalkan tagihan ini": tagihan lama dibatalkan di Midtrans (lewat
   * halaman pemakai panel), lalu daftar bank muncul lagi dari data barunya.
   */
  function cancelPaymentLink() {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "sub_midtrans_cancel_payment_button";
    button.className = "pbva-link";
    button.disabled = isCharging;
    button.textContent = isCharging ? "Membatalkan tagihan..." : "Batalkan tagihan ini & pilih bank lain";
    button.addEventListener("click", async () => {
      if (isCharging) {
        return;
      }
      isCharging = true;
      error = "";
      render();
      try {
        const cancelled = await onCancelPayment();
        if (cancelled) {
          pickedMethod = null;
        }
      } catch (cancelError) {
        error = cancelError?.message || "Tagihan belum bisa dibatalkan. Coba lagi sebentar lagi.";
      } finally {
        isCharging = false;
        if (!disposed) {
          render();
        }
      }
    });
    return button;
  }

  function vaSessionCard(showroom) {
    const card = document.createElement("div");
    card.id = "sub_midtrans_va_card";
    card.className = "pbva-card";
    card.append(waitingHead(showroom));

    const paymentData = showroom.subscription_midtrans_payment_data || {};
    const bankLabel = String(paymentData.bank || "").toUpperCase();
    const vaNumber = paymentData.va_number || "-";
    const billKey = String(paymentData.bill_key || "").trim();

    const rows = document.createElement("div");
    rows.className = "grid gap-2";
    rows.append(row("Bank", bankLabel || "-"));
    if (billKey) {
      // Mandiri Bill Payment: kode perusahaan + kode pembayaran.
      rows.append(
        row("Kode perusahaan", String(paymentData.biller_code || "-"), "sub_midtrans_biller_code_value"),
        copyableRow("Kode pembayaran", billKey),
      );
    } else {
      rows.append(copyableRow("Nomor Virtual Account", vaNumber));
    }
    const amount = waitingAmount(showroom);
    if (amount > 0) {
      rows.append(row("Total bayar", formatCurrency(amount), "sub_midtrans_amount_value"));
    }
    if (showroom.subscription_midtrans_expires_at) {
      rows.append(row("Bayar sebelum", formatDateTime(showroom.subscription_midtrans_expires_at)));
    }
    card.append(rows);

    const note = document.createElement("p");
    note.className = "text-xs leading-6 text-gray-600";
    note.textContent = billKey
      ? "Bayar lewat Livin' by Mandiri atau ATM Mandiri: pilih menu bayar (Multi Payment), masukkan kode perusahaan lalu kode pembayaran di atas, dan bayar tepat sesuai total bayar."
      : "Transfer tepat sesuai total bayar ke nomor Virtual Account di atas lewat ATM, m-banking, atau internet banking.";
    card.append(note, watchStatus(showroom));
    if (allowMethodChange) {
      card.append(changeMethodLink());
    }
    appendError(card);

    return card;
  }

  /** Booking yang waktu bayarnya habis: tidak bisa dibuat ulang di sini. */
  function expiredCard(showroom) {
    const card = document.createElement("div");
    card.id = "sub_midtrans_expired_card";
    card.className = "pbva-card";
    const head = document.createElement("div");
    head.className = "pbva-head";
    const badge = document.createElement("span");
    badge.className = "pbva-badge";
    badge.textContent = "Waktu bayar habis";
    const text = document.createElement("p");
    text.id = "sub_midtrans_expired_note";
    text.className = "pbva-head-text";
    const previous = subscriptionMidtransMethod(showroom);
    const when = showroom?.subscription_midtrans_expires_at ? ` pada ${formatDateTime(showroom.subscription_midtrans_expires_at)}` : "";
    text.textContent = `${previous.kind === "qris" ? "Kode QRIS" : previous.label} sudah kedaluwarsa${when} dan belum dibayar. Booking ini dibatalkan otomatis; buat booking baru dari halaman mobil bila masih berminat.`;
    head.append(badge, text);
    card.append(head);
    return card;
  }

  async function createCharge(method) {
    if (isCharging) {
      return;
    }
    isCharging = true;
    error = "";
    statusNote = "";
    render();

    try {
      const showroomId = getShowroomId?.();
      const showroom = charge
        ? await charge(method)
        : showroomId
        ? await showroomsResource.createSubscriptionMidtransChargeFor(showroomId, method)
        : await showroomsResource.createSubscriptionMidtransCharge(method);
      forceChooser = false;
      pickedMethod = null;
      onPaid?.(showroom);
    } catch (submitError) {
      error = submitError?.message || (method === QRIS ? "Gagal membuat kode QRIS." : "Gagal membuat Virtual Account.");
    } finally {
      isCharging = false;
      render();
    }
  }

  /**
   * "Sudah membayar? Cek status pembayaran": membaca ulang data tagihan
   * sekali. Lunas -> sama seperti pemeriksaan otomatis menemukannya.
   */
  async function checkStatus() {
    if (isChecking) {
      return;
    }
    isChecking = true;
    statusNote = "";
    render();

    let showroom = null;
    try {
      showroom = await readPayment();
    } catch {
      statusNote = "Status pembayaran belum bisa diperiksa. Coba lagi sebentar lagi.";
    }
    isChecking = false;
    if (disposed) {
      return;
    }

    if (showroom) {
      const vaState = subscriptionVaState(showroom);
      if (vaState === "paid") {
        stopPolling();
        onPaid?.(showroom);
        onPaymentSuccess?.(showroom);
        return;
      }
      if (vaState !== "confirming" && !subscriptionNeedsPayment(showroom)) {
        // Sudah lunas atau sedang diperiksa lewat cara lain: halaman yang menampilkannya.
        onPaid?.(showroom);
        return;
      }
      statusNote = vaState === "confirming"
        ? "Pembayaran sudah masuk dan sedang dikonfirmasi. Halaman ini berubah sebentar lagi."
        : "Belum ada pembayaran yang masuk. Kalau Anda baru saja membayar, tunggu sebentar lalu cek lagi.";
      if (paymentSignature(showroom) !== paymentSignature(getShowroom())) {
        onPaid?.(showroom);
      }
    }
    render();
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
      showroom = await readPayment();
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

  /** Data pembayaran terbaru: dari `reload` (add-on) atau data showroom. */
  function readPayment() {
    if (reload) {
      return reload();
    }
    const showroomId = getShowroomId?.();
    // Selalu jawaban baru dari server, tidak memakai jawaban yang baru tiba
    // untuk alamat yang sama (lihat apiClient, A2 audit kecepatan).
    return showroomId ? showroomsResource.mineById(showroomId, { fresh: true }) : showroomsResource.mine({ fresh: true });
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

  /** Jumlah VA/QRIS yang menunggu dibayar, seperti yang dicatat saat dibuat. */
  function waitingAmount(showroom) {
    const recorded = Number(showroom?.subscription_midtrans_payment_data?.amount);
    return Number.isFinite(recorded) && recorded > 0 ? recorded : subscriptionBillTotal(showroom);
  }

  function formatDateTime(value) {
    const date = parseServerDateTime(value);
    if (!date) {
      return value;
    }
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }
}

/** 5 -> "5 menit", 1440 -> "24 jam". */
export function durationText(minutes) {
  const value = Number(minutes) || 0;
  return value >= 60 && value % 60 === 0 ? `${value / 60} jam` : `${value} menit`;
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
    /* Daftar metode dan layar metode yang dipilih. */
    .pbva-pick {
      display: grid; gap: 1rem; padding: 1.25rem; border-radius: 1.25rem;
      border: 1px solid var(--pb-card-border, #e7e5e4); background: #ffffff;
    }
    .pbva-title { margin: 0; font-size: 1.125rem; font-weight: 800; line-height: 1.3; color: #17474a; }
    .pbva-sub { margin: -0.625rem 0 0; font-size: 0.8125rem; line-height: 1.5; color: #57534e; }
    .pbva-group { display: grid; gap: 0.625rem; }
    .pbva-group-label {
      display: flex; align-items: center; gap: 0.5rem; margin: 0;
      font-size: 0.75rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #57606a;
    }
    .pbva-auto {
      display: inline-flex; align-items: center; width: fit-content; padding: 0.2rem 0.625rem; border-radius: 999px;
      background: #e6f4ea; color: #1d6b36; font-size: 0.6875rem; font-weight: 800; letter-spacing: 0; text-transform: none;
    }
    .pbva-list { display: grid; gap: 0.625rem; }
    ${desktopRules("(min-width: 640px)", ` .pbva-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } `)}
    .pbva-method {
      display: grid; grid-template-columns: 5.5rem minmax(0, 1fr) auto; align-items: center; gap: 0.75rem;
      min-height: 4.75rem; padding: 0.75rem 1rem 0.75rem 0.75rem; border: 1px solid #e3e6e8; border-radius: 0.875rem;
      background: #ffffff; text-align: left; cursor: pointer; transition: border-color 0.2s, box-shadow 0.2s;
    }
    .pbva-method:hover { border-color: #9fc3c5; box-shadow: 0 8px 20px -14px rgba(15, 23, 42, 0.4); }
    .pbva-method:focus-visible { outline: 2px solid var(--pb-form-focus, #1e81b0); outline-offset: 2px; }
    .pbva-logo { display: grid; place-items: center; height: 2.25rem; min-width: 0; }
    .pbva-logo img { max-width: 100%; max-height: 2rem; object-fit: contain; }
    .pbva-logo-text { font-size: 0.9375rem; font-weight: 900; color: #1c1917; }
    .pbva-qris-mark { width: 4.25rem; height: auto; color: #111111; }
    .pbva-method-text { display: grid; gap: 0.125rem; min-width: 0; }
    .pbva-method-text b { font-size: 0.9375rem; font-weight: 700; color: #1c1917; }
    .pbva-method-text span { font-size: 0.8125rem; color: #57534e; }
    .pbva-chevron { color: #9aa3ab; font-size: 0.8125rem; }
    .pbva-back {
      justify-self: start; display: inline-flex; align-items: center; gap: 0.5rem; padding: 0; border: 0; background: none;
      font-size: 0.875rem; font-weight: 800; color: #2a6b6e; cursor: pointer;
    }
    .pbva-back:disabled { cursor: not-allowed; opacity: 0.55; }
    .pbva-detail-head {
      display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); align-items: center; gap: 1rem;
      padding-bottom: 1rem; border-bottom: 1px solid #e7e5e4;
    }
    .pbva-detail-title { margin: 0 0 0.375rem; font-size: 1.125rem; font-weight: 800; line-height: 1.3; color: #17474a; }
    .pbva-steps { display: grid; margin: 0; padding: 0; list-style: none; }
    .pbva-steps li { position: relative; display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 1rem; padding-bottom: 1rem; }
    .pbva-steps li:last-child { padding-bottom: 0; }
    .pbva-steps li:not(:last-child)::before {
      content: ""; position: absolute; left: 1rem; top: 2.375rem; bottom: 0.375rem; width: 1px; background: #d3dedf;
    }
    .pbva-step-no {
      display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 999px;
      background: #eaf2f2; color: #2a6b6e; font-size: 0.8125rem; font-weight: 800;
    }
    .pbva-steps b { display: block; padding-top: 0.25rem; font-size: 0.9375rem; font-weight: 700; color: #1c1917; }
    .pbva-steps p { margin: 0.125rem 0 0; font-size: 0.8125rem; line-height: 1.5; color: #57534e; }
    .pbva-submit { width: 100%; min-height: 3rem; font-size: 0.9375rem; font-weight: 800; }
    .pbva-check { justify-self: center; text-align: center; }
    .pbva-check:disabled { cursor: progress; opacity: 0.7; }
    .pbva-status-note { margin: -0.5rem 0 0; text-align: center; font-size: 0.75rem; line-height: 1.5; color: #57534e; }
    .pbva-qr { display: grid; justify-items: center; padding: 1rem; border-radius: 0.875rem; background: #ffffff; }
    .pbva-qr img { width: min(15rem, 100%); aspect-ratio: 1; object-fit: contain; }
    .pbva-qr-missing { margin: 0; font-size: 0.75rem; font-weight: 600; line-height: 1.5; text-align: center; color: #57534e; }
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
