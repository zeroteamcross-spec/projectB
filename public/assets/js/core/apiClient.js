import { BUYER_PREVIEW_NOTICE, isBuyerPreviewFrame, showBuyerPreviewNotice } from "./buyerPreviewFrame.js";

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
  constructor({ baseUrl = "/api", defaultHeaders = {}, credentials = "same-origin" } = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.defaultHeaders = { ...defaultHeaders };
    this.credentials = credentials;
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

  async request(path, { method = "GET", body = null, headers = {}, signal = null, keepalive = false } = {}) {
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
      signal,
    };
    // Opsional: permintaan tetap terkirim walau halaman langsung ditinggalkan
    // (mis. tepat sebelum aplikasi WhatsApp dibuka).
    if (keepalive) {
      requestOptions.keepalive = true;
    }
    let response;
    try {
      response = await fetch(url, requestOptions);
    } catch (error) {
      throw new ApiFetchError(error);
    }

    const payload = await this.parseJson(response);

    if (!this.isStandardPayload(payload)) {
      throw new ApiError("Invalid API response contract.", payload, response.status);
    }

    if (!response.ok || payload.success === false) {
      throw new ApiError(payload.message || "Permintaan gagal diproses. Silakan coba lagi.", payload, response.status);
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

  async parseJson(response) {
    const text = await response.text();

    if (!text) {
      return {
        success: response.ok,
        message: response.ok ? "OK" : "Permintaan gagal diproses. Silakan coba lagi.",
        data: null,
        meta: {},
        errors: [],
      };
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      throw new ApiError("Response is not valid JSON.", { raw: text }, response.status);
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

export const apiClient = new ApiClient();
