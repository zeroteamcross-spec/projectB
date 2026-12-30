import { apiClient } from "../core/apiClient.js";
import { xhrRequest } from "./imagesResource.js";

/**
 * Visit Dealer: kunjungan pelanggan ke dealer.
 * - Pembeli (wajib login): menjadwalkan, melihat, dan membatalkan jadwalnya.
 * - Pemilik showroom: daftar, catat pelanggan datang langsung, tandai datang
 *   (foto bukti + catatan), tandai tidak datang, hapus.
 * - Marketing: daftar kunjungan pelanggannya (hanya lihat).
 * - Check-in: pembeli melihat QR jadwalnya di Beranda; pemilik dan staf
 *   cabang memindai/mengetik kodenya (langsung ditandai datang).
 */
export const dealerVisitsResource = {
  /** Pembeli: jadwal yang masih aktif untuk mobil ini (null bila tidak ada). */
  async buyerCurrent(carId, options = {}) {
    const response = await apiClient.get(`/dealer-visits/mine?car_id=${encodeURIComponent(carId)}`, options);
    return response.data?.visit ?? null;
  },

  /** Pembeli: semua jadwal aktif di showroom sesinya, terdekat dulu (dengan check_in_code). */
  async buyerScheduled(options = {}) {
    const response = await apiClient.get("/dealer-visits/mine/scheduled", options);
    return Array.isArray(response.data?.visits) ? response.data.visits : [];
  },

  /** Pemilik atau staf cabang: scan barcode / kode cadangan -> hasil check-in. */
  async checkIn(showroomId, code, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits/check-in`, { code }, options);
    return response.data?.visit ?? null;
  },

  /** Pembeli: buat atau ubah jadwal datang untuk satu mobil. */
  async schedule({ carId, customerName, customerPhone, scheduledAt, referralCode = "" } = {}, options = {}) {
    const response = await apiClient.post("/dealer-visits", {
      car_id: carId,
      customer_name: customerName,
      customer_phone: customerPhone,
      scheduled_at: scheduledAt,
      ...(referralCode ? { affiliate_referral_code: referralCode } : {}),
    }, options);
    return response.data?.visit ?? null;
  },

  /** Pembeli: status satu jadwal ({ id, visit_status, visited_at }) untuk popup QR. */
  async buyerStatus(visitId, options = {}) {
    const response = await apiClient.get(`/dealer-visits/${encodeURIComponent(visitId)}/status`, options);
    return response.data?.visit ?? null;
  },

  async cancel(visitId, options = {}) {
    const response = await apiClient.post(`/dealer-visits/${encodeURIComponent(visitId)}/cancel`, {}, options);
    return response.data?.visit ?? null;
  },

  /** Pemilik showroom: semua kunjungan satu cabang + pilihan Marketing dan mobil untuk form. */
  async listForShowroom(showroomId, options = {}) {
    const response = await apiClient.get(`/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits`, options);
    return {
      visits: Array.isArray(response.data?.visits) ? response.data.visits : [],
      affiliates: Array.isArray(response.data?.affiliates) ? response.data.affiliates : [],
      cars: Array.isArray(response.data?.cars) ? response.data.cars : [],
      meta: response.meta ?? {},
    };
  },

  /** Pemilik: pelanggan datang langsung (multipart, foto opsional). */
  async record(showroomId, fields, { onProgress = null } = {}) {
    const response = await xhrRequest({
      method: "POST",
      path: `/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits`,
      body: visitFormData(fields),
      onProgress,
    });
    return response.data?.visit ?? null;
  },

  /** Pemilik: jadwal pembeli ditandai sudah datang (multipart, foto opsional). */
  async markVisited(showroomId, visitId, fields, { onProgress = null } = {}) {
    const response = await xhrRequest({
      method: "POST",
      path: `/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits/${encodeURIComponent(visitId)}/visited`,
      body: visitFormData(fields),
      onProgress,
    });
    return response.data?.visit ?? null;
  },

  async markNoShow(showroomId, visitId, options = {}) {
    const response = await apiClient.post(`/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits/${encodeURIComponent(visitId)}/no-show`, {}, options);
    return response.data?.visit ?? null;
  },

  async remove(showroomId, visitId, options = {}) {
    const response = await apiClient.delete(`/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits/${encodeURIComponent(visitId)}`, options);
    return response.data?.visit ?? null;
  },

  /** Alamat foto bukti (privat, hanya pemilik showroom). */
  photoUrl(showroomId, visitId, version = "") {
    const query = version ? `?v=${encodeURIComponent(version)}` : "";
    return `/api/showrooms/${encodeURIComponent(showroomId)}/mine/dealer-visits/${encodeURIComponent(visitId)}/photo${query}`;
  },

  /** Marketing: kunjungan pelanggan yang dibawanya. */
  async affiliateList(options = {}) {
    const response = await apiClient.get("/affiliate/dealer-visits", options);
    return Array.isArray(response.data?.visits) ? response.data.visits : [];
  },
};

function visitFormData(fields = {}) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    formData.append(key, value);
  });
  return formData;
}
