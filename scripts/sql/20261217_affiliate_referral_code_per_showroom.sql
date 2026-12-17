-- URL marketing (affiliates.referral_code) cukup unik di satu showroom, tidak
-- lagi di seluruh Carlynk. Tautannya selalu membawa nama showroom
-- (carlynk.id/{showroom}/{kode} atau domain showroom), jadi dua showroom boleh
-- sama-sama punya marketing "diskon". Showroom = pemiliknya (seller_user_id).
--
-- Tautan lama /af/{kode} tanpa nama showroom tetap mengarah ke pemilik kode
-- yang paling lama (AffiliateRepository::findByReferralCode()), karena saat
-- tautan itu dibuat kodenya masih unik di seluruh Carlynk.
--
-- Data lama aman: kode yang unik di seluruh Carlynk pasti unik per showroom.
ALTER TABLE affiliates
    ADD UNIQUE KEY uq_affiliates_seller_referral_code (seller_user_id, referral_code),
    ADD KEY idx_affiliates_referral_code (referral_code),
    DROP INDEX uq_affiliates_referral_code;
