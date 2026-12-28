/**
 * Membuat file Excel (.xlsx) sederhana di browser, tanpa library: beberapa
 * sheet berisi judul, baris kepala tebal, dan kolom teks/angka. Angka memakai
 * format "#,##0" sehingga Excel berbahasa Indonesia menampilkan 1.500.000.
 *
 * sheets: [{ name, title?, columns: [{ header, width?, type?: "text"|"number" }], rows: [[...]] }]
 * Hasilnya Uint8Array isi file .xlsx (zip tanpa kompresi).
 */
export function buildXlsxWorkbook(sheets = []) {
  const list = (Array.isArray(sheets) ? sheets : []).filter(Boolean);
  if (!list.length) {
    throw new Error("Workbook butuh minimal satu sheet.");
  }
  const names = uniqueSheetNames(list.map((sheet) => sheet.name));
  const files = [
    ["[Content_Types].xml", contentTypes(list.length)],
    ["_rels/.rels", ROOT_RELS],
    ["xl/workbook.xml", workbookXml(names)],
    ["xl/_rels/workbook.xml.rels", workbookRels(list.length)],
    ["xl/styles.xml", STYLES],
    ...list.map((sheet, index) => [`xl/worksheets/sheet${index + 1}.xml`, sheetXml(sheet)]),
  ];
  return zipStore(files.map(([name, text]) => [name, new TextEncoder().encode(text)]));
}

export function xlsxBlob(sheets = []) {
  return new Blob([buildXlsxWorkbook(sheets)], { type: XLSX_MIME });
}

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Gaya sel: 0 biasa, 1 kepala tebal berlatar, 2 angka, 3 judul tebal besar,
// 4 angka tebal (baris total).
const STYLE = { text: 0, header: 1, number: 2, title: 3, numberBold: 4, textBold: 5 };

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8F5EF"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF9CA3AF"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function contentTypes(count) {
  const sheets = Array.from({ length: count }, (_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets}</Types>`;
}

function workbookXml(names) {
  const sheets = names.map((name, index) => `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets}</sheets></workbook>`;
}

function workbookRels(count) {
  const sheets = Array.from({ length: count }, (_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets}<Relationship Id="rId${count + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
}

function sheetXml(sheet) {
  const columns = Array.isArray(sheet.columns) ? sheet.columns : [];
  const rows = [];
  let rowNumber = 0;
  const pushRow = (cells) => {
    rowNumber += 1;
    const xml = cells.map((cell, index) => cellXml(cell, `${columnName(index)}${rowNumber}`)).join("");
    rows.push(`<row r="${rowNumber}">${xml}</row>`);
  };

  const titles = (Array.isArray(sheet.title) ? sheet.title : [sheet.title]).filter((line) => line !== undefined && line !== null && line !== "");
  titles.forEach((line, index) => pushRow([{ value: String(line), style: index === 0 ? STYLE.title : STYLE.text }]));
  if (titles.length) {
    rowNumber += 1;
  }
  const headerRow = rowNumber + 1;
  pushRow(columns.map((column) => ({ value: column.header ?? "", style: STYLE.header })));
  (Array.isArray(sheet.rows) ? sheet.rows : []).forEach((row) => {
    const bold = Boolean(row?.bold);
    const values = Array.isArray(row) ? row : (Array.isArray(row?.cells) ? row.cells : []);
    pushRow(values.map((value, index) => {
      const number = columns[index]?.type === "number" && value !== "" && value !== null && value !== undefined && Number.isFinite(Number(value));
      return {
        value: number ? Number(value) : (value ?? ""),
        number,
        style: number ? (bold ? STYLE.numberBold : STYLE.number) : (bold ? STYLE.textBold : STYLE.text),
      };
    }));
  });

  const cols = columns.length
    ? `<cols>${columns.map((column, index) => `<col min="${index + 1}" max="${index + 1}" width="${Number(column.width) || 16}" customWidth="1"/>`).join("")}</cols>`
    : "";
  // Baris kepala tabel dibekukan supaya tetap terlihat saat digulir.
  const pane = `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${headerRow}" topLeftCell="A${headerRow + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${pane}${cols}<sheetData>${rows.join("")}</sheetData></worksheet>`;
}

function cellXml(cell, ref) {
  const style = cell.style ? ` s="${cell.style}"` : "";
  if (cell.number) {
    return `<c r="${ref}"${style}><v>${cell.value}</v></c>`;
  }
  const text = String(cell.value ?? "");
  if (text === "") {
    return `<c r="${ref}"${style}/>`;
  }
  return `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`;
}

export function columnName(index) {
  let value = Number(index) + 1;
  let name = "";
  while (value > 0) {
    const rest = (value - 1) % 26;
    name = String.fromCharCode(65 + rest) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
}

function uniqueSheetNames(names) {
  const used = new Set();
  return names.map((raw, index) => {
    // Nama sheet Excel: maks 31 karakter, tanpa : \ / ? * [ ]
    const base = String(raw ?? "").replace(/[:\\/?*[\]]/g, " ").trim().slice(0, 31) || `Sheet${index + 1}`;
    let name = base;
    let counter = 2;
    while (used.has(name.toLowerCase())) {
      const suffix = ` (${counter})`;
      name = base.slice(0, 31 - suffix.length) + suffix;
      counter += 1;
    }
    used.add(name.toLowerCase());
    return name;
  });
}

function escapeXml(value) {
  return String(value)
    // Karakter kontrol tidak sah di XML (selain tab/baris baru).
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- Zip tanpa kompresi (metode STORE) ---------- */

let CRC_TABLE = null;

function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipStore(files) {
  const encoder = new TextEncoder();
  const { time, date } = dosDateTime(new Date());
  const locals = [];
  const centrals = [];
  let offset = 0;

  files.forEach(([name, data]) => {
    const nameBytes = encoder.encode(name);
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(local.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0x0800, true); // nama file UTF-8
    view.setUint16(8, 0, true); // STORE
    view.setUint16(10, time, true);
    view.setUint16(12, date, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, nameBytes.length, true);
    view.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    const central = new Uint8Array(46 + nameBytes.length);
    const cview = new DataView(central.buffer);
    cview.setUint32(0, 0x02014b50, true);
    cview.setUint16(4, 20, true);
    cview.setUint16(6, 20, true);
    cview.setUint16(8, 0x0800, true);
    cview.setUint16(10, 0, true);
    cview.setUint16(12, time, true);
    cview.setUint16(14, date, true);
    cview.setUint32(16, crc, true);
    cview.setUint32(20, data.length, true);
    cview.setUint32(24, data.length, true);
    cview.setUint16(28, nameBytes.length, true);
    cview.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    locals.push(local, data);
    centrals.push(central);
    offset += local.length + data.length;
  });

  const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const eview = new DataView(end.buffer);
  eview.setUint32(0, 0x06054b50, true);
  eview.setUint16(8, files.length, true);
  eview.setUint16(10, files.length, true);
  eview.setUint32(12, centralSize, true);
  eview.setUint32(16, offset, true);

  const parts = [...locals, ...centrals, end];
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let position = 0;
  parts.forEach((part) => {
    out.set(part, position);
    position += part.length;
  });
  return out;
}

function dosDateTime(now) {
  const year = Math.max(1980, now.getFullYear());
  return {
    time: (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
  };
}
