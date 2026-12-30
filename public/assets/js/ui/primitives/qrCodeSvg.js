import qrcode from "qrcode-generator";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * QR code sebagai <svg> (pustaka qrcode-generator, dibuat di browser tanpa
 * layanan luar). Tingkat koreksi Q (25%): tetap terbaca dari layar HP yang
 * memantulkan cahaya. Ruang kosong 4 modul di keempat sisi sudah termasuk.
 */
export function qrCodeSvg(value, { size = 220, dark = "#0b2f33", light = "#ffffff", label = "QR code" } = {}) {
  const code = qrcode(0, "Q");
  const text = String(value ?? "");
  // Isi angka saja memakai mode Numeric: QR lebih sederhana, modul lebih besar, lebih cepat terbaca.
  code.addData(text, /^\d+$/.test(text) ? "Numeric" : "Byte");
  code.make();
  const count = code.getModuleCount();
  const quiet = 4;
  const total = count + quiet * 2;
  let path = "";
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (code.isDark(row, col)) {
        path += `M${col + quiet} ${row + quiet}h1v1h-1z`;
      }
    }
  }
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${total} ${total}`);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  const background = document.createElementNS(SVG_NS, "rect");
  background.setAttribute("width", String(total));
  background.setAttribute("height", String(total));
  background.setAttribute("fill", light);
  const modules = document.createElementNS(SVG_NS, "path");
  modules.setAttribute("d", path);
  modules.setAttribute("fill", dark);
  svg.append(background, modules);
  return svg;
}

/** Ikon QR kecil (Font Awesome aplikasi ini disaring tanpa ikon QR). */
export function qrGlyph({ className = "", size = 20 } = {}) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  if (className) {
    svg.setAttribute("class", className);
  }
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("fill-rule", "evenodd");
  path.setAttribute("d", [
    "M3 3h8v8H3zM5 5v4h4V5z", "M13 3h8v8h-8zM15 5v4h4V5z", "M3 13h8v8H3zM5 15v4h4v-4z",
    "M6 6h2v2H6zM16 6h2v2h-2zM6 16h2v2H6z",
    "M13 13h2v2h-2zM15 15h2v2h-2zM17 13h4v2h-4zM13 17h2v4h-2zM17 17h2v2h-2zM19 19h2v2h-2zM15 19h2v2h-2zM19 15h2v2h-2z",
  ].join(""));
  svg.append(path);
  return svg;
}
