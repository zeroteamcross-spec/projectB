-- Bahan bakar mobil: bensin, solar, hybrid, listrik.
-- Wajib diisi seller saat membuat mobil baru (dicek di CarPayloadRules);
-- kolomnya tetap NULL supaya mobil lama yang belum diisi tetap sah.
ALTER TABLE cars
    ADD COLUMN fuel_type ENUM('bensin', 'solar', 'hybrid', 'listrik') COLLATE utf8mb4_unicode_ci NULL AFTER transmission;
