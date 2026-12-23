// Foto mobil dalam ukuran yang dibutuhkan tampilan (A6 audit kecepatan 2026-12-18).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAR_PHOTO_CARD, CAR_PHOTO_LARGE, CAR_PHOTO_SMALL, SLIDER_IMAGE_PHONE, carPhotoUrl, sliderImageUrl } from "../public/assets/js/ui/primitives/carPhotoUrl.js";

const root = new URL("../public/assets/js/", import.meta.url);
const source = (path) => readFileSync(new URL(path, root), "utf8");

test("foto mobil di folder unggahan mendapat ukuran yang diminta", () => {
  assert.equal(carPhotoUrl("/storage/uploads/cars/105/4948741316f84bed.jpg", CAR_PHOTO_CARD), "/storage/uploads/cars/105/4948741316f84bed.jpg?w=640");
  assert.equal(carPhotoUrl(" /storage/uploads/cars/7/a_b-c.WEBP ", CAR_PHOTO_LARGE), "/storage/uploads/cars/7/a_b-c.WEBP?w=1280");
  assert.equal(carPhotoUrl("/storage/uploads/cars/7/a.png"), "/storage/uploads/cars/7/a.png?w=640", "tanpa ukuran = ukuran kartu");
  assert.equal(carPhotoUrl("/storage/uploads/cars/7/a.webp", CAR_PHOTO_SMALL), "/storage/uploads/cars/7/a.webp?w=320");
});

test("banner slider di kolom HP memakai versi 960; alamat lain apa adanya", () => {
  assert.equal(sliderImageUrl("/storage/uploads/sliders/bd117cbc9705a195.webp"), "/storage/uploads/sliders/bd117cbc9705a195.webp?w=960");
  assert.equal(sliderImageUrl("/storage/uploads/sliders/showrooms/94/ab_c-1.webp", SLIDER_IMAGE_PHONE), "/storage/uploads/sliders/showrooms/94/ab_c-1.webp?w=960");
  for (const url of ["", "https://example.com/banner.webp", "/storage/uploads/sliders/x/a.webp", "/storage/uploads/cars/1/a.jpg", "/storage/uploads/sliders/a.webp?w=960", "data:image/png;base64,AA"]) {
    assert.equal(sliderImageUrl(url), url, url);
  }
  assert.equal(sliderImageUrl("/storage/uploads/sliders/a.webp", 640), "/storage/uploads/sliders/a.webp", "lebar di luar daftar tidak dipakai");
  const php = readFileSync(new URL("../app/Modules/Images/Services/CarPhotoVariantService.php", import.meta.url), "utf8");
  assert.match(php, new RegExp(`SLIDER_WIDTHS = \\[${SLIDER_IMAGE_PHONE}\\]`));
  for (const file of ["modules/buyer/pages/dashboardPage.js", "modules/public/pages/catalogPage.js"]) {
    assert.ok(source(file).includes("imageWidth: SLIDER_IMAGE_PHONE,"), file);
  }
  assert.ok(source("ui/composites/sliderBanner.js").includes("sliderImageUrl(normalizeImageUrl(item.image_url), imageWidth)"));
});

test("alamat lain dikembalikan apa adanya", () => {
  for (const url of [
    "",
    "data:image/svg+xml;utf8,<svg/>",
    "blob:https://carlynk.id/123",
    "https://example.com/storage/uploads/cars/1/a.jpg",
    "/storage/uploads/cars/1/a.jpg?w=640",
    "/storage/uploads/transactions/1/a.jpg",
    "/storage/uploads/showrooms/3/logo.png",
    "/storage/uploads/cars/1/../a.jpg",
    "/assets/images/car.webp",
  ]) {
    assert.equal(carPhotoUrl(url, CAR_PHOTO_CARD), url.trim(), url);
  }
  assert.equal(carPhotoUrl(null), "");
  assert.equal(carPhotoUrl("/storage/uploads/cars/1/a.jpg", 800), "/storage/uploads/cars/1/a.jpg", "lebar di luar daftar tidak dipakai");
});

test("lebar sama dengan yang dibuat server", () => {
  const php = readFileSync(new URL("../app/Modules/Images/Services/CarPhotoVariantService.php", import.meta.url), "utf8");
  assert.match(php, new RegExp(`WIDTHS = \\[${CAR_PHOTO_SMALL}, ${CAR_PHOTO_CARD}, ${CAR_PHOTO_LARGE}\\]`));
});

test("kartu, galeri, dan daftar memakai versi kecil", () => {
  const uses = {
    "modules/public/components/publicCarCard.js": ["carPhotoUrl(primaryImageUrl(car), CAR_PHOTO_CARD)"],
    "modules/public/components/publicCarGallery.js": ["carPhotoUrl(galleryImages[0], CAR_PHOTO_LARGE)", "carPhotoUrl(url, CAR_PHOTO_LARGE)", "carPhotoUrl(url, CAR_PHOTO_SMALL)"],
    "modules/public/components/publicMobileCarDetail.js": ["carPhotoUrl(urls[0], CAR_PHOTO_LARGE)", "carPhotoUrl(url, CAR_PHOTO_LARGE)", "carPhotoUrl(url, CAR_PHOTO_SMALL)"],
    "modules/public/components/publicMobileCheckout.js": ["CAR_PHOTO_SMALL) || fallbackCarImageUrl()"],
    "modules/buyer/components/buyerMobileHome.js": ["carPhotoUrl(carImageUrl(car), CAR_PHOTO_SMALL)"],
    "modules/buyer/pages/dashboardPage.js": ["carPhotoUrl(heroImageUrl(cars), CAR_PHOTO_LARGE)", "carPhotoUrl(carImageUrl(car), CAR_PHOTO_LARGE)"],
    "modules/seller/components/sellerCatalogList.js": ["carPhotoUrl(url, CAR_PHOTO_CARD)"],
    "modules/seller/components/sellerImageCard.js": ["carPhotoUrl(image.file_path, CAR_PHOTO_CARD)"],
    "modules/seller/components/sellerTransactionsList.js": ["carPhotoUrl(src, CAR_PHOTO_CARD)"],
    "ui/composites/galleryLightbox.js": ["carPhotoUrl(getSrc(item, thumbIndex), CAR_PHOTO_SMALL)"],
  };
  for (const [file, needles] of Object.entries(uses)) {
    const text = source(file);
    assert.match(text, /from "(\.\.\/)+ui\/primitives\/carPhotoUrl\.js";|from "\.\.\/primitives\/carPhotoUrl\.js";/, `${file} mengimpor carPhotoUrl`);
    for (const needle of needles) {
      assert.ok(text.includes(needle), `${file}: ${needle}`);
    }
  }
  const buyerHome = source("modules/buyer/components/buyerMobileHome.js");
  assert.equal(buyerHome.split("carPhotoUrl(carImageUrl(car), CAR_PHOTO_SMALL)").length - 1, 2, "kartu mobil dan riwayat di beranda pembeli");
});
