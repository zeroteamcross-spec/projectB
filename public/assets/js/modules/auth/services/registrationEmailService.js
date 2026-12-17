import { apiClient } from "../../../core/apiClient.js";

/**
 * Tombol "Verifikasi" di kolom Email formulir Daftar Showroom (lihat
 * RegistrationEmailVerificationService di server): kode dikirim ke email
 * sebelum akunnya dibuat, lalu ditukar dengan token verifikasi yang dibawa
 * saat mendaftar. Token itu hanya disimpan di memori halaman.
 */
export const registrationEmailService = {
  async send(email) {
    const response = await apiClient.post("/auth/register/email-verification/send", { email });

    return { state: response.data?.email_verification ?? null, message: response.message ?? "" };
  },

  async confirm({ email, code }) {
    const response = await apiClient.post("/auth/register/email-verification/confirm", { email, code });

    return response.data?.email_verification ?? null;
  },
};
