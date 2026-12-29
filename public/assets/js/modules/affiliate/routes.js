import { affiliateDashboardService } from "./services/affiliateDashboardService.js";
import { affiliateActivityService } from "./services/affiliateActivityService.js";
import { affiliateLedgerService } from "./services/affiliateLedgerService.js";
import { affiliateSettlementService } from "./services/affiliateSettlementService.js";
import { affiliateCustomerService } from "./services/affiliateCustomerService.js";
import { AffiliateCustomersPage } from "./pages/customersPage.js";
import { AffiliateActivityPage } from "./pages/activityPage.js";
import { AffiliateCarsPage } from "./pages/carsPage.js";
import { AffiliateDashboardPage } from "./pages/dashboardPage.js";
import { AffiliateLedgerPage } from "./pages/ledgerPage.js";
import { AffiliateSettlementsPage } from "./pages/settlementsPage.js";
import { lazyPage } from "../../core/lazyPage.js";

const AffiliateSignupPage = lazyPage(() => import("./pages/affiliateSignupPage.js"), "AffiliateSignupPage");

export const affiliateRoutes = [
  // Daftar Marketing lewat link pendaftaran showroom (tamu, di host
  // Marketing). Kodenya diunduh saat dibuka; tampil di kolom HP
  // (layout/mobileFrame.js).
  {
    name: "affiliate.signup",
    path: "/affiliate/daftar/:slug",
    shell: "public",
    role: "public",
    page: AffiliateSignupPage,
    load: AffiliateSignupPage.load,
    workingStateKey: null,
  },
  {
    name: "affiliate.cars",
    path: "/affiliate/cars",
    shell: "app",
    role: "affiliate_admin",
    page: AffiliateCarsPage,
    workingStateKey: "affiliateCars",
    preload: {
      working: [
        {
          key: "profile",
          loader: ({ signal }) => affiliateDashboardService.me({ signal }).catch(() => null),
        },
      ],
    },
  },
  {
    name: "affiliate.settlements",
    path: "/affiliate/settlements",
    shell: "app",
    role: "affiliate_admin",
    page: AffiliateSettlementsPage,
    workingStateKey: "affiliateSettlements",
    preload: {
      working: [
        {
          key: "settlements",
          loader: ({ signal }) => affiliateSettlementService.list({ limit: 20, eligible_limit: 10 }, { signal }).catch(() => ({ summary: {}, eligible_ledgers: [], settlements: [], meta: {} })),
        },
      ],
    },
  },
  {
    name: "affiliate.ledger",
    path: "/affiliate/ledger",
    shell: "app",
    role: "affiliate_admin",
    page: AffiliateLedgerPage,
    workingStateKey: "affiliateLedger",
    preload: {
      working: [
        {
          key: "ledgers",
          loader: ({ signal }) => affiliateLedgerService.list({ limit: 30 }, { signal }).catch(() => ({ ledgers: [], summary: {}, meta: {} })),
        },
      ],
    },
  },
  {
    name: "affiliate.customers",
    path: "/affiliate/pelanggan",
    shell: "app",
    role: "affiliate_admin",
    page: AffiliateCustomersPage,
    workingStateKey: "affiliateCustomers",
    preload: {
      working: [
        {
          key: "customers",
          loader: ({ signal }) => affiliateCustomerService.load({ signal }),
        },
        {
          key: "visits",
          loader: ({ signal }) => affiliateCustomerService.loadVisits({ signal }),
        },
      ],
    },
  },
  {
    name: "affiliate.activity",
    path: "/affiliate/activity",
    shell: "app",
    role: "affiliate_admin",
    page: AffiliateActivityPage,
    workingStateKey: "affiliateActivity",
    preload: {
      working: [
        {
          key: "clicks",
          loader: ({ signal }) => affiliateActivityService.list({ limit: 30 }, { signal }).catch(() => ({ clicks: [], summary: {}, meta: {} })),
        },
      ],
    },
  },
  {
    name: "affiliate.dashboard",
    path: "/affiliate",
    shell: "app",
    role: "affiliate_admin",
    page: AffiliateDashboardPage,
    workingStateKey: "affiliateDashboard",
    preload: {
      working: [
        {
          key: "profile",
          loader: ({ signal }) => affiliateDashboardService.me({ signal }).catch(() => null),
        },
      ],
    },
  },
];
