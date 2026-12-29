import { affiliatesResource } from "../../../resources/affiliatesResource.js";
import { hostForRole } from "../../../core/roleHosts.js";

const STATUS_META = {
  active: { label: "Aktif", variant: "success" },
  inactive: { label: "Nonaktif", variant: "warning" },
};

export const sellerAffiliateService = {
  list(params = {}, options = {}) {
    return affiliatesResource.sellerList(params, options);
  },

  detail(affiliateId, options = {}) {
    return affiliatesResource.sellerDetail(affiliateId, options);
  },

  create(payload = {}, options = {}) {
    return affiliatesResource.sellerCreate(this.normalizePayload(payload), options);
  },

  update(affiliateId, payload = {}, options = {}) {
    return affiliatesResource.sellerUpdate(affiliateId, this.normalizePayload(payload), options);
  },

  checkSlugAvailability(slug, { ignoreAffiliateId = null, ...options } = {}) {
    const normalized = this.normalizeSlug(slug);

    if (!normalized) {
      return Promise.resolve({ referral_code: "", is_available: false });
    }

    return affiliatesResource.sellerCheckSlugAvailability(normalized, { ignoreAffiliateId, ...options });
  },

  // Versi normalizeSlug() untuk dipakai saat mengetik: sama, tetapi tidak
  // memangkas spasi di ujung, supaya spasi yang baru diketik langsung tampil
  // sebagai garis bawah dan tidak hilang di tengah kata.
  typingSlug(slug = "") {
    return String(slug ?? "")
      .replace(/^\s+/, "")
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .toLowerCase();
  },

  normalizeSlug(slug = "") {
    return String(slug ?? "")
      .trim()
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .toLowerCase();
  },

  normalizePayload(payload = {}) {
    const normalized = {
      name: String(payload.name ?? "").trim(),
      email: String(payload.email ?? "").trim(),
      phone_number: String(payload.phone_number ?? "").trim(),
      referral_code: this.normalizeSlug(payload.referral_code),
      status: payload.status === "inactive" ? "inactive" : "active",
    };

    // Rekening komisi (tugas 085) hanya dikirim dari form Tambah/Edit; tombol
    // lain (mis. ganti status) tidak mengubah rekening.
    if ("bank_type" in payload || "bank_account_number" in payload || "bank_account_name" in payload) {
      normalized.bank_type = String(payload.bank_type ?? "").trim();
      normalized.bank_account_number = String(payload.bank_account_number ?? "").trim();
      normalized.bank_account_name = String(payload.bank_account_name ?? "").replace(/\s+/g, " ").trim();
    }

    const password = String(payload.password ?? "");
    const confirmation = String(payload.password_confirmation ?? "");
    if (password || confirmation) {
      normalized.password = password;
      normalized.password_confirmation = confirmation;
    }

    return normalized;
  },

  emptyDraft() {
    return {
      name: "",
      email: "",
      phone_number: "",
      referral_code: "",
      status: "active",
      bank_type: "",
      bank_account_number: "",
      bank_account_name: "",
    };
  },

  statusMeta(status) {
    return STATUS_META[status] ?? { label: status || "-", variant: "default" };
  },

  counts(affiliates = []) {
    return {
      total: affiliates.length,
      active: affiliates.filter((affiliate) => affiliate.status === "active").length,
      inactive: affiliates.filter((affiliate) => affiliate.status === "inactive").length,
    };
  },

  resolveSelectedAffiliate({ detail = null, affiliates = [], affiliateId = "" } = {}) {
    const targetId = Number(affiliateId);

    if (!targetId) {
      return null;
    }

    if (detail && Number(detail.id) === targetId) {
      return detail;
    }

    return affiliates.find((affiliate) => Number(affiliate.id) === targetId) ?? null;
  },

  // showroomSlug kosong sengaja jatuh ke bentuk lama /af/{slug} -- tetap
  // jalan (lewat redirect otomatis di routes.js), dipakai hanya kalau
  // pemanggilnya belum sempat tahu slug showroom-nya sendiri.
  landingPath(slug = "", showroomSlug = "") {
    const normalized = this.normalizeSlug(slug);
    if (!normalized) {
      return "";
    }

    const normalizedShowroom = String(showroomSlug ?? "").trim();
    return normalizedShowroom
      ? `/${encodeURIComponent(normalizedShowroom)}/${encodeURIComponent(normalized)}`
      : `/af/${encodeURIComponent(normalized)}`;
  },

  landingUrl(slug = "", showroomSlug = "") {
    const path = this.landingPath(slug, showroomSlug);

    if (!path) {
      return "";
    }

    return this.absoluteUrl(path);
  },

  // Link ke satu mobil tertentu di bawah context marketing -- klik di sini
  // ikut mengaktifkan context yang sama dengan landing (lihat
  // publicContextService.activateAffiliateBySlug()), jadi transaksi dari
  // link ini tetap teratribusi ke marketing yang sama seperti link katalog.
  carLandingPath(slug = "", carId = "", showroomSlug = "") {
    const base = this.landingPath(slug, showroomSlug);
    const normalizedCarId = String(carId ?? "").trim();

    if (!base || !normalizedCarId) {
      return "";
    }

    return `${base}/cars/${encodeURIComponent(normalizedCarId)}`;
  },

  carLandingUrl(slug = "", carId = "", showroomSlug = "") {
    const path = this.carLandingPath(slug, carId, showroomSlug);

    if (!path) {
      return "";
    }

    return this.absoluteUrl(path);
  },

  // Link showroom/referral yang dibagikan harus selalu mengarah ke host
  // publik (default), bukan ke subdomain apa pun tempat halaman ini sedang
  // dibuka -- seller bisa saja membuat link ini dari showroom.carlynk.id.
  // hostForRole("default") datang dari konfigurasi server yang sama dipakai
  // domainRouteGuard.js, jadi tidak perlu ditambal lagi kalau nama subdomain
  // berubah di masa depan.
  absoluteUrl(path = "") {
    const host = hostForRole("default") || window.location.host;
    const origin = `${window.location.protocol}//${host}`;

    return `${origin}${path}`;
  },

};
