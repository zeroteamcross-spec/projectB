-- Akun pembeli terikat per showroom (keputusan pemilik produk 2026-12-18,
-- lihat app/Modules/Auth/Support/BuyerSessionShowroom.php).
--
-- Satu email tetap satu akun, tetapi setiap login pembeli hanya berlaku di
-- showroom tempat ia login. Transaksi, favorit, dan notifikasi pembeli hanya
-- tampil dan bisa diubah di showroom itu; membuka showroom lain berarti
-- login ulang di sana. Profil (nama, nomor HP, foto, password) tetap satu.

-- Showroom sesi login pembeli. NULL untuk peran lain, dan untuk sesi pembeli
-- yang dibuat sebelum aturan ini: sesi seperti itu diikat ke showroom akunnya
-- (users.home_showroom_id) saat pertama dipakai lagi, atau ditolak bila akun
-- itu tidak punya showroom. Sesi ikut terhapus bila showroomnya dihapus.
ALTER TABLE user_auth_tokens
    ADD COLUMN showroom_id bigint unsigned NULL AFTER user_id,
    ADD CONSTRAINT fk_user_auth_tokens_showroom_id
        FOREIGN KEY (showroom_id) REFERENCES showrooms (id)
        ON DELETE CASCADE;

-- Showroom sebuah notifikasi. Notifikasi pembeli selalu tentang transaksinya,
-- jadi diisi showroom transaksi itu. Peran lain tidak dibatasi showroom.
ALTER TABLE notifications
    ADD COLUMN showroom_id bigint unsigned NULL AFTER role,
    ADD CONSTRAINT fk_notifications_showroom_id
        FOREIGN KEY (showroom_id) REFERENCES showrooms (id)
        ON DELETE SET NULL;

CREATE INDEX idx_notifications_user_role_showroom ON notifications (user_id, role, showroom_id, created_at);

-- Notifikasi pembeli yang sudah ada: showroom dari transaksi di datanya.
UPDATE notifications AS n
INNER JOIN transactions AS t
    ON t.id = CAST(JSON_UNQUOTE(JSON_EXTRACT(n.data_json, '$.transaction_id')) AS UNSIGNED)
INNER JOIN cars AS c ON c.id = t.car_id
SET n.showroom_id = c.showroom_id
WHERE n.role = 'buyer'
  AND n.showroom_id IS NULL
  AND JSON_VALID(n.data_json);
