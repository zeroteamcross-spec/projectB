import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SHOWROOM_SOCIAL_NETWORKS, showroomSocialLinks, socialLinkDisplay } from "../public/assets/js/utils/showroomSocialLinks.js";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("social networks keep the order Instagram, Facebook, YouTube, TikTok", () => {
  assert.deepEqual(SHOWROOM_SOCIAL_NETWORKS.map((item) => item.field), ["instagram_url", "facebook_url", "youtube_url", "tiktok_url"]);
});

test("only https links to the network's own site become buttons", () => {
  const links = showroomSocialLinks({
    tiktok_url: "https://www.tiktok.com/@jayamotor",
    instagram_url: "https://www.instagram.com/jayamotor/",
    facebook_url: "https://evil.example/jayamotor",
    youtube_url: "javascript:alert(1)",
  });
  assert.deepEqual(links.map((item) => [item.key, item.url, item.display]), [
    ["instagram", "https://www.instagram.com/jayamotor/", "instagram.com/jayamotor"],
    ["tiktok", "https://www.tiktok.com/@jayamotor", "tiktok.com/@jayamotor"],
  ]);
  assert.deepEqual(showroomSocialLinks({ instagram_url: "http://instagram.com/jayamotor" }), [], "http is not used");
  assert.deepEqual(showroomSocialLinks({ instagram_url: "https://instagram.com.evil.example/x" }), []);
  assert.deepEqual(showroomSocialLinks(null), []);
  assert.equal(socialLinkDisplay("https://m.facebook.com/profile.php?id=1"), "m.facebook.com/profile.php?id=1");
});

test("showroom form has the four social fields and sends them", () => {
  const form = read("public/assets/js/modules/seller/components/sellerShowroomForm.js");
  assert.match(form, /fieldGroup\("slrsr_social_fields_section", "Sosial media", "shareNodes"\)/);
  assert.match(form, /SHOWROOM_SOCIAL_NETWORKS\.map\(\(network\) => socialField\(network, showroom\?\.\[network\.field\] \?\? ""\)\)/);
  assert.match(form, /contactSection\.section, socialSection\.section, bankSection\.section\);/);
  assert.match(form, /\.\.\.Object\.fromEntries\(SHOWROOM_SOCIAL_NETWORKS\.map\(\(network\) => \[network\.field, String\(formData\.get\(network\.field\) \?\? ""\)\.trim\(\)\]\)\),/);
  assert.match(form, /input\.id = id;\n  input\.name = network\.field;/);

  const page = read("public/assets/js/modules/seller/pages/showroomPage.js");
  assert.match(page, /"instagram_url", "facebook_url", "youtube_url", "tiktok_url",\n\];/, "typed values survive a failed save");

  const view = read("public/assets/js/modules/seller/components/sellerShowroomView.js");
  assert.match(view, /grid\.append\(contactCard\(showroom\), socialCard\(showroom\), bankCard/);
  assert.match(view, /title: "Sosial Media",/);
});

test("buyer Info Showroom card shows social buttons only on Beranda", () => {
  const card = read("public/assets/js/modules/public/components/showroomInfoCard.js");
  assert.match(card, /socials = null, emptyName/);
  assert.match(card, /const socialRow = socialLinks\(id, socials\);\n  if \(socialRow\) \{\n    section\.append\(socialRow\);/);
  assert.match(card, /link\.target = "_blank";\n    link\.rel = "noopener noreferrer";/);

  const home = read("public/assets/js/modules/buyer/components/buyerMobileHome.js");
  assert.match(home, /socials: showroom\.socials \?\? null,/);
  const service = read("public/assets/js/modules/buyer/services/buyerHomeShowroomService.js");
  for (const field of ["instagram_url", "facebook_url", "youtube_url", "tiktok_url"]) {
    assert.match(service, new RegExp(`${field}: String\\(showroom\\?\\.${field} \\?\\? ""\\)\\.trim\\(\\),`));
  }

  const registry = read("public/assets/js/theme/iconRegistry.js");
  assert.match(registry, /youtube: "fa-brands fa-youtube",/);
  assert.match(read("public/assets/css/icons.css"), /\.fa-youtube:before\{content:"\\f167"\}/);
});
