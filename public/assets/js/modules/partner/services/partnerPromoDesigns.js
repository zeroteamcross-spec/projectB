/**
 * Desain gambar promosi tambahan di Tools Mitra (keputusan pemilik produk
 * 2026-12-24), masing-masing dengan susunan sendiri di Status WA, Postingan,
 * dan Cetak A5:
 * - fleet (Mobil): foto showroom, tiga mobil berjajar di bawah lampu sorot.
 * - problem (Solusi): masalah "kirim foto satu per satu" lawan satu link
 *   katalog, digambar sebagai ilustrasi chat.
 * - hand (Genggam): model tersenyum menunjuk ponsel, fitur di sampingnya.
 * - price (Harga): harga mulai sebagai angka besar, ponsel katalog.
 *
 * Kualitas: foto landing yang kecil (mobil terpisah, model) tidak pernah
 * diperbesar lebih dari MAX_UPSCALE kali ukuran aslinya, jadi tetap tajam
 * di flyer A5; ilustrasi chat dan tanda centang digambar sebagai bentuk.
 *
 * kit: alat gambar bersama dari partnerPromoImage.js (huruf, judul, kartu
 * kontak, lencana harga), diberikan saat menggambar supaya tidak ada impor
 * melingkar.
 */
const MAX_UPSCALE = 1.2;

const LAYOUTS = { fleet, problem, hand, price };

/** Nama susunan yang bisa dipakai di PROMO_THEMES[].layout (selain "classic"). */
export const DESIGN_LAYOUTS = Object.freeze(Object.keys(LAYOUTS));

export function drawDesign(ctx, env) {
  LAYOUTS[env.theme.layout]?.(ctx, env);
}

/** Jarak tepi dan kartu kontak per ukuran. Status WA menyisakan ruang nama status (atas) dan kolom balas (bawah). */
function frameOf(format, u) {
  if (format.id === "status") {
    return { pad: 84 * u, top: 150 * u, bottom: 230 * u, cardH: 330 * u, lines: 2 };
  }
  if (format.id === "post") {
    return { pad: 64 * u, top: 64 * u, bottom: 64 * u, cardH: 262 * u, lines: 1 };
  }
  return { pad: 96 * u, top: 96 * u, bottom: 96 * u, cardH: 330 * u, lines: 2 };
}

/* ---------- Mobil: deretan mobil di showroom ---------- */

function fleet(ctx, { W, H, u, format, theme, data, assets, kit }) {
  const f = frameOf(format, u);
  const post = format.id === "post";
  const inner = W - f.pad * 2;

  // Foto showroom memenuhi gambar, digelapkan ke bawah supaya teks dan kartu kontak terbaca.
  if (cover(ctx, assets.showroom, 0, 0, W, H, 0.35)) {
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(2,18,22,0.62)");
    shade.addColorStop(0.4, "rgba(2,18,22,0.22)");
    shade.addColorStop(0.68, "rgba(2,16,20,0.5)");
    shade.addColorStop(1, "rgba(2,14,18,0.94)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
  }

  let y = logo(ctx, kit, { theme, assets, y: f.top, h: (post ? 48 : 58) * u, center: true, W });
  y += (post ? 34 : 64) * u;
  y += kit.drawHeadline(ctx, theme, { x: W / 2, y, maxWidth: inner, size: (post ? 64 : 88) * u, align: "center" });
  if (!post) {
    y += 22 * u;
    y += paragraph(ctx, kit, { value: theme.sub, x: W / 2, y, maxWidth: inner * 0.9, size: 31 * u, color: theme.soft, lineH: 44 * u, align: "center" });
  }

  // Dari bawah ke atas: kartu kontak, harga, fitur; sisanya untuk mobil.
  const cardY = H - f.bottom - f.cardH;
  let bottom = cardY - (post ? 30 : 44) * u;
  const priceH = (post ? 66 : 80) * u;
  let priceY = null;
  if (data.price) {
    priceY = bottom - priceH;
    bottom = priceY - (post ? 22 : 36) * u;
  }
  const chipsH = chipGridHeight(u);
  let chipsY = null;
  // Fitur tampil bila mobil masih muat utuh di atasnya (mobil dibatasi ukuran aslinya, jadi tidak perlu ruang lebih).
  if (!post && bottom - chipsH - 36 * u - y >= 240 * u) {
    chipsY = bottom - chipsH;
    bottom = chipsY - 36 * u;
  }
  const carsTop = y + (post ? 12 : 26) * u;
  drawFleet(ctx, { assets, x: f.pad, y: carsTop, w: inner, h: bottom - carsTop, u });

  if (chipsY !== null) {
    const gridW = Math.min(inner, 840 * u);
    chipGrid(ctx, kit, { x: (W - gridW) / 2, y: chipsY, w: gridW, u, theme, fill: "rgba(255,255,255,0.09)", stroke: "rgba(255,255,255,0.18)" });
  }
  if (priceY !== null) {
    kit.priceBadge(ctx, { x: W / 2, y: priceY, h: priceH, u, theme, label: data.price, offer: data.offer, size: (post ? 32 : 38) * u, center: true, maxWidth: inner });
  }
  kit.contactCard(ctx, { x: f.pad, y: cardY, w: inner, h: f.cardH, u, data, greetingLines: f.lines });
}

/** SUV di depan, sedan dan hatchback di belakangnya, di atas panggung putar showroom dengan lampu sorot. */
function drawFleet(ctx, { assets, x, y, w, h, u }) {
  if (h < 110 * u) {
    return;
  }
  const cx = x + w / 2;
  const front = fitSize(assets.suv, w * 0.6, h * 0.7);
  // Mobil belakang sedikit lebih kecil (lebih jauh dari kamera).
  const backH = front ? front.h * 0.76 : h * 0.5;
  const left = fitSize(assets.sedan, w * 0.5, backH);
  const right = fitSize(assets.hatchback, w * 0.46, backH);
  const spread = front ? front.w * 0.16 : w * 0.06;
  const frontX = front ? cx - front.w / 2 : cx;
  const leftX = left ? Math.max(x, cx - spread - left.w) : cx;
  const rightX = right ? Math.min(x + w - right.w, cx + spread) : cx;
  const groupL = Math.min(frontX, leftX);
  const groupR = Math.max(front ? frontX + front.w : cx, right ? rightX + right.w : cx);
  if (groupR <= groupL) {
    return;
  }

  // Panggung: elips datar dengan sisi tipis; roda depan di tepi depannya, mobil belakang di tepi belakang.
  const rx = Math.min(w / 2, ((groupR - groupL) / 2) * 1.08);
  const ry = rx * 0.15;
  const side = ry * 0.32;
  const backTallest = Math.max(left?.h ?? 0, right?.h ?? 0);
  const above = Math.max((front?.h ?? 0) - ry * 0.45, backTallest + ry * 0.4);
  const below = ry + side + 10 * u;
  const cy = Math.min(y + h - below, y + (h - above - below) / 2 + above);

  const glow = ctx.createRadialGradient(cx, cy - above * 0.45, 0, cx, cy - above * 0.45, rx * 1.25);
  glow.addColorStop(0, "rgba(170,240,232,0.26)");
  glow.addColorStop(1, "rgba(170,240,232,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - rx * 1.3, cy - above - rx * 0.4, rx * 2.6, above + below + rx * 0.8);
  stage(ctx, { cx, cy, rx, ry, side, u });

  const backBottom = cy - ry * 0.4;
  if (left) {
    placeCar(ctx, assets.sedan, { x: leftX, bottom: backBottom, size: left, u, alpha: 0.5 });
  }
  if (right) {
    placeCar(ctx, assets.hatchback, { x: rightX, bottom: backBottom, size: right, u, alpha: 0.5 });
  }
  if (front) {
    placeCar(ctx, assets.suv, { x: frontX, bottom: cy + ry * 0.45, size: front, u, alpha: 0.62 });
  }
}

/** Panggung putar: sisi gelap, permukaan terang, garis tepi bercahaya. */
function stage(ctx, { cx, cy, rx, ry, side, u }) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + side, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(1,10,12,0.55)";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  const top = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  top.addColorStop(0, "rgba(255,255,255,0.05)");
  top.addColorStop(1, "rgba(255,255,255,0.2)");
  ctx.fillStyle = top;
  ctx.fill();
  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = "rgba(170,240,232,0.5)";
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2);
  ctx.lineWidth = 1.5 * u;
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.stroke();
  ctx.restore();
}

function placeCar(ctx, image, { x, bottom, size, u, alpha }) {
  groundShadow(ctx, x + size.w / 2, bottom - 6 * u, size.w * 0.52, size.h * 0.13, alpha);
  paintFit(ctx, image, size, x, bottom - size.h);
}

/* ---------- Solusi: masalah lawan satu link ---------- */

function problem(ctx, { W, H, u, format, theme, data, assets, kit }) {
  const f = frameOf(format, u);
  const post = format.id === "post";
  const inner = W - f.pad * 2;

  let y = kit.topBar(ctx, { x: f.pad, y: f.top, theme, assets, logoH: (post ? 48 : 56) * u });
  y += (post ? 30 : 56) * u;
  const avatarD = post ? 0 : avatarSize(assets.personConfused, 270 * u);
  const headW = inner - (avatarD ? avatarD + 28 * u : 0);
  const headH = kit.drawHeadline(ctx, theme, { x: f.pad, y, maxWidth: headW, size: (post ? 58 : 84) * u });
  const rowH = Math.max(headH, avatarD);
  if (avatarD) {
    drawAvatar(ctx, kit, { image: assets.personConfused, cx: W - f.pad - avatarD / 2, cy: y + rowH / 2, d: avatarD, u, theme });
  }
  y += rowH + (post ? 24 : 40) * u;

  const cardY = H - f.bottom - f.cardH;
  let bottom = cardY - (post ? 28 : 44) * u;
  const priceH = (post ? 62 : 80) * u;
  let priceY = null;
  if (data.price) {
    priceY = bottom - priceH;
    bottom = priceY - (post ? 20 : 34) * u;
  }
  const answerSize = (post ? 38 : 50) * u;
  const answerY = bottom - answerSize * 1.15;
  bottom = answerY - (post ? 22 : 36) * u;

  drawBeforeAfter(ctx, kit, { x: f.pad, y, w: inner, h: bottom - y, u, theme, assets });
  kit.drawHeadline(ctx, theme, { x: f.pad, y: answerY, maxWidth: inner, size: answerSize, lines: [theme.sub], accent: theme.badge });
  if (priceY !== null) {
    kit.priceBadge(ctx, { x: f.pad, y: priceY, h: priceH, u, theme, label: data.price, offer: data.offer, size: (post ? 30 : 38) * u, maxWidth: inner });
  }
  kit.contactCard(ctx, { x: f.pad, y: cardY, w: inner, h: f.cardH, u, data, greetingLines: f.lines });
}

/** "Dulu": foto dikirim satu per satu di chat. "Sekarang": satu link katalog berisi semua unit. */
function drawBeforeAfter(ctx, kit, { x, y, w, h, u, theme, assets }) {
  if (h < 150 * u) {
    return;
  }
  const gap = 64 * u;
  const panelW = (w - gap) / 2;
  const radius = 30 * u;
  const cars = [assets.sedan, assets.suv, assets.hatchback];

  // Panel kiri: putih.
  ctx.save();
  ctx.shadowColor = "rgba(43,33,24,0.12)";
  ctx.shadowBlur = 26 * u;
  ctx.shadowOffsetY = 8 * u;
  kit.roundRect(ctx, x, y, panelW, h, radius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();
  // Panel kanan: hijau kebiruan.
  const rightX = x + panelW + gap;
  ctx.save();
  const teal = ctx.createLinearGradient(rightX, y, rightX + panelW, y + h);
  teal.addColorStop(0, "#00636c");
  teal.addColorStop(1, "#0a8a93");
  ctx.shadowColor = "rgba(0,72,80,0.28)";
  ctx.shadowBlur = 26 * u;
  ctx.shadowOffsetY = 8 * u;
  kit.roundRect(ctx, rightX, y, panelW, h, radius);
  ctx.fillStyle = teal;
  ctx.fill();
  ctx.restore();

  const labelSize = 24 * u;
  const inset = 22 * u;
  label(ctx, kit, { value: "Dulu", x: x + inset, y: y + inset, size: labelSize, color: theme.soft });
  label(ctx, kit, { value: "Sekarang", x: rightX + inset, y: y + inset, size: labelSize, color: "rgba(255,255,255,0.86)" });
  const top = y + inset + labelSize * 1.3 + 14 * u;
  const contentH = y + h - inset - top;

  // Kiri: gelembung chat, masing-masing satu foto.
  const bubbleGap = 14 * u;
  const count = Math.max(1, Math.min(3, Math.floor((contentH + bubbleGap) / (104 * u + bubbleGap))));
  const bubbleH = Math.min(132 * u, (contentH - (count - 1) * bubbleGap) / count);
  const bubbleW = panelW - inset * 2;
  const blockH = count * bubbleH + (count - 1) * bubbleGap;
  let by = top + (contentH - blockH) / 2;
  for (let index = 0; index < count; index += 1) {
    const bx = x + inset;
    kit.roundRect(ctx, bx, by, bubbleW, bubbleH, 18 * u);
    ctx.fillStyle = "#dcf8c6";
    ctx.fill();
    const tile = bubbleH - 20 * u;
    carTile(ctx, kit, { image: cars[index % cars.length], x: bx + 10 * u, y: by + 10 * u, side: tile, u });
    const textX = bx + 10 * u + tile + 14 * u;
    const textW = bx + bubbleW - 14 * u - textX;
    if (textW > 40 * u) {
      ctx.save();
      ctx.textBaseline = "top";
      const captionSize = Math.min(23 * u, bubbleH * 0.2);
      ctx.font = kit.font(700, captionSize);
      ctx.fillStyle = "#1f2b22";
      ctx.fillText(kit.fitLine((t) => ctx.measureText(t).width, `Foto ${index + 1} dari 12`, textW), textX, by + bubbleH * 0.28);
      const metaSize = captionSize * 0.8;
      const metaY = by + bubbleH * 0.28 + captionSize * 1.4;
      const tickW = doubleTick(ctx, { x: textX, cy: metaY + metaSize * 0.55, size: metaSize, color: "#34b7f1" });
      ctx.font = kit.font(600, metaSize);
      ctx.fillStyle = "#5c7a64";
      ctx.fillText(`09.4${index + 1}`, textX + tickW + metaSize * 0.35, metaY);
      ctx.restore();
    }
    by += bubbleH + bubbleGap;
  }

  // Kanan: satu kartu link katalog berisi semua unit.
  const cardW = panelW - inset * 2;
  linkCard(ctx, kit, { x: rightX + inset, y: top, w: cardW, h: contentH, u, cars });

  // Panah di antara kedua panel.
  const ax = x + panelW + gap / 2;
  const ay = y + h / 2;
  const ar = Math.min(30 * u, gap * 0.48);
  ctx.save();
  ctx.fillStyle = theme.accent;
  kit.circle(ctx, ax, ay, ar);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1, ar * 0.16);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(ax - ar * 0.38, ay);
  ctx.lineTo(ax + ar * 0.36, ay);
  ctx.moveTo(ax + ar * 0.06, ay - ar * 0.32);
  ctx.lineTo(ax + ar * 0.38, ay);
  ctx.lineTo(ax + ar * 0.06, ay + ar * 0.32);
  ctx.stroke();
  ctx.restore();
}

/**
 * Kartu link katalog: kotak mobil 2 x 2 dan tulisannya. Di panel tinggi
 * tulisannya di bawah kotak; di panel pendek (Postingan) di sampingnya.
 */
function linkCard(ctx, kit, { x, y, w, h, u, cars }) {
  const pad = 12 * u;
  const tileGap = 8 * u;
  const lines = [
    { value: "Katalog showroom", weight: 800, scale: 1, color: "#0b2f33", lead: 1.3 },
    { value: "Semua unit, 1 link", weight: 600, scale: 0.8, color: "#5b6d6d", lead: 1.35 },
    { value: "Buka katalog →", weight: 800, scale: 0.8, color: "#00737c", lead: 1.35 },
  ];
  const blockOf = (size) => lines.reduce((sum, line) => sum + size * line.scale * line.lead, 0);
  const stacked = h >= 235 * u;
  const cardH = stacked ? Math.min(h, w * 1.32) : h;
  const cardY = y + (h - cardH) / 2;
  kit.roundRect(ctx, x, cardY, w, cardH, 20 * u);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  let gridX;
  let gridY;
  let cols = 2;
  let rows = 2;
  let tileSide;
  let textX;
  let textY;
  let textW;
  let titleSize;
  if (stacked) {
    titleSize = Math.min(25 * u, cardH * 0.085);
    const gridH = cardH - pad * 2 - blockOf(titleSize) - 10 * u;
    rows = gridH > w * 0.62 ? 2 : 1;
    tileSide = Math.min((w - pad * 2 - tileGap) / cols, (gridH - (rows - 1) * tileGap) / rows);
    gridX = x + (w - (cols * tileSide + tileGap)) / 2;
    gridY = cardY + pad;
    textX = x + pad + 4 * u;
    textW = w - pad * 2 - 8 * u;
    textY = gridY + rows * tileSide + (rows - 1) * tileGap + 12 * u;
  } else {
    const gridSide = Math.min(cardH - pad * 2, w * 0.36);
    tileSide = (gridSide - tileGap) / 2;
    gridX = x + pad;
    gridY = cardY + (cardH - gridSide) / 2;
    textX = gridX + gridSide + 16 * u;
    textW = x + w - pad - textX;
    // Ukuran huruf terbesar yang membuat setiap baris muat utuh, tanpa titik-titik.
    const widest = Math.max(...lines.map((line) => {
      ctx.font = kit.font(line.weight, 100 * line.scale);
      return ctx.measureText(line.value).width / 100;
    }));
    titleSize = Math.min(24 * u, (cardH - pad * 2) / (blockOf(1) || 1), textW / (widest || 1));
    textY = cardY + (cardH - blockOf(titleSize)) / 2;
  }
  for (let index = 0; index < cols * rows; index += 1) {
    carTile(ctx, kit, { image: cars[(index + 1) % cars.length], x: gridX + (index % cols) * (tileSide + tileGap), y: gridY + Math.floor(index / cols) * (tileSide + tileGap), side: tileSide, u, tone: "#e6f3f3" });
  }
  if (textW < 40 * u) {
    return;
  }
  ctx.save();
  ctx.textBaseline = "top";
  const measure = (t) => ctx.measureText(t).width;
  lines.forEach((line) => {
    const size = titleSize * line.scale;
    ctx.font = kit.font(line.weight, size);
    ctx.fillStyle = line.color;
    ctx.fillText(kit.fitLine(measure, line.value, textW), textX, textY);
    textY += size * line.lead;
  });
  ctx.restore();
}

/** Dua centang biru pesan terbaca; mengembalikan lebarnya. */
function doubleTick(ctx, { x, cy, size, color }) {
  const h = size * 0.5;
  const w = size * 0.62;
  const shift = size * 0.36;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, size * 0.12);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  [0, shift].forEach((offset) => {
    ctx.beginPath();
    ctx.moveTo(x + offset, cy);
    ctx.lineTo(x + offset + w * 0.35, cy + h * 0.5);
    ctx.lineTo(x + offset + w, cy - h * 0.5);
    ctx.stroke();
  });
  ctx.restore();
  return shift + w;
}

/** Kotak foto kecil berisi mobil (gambar kecil, jadi tetap tajam). */
function carTile(ctx, kit, { image, x, y, side, u, tone = "#eef2f3" }) {
  ctx.save();
  kit.roundRect(ctx, x, y, side, side, Math.min(16 * u, side * 0.16));
  ctx.fillStyle = tone;
  ctx.fill();
  ctx.clip();
  const size = fitSize(image, side * 0.9, side * 0.7);
  if (size) {
    paintFit(ctx, image, size, x + (side - size.w) / 2, y + (side - size.h) / 2);
  }
  ctx.restore();
}

/** Diameter lingkaran foto model; fotonya kecil, jadi lingkarannya tidak boleh terlalu besar. */
function avatarSize(image, desired) {
  if (!image?.naturalWidth) {
    return 0;
  }
  return Math.min(desired, (image.naturalWidth * MAX_UPSCALE) / 1.1);
}

function drawAvatar(ctx, kit, { image, cx, cy, d, u, theme }) {
  ctx.save();
  ctx.fillStyle = "#f6dcc9";
  kit.circle(ctx, cx, cy, d / 2);
  ctx.fill();
  kit.circle(ctx, cx, cy, d / 2);
  ctx.clip();
  const w = d * 1.1;
  const h = (w * image.naturalHeight) / image.naturalWidth;
  ctx.drawImage(image, cx - w / 2, cy - d / 2 + d * 0.06, w, h);
  ctx.restore();

  const r = d * 0.14;
  const bx = cx + d * 0.36;
  const by = cy - d * 0.36;
  ctx.save();
  ctx.fillStyle = theme.accent;
  kit.circle(ctx, bx, by, r);
  ctx.fill();
  ctx.lineWidth = 5 * u;
  ctx.strokeStyle = "#fffaf2";
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = kit.font(800, r * 1.3);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", bx, by + r * 0.06);
  ctx.restore();
}

/* ---------- Genggam: model menunjuk ponsel ---------- */

function hand(ctx, { W, H, u, format, theme, data, assets, kit }) {
  const f = frameOf(format, u);
  const post = format.id === "post";
  const inner = W - f.pad * 2;
  const cardY = H - f.bottom - f.cardH;
  let y = kit.topBar(ctx, { x: f.pad, y: f.top, theme, assets, logoH: (post ? 48 : 56) * u });

  if (post) {
    // Model di kanan, judul dan fitur di kiri.
    const colW = inner * 0.4;
    const leftW = inner - colW - 16 * u;
    const personBottom = cardY + 34 * u;
    drawPerson(ctx, kit, { image: assets.personPhone, cx: f.pad + leftW + 16 * u + colW / 2, top: y + 12 * u, bottom: personBottom, w: colW, u, theme });
    y += 40 * u;
    y += kit.drawHeadline(ctx, theme, { x: f.pad, y, maxWidth: leftW, size: 62 * u });
    y += 22 * u;
    const listH = 4 * 46 * u;
    kit.benefitList(ctx, { x: f.pad, y, h: listH, w: leftW, u, theme, rowH: 46 * u, size: 25 * u });
    y += listH + 18 * u;
    if (data.price && y + 62 * u <= cardY - 20 * u) {
      kit.priceBadge(ctx, { x: f.pad, y, h: 62 * u, u, theme, label: data.price, offer: data.offer, size: 30 * u, maxWidth: leftW });
    }
    kit.contactCard(ctx, { x: f.pad, y: cardY, w: inner, h: f.cardH, u, data, greetingLines: f.lines });
    return;
  }

  y += 60 * u;
  y += kit.drawHeadline(ctx, theme, { x: f.pad, y, maxWidth: inner, size: 90 * u });
  y += 22 * u;
  y += paragraph(ctx, kit, { value: theme.sub, x: f.pad, y, maxWidth: inner, size: 32 * u, color: theme.soft, lineH: 45 * u });
  y += 26 * u;

  const colW = inner * 0.52;
  const rowTop = y;
  drawPerson(ctx, kit, { image: assets.personPhone, cx: f.pad + colW / 2, top: rowTop, bottom: cardY + 40 * u, w: colW, u, theme });

  // Kolom kanan: fitur dan harga, ditengahkan di sisa ruang.
  const rx = f.pad + colW + 26 * u;
  const rw = inner - colW - 26 * u;
  const room = cardY - 40 * u - rowTop;
  // Harga paket bisa tinggi (nama paket, harga coret, angka besar, periode):
  // baris fitur lalu angka harga diperkecil bertahap sampai keduanya muat.
  const sizes = [[64, 0.72], [58, 0.66], [52, 0.6], [48, 0.54]];
  let listRowH = 0;
  let stack = null;
  let priceBlock = 0;
  for (const [rowSize, scale] of sizes) {
    listRowH = rowSize * u;
    stack = { label: data.price, offer: data.offer, x: rx, w: rw, u, theme, scale, amountColor: theme.accent, leadColor: theme.soft, periodColor: theme.ink };
    priceBlock = data.price ? priceStack(ctx, kit, { ...stack, y: 0, dry: true }) + 36 * u : 0;
    if (4 * listRowH + priceBlock <= room) {
      break;
    }
  }
  const listH = 4 * listRowH;
  let ry = rowTop + Math.max(0, (room - listH - priceBlock) / 2);
  kit.benefitList(ctx, { x: rx, y: ry, h: listH, w: rw, u, theme, rowH: listRowH, size: Math.min(28 * u, listRowH * 0.44) });
  ry += listH + 36 * u;
  if (data.price) {
    priceStack(ctx, kit, { ...stack, y: ry });
  }
  kit.contactCard(ctx, { x: f.pad, y: cardY, w: inner, h: f.cardH, u, data, greetingLines: f.lines });
}

/** Model menunjuk ponsel dengan lingkaran lembut di belakangnya; bagian bawahnya tertutup kartu kontak. */
function drawPerson(ctx, kit, { image, cx, top, bottom, w, u, theme }) {
  const size = fitSize(image, w, bottom - top);
  const r = w * 0.5;
  const cy = bottom - (size ? size.h * 0.44 : r);
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  kit.circle(ctx, cx, cy, r);
  ctx.fill();
  ctx.lineWidth = 3 * u;
  ctx.strokeStyle = theme.shape.replace(/[\d.]+\)$/, "0.35)");
  kit.circle(ctx, cx, cy, r + 18 * u);
  ctx.stroke();
  ctx.restore();
  if (size) {
    paintFit(ctx, image, size, cx - size.w / 2, bottom - size.h);
  }
}

/* ---------- Harga: angka besar ---------- */

function price(ctx, { W, H, u, format, theme, data, assets, kit }) {
  const f = frameOf(format, u);
  const post = format.id === "post";
  const inner = W - f.pad * 2;
  beams(ctx, { W, H, theme });
  const cardY = H - f.bottom - f.cardH;
  let y = kit.topBar(ctx, { x: f.pad, y: f.top, theme, assets, logoH: (post ? 48 : 56) * u });

  if (post) {
    const leftW = inner * 0.58;
    y += 40 * u;
    y += data.price
      ? priceStack(ctx, kit, { label: data.price, offer: data.offer, x: f.pad, y, w: leftW, u, theme, scale: 0.78 })
      : kit.drawHeadline(ctx, theme, { x: f.pad, y, maxWidth: leftW, size: 64 * u });
    y += 26 * u;
    const listH = 4 * 46 * u;
    if (y + listH <= cardY - 24 * u) {
      kit.benefitList(ctx, { x: f.pad, y, h: listH, w: leftW, u, theme, rowH: 46 * u, size: 25 * u });
    }
    const phoneX = f.pad + leftW + 12 * u;
    drawPhone(ctx, { image: assets.phone, x: phoneX, y: f.top + 60 * u, w: inner - leftW - 12 * u, h: cardY - f.top - 80 * u, theme });
    kit.contactCard(ctx, { x: f.pad, y: cardY, w: inner, h: f.cardH, u, data, greetingLines: f.lines });
    return;
  }

  y += 76 * u;
  y += data.price
    ? priceStack(ctx, kit, { label: data.price, offer: data.offer, x: f.pad, y, w: inner, u, theme, scale: 1 })
    : kit.drawHeadline(ctx, theme, { x: f.pad, y, maxWidth: inner, size: 92 * u });
  y += 26 * u;
  y += paragraph(ctx, kit, { value: theme.sub, x: f.pad, y, maxWidth: inner, size: 32 * u, color: theme.soft, lineH: 45 * u });

  const chipsH = chipGridHeight(u);
  const chipsY = cardY - 44 * u - chipsH;
  const phoneTop = y + 24 * u;
  drawPhone(ctx, { image: assets.phone, x: f.pad, y: phoneTop, w: inner, h: chipsY - 30 * u - phoneTop, theme });
  chipGrid(ctx, kit, { x: f.pad, y: chipsY, w: inner, u, theme, fill: "rgba(255,255,255,0.07)", stroke: "rgba(255,255,255,0.15)" });
  kit.contactCard(ctx, { x: f.pad, y: cardY, w: inner, h: f.cardH, u, data, greetingLines: f.lines });
}

/**
 * Harga sebagai angka besar: "Mulai" atau nama paket, harga coret dengan
 * "Hemat X%" (paket berdiskon), "Rp499.000" besar, lalu "per bulan" atau
 * "untuk 18 bulan pertama". Mengembalikan tingginya; dry = hanya mengukur.
 */
function priceStack(ctx, kit, { label: value, offer = null, x, y, w, u, theme, scale = 1, amountColor = theme.accent, leadColor = theme.soft, periodColor = theme.ink, dry = false }) {
  const parts = offer
    ? { lead: offer.lead, amount: offer.amount, period: offer.periodWords, original: offer.original, saving: offer.saving, plan: Boolean(offer.title) }
    : { ...priceParts(value), original: "", saving: 0, plan: false };
  const leadSize = 40 * u * scale;
  const periodSize = 46 * u * scale;
  const measure = (t) => ctx.measureText(t).width;
  const paint = (fn) => {
    if (!dry) {
      fn();
    }
  };
  ctx.save();
  ctx.textBaseline = "top";
  let top = y;
  if (parts.lead) {
    // Nama paket boleh dua baris di kolom sempit, tidak dipotong.
    ctx.font = kit.font(parts.plan ? 800 : 600, leadSize);
    ctx.fillStyle = parts.plan ? periodColor : leadColor;
    kit.wrapLines(measure, parts.lead, w, parts.plan ? 2 : 1).forEach((line) => {
      paint(() => ctx.fillText(line, x, top));
      top += leadSize * 1.3;
    });
  }
  if (parts.original) {
    const size = leadSize * 0.86;
    ctx.font = kit.font(600, size);
    const struckW = measure(parts.original);
    paint(() => {
      ctx.fillStyle = leadColor;
      ctx.fillText(parts.original, x, top);
      ctx.fillRect(x, top + size * 0.52, struckW, Math.max(1.5 * u, size * 0.08));
    });
    if (parts.saving >= 1) {
      const chip = `Hemat ${parts.saving}%`;
      ctx.font = kit.font(800, size * 0.78);
      const chipW = measure(chip) + size * 0.9;
      const chipH = size * 1.25;
      const chipX = x + struckW + size * 0.55;
      if (chipX + chipW <= x + w) {
        paint(() => {
          kit.roundRect(ctx, chipX, top - size * 0.12, chipW, chipH, chipH / 2);
          ctx.fillStyle = theme.badge;
          ctx.fill();
          ctx.fillStyle = theme.badgeInk;
          ctx.fillText(chip, chipX + size * 0.45, top + size * 0.13);
        });
      }
    }
    top += size * 1.45;
  }
  let amountSize = 200 * u * scale;
  ctx.font = kit.font(800, amountSize);
  const amountW = measure(parts.amount);
  if (amountW > w) {
    amountSize *= w / amountW;
    ctx.font = kit.font(800, amountSize);
  }
  paint(() => {
    ctx.fillStyle = amountColor;
    ctx.fillText(parts.amount, x - amountSize * 0.04, top);
  });
  top += amountSize * 1.02;
  if (parts.period) {
    ctx.font = kit.font(700, periodSize);
    paint(() => {
      ctx.fillStyle = periodColor;
      ctx.fillText(kit.fitLine(measure, parts.period, w), x, top);
    });
    top += periodSize * 1.25;
  }
  ctx.restore();
  return top - y;
}

/** "Mulai Rp499.000/bulan" -> { lead: "Mulai", amount: "Rp499.000", period: "per bulan" }; tanpa "Rp" seluruhnya menjadi amount. */
export function priceParts(value) {
  const text = String(value ?? "").trim();
  const match = /^(.*?)\s*(Rp\s?[\d.]+)\s*(?:\/\s*(.+))?$/i.exec(text);
  if (!match) {
    return { lead: "", amount: text, period: "" };
  }
  return { lead: match[1].trim(), amount: match[2].replace(/\s+/g, ""), period: match[3] ? `per ${match[3].trim()}` : "" };
}

/** Ponsel katalog dengan cahaya emas lembut di belakangnya. */
function drawPhone(ctx, { image, x, y, w, h, theme }) {
  const size = fitSize(image, w, h);
  if (!size || h < 80) {
    return;
  }
  const dx = x + (w - size.w) / 2;
  const dy = y + (h - size.h) / 2;
  const cx = dx + size.w / 2;
  const cy = dy + size.h / 2;
  const radius = Math.max(size.w, size.h) * 0.6;
  const light = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
  light.addColorStop(0, theme.shape.replace(/[\d.]+\)$/, "0.5)"));
  light.addColorStop(1, theme.shape.replace(/[\d.]+\)$/, "0)"));
  ctx.save();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  paintFit(ctx, image, size, dx, dy);
}

/** Berkas cahaya miring di latar biru tua. */
function beams(ctx, { W, H, theme }) {
  ctx.save();
  ctx.translate(W * 0.78, -H * 0.04);
  ctx.rotate(0.42);
  [[0, W * 0.16, 0.1], [W * 0.26, W * 0.05, 0.08], [-W * 0.2, W * 0.07, 0.06]].forEach(([offset, width, alpha]) => {
    const beam = ctx.createLinearGradient(0, 0, 0, H * 1.3);
    beam.addColorStop(0, theme.accent.replace(/^#(..)(..)(..)$/, (_, r, g, b) => `rgba(${parseInt(r, 16)},${parseInt(g, 16)},${parseInt(b, 16)},${alpha})`));
    beam.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = beam;
    ctx.fillRect(offset, 0, width, H * 1.3);
  });
  ctx.restore();
}

/* ---------- Bagian kecil bersama ---------- */

/** Fitur dalam dua kolom berbentuk kapsul. */
function chipGrid(ctx, kit, { x, y, w, u, theme, fill, stroke }) {
  const rowH = 62 * u;
  const gap = 14 * u;
  const colW = (w - gap) / 2;
  kit.benefits.forEach((item, index) => {
    const left = x + (index % 2) * (colW + gap);
    const top = y + Math.floor(index / 2) * (rowH + gap);
    ctx.save();
    kit.roundRect(ctx, left, top, colW, rowH, rowH / 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2 * u;
    ctx.strokeStyle = stroke;
    ctx.stroke();
    const r = rowH * 0.24;
    const cx = left + rowH * 0.48;
    checkDot(ctx, kit, { cx, cy: top + rowH / 2, r, fill: theme.accent, ink: theme.badgeInk });
    ctx.font = kit.font(600, 26 * u);
    ctx.fillStyle = theme.ink;
    ctx.textBaseline = "middle";
    const textX = cx + r + 14 * u;
    ctx.fillText(kit.fitLine((t) => ctx.measureText(t).width, item, left + colW - 22 * u - textX), textX, top + rowH / 2 + 1 * u);
    ctx.restore();
  });
}

function chipGridHeight(u) {
  return 2 * 62 * u + 14 * u;
}

function checkDot(ctx, kit, { cx, cy, r, fill, ink }) {
  ctx.save();
  ctx.fillStyle = fill;
  kit.circle(ctx, cx, cy, r);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, r * 0.26);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.32);
  ctx.lineTo(cx + r * 0.45, cy - r * 0.3);
  ctx.stroke();
  ctx.restore();
}

/** Logo Carlynk, rata kiri atau di tengah; mengembalikan tepi bawahnya. */
function logo(ctx, kit, { theme, assets, y, h, center = false, W, x = 0 }) {
  if (!center) {
    return kit.topBar(ctx, { x, y, theme, assets, logoH: h });
  }
  const image = theme.logo === "teal" ? assets.logoTeal : assets.logoPutih;
  if (image?.naturalWidth) {
    const w = (image.naturalWidth / image.naturalHeight) * h;
    ctx.drawImage(image, (W - w) / 2, y, w, h);
  } else {
    ctx.save();
    ctx.font = kit.font(800, h * 0.9);
    ctx.fillStyle = theme.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Carlynk", W / 2, y);
    ctx.restore();
  }
  return y + h;
}

/** Paragraf paling banyak dua baris; mengembalikan tingginya. */
function paragraph(ctx, kit, { value, x, y, maxWidth, size, color, lineH = size * 1.4, align = "left", lines = 2 }) {
  ctx.save();
  ctx.font = kit.font(500, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  const rows = kit.wrapLines((t) => ctx.measureText(t).width, String(value ?? "").replace(/\*/g, ""), maxWidth, lines);
  rows.forEach((row, index) => ctx.fillText(row, x, y + index * lineH));
  ctx.restore();
  return rows.length * lineH;
}

function label(ctx, kit, { value, x, y, size, color }) {
  ctx.save();
  ctx.font = kit.font(800, size);
  ctx.fillStyle = color;
  ctx.textBaseline = "top";
  ctx.fillText(value, x, y);
  ctx.restore();
}

/** Gambar memenuhi kotak (boleh terpotong), focusY 0 = atas, 1 = bawah. */
function cover(ctx, image, x, y, w, h, focusY = 0.5) {
  if (!image?.naturalWidth) {
    return false;
  }
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) * focusY, dw, dh);
  return true;
}

/**
 * Ukuran bagian gambar yang terlihat di dalam kotak tanpa terpotong, paling
 * besar MAX_UPSCALE kali ukuran aslinya. Gambar lewat paintFit dengan hasil ini.
 */
function fitSize(image, w, h, maxUp = MAX_UPSCALE) {
  if (!image?.naturalWidth || w <= 0 || h <= 0) {
    return null;
  }
  const box = visibleBox(image);
  const scale = Math.min(w / box.sw, h / box.sh, maxUp);
  return { w: box.sw * scale, h: box.sh * scale, box };
}

function paintFit(ctx, image, size, x, y) {
  const { sx, sy, sw, sh } = size.box;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, size.w, size.h);
}

const visibleBoxes = new WeakMap();
const TRIM_SAMPLE = 256;

/**
 * Batas bagian gambar yang tidak transparan, dihitung sekali per gambar dari
 * salinan kecil (cepat di HP), lalu dilebarkan satu langkah supaya tidak ada
 * tepi yang terpotong.
 */
function visibleBox(image) {
  const known = visibleBoxes.get(image);
  if (known) {
    return known;
  }
  let box = { sx: 0, sy: 0, sw: image.naturalWidth, sh: image.naturalHeight };
  try {
    const scale = Math.min(1, TRIM_SAMPLE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = globalThis.document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const scratch = canvas.getContext("2d", { willReadFrequently: true });
    scratch.drawImage(image, 0, 0, canvas.width, canvas.height);
    const { width, height } = canvas;
    const pixels = scratch.getImageData(0, 0, width, height).data;
    const seen = (col, row) => pixels[(row * width + col) * 4 + 3] > 8;
    const rowSeen = (row) => {
      for (let col = 0; col < width; col += 1) {
        if (seen(col, row)) {
          return true;
        }
      }
      return false;
    };
    const colSeen = (col, top, bottom) => {
      for (let row = top; row <= bottom; row += 1) {
        if (seen(col, row)) {
          return true;
        }
      }
      return false;
    };
    let top = 0;
    while (top < height && !rowSeen(top)) {
      top += 1;
    }
    if (top < height) {
      let bottom = height - 1;
      while (bottom > top && !rowSeen(bottom)) {
        bottom -= 1;
      }
      let left = 0;
      while (left < width - 1 && !colSeen(left, top, bottom)) {
        left += 1;
      }
      let right = width - 1;
      while (right > left && !colSeen(right, top, bottom)) {
        right -= 1;
      }
      const stepX = image.naturalWidth / width;
      const stepY = image.naturalHeight / height;
      const sx = Math.max(0, Math.floor((left - 1) * stepX));
      const sy = Math.max(0, Math.floor((top - 1) * stepY));
      const ex = Math.min(image.naturalWidth, Math.ceil((right + 2) * stepX));
      const ey = Math.min(image.naturalHeight, Math.ceil((bottom + 2) * stepY));
      box = { sx, sy, sw: ex - sx, sh: ey - sy };
    }
  } catch {
    // Gambar tidak bisa dibaca: pakai seluruh gambar.
  }
  visibleBoxes.set(image, box);
  return box;
}

/** Bayangan lonjong di lantai, di bawah mobil. */
function groundShadow(ctx, cx, cy, rx, ry, alpha) {
  if (rx <= 0 || ry <= 0) {
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  shade.addColorStop(0, `rgba(0,0,0,${alpha})`);
  shade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
