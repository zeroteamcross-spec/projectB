-- Spesifikasi mobil listrik (keputusan pemilik produk 2026-12-26): saat Bahan
-- bakar = Listrik, form mobil seller mengganti "Kapasitas mesin (cc)" dengan
-- "Kapasitas baterai (kWh)" dan "Jarak sekali isi daya (km)". Keduanya juga
-- tampil di halaman detail mobil pembeli.
--
-- NULL berarti belum diisi, dan selalu NULL untuk mobil yang bukan listrik
-- (CarService::normalizePayload()). engine_capacity_cc tidak diubah; untuk
-- mobil listrik kolom itu dikosongkan saat mobil disimpan berikutnya.
--
-- Jalankan SEBELUM kode baru terpasang: kode baru membaca kedua kolom ini,
-- sedangkan kode lama tidak menyentuhnya.
ALTER TABLE cars
    ADD COLUMN battery_capacity_kwh DECIMAL(5,1) NULL AFTER engine_capacity_cc,
    ADD COLUMN electric_range_km INT NULL AFTER battery_capacity_kwh;
