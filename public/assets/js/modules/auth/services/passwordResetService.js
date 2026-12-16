import { apiClient } from "../../../core/apiClient.js";

/**
 * Lupa password pemilik showroom (lihat PasswordResetService di server).
 * Tanpa sesi: kode dari email ditukar dengan password baru, lalu pemilik
 * masuk lagi lewat formulir login biasa.
 */
export const passwordResetService = {
  /**
   * Jawaban server selalu sama, email terdaftar atau tidak.
   * @returns {Promise<{state: ?{code_length: number, code_ttl_minutes: number, resend_after_seconds: number}, message: string}>}
   */
  async requestCode(email) {
    const response = await apiClient.post("/auth/password-reset/request", { email });

    return { state: response.data ?? null, message: response.message ?? "" };
  },

  async confirm({ email, code, newPassword, newPasswordConfirmation }) {
    const response = await apiClient.post("/auth/password-reset/confirm", {
      email,
      code,
      new_password: newPassword,
      new_password_confirmation: newPasswordConfirmation,
    });

    return { message: response.message ?? "" };
  },
};
