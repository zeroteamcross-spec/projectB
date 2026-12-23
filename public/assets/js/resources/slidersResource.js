import { apiClient } from "../core/apiClient.js";
import { toQueryString } from "../utils/queryString.js";

export const slidersResource = {
  async adminList(filters = {}, options = {}) {
    const response = await apiClient.get(`/admin/sliders${toQueryString(filters)}`, options);
    return {
      sliders: response.data?.sliders ?? [],
      meta: response.meta ?? {},
    };
  },

  async adminGet(id, options = {}) {
    const response = await apiClient.get(`/admin/sliders/${encodeURIComponent(id)}`, options);
    return response.data?.slider ?? null;
  },

  async adminCreate(payload = {}, options = {}) {
    return (await this.adminCreateResponse(payload, options)).slider;
  },

  async adminCreateResponse(payload = {}, options = {}) {
    const response = await apiClient.post("/admin/sliders", payload, options);
    return {
      slider: response.data?.slider ?? null,
      message: response.message ?? "Slider berhasil dibuat.",
      meta: response.meta ?? {},
    };
  },

  async adminUpdate(id, payload = {}, options = {}) {
    return (await this.adminUpdateResponse(id, payload, options)).slider;
  },

  async adminUpdateResponse(id, payload = {}, options = {}) {
    const response = await apiClient.put(`/admin/sliders/${encodeURIComponent(id)}`, payload, options);
    return {
      slider: response.data?.slider ?? null,
      message: response.message ?? "Slider berhasil diperbarui.",
      meta: response.meta ?? {},
    };
  },

  async adminDelete(id, options = {}) {
    const response = await apiClient.delete(`/admin/sliders/${encodeURIComponent(id)}`, options);
    return response.data?.slider ?? null;
  },

  async adminRestore(id, options = {}) {
    const response = await apiClient.post(`/admin/sliders/${encodeURIComponent(id)}/restore`, {}, options);
    return response.data?.slider ?? null;
  },

  async adminToggle(id, options = {}) {
    const response = await apiClient.post(`/admin/sliders/${encodeURIComponent(id)}/toggle`, {}, options);
    return response.data?.slider ?? null;
  },

  async adminReorder(items = [], options = {}) {
    const response = await apiClient.post("/admin/sliders/reorder", { items }, options);
    return {
      sliders: response.data?.sliders ?? [],
      meta: response.meta ?? {},
    };
  },

  async uploadImage(file, options = {}) {
    const formData = new FormData();
    formData.append("image", file);
    const response = await apiClient.post("/admin/sliders/upload-image", formData, options);
    return response.data?.asset ?? { url: response.data?.url ?? "" };
  },

  // Slider Showroom: slider Beranda pembeli milik showroom ini, diatur
  // pemiliknya di menu Slider (/seller/sliders).
  async mineList(showroomId, options = {}) {
    const response = await apiClient.get(mineSlidersPath(showroomId), options);
    return {
      sliders: response.data?.sliders ?? [],
      // Batas slider: { max, used, free, addon_quantity, remaining }
      // (1 slider gratis + Add-on Slider, ShowroomSliderLimit di server).
      limit: response.data?.limit ?? null,
      meta: response.meta ?? {},
    };
  },

  async mineCreate(showroomId, payload = {}, options = {}) {
    const response = await apiClient.post(mineSlidersPath(showroomId), payload, options);
    return { slider: response.data?.slider ?? null, message: response.message ?? "Slider berhasil ditambahkan." };
  },

  async mineUpdate(showroomId, id, payload = {}, options = {}) {
    const response = await apiClient.put(mineSlidersPath(showroomId, `/${encodeURIComponent(id)}`), payload, options);
    return { slider: response.data?.slider ?? null, message: response.message ?? "Slider berhasil disimpan." };
  },

  async mineToggle(showroomId, id, options = {}) {
    const response = await apiClient.post(mineSlidersPath(showroomId, `/${encodeURIComponent(id)}/toggle`), {}, options);
    return { slider: response.data?.slider ?? null, message: response.message ?? "" };
  },

  async mineArchive(showroomId, id, options = {}) {
    const response = await apiClient.delete(mineSlidersPath(showroomId, `/${encodeURIComponent(id)}`), options);
    return { slider: response.data?.slider ?? null, message: response.message ?? "Slider diarsipkan." };
  },

  async mineRestore(showroomId, id, options = {}) {
    const response = await apiClient.post(mineSlidersPath(showroomId, `/${encodeURIComponent(id)}/restore`), {}, options);
    return { slider: response.data?.slider ?? null, message: response.message ?? "Slider dipulihkan." };
  },

  async mineReorder(showroomId, items = [], options = {}) {
    const response = await apiClient.post(mineSlidersPath(showroomId, "/reorder"), { items }, options);
    return {
      sliders: response.data?.sliders ?? [],
      limit: response.data?.limit ?? null,
    };
  },

  async mineUploadImage(showroomId, file, options = {}) {
    const formData = new FormData();
    formData.append("image", file);
    const response = await apiClient.post(mineSlidersPath(showroomId, "/upload-image"), formData, options);
    return response.data?.asset ?? { url: response.data?.url ?? "" };
  },

  async publicList(filters = {}, options = {}) {
    const response = await apiClient.get(`/sliders${toQueryString(filters)}`, options);
    return {
      sliders: response.data?.sliders ?? [],
      meta: response.meta ?? {},
    };
  },
};

function mineSlidersPath(showroomId, suffix = "") {
  return `/showrooms/${encodeURIComponent(showroomId)}/mine/sliders${suffix}`;
}
