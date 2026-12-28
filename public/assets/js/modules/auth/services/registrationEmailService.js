import { apiClient } from "../../../core/apiClient.js";

/**
 * Tombol "Verifikasi" di kolom Email formulir Daftar Showroom (lihat
 * RegistrationEmailVerificationService di server): kode dikirim ke email
 * sebelum akunnya dibuat, lalu ditukar dengan token verifikasi yang dibawa
 * saat mendaftar. Token itu hanya disimpan di memori halaman.
 */
export const registrationEmailService = {
  /**
   * reuseValidCode (tombol "Verifikasi"): bila kode terakhir untuk email ini
   * masih berlaku, server tidak mengirim email baru dan menjawab keadaan kode
   * itu (state.reused). "Kirim ulang kode" di popup memanggil tanpa opsi ini.
   *
   * purpose "marketing" (halaman Daftar Marketing): email kodenya berbicara
   * tentang pendaftaran Marketing. Tanpa purpose: kata-kata Daftar Showroom.
   */
  async send(email, { reuseValidCode = false, purpose = "" } = {}) {
    const body = reuseValidCode ? { email, reuse_valid_code: true } : { email };
    if (purpose === "marketing") {
      body.purpose = purpose;
    }
    const response = await apiClient.post("/auth/register/email-verification/send", body);

    return { state: response.data?.email_verification ?? null, message: response.message ?? "" };
  },

  async confirm({ email, code }) {
    const response = await apiClient.post("/auth/register/email-verification/confirm", { email, code });

    return response.data?.email_verification ?? null;
  },
};
