import { drawDesign } from "./partnerPromoDesigns.js";
import { drawQr } from "./partnerQrCode.js";
import { PROMO_BENEFITS } from "./partnerToolsContent.js";

/**
 * Gambar promosi Tools Mitra (Status WA, postingan, flyer A5) dan kartu QR,
 * digambar di kanvas browser. Tidak ada yang dikirim ke server: gambarnya
 * dibuat dari data Mitra yang sudah ada di halaman, lalu diunduh atau
 * dibagikan dari HP Mitra sendiri.
 *
 * Semua ukuran ditulis dalam satuan u = lebar gambar / 1080, jadi desainnya
 * sama di setiap ukuran; tinggi yang berbeda (9:16, 1:1, A5) diatur oleh
 * tata letak masing-masing.
 */

/**
 * Folder gambar landing, diturunkan dari alamat modul ini supaya ikut
 * prefiks versi aset (assets/v-<token>/...). Alasannya sama dengan ASET di
 * carlynkLanding/content.js.
 */
const IMAGE_BASE = `${/^(.*\/assets\/(?:v-[^/]+\/)?)/.exec(import.meta.url)?.[1] ?? ""}images/landing/`;

export const PROMO_IMAGE_FILES = Object.freeze({
  logoPutih: `${IMAGE_BASE}logo-carlynk-putih.webp`,
  logoTeal: `${IMAGE_BASE}logo-carlynk-teal.webp`,
  hero: `${IMAGE_BASE}hero-showroom-digital.webp`,
  // Desain tambahan (partnerPromoDesigns.js).
  showroom: `${IMAGE_BASE}bg-showroom-teal.jpg`,
  suv: `${IMAGE_BASE}hero-mobil-suv.webp`,
  sedan: `${IMAGE_BASE}hero-mobil-sedan.webp`,
  hatchback: `${IMAGE_BASE}hero-mobil-hatchback.webp`,
  phone: `${IMAGE_BASE}hero-ponsel.webp`,
  personConfused: `${IMAGE_BASE}masalah-bingung-cari-stok.webp`,
  personPhone: `${IMAGE_BASE}kenapa-carlynk-orang.webp`,
});

const FONT_FAMILY = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
const CARD_INK = "#0b2f33";
const CARD_MUTED = "#5b6d6d";
const CARD_ACCENT = "#00737c";

function font(weight, size) {
  return `${weight} ${Math.round(size)}px ${FONT_FAMILY}`;
}

/** Huruf aplikasi harus sudah termuat sebelum digambar, kalau tidak kanvas memakai huruf cadangan. */
export async function ensurePromoFonts(fonts = globalThis.document?.fonts) {
  if (!fonts?.load) {
    return;
  }
  await Promise.allSettled([500, 600, 700, 800].map((weight) => fonts.load(`${weight} 40px "Plus Jakarta Sans"`)));
}

/** Logo dan gambar ponsel landing. Gambar yang gagal dimuat menjadi null dan dilewati. */
export async function loadPromoAssets(files = PROMO_IMAGE_FILES) {
  const entries = await Promise.all(Object.entries(files).map(async ([key, src]) => {
    try {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      await image.decode();
      return [key, image];
    } catch {
      return [key, null];
    }
  }));
  return Object.fromEntries(entries);
}

/**
 * Memecah teks menjadi baris selebar maxWidth, paling banyak maxLines baris;
 * sisanya dipotong dengan "…". measure(teks) memberi lebar teks.
 */
export function wrapLines(measure, value, maxWidth, maxLines = Infinity) {
  const words = String(value ?? "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (!current || measure(next) <= maxWidth) {
      current = next;
      continue;
    }
    lines.push(current);
    current = word;
  }
  if (current) {
    lines.push(current);
  }
  if (lines.length <= maxLines) {
    return lines.map((line) => fitLine(measure, line, maxWidth));
  }
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = fitLine(measure, `${kept[maxLines - 1]}…`, maxWidth);
  return kept.map((line) => fitLine(measure, line, maxWidth));
}

/** Satu baris yang dipendekkan dengan "…" bila lebih lebar dari maxWidth. */
export function fitLine(measure, value, maxWidth) {
  let line = String(value ?? "");
  if (measure(line) <= maxWidth) {
    return line;
  }
  line = line.replace(/…$/, "");
  while (line.length > 1 && measure(`${line}…`) > maxWidth) {
    line = line.slice(0, -1).trimEnd();
  }
  return `${line}…`;
}

/** "untuk *Showroom*" -> [{ text: "untuk ", hot: false }, { text: "Showroom", hot: true }]. */
export function headlineSegments(line) {
  return String(line ?? "")
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part) => (part.startsWith("*") && part.endsWith("*") && part.length > 2
      ? { text: part.slice(1, -1), hot: true }
      : { text: part, hot: false }));
}

/**
 * Menggambar gambar promosi di kanvas.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {{ format: { id: string, width: number, height: number }, theme: object, data: { name: string, city?: string, whatsapp?: string, greeting?: string, link: string, linkText: string, price?: string }, assets?: object }} options
 */
export function renderPromoImage(canvas, { format, theme, data, assets = {} }) {
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext("2d");
  const W = format.width;
  const H = format.height;
  const u = W / 1080;
  ctx.textBaseline = "top";

  paintBackground(ctx, W, H, u, theme);
  if (theme.layout && theme.layout !== "classic") {
    drawDesign(ctx, { W, H, u, format, theme, data, assets, kit: PROMO_KIT });
    return;
  }
  if (format.id === "post") {
    layoutSquare(ctx, { W, H, u, theme, data, assets });
  } else {
    layoutPortrait(ctx, { W, H, u, theme, data, assets, status: format.id === "status" });
  }
}

/**
 * Status dan cetak: logo, judul, keterangan, fitur di kiri dan gambar ponsel
 * di kanan, harga, lalu kartu kontak Mitra dengan QR. Status WA menyisakan
 * ruang atas (nama dan garis waktu status) dan bawah (kolom balas).
 */
function layoutPortrait(ctx, { W, H, u, theme, data, assets, status }) {
  const pad = 84 * u;
  const inner = W - pad * 2;
  const top = (status ? 150 : 96) * u;
  const bottom = (status ? 230 : 96) * u;

  const barBottom = topBar(ctx, { x: pad, y: top, theme, assets, logoH: 56 * u });
  let y = barBottom + 72 * u;
  y += drawHeadline(ctx, theme, { x: pad, y, maxWidth: inner, size: 92 * u });
  y += 30 * u;
  ctx.font = font(500, 33 * u);
  ctx.fillStyle = theme.soft;
  const subLines = wrapLines((t) => ctx.measureText(t).width, theme.sub, inner, 2);
  subLines.forEach((line, index) => ctx.fillText(line, pad, y + index * 46 * u));
  y += subLines.length * 46 * u + 40 * u;

  const cardH = 330 * u;
  const cardY = H - bottom - cardH;
  let rowBottom = cardY - 44 * u;
  if (data.price) {
    const badgeH = 80 * u;
    priceBadge(ctx, { x: pad, y: rowBottom - badgeH, h: badgeH, u, theme, label: data.price, offer: data.offer, maxWidth: inner });
    rowBottom -= badgeH + 40 * u;
  }

  const listW = 476 * u;
  benefitList(ctx, { x: pad, y, h: rowBottom - y, w: listW, u, theme });
  drawContain(ctx, assets.hero, { x: pad + listW + 12 * u, y, w: inner - listW - 12 * u, h: rowBottom - y }, { align: "right", glow: theme.shape });

  contactCard(ctx, { x: pad, y: cardY, w: inner, h: cardH, u, data, greetingLines: 2 });
}

/** Postingan kotak: judul dan fitur di kiri, gambar ponsel di kanan, kartu kontak di bawah. */
function layoutSquare(ctx, { W, H, u, theme, data, assets }) {
  const pad = 64 * u;
  const inner = W - pad * 2;
  const barBottom = topBar(ctx, { x: pad, y: pad, theme, assets, logoH: 50 * u });
  const leftW = 580 * u;
  let y = barBottom + 56 * u;
  y += drawHeadline(ctx, theme, { x: pad, y, maxWidth: leftW, size: 70 * u });
  y += 30 * u;
  const listH = 4 * 50 * u;
  benefitList(ctx, { x: pad, y, h: listH, w: leftW, u, theme, rowH: 50 * u, size: 28 * u });
  y += listH + 22 * u;
  if (data.price) {
    priceBadge(ctx, { x: pad, y, h: 70 * u, u, theme, label: data.price, offer: data.offer, size: 34 * u, maxWidth: leftW });
  }

  const cardH = 262 * u;
  const cardY = H - pad - cardH;
  drawContain(ctx, assets.hero, { x: pad + leftW + 16 * u, y: barBottom + 70 * u, w: inner - leftW - 16 * u, h: cardY - barBottom - 110 * u }, { align: "right", glow: theme.shape });
  contactCard(ctx, { x: pad, y: cardY, w: inner, h: cardH, u, data, greetingLines: 1 });
}

function paintBackground(ctx, W, H, u, theme) {
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, theme.bg[0]);
  gradient.addColorStop(1, theme.bg[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.fillStyle = theme.shape;
  circle(ctx, W * 0.96, H * 0.08, W * 0.44);
  ctx.fill();
  ctx.globalAlpha = 0.7;
  circle(ctx, W * 0.02, H * 0.66, W * 0.3);
  ctx.fill();
  ctx.restore();
}

/** Logo Carlynk di kiri atas; mengembalikan tepi bawahnya. */
function topBar(ctx, { x, y, theme, assets, logoH }) {
  const logo = theme.logo === "teal" ? assets.logoTeal : assets.logoPutih;
  if (logo?.naturalWidth) {
    ctx.drawImage(logo, x, y, (logo.naturalWidth / logo.naturalHeight) * logoH, logoH);
  } else {
    ctx.font = font(800, logoH * 0.9);
    ctx.fillStyle = theme.ink;
    ctx.fillText("Carlynk", x, y);
  }
  return y + logoH;
}

/**
 * Judul tiga baris; *...* berwarna sorotan. Mengecil sendiri bila barisnya
 * terlalu lebar. align "center": x adalah titik tengah. lines: baris lain
 * selain theme.headline.
 */
function drawHeadline(ctx, theme, { x, y, maxWidth, size, align = "left", lines: custom = null, ink = theme.ink, accent = theme.accent, lineHeight = 1.1 }) {
  const lines = (custom ?? theme.headline).map(headlineSegments);
  const widthAt = (fontSize) => {
    ctx.font = font(800, fontSize);
    return Math.max(...lines.map((parts) => parts.reduce((sum, part) => sum + ctx.measureText(part.text).width, 0)));
  };
  let fontSize = size;
  const widest = widthAt(fontSize);
  if (widest > maxWidth) {
    fontSize = Math.max(size * 0.6, size * (maxWidth / widest));
  }
  ctx.font = font(800, fontSize);
  const lineH = fontSize * lineHeight;
  lines.forEach((parts, row) => {
    const lineW = parts.reduce((sum, part) => sum + ctx.measureText(part.text).width, 0);
    let left = align === "center" ? x - lineW / 2 : x;
    parts.forEach((part) => {
      ctx.fillStyle = part.hot ? accent : ink;
      ctx.fillText(part.text, left, y + row * lineH);
      left += ctx.measureText(part.text).width;
    });
  });
  return lines.length * lineH;
}

/** Daftar fitur dengan tanda centang, ditengahkan dalam tinggi h. */
function benefitList(ctx, { x, y, h, w, u, theme, rowH = 56 * u, size = 30 * u }) {
  const total = PROMO_BENEFITS.length * rowH;
  const start = y + Math.max(0, (h - total) / 2);
  const radius = size * 0.6;
  ctx.save();
  PROMO_BENEFITS.forEach((benefit, index) => {
    const cy = start + index * rowH + rowH / 2;
    ctx.fillStyle = theme.accent;
    circle(ctx, x + radius, cy, radius);
    ctx.fill();
    ctx.strokeStyle = theme.badgeInk;
    ctx.lineWidth = 4 * u;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x + radius * 0.55, cy + radius * 0.02);
    ctx.lineTo(x + radius * 0.88, cy + radius * 0.34);
    ctx.lineTo(x + radius * 1.45, cy - radius * 0.32);
    ctx.stroke();

    ctx.font = font(600, size);
    ctx.fillStyle = theme.ink;
    ctx.textBaseline = "middle";
    const textX = x + radius * 2 + 18 * u;
    ctx.fillText(fitLine((t) => ctx.measureText(t).width, benefit, w - (textX - x)), textX, cy + 1 * u);
  });
  ctx.restore();
}

/** Lencana harga. center: x adalah titik tengah. Hurufnya mengecil bila lebih lebar dari maxWidth. */
function priceBadge(ctx, { x, y, h, u, theme, label, offer = null, size = 38 * u, center = false, maxWidth = Infinity }) {
  if (offer?.title) {
    return planBadge(ctx, { x, y, h, u, theme, offer, size, center, maxWidth });
  }
  ctx.save();
  let fontSize = size;
  ctx.font = font(800, fontSize);
  const room = maxWidth - 64 * u;
  const textW = ctx.measureText(label).width;
  if (textW > room) {
    fontSize = Math.max(size * 0.6, size * (room / textW));
    ctx.font = font(800, fontSize);
  }
  const w = ctx.measureText(label).width + 64 * u;
  const left = center ? x - w / 2 : x;
  roundRect(ctx, left, y, w, h, h / 2);
  ctx.fillStyle = theme.badge;
  ctx.fill();
  ctx.fillStyle = theme.badgeInk;
  ctx.textBaseline = "middle";
  ctx.fillText(label, left + 32 * u, y + h / 2 + 1 * u);
  ctx.restore();
  return w;
}

/**
 * Lencana harga satu paket: nama paket, harga coret (bila ada), lalu harganya.
 * Satu baris bila muat dengan huruf yang cukup besar, kalau tidak dua baris
 * (nama paket di atas, harga di bawah) di dalam kapsul yang sama tingginya.
 */
function planBadge(ctx, { x, y, h, u, theme, offer, size, center, maxWidth }) {
  const padX = 32 * u;
  const room = maxWidth - padX * 2;
  const price = `${offer.amount}${offer.period}`;
  const head = (s) => [
    { value: offer.title, weight: 700, size: s, alpha: 0.8 },
    ...(offer.original ? [{ value: offer.original, weight: 600, size: s * 0.9, alpha: 0.58, strike: true }] : []),
  ];
  const widthOf = (pieces, gap) => pieces.reduce((sum, piece, index) => {
    ctx.font = font(piece.weight, piece.size);
    return sum + ctx.measureText(piece.value).width + (index ? gap : 0);
  }, 0);
  const drawPieces = (pieces, left, middle, gap) => {
    let cursor = left;
    pieces.forEach((piece) => {
      ctx.font = font(piece.weight, piece.size);
      ctx.globalAlpha = piece.alpha ?? 1;
      ctx.fillText(piece.value, cursor, middle);
      const width = ctx.measureText(piece.value).width;
      if (piece.strike) {
        ctx.fillRect(cursor, middle - piece.size * 0.04, width, Math.max(1.5 * u, piece.size * 0.08));
      }
      cursor += width + gap;
    });
    ctx.globalAlpha = 1;
  };
  const priceOnly = (s) => [{ value: price, weight: 800, size: s }];

  ctx.save();
  ctx.textBaseline = "middle";
  // Satu baris: nama paket dan harga coret sedikit lebih kecil dari harganya.
  const oneLine = (s) => [...head(s * 0.82), ...priceOnly(s)];
  const scale = Math.min(1, room / widthOf(oneLine(size), size * 0.4));
  let w;
  if (scale >= 0.8) {
    const s = size * scale;
    w = widthOf(oneLine(s), s * 0.4) + padX * 2;
    const left = center ? x - w / 2 : x;
    roundRect(ctx, left, y, w, h, h / 2);
    ctx.fillStyle = theme.badge;
    ctx.fill();
    ctx.fillStyle = theme.badgeInk;
    drawPieces(oneLine(s), left + padX, y + h / 2 + 1 * u, s * 0.4);
  } else {
    let priceSize = Math.min(size, h * 0.45);
    let headSize = priceSize * 0.7;
    const fit = Math.min(1, room / widthOf(head(headSize), headSize * 0.4), room / widthOf(priceOnly(priceSize), 0));
    priceSize *= fit;
    headSize *= fit;
    w = Math.max(widthOf(head(headSize), headSize * 0.4), widthOf(priceOnly(priceSize), 0)) + padX * 2;
    const left = center ? x - w / 2 : x;
    roundRect(ctx, left, y, w, h, Math.min(h / 2, 30 * u));
    ctx.fillStyle = theme.badge;
    ctx.fill();
    ctx.fillStyle = theme.badgeInk;
    const block = headSize * 1.15 + priceSize * 1.05;
    const top = y + (h - block) / 2;
    drawPieces(head(headSize), left + padX, top + headSize * 0.6, headSize * 0.4);
    drawPieces(priceOnly(priceSize), left + padX, top + headSize * 1.15 + priceSize * 0.55, 0);
  }
  ctx.restore();
  return w;
}

/**
 * Link dipecah di "?" atau "&" bila tidak muat satu baris (paling banyak dua
 * baris), supaya link panjang seperti link per paket tetap bisa diketik dari
 * gambar.
 */
export function linkLines(measure, link, maxWidth) {
  const value = String(link ?? "");
  if (measure(value) <= maxWidth) {
    return [value];
  }
  let best = null;
  for (const match of value.matchAll(/[?&]/g)) {
    const lines = [value.slice(0, match.index), value.slice(match.index)];
    const widest = Math.max(...lines.map(measure));
    if (!best || widest < best.widest) {
      best = { lines, widest };
    }
  }
  return best ? best.lines : [value];
}

/**
 * Link dengan huruf terbesar (dari size turun ke min) yang membuatnya muat
 * utuh; baris yang tetap terlalu panjang di ukuran min diberi titik-titik.
 */
function fittedLink(ctx, link, { weight, size, min, maxWidth }) {
  const measure = (t) => ctx.measureText(t).width;
  const step = Math.max(1, size * 0.04);
  for (let current = size; current >= min; current -= step) {
    ctx.font = font(weight, current);
    const lines = linkLines(measure, link, maxWidth);
    if (lines.every((line) => measure(line) <= maxWidth)) {
      return { size: current, lines };
    }
  }
  ctx.font = font(weight, min);
  return { size: min, lines: linkLines(measure, link, maxWidth).map((line) => fitLine(measure, line, maxWidth)) };
}

/**
 * Kartu putih berisi QR link Mitra dan cara menghubungi Mitra: nama, kota,
 * nomor WhatsApp (bila ditampilkan), sapaan, dan link yang bisa diketik.
 */
function contactCard(ctx, { x, y, w, h, u, data, greetingLines = 2 }) {
  ctx.save();
  ctx.shadowColor = "rgba(4,30,34,0.22)";
  ctx.shadowBlur = 34 * u;
  ctx.shadowOffsetY = 10 * u;
  roundRect(ctx, x, y, w, h, 34 * u);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  const gap = 18 * u;
  const qrSide = h - gap * 2;
  drawQr(ctx, data.link, x + gap, y + gap, qrSide, { dark: CARD_INK });

  const textX = x + gap + qrSide + 14 * u;
  const textW = x + w - 34 * u - textX;
  const measure = (t) => ctx.measureText(t).width;
  const link = fittedLink(ctx, data.linkText, { weight: 800, size: 24 * u, min: 17 * u, maxWidth: textW });
  const build = ({ withLabel, greetingRows }) => {
    const list = [];
    const add = (weight, size, color, value, lineH = size * 1.3) => list.push({ weight, size, color, value, lineH });
    ctx.font = font(700, 23 * u);
    add(700, 23 * u, CARD_ACCENT, fitLine(measure, data.city ? `Mitra Carlynk · ${data.city}` : "Mitra Carlynk", textW));
    ctx.font = font(800, 40 * u);
    add(800, 40 * u, CARD_INK, fitLine(measure, data.name, textW), 40 * u * 1.22);
    if (data.whatsapp) {
      ctx.font = font(700, 30 * u);
      add(700, 30 * u, CARD_INK, fitLine(measure, `WA ${data.whatsapp}`, textW));
    }
    if (data.greeting && greetingRows > 0) {
      ctx.font = font(500, 24 * u);
      wrapLines(measure, `“${data.greeting}”`, textW, greetingRows).forEach((line) => add(500, 24 * u, CARD_MUTED, line, 24 * u * 1.35));
    }
    list.push({ space: 10 * u });
    if (withLabel) {
      ctx.font = font(600, 22 * u);
      add(600, 22 * u, CARD_MUTED, fitLine(measure, "Pindai QR atau buka:", textW));
    }
    link.lines.forEach((line) => add(800, link.size, CARD_ACCENT, line));
    return list;
  };
  const heightOf = (list) => list.reduce((sum, row) => sum + (row.space ?? row.lineH), 0);
  // Link dua baris (link per paket) di kartu yang pendek: label "Pindai QR
  // atau buka:" dilepas dulu, lalu baris sapaan satu per satu.
  let rows = build({ withLabel: true, greetingRows: greetingLines });
  for (let greetingRows = greetingLines; heightOf(rows) > h - gap * 2 && greetingRows >= 0; greetingRows -= 1) {
    rows = build({ withLabel: false, greetingRows });
  }

  const total = heightOf(rows);
  let rowY = y + Math.max(gap, (h - total) / 2);
  ctx.save();
  ctx.textBaseline = "top";
  rows.forEach((row) => {
    if (row.space) {
      rowY += row.space;
      return;
    }
    ctx.font = font(row.weight, row.size);
    ctx.fillStyle = row.color;
    ctx.fillText(row.value, textX, rowY);
    rowY += row.lineH;
  });
  ctx.restore();
}

/**
 * Kartu QR untuk dicetak (stiker, kartu nama, spanduk): logo, ajakan, QR
 * besar, nama Mitra, dan link yang bisa diketik.
 */
export function renderQrCard(canvas, { link, linkText, name, offer = null, assets = {} }) {
  const W = 1200;
  const H = 1500;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "top";
  ctx.textAlign = "center";

  const logo = assets.logoTeal;
  if (logo?.naturalWidth) {
    const logoH = 66;
    const logoW = (logo.naturalWidth / logo.naturalHeight) * logoH;
    ctx.drawImage(logo, (W - logoW) / 2, 86, logoW, logoH);
  } else {
    ctx.font = font(800, 60);
    ctx.fillStyle = CARD_ACCENT;
    ctx.fillText("Carlynk", W / 2, 86);
  }
  ctx.font = font(800, 54);
  ctx.fillStyle = CARD_INK;
  ctx.fillText("Pindai untuk daftar showroom", W / 2, 206);
  const measure = (t) => ctx.measureText(t).width;
  if (offer?.title) {
    // Promosi per paket: nama paket dan harganya menggantikan keterangan.
    ctx.font = font(800, 36);
    ctx.fillStyle = CARD_ACCENT;
    ctx.fillText(fitLine(measure, `${offer.title} · ${offer.amount}${offer.period}`, W - 160), W / 2, 276);
  } else {
    ctx.font = font(500, 34);
    ctx.fillStyle = CARD_MUTED;
    ctx.fillText("Katalog mobil online untuk showroom Anda", W / 2, 278);
  }

  const side = 880;
  drawQr(ctx, link, (W - side) / 2, 348, side, { dark: CARD_INK });

  ctx.font = font(800, 46);
  ctx.fillStyle = CARD_INK;
  ctx.fillText(fitLine(measure, name ? `Mitra: ${name}` : "Mitra Carlynk", W - 160), W / 2, 1258);
  const shown = fittedLink(ctx, linkText, { weight: 700, size: 36, min: 26, maxWidth: W - 160 });
  ctx.font = font(700, shown.size);
  ctx.fillStyle = CARD_ACCENT;
  shown.lines.forEach((line, index) => ctx.fillText(line, W / 2, 1326 + index * shown.size * 1.3));
  ctx.textAlign = "start";
}

/**
 * Gambar di dalam kotak tanpa terpotong, rata kanan atau tengah. glow:
 * warna cahaya lembut di belakang gambar, supaya gambar ponsel menyatu
 * dengan latar.
 */
function drawContain(ctx, image, { x, y, w, h }, { align = "center", glow = "" } = {}) {
  if (!image?.naturalWidth || w <= 0 || h <= 40) {
    return;
  }
  const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  const dx = align === "right" ? x + w - dw : x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  if (glow) {
    const cx = dx + dw / 2;
    const cy = dy + dh / 2;
    const radius = Math.max(dw, dh) * 0.62;
    const light = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    light.addColorStop(0, glow.replace(/[\d.]+\)$/, "0.55)"));
    light.addColorStop(1, glow.replace(/[\d.]+\)$/, "0)"));
    ctx.save();
    ctx.fillStyle = light;
    circle(ctx, cx, cy, radius);
    ctx.fill();
    ctx.restore();
  }
  ctx.drawImage(image, dx, dy, dw, dh);
}

function circle(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Alat gambar bersama untuk desain tambahan (diberikan ke partnerPromoDesigns.js). */
const PROMO_KIT = Object.freeze({
  font,
  fitLine,
  wrapLines,
  headlineSegments,
  circle,
  roundRect,
  topBar,
  drawHeadline,
  benefitList,
  priceBadge,
  contactCard,
  drawContain,
  benefits: PROMO_BENEFITS,
});

/** Isi kanvas sebagai berkas PNG. */
export function canvasToPngFile(canvas, fileName) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Gambar belum bisa dibuat. Coba lagi."));
        return;
      }
      resolve(new File([blob], fileName, { type: "image/png" }));
    }, "image/png");
  });
}
