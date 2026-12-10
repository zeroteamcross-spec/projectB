-- Warna header showroom, dipilih seller di halaman "Showroom Saya".
-- Dipakai untuk header halaman pembeli/katalog showroom itu dan untuk
-- sidebar + header atas dasbor showroom. Format #RRGGBB; NULL berarti
-- memakai warna bawaan.

ALTER TABLE showrooms
    ADD COLUMN header_color varchar(7) COLLATE utf8mb4_unicode_ci NULL AFTER header_logo_url;
