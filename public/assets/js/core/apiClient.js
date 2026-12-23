import { BUYER_PREVIEW_NOTICE, isBuyerPreviewFrame, showBuyerPreviewNotice } from "./buyerPreviewFrame.js";
import { fixedDataCache } from "./fixedDataCache.js";

/**
 * Permintaan data ganda (A2 audit kecepatan 2026-12-18). Saat halaman dibuka,
 * data awal, data halaman, dan bingkai aplikasi sering meminta alamat yang
 * sama persis berdekatan (mis. data showroom 3 kali di dasbor seller).
 * - GET yang sama persis selagi yang pertama belum selesai memakai satu
 *   permintaan bersama.
 * - Selama halaman sedang dibuka (NAVIGATION_WINDOW_MS sejak router mulai
 *   membukanya), jawaban GET yang baru tiba (REUSE_RESPONSE_MS) dipakai lagi
 *   untuk alamat yang sama.
 * - GET yang dikirim saat aplikasi baru mulai (beginBoot), sebelum halaman
 *   pertama dibuka, dipakai lagi oleh halaman pertama itu selama
 *   NAVIGATION_WINDOW_MS sejak mulai, berapa pun umurnya: cek login dan data
 *   awal yang dikirim bersamaannya bukan "halaman sebelumnya" (audit buyer
 *   2026-12-23).
 * Setiap pemanggil mendapat salinan datanya sendiri. Permintaan selain GET
 * tidak pernah dibagi dan menghapus jawaban yang disimpan, dan { fresh: true }
 * selalu meminta jawaban baru (dipakai pemeriksaan status pembayaran).
 */
export const NAVIGATION_WINDOW_MS = 10000;
export const REUSE_RESPONSE_MS = 2000;

export class ApiError extends Error {
  constructor(message, response, status) {
    super(message);
    this.name = "ApiError";
    this.response = response;
    this.status = status;
    this.errors = response?.errors ?? [];
  }
}

/**
 * Pesan galat untuk pengguna. Pada respons validasi (422) server mengirim
 * pesan umum ("Data belum lengkap atau belum sesuai ...") plus pesan per
 * isian di `errors`; pesan isian pertama itulah yang menjelaskan apa yang
 * harus diperbaiki (mis. "Booking Fee harus lebih kecil dari harga cash.").
 * Tanpa pesan isian, kembali ke pesan galat biasa, lalu ke `fallback`.
 */
export function apiErrorMessage(error, fallback = "") {
  const errors = error?.errors;
  if (errors && typeof errors === "object" && !Array.isArray(errors)) {
    for (const value of Object.values(errors)) {
      const text = Array.isArray(value) ? value[0] : value;
      if (typeof text === "string" && text.trim()) {
        return text.trim();
      }
    }
  }

  return error?.message || fallback;
}

export class ApiFetchError extends Error {
  constructor(cause) {
    const message = cause?.name === "AbortError"
      ? String(cause.message ?? "")
      : "Koneksi bermasalah. Periksa internet Anda, lalu coba lagi.";
    super(message);
    this.name = cause?.name === "AbortError" ? "AbortError" : "ApiFetchError";
    this.cause = cause;
  }
}

export function isApiFetchFailure(error) {
  return error instanceof ApiFetchError;
}

export class ApiClient {
  constructor({ baseUrl = "/api", defaultHeaders = {}, credentials = "same-origin", fetchImpl = null, now = () => Date.now(), fixedCache = fixedDataCache } = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.defaultHeaders = { ...defaultHeaders };
    this.credentials = credentials;
    this.fetchImpl = fetchImpl;
    this.now = now;
    this.fixedCache = fixedCache;
    this.inflight = new Map();
    this.recent = new Map();
    this.navigationEndsAt = 0;
    // Jawaban dari masa mulai aplikasi disimpan untuk halaman pertama,
    // sampai bootEndsAt.
    this.booting = false;
    this.bootEndsAt = 0;
    // Naik saat permintaan pengubah data (selain GET) dikirim dan saat selesai.
    // GET yang sempat "bertemu" perubahan itu tidak dibagi atau dipakai ulang.
    this.writeSeq = 0;
  }

  /**
   * Dipanggil sekali saat aplikasi mulai, sebelum cek login. Jawaban yang
   * tiba sejak itu dipakai lagi oleh halaman pertama (lihat beginNavigation).
   */
  beginBoot(windowMs = NAVIGATION_WINDOW_MS) {
    this.recent.clear();
    this.booting = true;
    this.bootEndsAt = this.now() + windowMs;
    this.navigationEndsAt = this.bootEndsAt;
  }

  /** Dipanggil router setiap kali mulai membuka halaman. */
  beginNavigation(windowMs = NAVIGATION_WINDOW_MS) {
    if (this.booting) {
      // Halaman pertama: jawaban dari masa mulai tetap dipakai sampai
      // bootEndsAt.
      this.booting = false;
    } else {
      this.bootEndsAt = 0;
      this.recent.clear();
    }
    this.navigationEndsAt = this.now() + windowMs;
  }

  get(path, options = {}) {
    return this.request(path, { ...options, method: "GET" });
  }

  post(path, body = {}, options = {}) {
    return this.request(path, { ...options, method: "POST", body });
  }

  put(path, body = {}, options = {}) {
    return this.request(path, { ...options, method: "PUT", body });
  }

  patch(path, body = {}, options = {}) {
    return this.request(path, { ...options, method: "PATCH", body });
  }

  delete(path, options = {}) {
    return this.request(path, { ...options, method: "DELETE" });
  }

  async request(path, { method = "GET", body = null, headers = {}, signal = null, keepalive = false, fresh = false } = {}) {
    // Tampilan pembeli di Katalog seller hanya membaca; tidak ada yang dikirim.
    if (String(method).toUpperCase() !== "GET" && isBuyerPreviewFrame()) {
      showBuyerPreviewNotice();
      throw new ApiError(BUYER_PREVIEW_NOTICE, { success: false, message: BUYER_PREVIEW_NOTICE, data: null, meta: {}, errors: {} }, 0);
    }
    const url = this.url(path);
    const requestOptions = {
      method,
      credentials: this.credentials,
      headers: this.headers(headers, body),
      body: this.body(body),
    };
    // Opsional: permintaan tetap terkirim walau halaman langsung ditinggalkan
    // (mis. tepat sebelum aplikasi WhatsApp dibuka).
    if (keepalive) {
      requestOptions.keepalive = true;
    }

    if (String(method).toUpperCase() !== "GET") {
      // Data bisa berubah karena permintaan ini: jawaban yang disimpan tidak
      // dipakai lagi, baik yang tiba sebelum maupun selagi permintaan ini berjalan.
      this.markWrite(url);
      try {
        return this.finish(await this.send(url, { ...requestOptions, signal }));
      } finally {
        this.markWrite(url);
      }
    }

    const seq = this.writeSeq;
    const key = `${url}|${JSON.stringify(requestOptions.headers)}`;
    if (!fresh) {
      const fixed = this.fixedCache?.read(url);
      if (fixed) {
        return this.finish(fixed);
      }
      const recent = this.recent.get(key);
      const now = this.now();
      const reusable = recent && (recent.boot
        ? now <= this.bootEndsAt
        : now <= this.navigationEndsAt && now - recent.at <= REUSE_RESPONSE_MS);
      if (reusable) {
        return this.finish(recent.raw);
      }
    }

    const startedInBoot = this.booting;
    // GET yang dimulai sebelum/selagi ada perubahan tidak dibagi dengan GET sesudahnya.
    const raw = await this.sharedGet(`${key}|${seq}`, url, requestOptions, signal);
    const payload = this.finish(raw);
    if (seq === this.writeSeq) {
      if (this.now() <= this.navigationEndsAt) {
        this.recent.set(key, { at: this.now(), raw, boot: startedInBoot && this.bootEndsAt > 0 });
      }
      this.fixedCache?.write(url, raw);
    }
    return payload;
  }

  /** Membuang jawaban yang disimpan karena data mungkin berubah. */
  markWrite(url) {
    this.writeSeq += 1;
    this.recent.clear();
    this.fixedCache?.forgetPath(url);
  }

  /**
   * Satu permintaan GET untuk semua pemanggil alamat yang sama selagi belum
   * selesai. Pemanggil yang membatalkan (signal) berhenti menunggu sendiri;
   * permintaannya baru dibatalkan bila tidak ada lagi yang menunggu.
   */
  sharedGet(key, url, requestOptions, signal) {
    if (signal?.aborted) {
      return Promise.reject(new ApiFetchError(abortReason(signal)));
    }

    let entry = this.inflight.get(key);
    if (!entry) {
      const controller = new AbortController();
      entry = { controller, waiters: 0, promise: null };
      entry.promise = this.send(url, { ...requestOptions, signal: controller.signal });
      const created = entry;
      entry.promise.then(() => {}, () => {}).finally(() => {
        if (this.inflight.get(key) === created) {
          this.inflight.delete(key);
        }
      });
      this.inflight.set(key, entry);
    }

    const shared = entry;
    shared.waiters += 1;
    if (!signal) {
      return shared.promise;
    }

    return new Promise((resolve, reject) => {
      const onAbort = () => {
        shared.waiters -= 1;
        if (shared.waiters <= 0) {
          shared.controller.abort(abortReason(signal));
          if (this.inflight.get(key) === shared) {
            this.inflight.delete(key);
          }
        }
        reject(new ApiFetchError(abortReason(signal)));
      };
      signal.addEventListener("abort", onAbort, { once: true });
      shared.promise.then(
        (value) => { signal.removeEventListener("abort", onAbort); resolve(value); },
        (error) => { signal.removeEventListener("abort", onAbort); reject(error); },
      );
    });
  }

  /** Mengirim permintaan dan membaca seluruh isi jawabannya sekali. */
  async send(url, requestOptions) {
    let response;
    try {
      response = await (this.fetchImpl ?? fetch)(url, requestOptions);
    } catch (error) {
      throw new ApiFetchError(error);
    }

    return { ok: response.ok, status: response.status, text: await response.text() };
  }

  /** Jawaban mentah -> payload standar; setiap pemanggil mendapat salinannya sendiri. */
  finish(raw) {
    const payload = this.parseText(raw);

    if (!this.isStandardPayload(payload)) {
      throw new ApiError("Invalid API response contract.", payload, raw.status);
    }

    if (!raw.ok || payload.success === false) {
      throw new ApiError(payload.message || "Permintaan gagal diproses. Silakan coba lagi.", payload, raw.status);
    }

    return payload;
  }

  url(path) {
    const normalizedPath = String(path).replace(/^\//, "");

    return `${this.baseUrl}/${normalizedPath}`;
  }

  headers(headers, body) {
    const nextHeaders = {
      Accept: "application/json",
      ...this.defaultHeaders,
      ...headers,
    };

    if (body !== null && !(body instanceof FormData) && !nextHeaders["Content-Type"]) {
      nextHeaders["Content-Type"] = "application/json";
    }

    return nextHeaders;
  }

  body(body) {
    if (body === null || body instanceof FormData) {
      return body;
    }

    return JSON.stringify(body);
  }

  parseText({ ok, status, text }) {
    if (!text) {
      return {
        success: ok,
        message: ok ? "OK" : "Permintaan gagal diproses. Silakan coba lagi.",
        data: null,
        meta: {},
        errors: [],
      };
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      throw new ApiError("Response is not valid JSON.", { raw: text }, status);
    }
  }

  isStandardPayload(payload) {
    return payload
      && typeof payload === "object"
      && Object.prototype.hasOwnProperty.call(payload, "success")
      && Object.prototype.hasOwnProperty.call(payload, "message")
      && Object.prototype.hasOwnProperty.call(payload, "data")
      && Object.prototype.hasOwnProperty.call(payload, "meta")
      && Object.prototype.hasOwnProperty.call(payload, "errors");
  }
}

function abortReason(signal) {
  return signal?.reason ?? new DOMException("The operation was aborted.", "AbortError");
}

export const apiClient = new ApiClient();
