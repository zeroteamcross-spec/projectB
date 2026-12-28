-- Saklar "Alihkan chat ke Showroom" di menu Marketing showroom (permintaan
-- pemilik produk 2026-12-28). Di kode Marketing tetap bernama "affiliate".
--
-- showrooms.is_affiliate_chat_to_showroom: 1 = pembeli yang datang dari link
-- marketing showroom ini chat ke WhatsApp showroom (nomor showroom, atau nomor
-- pemilik bila showroom belum punya nomor), bukan ke WhatsApp marketingnya.
-- Chat tetap dicatat atas nama marketing itu di Data Pelanggan, dan komisi
-- dari booking lewat link marketing tidak berubah. Bawaan 0 = seperti
-- sebelumnya, chat ke WhatsApp marketing. Dibaca dari showroom utama pemilik.
--
-- Jalankan SEBELUM kode baru terpasang: kode baru membaca kolom ini di setiap
-- link marketing, sedangkan kode lama tidak membacanya.
ALTER TABLE showrooms
  ADD COLUMN is_affiliate_chat_to_showroom TINYINT(1) NOT NULL DEFAULT 0;
