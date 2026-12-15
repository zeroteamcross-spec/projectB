import { apiClient } from "../../../core/apiClient.js";
import { authService } from "../../../core/auth.js";

/**
 * Konfirmasi email pendaftaran showroom (lihat EmailVerificationService di
 * server). Di langkah ini belum ada sesi, jadi setiap panggilan membawa email
 * dan password pendaftaran.
 */
export const emailVerificationService = {
  async confirm({ email, password, code }) {
    const response = await apiClient.post("/auth/email-verification/confirm", { email, password, code });
    const user = response.data?.user ?? null;

    // Server sudah memasang cookie sesi; authStore diisi seperti login biasa.
    authService.setUser(user);

    return user;
  },

  async resend({ email, password }) {
    const response = await apiClient.post("/auth/email-verification/resend", { email, password });

    return { state: response.data?.email_verification ?? null, message: response.message ?? "" };
  },

  async changeEmail({ email, password, newEmail }) {
    const response = await apiClient.post("/auth/email-verification/change-email", {
      email,
      password,
      new_email: newEmail,
    });

    return { state: response.data?.email_verification ?? null, message: response.message ?? "" };
  },
};

/**
 * Login ditolak karena email pendaftaran showroom belum dikonfirmasi?
 * Mengembalikan keadaan konfirmasinya, atau null untuk penolakan lain.
 */
export function emailVerificationFromError(error) {
  const meta = error?.response?.meta ?? {};

  if (!meta.email_verification_required) {
    return null;
  }

  return {
    ...(meta.email_verification && typeof meta.email_verification === "object" ? meta.email_verification : {}),
    expired: Boolean(meta.email_verification_expired),
  };
}
