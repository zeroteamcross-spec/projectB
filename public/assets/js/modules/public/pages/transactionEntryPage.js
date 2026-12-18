import { authStore } from "../../../state/authStore.js";
import { appStore } from "../../../state/store.js";
import { syncBusinessTransaction } from "../../../state/sync/businessStatusSync.js";
import { Button } from "../../../ui/primitives/button.js";
import { EmptyState } from "../../../ui/primitives/emptyState.js";
import { Skeleton } from "../../../ui/primitives/skeleton.js";
import { createBackgroundVideoLayer } from "../../../ui/composites/backgroundVideo.js";
import { SubscriptionMidtransPanel } from "../../../ui/composites/subscriptionMidtransPanel.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { formatCurrency } from "../../../utils/formatCurrency.js";
import { createIcon } from "../../../theme/iconRegistry.js";
import { createPageLifecycle } from "../../../core/lifecycle.js";
import { PublicAffiliateContextBanner } from "../components/publicAffiliateContextBanner.js";
import { PublicCarTitleBlock } from "../components/publicCarTitleBlock.js";
import { PublicMobileCheckout } from "../components/publicMobileCheckout.js";
import { TransactionEntryForm } from "../components/transactionEntryForm.js";
import { TransactionResultPanel } from "../components/transactionResultPanel.js";
import { markGopayAutoOpened, resolvePaymentArtifacts, shouldAutoOpenGopay } from "../../transactions/paymentMethodSupport.js";
import { BOOKING_PAYMENT_MINUTES, bookingCheckoutView, bookingPaymentMethod, bookingPaymentView } from "../../transactions/bookingPaymentView.js";
import { publicAffiliateTrackingService } from "../services/publicAffiliateTrackingService.js";
import { publicContextService } from "../services/publicContextService.js";
import { syncShowroomActionColor } from "../services/publicShowroomColorService.js";
import { publicTransactionService } from "../services/publicTransactionService.js";
import { MaintenancePage } from "./maintenancePage.js";
import { transactionEntryState } from "../state/transactionEntryState.js";
import { tw } from "../../../theme/tailwindClasses.js";
import { applyDesignHook } from "../../../theme/designStudioHooks.js";
import { getListingLockStatus } from "../../../utils/transactionStatus.js";
import { googleLoginService } from "../../auth/services/googleLoginService.js";
import { adminMasterService } from "../../admin/services/adminMasterService.js";
import { BuyerMobileThemedBar } from "../../buyer/components/buyerMobileThemedBar.js";
import { PageLoadFailed } from "../../../utils/pageLoadFailure.js";
import { getBuyerShowroomCatalogUrl } from "../../../utils/buyerShowroomUrl.js";

const MOBILE_QUERY = "(max-width: 767px)";

function isMobileViewport() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(MOBILE_QUERY).matches;
}

const PUBLIC_TRANSACTION_FALLBACK = "bg-[radial-gradient(circle_at_top_left,color-mix(in_srgb,var(--pb-brand-accent)_18%,transparent),transparent_24%),linear-gradient(180deg,var(--pb-public-canvas-start)_0%,var(--pb-public-canvas-mid)_48%,var(--pb-public-canvas-end)_100%)]";

export function TransactionEntryPage() {
  let root = null;
  let unsubscribe = null;
  let backgroundVideoLayer = null;
  let paymentBanks = [];
  // Panel Virtual Account & QRIS checkout HP: satu instance selama halaman
  // tampil supaya bank yang sedang dibuka tidak hilang saat render ulang.
  const checkout = { panel: null, carId: null };
  const getBackgroundVideoLayer = () => {
    backgroundVideoLayer ??= createBackgroundVideoLayer({
      id: "public_transaction_background_video_layer",
      fallbackClassName: PUBLIC_TRANSACTION_FALLBACK,
      overlayClassName: "bg-black/35",
    });
    return backgroundVideoLayer;
  };

  return createPageLifecycle({
    async bootstrap(context) {
      transactionEntryState.ensureForm();
      publicContextService.syncRouteContext(context);
      const affiliateSlug = publicContextService.routeAffiliateSlug(context);
      const showroomSlug = publicContextService.routeShowroomSlug(context);
      const paymentModeTask = adminMasterService.getSubscriptionDestinationMaster()
        .then((master) => {
          const mode = adminMasterService.normalizeSubscriptionPaymentMode(master?.data?.payment_mode);
          transactionEntryState.setPaymentMode(mode);
          return mode;
        })
        .catch(() => {
          transactionEntryState.setPaymentMode("both");
          return "both";
        });
      const bootstrapTasks = [
        paymentModeTask,
        paymentModeTask.then(async (mode) => {
          paymentBanks = [];
          if (mode === "manual") {
            return;
          }

          try {
            const master = await adminMasterService.getBankMaster();
            paymentBanks = (master?.data?.banks ?? master?.banks ?? [])
              .filter((bank) => (bank?.status ?? "active") === "active");
          } catch {
            paymentBanks = [];
          }
        }),
      ];

      if (affiliateSlug) {
        bootstrapTasks.push(publicContextService.activateAffiliateBySlug(affiliateSlug).catch(() => null));
      }

      if (showroomSlug) {
        bootstrapTasks.push(publicContextService.activateShowroomBySlug(showroomSlug).catch(() => null));
      }

      await Promise.all(bootstrapTasks);
      if (affiliateSlug && await publicContextService.redirectInactiveMarketingLink(context)) {
        return;
      }
    },
    mount(context) {
      transactionEntryState.ensureForm();
      root = document.createElement("div");
      // pb-24 di mobile -- sama seperti carDetailPage.js -- supaya tombol
      // "Buat transaksi" di akhir form tidak ketutupan footer nav bawah yang
      // fixed. sm:pb-0 karena footer itu cuma tampil di layar sempit.
      root.className = "min-h-screen pb-24 sm:pb-0";
      render(root, context, getBackgroundVideoLayer, paymentBanks, checkout);
      publicAffiliateTrackingService.trackCurrentPage();
      return root;
    },
    hydrate(context) {
      render(root, context, getBackgroundVideoLayer, paymentBanks, checkout);
    },
    bindEvents(context) {
      unsubscribe = appStore.subscribe(() => render(root, context, getBackgroundVideoLayer, paymentBanks, checkout));
      // Ganti tata letak HP/desktop saat lebar layar berubah.
      const media = typeof window.matchMedia === "function" ? window.matchMedia(MOBILE_QUERY) : null;
      const onMedia = () => render(root, context, getBackgroundVideoLayer, paymentBanks, checkout);
      media?.addEventListener?.("change", onMedia);
      return () => {
        unsubscribe?.();
        media?.removeEventListener?.("change", onMedia);
      };
    },
    unmount() {
      unsubscribe?.();
      releaseCheckoutPanel(checkout);
      transactionEntryState.reset();
    },
    dispose() {
      backgroundVideoLayer?.dispose?.();
      backgroundVideoLayer = null;
      unsubscribe = null;
    },
  });
}

function render(root, context, getBackgroundVideoLayer, paymentBanks = [], checkout = null) {
  if (!root) {
    return;
  }

  const detailNode = appStore.get("working.transactionEntry.detail", null);
  const detail = detailNode?.data ?? null;
  const hasHydrated = Boolean(detailNode?.hydratedAt);
  const car = detail?.car ?? null;
  const entry = transactionEntryState.get();
  const user = authStore.user();
  const isBuyer = authStore.isAuthenticated() && authStore.role() === "buyer";
  const affiliate = publicContextService.activeAffiliate();

  if (publicContextService.routeAffiliateSlug(context) || publicContextService.routeShowroomSlug(context)) {
    const maintenance = publicContextService.inactiveShowroomContext();
    if (maintenance.isInactive) {
      root.replaceChildren(MaintenancePage({ showroomName: maintenance.showroomName }));
      return;
    }
  }

  const backgroundVideoLayer = isPublicTransactionEntryRoute(context) ? getBackgroundVideoLayer?.() : null;

  maybeAutoOpenGopayResult(entry.result);

  if (!context.query.car_id) {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, ...buyerBar(context), emptyState(context, "Mobil belum dipilih", "Buka detail mobil dari katalog untuk Booking Sekarang.")));
    return;
  }

  if (!car && !hasHydrated) {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, loadingState(context)));
    return;
  }

  if (!car && detail?.loadFailed) {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, ...buyerBar(context), centered(PageLoadFailed("Mobil gagal dimuat"))));
    return;
  }

  if (!car) {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, ...buyerBar(context), emptyState(context, "Mobil tidak tersedia", "Mobil ini tidak ditemukan atau belum bisa ditransaksikan.")));
    return;
  }

  const lock = getListingLockStatus({ car });
  if (lock.locked || car.listing_status !== "published") {
    root.replaceChildren(backgroundShell(backgroundVideoLayer, ...buyerBar(context), emptyState(context, lock.label || "Mobil tidak tersedia", "Mobil ini sudah dikunci transaksi dan tidak bisa dibeli ulang.")));
    return;
  }

  // HP: desain Checkout untuk tamu dan buyer yang belum mengirim form.
  // Hasil transaksi dan akun non-buyer tetap memakai tata letak lama.
  if (isMobileViewport() && !entry.result && (!authStore.isAuthenticated() || isBuyer)) {
    root.classList.remove("pb-24");
    const paymentMode = transactionEntryState.paymentMode();
    const method = checkoutMethod(paymentMode, transactionEntryState.form().payment_method);
    const midtransPanel = isBuyer && method === "midtrans" ? checkoutPanel(checkout, context, car) : null;
    if (!midtransPanel) {
      releaseCheckoutPanel(checkout);
    }
    root.replaceChildren(PublicMobileCheckout({
      car,
      banner: affiliate
        ? PublicAffiliateContextBanner({
          affiliate,
          onClear: () => {
            publicContextService.clear();
            context.router.navigate(`/transactions/new?car_id=${encodeURIComponent(car.id)}`);
          },
        })
        : null,
      method,
      paymentMode,
      midtransPanel: midtransPanel?.element ?? null,
      isGuest: !authStore.isAuthenticated(),
      isSubmitting: Boolean(entry.isSubmitting),
      error: entry.error ?? "",
      onBack: () => context.router.navigate(publicContextService.carDetailPath(car.id)),
      onSwitchMethod: (next) => {
        transactionEntryState.setError("");
        transactionEntryState.patchForm({ payment_method: next === "manual" ? "manual_transfer" : "bca_va" });
      },
      // Sama seperti TransactionEntryForm: server memakai cars.dp_amount.
      onSubmitManual: () => submitTransaction(car, {
        payment_type: "dp",
        dp_amount: String(Number(car.dp_amount ?? 0) || 0),
        payment_method: "manual_transfer",
      }, { openStatus: context }),
      onGuestLogin: redirectToGoogleLogin,
    }));
    syncShowroomActionColor(root.querySelector("#pcko_page"), car);
    return;
  }
  root.classList.add("pb-24");

  const page = document.createElement("main");
  const hasRightPanel = Boolean(entry.result) || authStore.isAuthenticated();
  page.className = `mx-auto grid w-full max-w-[1180px] gap-6 px-3 py-6 sm:px-6 sm:py-8 ${hasRightPanel ? "lg:grid-cols-[minmax(0,1fr)_minmax(360px,400px)]" : "lg:grid-cols-1"} lg:items-start xl:gap-8`;

  const left = document.createElement("div");
  left.className = "grid gap-4";
  const banner = affiliate
    ? PublicAffiliateContextBanner({
      affiliate,
      onClear: () => {
        publicContextService.clear();
        context.router.navigate(`/transactions/new?car_id=${encodeURIComponent(car.id)}`);
      },
    })
    : null;
  left.append(
    backButton(context, car),
    heroCopy(),
    ...(banner ? [banner] : []),
    selectedCarPanel(car, entry.result ? { label: "Dipesan untuk Anda", variant: "success" } : null),
    ...(!authStore.isAuthenticated() ? [guestGoogleLoginButton()] : [])
  );

  const right = document.createElement("aside");
  right.className = "grid gap-4 lg:sticky lg:top-6 xl:top-8";

  if (entry.result) {
    right.append(applyDesignHook(TransactionResultPanel({
      transaction: entry.result,
      onOpenDashboard: () => context.router.navigate("/buyer/transactions"),
      onOpenStatus: () => context.router.navigate(`/buyer/transactions/${entry.result.id}`),
    }), "buyer.transaction.form"));
  } else if (!authStore.isAuthenticated()) {
    // Guest tidak menampilkan auth gate maupun form transaksi.
  } else if (!isBuyer) {
    right.append(nonBuyerGate({ user, onLogout: () => logoutAndStay() }));
  } else {
    right.append(applyDesignHook(TransactionEntryForm({
      car,
      form: transactionEntryState.form(),
      paymentMode: transactionEntryState.paymentMode(),
      banks: paymentBanks,
      isSubmitting: Boolean(entry.isSubmitting),
      error: entry.error ?? "",
      onChange: (values) => transactionEntryState.patchForm(values),
      onSubmit: (values) => submitTransaction(car, values),
    }), "buyer.transaction.form"));
  }

  page.append(left);
  if (right.children.length > 0) {
    page.append(right);
  }
  root.replaceChildren(backgroundShell(backgroundVideoLayer, ...buyerBar(context), page));
}

/** Header showroom untuk buyer yang login; tamu memakai header shell. */
function buyerBar(context) {
  if (authStore.role() !== "buyer") {
    return [];
  }
  const navigate = (path) => context.router.navigate(path);
  return [BuyerMobileThemedBar({
    flush: true,
    actions: { navigate, openCatalog: () => navigate(getBuyerShowroomCatalogUrl() || "/public") },
  })];
}

function centered(node) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid min-h-[70vh] w-full max-w-3xl place-items-center px-4 py-10";
  wrap.append(node);
  return wrap;
}

function backgroundShell(backgroundVideoLayer, ...children) {
  const shell = document.createElement("section");
  shell.className = backgroundVideoLayer
    ? "relative isolate min-h-screen overflow-x-clip bg-transparent"
    : `relative isolate min-h-screen overflow-x-clip ${PUBLIC_TRANSACTION_FALLBACK}`;
  if (backgroundVideoLayer) {
    shell.append(backgroundVideoLayer);
  }

  const content = document.createElement("section");
  content.className = "relative z-10";
  content.append(...children.filter(Boolean));
  shell.append(content);
  return shell;
}

function loadingState(context) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid w-full max-w-[1180px] gap-6 px-3 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,400px)]";
  const left = document.createElement("div");
  left.className = "grid gap-4";
  left.append(Button({ label: "Kembali", variant: "secondary", onClick: () => context.router.navigate(publicContextService.catalogPath()) }), Skeleton({ lines: 6 }));
  const right = document.createElement("div");
  right.append(Skeleton({ lines: 8 }));
  wrap.append(left, right);
  return wrap;
}

function emptyState(context, title, description) {
  const wrap = document.createElement("main");
  wrap.className = "mx-auto grid min-h-[70vh] w-full max-w-3xl place-items-center px-4 py-10";
  const content = document.createElement("div");
  content.className = "grid gap-4";
  content.append(EmptyState({ title, description }));
  const button = Button({ label: "Kembali ke katalog", variant: "secondary", onClick: () => context.router.navigate(publicContextService.catalogPath()) });
  button.classList.add("justify-self-center");
  content.append(button);
  wrap.append(content);
  return wrap;
}

function heroCopy() {
  const section = "";
  // const section = document.createElement("section");
  // section.className = `${tw.surface.raisedCard} hidden grid gap-3 p-5 sm:p-6`;
  applyDesignHook(section, "buyer.transaction.hero");
  const badgeRow = document.createElement("div");
  badgeRow.className = "flex flex-wrap items-center gap-2";
  const eyebrow = document.createElement("p");
  eyebrow.className = tw.text.eyebrow;
  eyebrow.textContent = "Transaction entry";
  const pill = document.createElement("span");
  pill.className = tw.interactive.pillIdle;
  pill.textContent = "Buyer checkout";
  const title = document.createElement("h1");
  title.className = "text-xl font-bold tracking-normal text-gray-950";
  title.textContent = "Booking Sekarang dengan data yang sudah dicek.";
  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = "Form ini membuat transaksi awal dan sesi pembayaran dari endpoint payment yang sudah tersedia.";
  badgeRow.append(eyebrow, pill);
  // section.append(badgeRow, title, body, heroTrustRow());
  return section;
}

function selectedCarPanel(car, status = null) {
  const section = document.createElement("section");
  section.className = `grid gap-4 ${tw.surface.raisedCard} p-5 sm:p-6`;
  applyDesignHook(section, "buyer.transaction.summary");
  section.append(PublicCarTitleBlock({ car, status }), priceRow(car));
  return section;
}

function priceRow(car) {
  const row = document.createElement("div");
  row.className = `flex items-center justify-between gap-3 ${tw.surface.inset} shadow-sm`;
  const label = document.createElement("span");
  label.className = "text-xs font-medium text-gray-500";
  label.textContent = "Harga transaksi";
  const value = document.createElement("strong");
  value.className = "text-xl font-bold text-gray-950";
  value.textContent = formatCurrency(effectivePrice(car));
  row.append(label, value);
  return row;
}

// Panah kembali polos, sama seperti di detail mobil HP.
function backButton(context, car) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = "trx_entry_back_button";
  button.setAttribute("aria-label", "Kembali ke detail mobil");
  button.title = "Kembali ke detail mobil";
  button.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin-left:-8px;background:none;border:0;color:#8a8a8a;font-size:18px;";
  button.append(createIcon("arrowLeft"));
  button.addEventListener("click", () => context.router.navigate(publicContextService.carDetailPath(car.id)));
  return button;
}

function guestGoogleLoginButton() {
  const button = Button({
    label: "Login dengan Google",
    variant: "ya",
    onClick: redirectToGoogleLogin,
  });
  button.classList.add("w-fit");
  return button;
}

function nonBuyerGate({ user, onLogout }) {
  const section = document.createElement("section");
  section.className = `grid gap-4 ${tw.surface.warningPanel} p-5`;
  const title = document.createElement("h2");
  title.className = "text-lg font-bold tracking-normal text-gray-950";
  title.textContent = "Gunakan akun buyer";
  const body = document.createElement("p");
  body.className = "text-xs leading-6 text-gray-600";
  body.textContent = `${user?.email ?? "Akun aktif"} bukan role buyer. Logout lalu masuk memakai akun buyer untuk melanjutkan transaksi.`;
  section.append(title, body, Button({ label: "Logout", variant: "secondary", onClick: onLogout }));
  return section;
}

function heroTrustRow() {
  const row = document.createElement("div");
  row.className = "grid gap-2 border-t border-[var(--pb-card-border)] pt-4 text-xs text-gray-600 sm:grid-cols-3";
  [
    "Data mobil aktif sudah dibawa dari detail page",
    "Payment session dibuat tanpa memutus funnel public",
    "Marketing context tetap ikut bila sedang aktif",
  ].forEach((copy) => {
    const item = document.createElement("p");
    item.className = "break-words rounded-2xl bg-[var(--pb-surface-muted)] px-3 py-2";
    item.textContent = copy;
    row.append(item);
  });
  return row;
}

async function logoutAndStay() {
  await runAction(async () => {
    await publicTransactionService.logout();
    transactionEntryState.setError("");
    showToast("Logout berhasil.", { type: "success" });
  });
}

async function redirectToGoogleLogin() {
  await runAction(async () => {
    const config = googleLoginService.configForSlug("buyer");
    const nextPath = window.location.pathname + window.location.search || "/";
    // Simpan showroom yang sedang dibuka sebagai showroom asal pembeli.
    const showroomSlug = publicContextService.activeAffiliate()?.showroom?.slug
      || publicContextService.activeShowroom()?.slug
      || "";
    const authUrl = await googleLoginService.begin(config, nextPath, showroomSlug);
    window.location.assign(authUrl);
  });
}

/**
 * Metode checkout HP: "midtrans" (Virtual Account & QRIS) atau "manual",
 * mengikuti Master Pembayaran lalu pilihan pembeli.
 */
function checkoutMethod(paymentMode, paymentMethod) {
  if (paymentMode === "manual") {
    return "manual";
  }
  if (paymentMode === "midtrans") {
    return "midtrans";
  }
  return paymentMethod === "manual_transfer" ? "manual" : "midtrans";
}

/** Panel VA & QRIS untuk mobil ini; dibuat sekali, di-refresh saat render ulang. */
function checkoutPanel(checkout, context, car) {
  if (!checkout) {
    return null;
  }
  const carId = String(car.id);
  if (checkout.panel && checkout.carId === carId) {
    checkout.panel.refresh();
    return checkout.panel;
  }
  releaseCheckoutPanel(checkout);
  const fee = Number(car.dp_amount ?? 0);
  checkout.carId = carId;
  checkout.panel = SubscriptionMidtransPanel({
    purpose: "booking",
    getShowroom: () => bookingCheckoutView(fee),
    charge: (panelMethod) => createAutomaticBooking(context, car, panelMethod),
    totalLabel: () => "Total Booking Fee",
    processLabel: "Booking Sekarang",
    vaMinutes: BOOKING_PAYMENT_MINUTES,
    qrisMinutes: BOOKING_PAYMENT_MINUTES,
    allowMethodChange: false,
    showStatusCheck: false,
  });
  return checkout.panel;
}

function releaseCheckoutPanel(checkout) {
  checkout?.panel?.dispose();
  if (checkout) {
    checkout.panel = null;
    checkout.carId = null;
  }
}

/**
 * "Booking Sekarang" di layar Virtual Account/QRIS: buat booking dengan
 * metode itu, lalu buka halaman status pembayarannya (nomor VA / kode QRIS
 * dan pemeriksaan otomatis). Gagal -> pesan tampil di panel.
 */
async function createAutomaticBooking(context, car, panelMethod) {
  const affiliate = publicContextService.activeAffiliate();
  const paymentMethod = bookingPaymentMethod(panelMethod);
  const transaction = await publicTransactionService.create({
    car_id: car.id,
    payment_type: "dp",
    dp_amount: Number(car.dp_amount ?? 0),
    payment_method: paymentMethod,
    affiliate_referral_code: affiliate?.slug || undefined,
  });
  syncBusinessTransaction(transaction, {
    primaryRole: "buyer",
    source: "public-transaction-entry:create",
  });
  openBookingStatus(context, transaction);
  return bookingPaymentView(transaction);
}

function openBookingStatus(context, transaction) {
  showToast("Booking dibuat. Selesaikan pembayaran Booking Fee.", { type: "success" });
  context.router.navigate(`/buyer/transactions/${encodeURIComponent(transaction.id)}`);
}

async function submitTransaction(car, values, { openStatus = null } = {}) {
  transactionEntryState.patchForm(values);
  const affiliate = publicContextService.activeAffiliate();
  await runAction(async () => {
    const transaction = await publicTransactionService.create({
      car_id: car.id,
      payment_type: values.payment_type,
      dp_amount: values.payment_type === "dp" ? Number(values.dp_amount) : 0,
      payment_method: values.payment_method || "bca_va",
      affiliate_referral_code: affiliate?.slug || undefined,
    });
    syncBusinessTransaction(transaction, {
      primaryRole: "buyer",
      source: "public-transaction-entry:create",
    });
    transactionEntryState.setError("");
    // Checkout HP langsung membuka halaman status pembayaran (rekening
    // showroom + unggah bukti); desktop tetap menampilkan ringkasan hasil.
    if (openStatus) {
      openBookingStatus(openStatus, transaction);
      return;
    }
    transactionEntryState.setResult(transaction);
    showToast("Transaksi berhasil dibuat.", { type: "success" });
  });
}

async function runAction(callback, { errorToastKey = "" } = {}) {
  transactionEntryState.setSubmitting(true);
  transactionEntryState.setError("");

  try {
    await callback();
  } catch (error) {
    transactionEntryState.setError(error.message || "Proses gagal.");
    showToast(error.message || "Proses gagal.", {
      type: "error",
      key: errorToastKey,
      dedupeMs: errorToastKey ? 3000 : 1500,
    });
  } finally {
    transactionEntryState.setSubmitting(false);
  }
}

function effectivePrice(car) {
  const discount = Number(car?.price_discount ?? 0);
  const cash = Number(car?.price_cash ?? 0);
  return discount > 0 && discount < cash ? discount : cash || Number(car?.price_credit ?? 0);
}

function isPublicTransactionEntryRoute(context) {
  const name = String(context?.name ?? context?.route?.name ?? "");
  const path = String(context?.path ?? "");
  return name === "public.transaction-entry"
    || name === "public.affiliate.transaction-entry"
    || path === "/transactions/new"
    || /^\/af\/[^/]+\/transactions\/new$/.test(path);
}

function maybeAutoOpenGopayResult(transaction) {
  if (!transaction) {
    return;
  }

  const details = resolvePaymentArtifacts(transaction);
  if (!shouldAutoOpenGopay(details)) {
    return;
  }

  markGopayAutoOpened(details.autoOpenKey);
  window.setTimeout(() => {
    window.location.assign(details.deeplinkUrl);
  }, 200);
}
