-- Foto profil akun (dipakai pemilik dan staf showroom di halaman Profil).
-- Berisi path file upload di /storage/uploads/users/<id>/avatar/...;
-- NULL berarti belum ada foto dan tampilan memakai inisial nama.

ALTER TABLE users
    ADD COLUMN avatar_url varchar(255) COLLATE utf8mb4_unicode_ci NULL AFTER address;
