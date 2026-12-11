import { apiClient } from "../core/apiClient.js";

export const profileResource = {
  async me(options = {}) {
    const response = await apiClient.get("/profile", options);
    return response.data?.profile ?? response.data?.user ?? null;
  },

  async updateMe(payload = {}, options = {}) {
    const response = await apiClient.patch("/profile", payload, options);
    return response.data?.profile ?? response.data?.user ?? null;
  },

  /** Ganti foto profil (akun showroom). Mengembalikan profil terbaru. */
  async uploadAvatar(file, options = {}) {
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await apiClient.post("/profile/avatar", formData, options);
    return response.data?.profile ?? null;
  },

  /** Hapus foto profil, kembali ke inisial nama. */
  async removeAvatar(options = {}) {
    const response = await apiClient.delete("/profile/avatar", options);
    return response.data?.profile ?? null;
  },

  async changePassword(payload = {}, options = {}) {
    const response = await apiClient.patch("/profile/password", payload, options);
    return response.data ?? { changed: true };
  },

  async logout(payload = {}, options = {}) {
    return apiClient.post("/profile/logout", payload, options);
  },
};
