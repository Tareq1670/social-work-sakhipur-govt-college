// Minimal .xlsx (Office Open XML) writer — zero dependencies, Node-safe bytes.
//
// Why hand-rolled: the only spreadsheet export in the app is the dashboard
// user directory, and it needs Bangla text set in the Kalpurush font plus a
// branded banner — which CSV cannot carry (plain text has no fonts) and which
// every xlsx library would add megabytes to the client bundle for. The subset
// written here is small and fixed: one sheet, inline strings, ~14 named cell
// styles, merged banner rows, column widths, a frozen header row, an
// auto-filter and hidden gridlines.
//
// Fonts are *named* per cell (`Kalpurush`); a viewer that does not have the
// font installed substitutes its own Bangla-capable fallback, so the text
// stays readable everywhere and renders in Kalpurush where it exists.

const FONT_NAME = "Kalpurush";

// Palette mirrors the :root tokens in portal.css so an exported sheet reads
// as part of the site, not as a generic spreadsheet.
const COLOR = {
  primaryDeep: "FF0C3823",
  primary: "FF14532D",
  accentSoft: "FFDCFCE7",
  zebra: "FFF4F7F4",
  text: "FF1F2937",
  textDeep: "FF082A19",
  muted: "FF4B5563",
  line: "FFE5E7EB",
  dangerBg: "FFFEF2F2",
  dangerFg: "FF991B1B",
  warningBg: "FFFEF3C7",
  warningFg: "FF92400E",
  successFg: "FF14532D",
  white: "FFFFFFFF",
};

const FONTS = [
  { sz: 11, color: COLOR.text }, // 0 — body cell
  { b: true, sz: 18, color: COLOR.white }, // 1 — banner: college name
  { b: true, sz: 12.5, color: COLOR.white }, // 2 — banner: department
  { b: true, sz: 13, color: COLOR.textDeep }, // 3 — document title
  { sz: 10, color: COLOR.muted }, // 4 — meta line (date / filters)
  { b: true, sz: 11, color: COLOR.white }, // 5 — table header
  { b: true, sz: 11, color: COLOR.text }, // 6 — bold cell (names)
  { b: true, sz: 11, color: COLOR.successFg }, // 7 — status: active
  { b: true, sz: 11, color: COLOR.dangerFg }, // 8 — status: blocked
  { b: true, sz: 11, color: COLOR.warningFg }, // 9 — status: pending
  { b: true, sz: 11.5, color: COLOR.successFg }, // 10 — footer band
];

// Fill indices 0/1 are mandated by the spec (none, gray125); solids follow.
const FILLS = [COLOR.primaryDeep, COLOR.primary, COLOR.zebra, COLOR.accentSoft, COLOR.dangerBg, COLOR.warningBg];

// Named cell styles. `fill`/`border` are indices, `font` too. Keys are the
// style names callers pass to cells.
const STYLE_DEFS = {
  bannerTitle: { font: 1, fill: 2, border: 0, h: "center", v: "center" },
  bannerSub: { font: 2, fill: 3, border: 0, h: "center", v: "center" },
  docTitle: { font: 3, fill: 0, border: 0, h: "left", v: "center" },
  meta: { font: 4, fill: 0, border: 0, h: "left", v: "center" },
  header: { font: 5, fill: 2, border: 1, h: "center", v: "center", wrap: true },
  cell: { font: 0, fill: 0, border: 1, h: "left", v: "center", wrap: true },
  cellZebra: { font: 0, fill: 4, border: 1, h: "left", v: "center", wrap: true },
  cellBold: { font: 6, fill: 0, border: 1, h: "left", v: "center", wrap: true },
  cellBoldZebra: { font: 6, fill: 4, border: 1, h: "left", v: "center", wrap: true },
  statusActive: { font: 7, fill: 5, border: 1, h: "center", v: "center" },
  statusBlocked: { font: 8, fill: 6, border: 1, h: "center", v: "center" },
  statusPending: { font: 9, fill: 7, border: 1, h: "center", v: "center" },
  footer: { font: 10, fill: 5, border: 1, h: "left", v: "center" },
};

const STYLE_KEYS = Object.keys(STYLE_DEFS);
const styleIndex = (name) => {
  const index = STYLE_KEYS.indexOf(name);
  return index === -1 ? 0 : index;
};

/* ------------------------------ tiny helpers ----------------------------- */

// 1-based column index -> spreadsheet letters (1 = "A", 27 = "AA").
function colName(index) {
  let n = index;
  let name = "";
  while (n > 0) {
    const rest = (n - 1) % 26;
    name = String.fromCharCode(65 + rest) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

// Excel sheet names: max 31 chars, no [ ] : * ? / \.
function safeSheetName(name) {
  const cleaned = String(name ?? "Sheet1")
    .replace(/[\[\]:*?/\\]/g, " ")
    .trim();
  return (cleaned || "Sheet1").slice(0, 31);
}

function xmlEscape(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ------------------------------ XML parts -------------------------------- */

function contentTypesXml() {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    `</Types>`
  );
}

function rootRelsXml() {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`
  );
}

function workbookXml(sheetName) {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
    `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets><sheet name="${xmlEscape(sheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
    `</workbook>`
  );
}

function workbookRelsXml() {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
    `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    `</Relationships>`
  );
}

function stylesXml() {
  const fonts = FONTS.map(
    (font) =>
      `<font>${font.b ? "<b/>" : ""}<sz val="${font.sz}"/>` +
      `<color rgb="${font.color}"/><name val="${FONT_NAME}"/></font>`
  ).join("");

  const solid = (rgb) =>
    `<fill><patternFill patternType="solid"><fgColor rgb="${rgb}"/><bgColor indexed="64"/></patternFill></fill>`;
  const fills =
    `<fill><patternFill patternType="none"/></fill>` +
    `<fill><patternFill patternType="gray125"/></fill>` +
    FILLS.map(solid).join("");

  const border = (color) =>
    `<border>` +
    `<left style="thin"><color rgb="${color}"/></left>` +
    `<right style="thin"><color rgb="${color}"/></right>` +
    `<top style="thin"><color rgb="${color}"/></top>` +
    `<bottom style="thin"><color rgb="${color}"/></bottom>` +
    `<diagonal/></border>`;

  const cellXfs = STYLE_KEYS.map((key) => {
    const def = STYLE_DEFS[key];
    const alignment =
      `<alignment horizontal="${def.h}" vertical="${def.v}"${def.wrap ? ' wrapText="1"' : ""}/>`;
    return (
      `<xf numFmtId="0" fontId="${def.font}" fillId="${def.fill}" borderId="${def.border}" ` +
      `xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${alignment}</xf>`
    );
  }).join("");

  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="${FONTS.length}">${fonts}</fonts>` +
    `<fills count="${FILLS.length + 2}">${fills}</fills>` +
    `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${border(COLOR.line)}</borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="${STYLE_KEYS.length}">${cellXfs}</cellXfs>` +
    `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
    `</styleSheet>`
  );
}

/* ------------------------------- worksheet ------------------------------- */

// A span cell (banner/footer band) writes the same style into every column of
// the range — Excel paints the fill/borders of a merged range from the
// individual cells, not just the anchor, so styling only A1 would leave the
// rest of the band unstyled.
function sheetXml(sheet) {
  const width = sheet.columns.length;
  const rows = sheet.rows;
  const lastRef = `${colName(width)}${Math.max(rows.length, 1)}`;

  const parts = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`);
  parts.push(
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
  );
  parts.push(`<dimension ref="A1:${lastRef}"/>`);

  const frozen = sheet.freezeRow ? sheet.freezeRow : 0;
  if (frozen > 0) {
    parts.push(
      `<sheetViews><sheetView showGridLines="0" workbookViewId="0">` +
        `<pane ySplit="${frozen}" topLeftCell="A${frozen + 1}" activePane="bottomLeft" state="frozen"/>` +
        `<selection pane="bottomLeft" activeCell="A${frozen + 1}" sqref="A${frozen + 1}"/>` +
        `</sheetView></sheetViews>`
    );
  } else {
    parts.push(`<sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews>`);
  }

  parts.push(`<sheetFormatPr defaultRowHeight="18"/>`);
  parts.push(
    `<cols>${sheet.columns
      .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
      .join("")}</cols>`
  );

  const merges = [];
  parts.push(`<sheetData>`);
  rows.forEach((row, rowIndex) => {
    const r = rowIndex + 1;
    const heightAttr = row.height ? ` ht="${row.height}" customHeight="1"` : "";
    const cells = row.cells ?? [];
    if (cells.length === 0) {
      parts.push(`<row r="${r}"${heightAttr}/>`);
      return;
    }

    parts.push(`<row r="${r}"${heightAttr}>`);
    let col = 1;
    for (const cell of cells) {
      const style = styleIndex(cell.style);
      const span = Math.max(1, cell.span ?? 1);
      const text = cell.text ?? "";

      if (span > 1) {
        merges.push(`${colName(col)}${r}:${colName(col + span - 1)}${r}`);
      }
      for (let offset = 0; offset < span; offset += 1) {
        const ref = `${colName(col + offset)}${r}`;
        if (offset === 0 && text !== "") {
          parts.push(
            `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(text)}</t></is></c>`
          );
        } else {
          parts.push(`<c r="${ref}" s="${style}"/>`);
        }
      }
      col += span;
    }
    parts.push(`</row>`);
  });
  parts.push(`</sheetData>`);

  // Schema order inside <worksheet>: sheetData -> autoFilter -> mergeCells.
  if (sheet.autoFilter && sheet.autoFilter.startRow && sheet.autoFilter.endRow) {
    const { startRow, endRow } = sheet.autoFilter;
    parts.push(`<autoFilter ref="A${startRow}:${colName(width)}${endRow}"/>`);
  }
  if (merges.length > 0) {
    parts.push(
      `<mergeCells count="${merges.length}">${merges
        .map((ref) => `<mergeCell ref="${ref}"/>`)
        .join("")}</mergeCells>`
    );
  }
  parts.push(`</worksheet>`);
  return parts.join("");
}

/* --------------------------------- zip ----------------------------------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function concatBytes(chunks) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

// ZIP with STORE (no compression): a valid, Excel-readable container whose
// writer fits in ~60 lines instead of a dependency.
function zipStore(entries) {
  const encoder = new TextEncoder();
  const now = new Date();
  // DOS date/time: seconds are stored halved.
  const dosTime =
    (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const dosDate =
    ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); // local file header signature
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0, true); // flags
    lv.setUint16(8, 0, true); // method: store
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true); // compressed size
    lv.setUint32(22, data.length, true); // uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // extra length
    local.set(nameBytes, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); // central directory signature
    cv.setUint16(4, 20, true); // version made by
    cv.setUint16(6, 20, true); // version needed
    cv.setUint16(8, 0, true); // flags
    cv.setUint16(10, 0, true); // method
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // extra length
    cv.setUint16(32, 0, true); // comment length
    cv.setUint16(34, 0, true); // disk number start
    cv.setUint16(36, 0, true); // internal attributes
    cv.setUint32(38, 0, true); // external attributes
    cv.setUint32(42, offset, true); // local header offset
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); // end of central directory signature
  ev.setUint16(4, 0, true); // this disk
  ev.setUint16(6, 0, true); // disk with central dir
  ev.setUint16(8, entries.length, true); // entries this disk
  ev.setUint16(10, entries.length, true); // total entries
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true); // central dir offset
  ev.setUint16(20, 0, true); // comment length

  return concatBytes([...localParts, ...centralParts, end]);
}

/* -------------------------------- public --------------------------------- */

// Sheet model:
// {
//   name: "শিক্ষার্থী তালিকা",
//   columns: [24, 30, ...],              // widths in Excel character units
//   freezeRow: 6,                         // rows 1..6 stay visible while scrolling
//   autoFilter: { startRow: 6, endRow: 46 }, // filter dropdowns on the header row
//   rows: [
//     { height: 34, cells: [{ text: "...", style: "bannerTitle", span: 8 }] },
//     { height: 21, cells: [{ text: "...", style: "cell" }, ...] },
//   ],
// }
// `buildXlsxBytes` is pure (no browser APIs) so it can run anywhere;
// `createXlsxBlob` is the browser wrapper.
export function buildXlsxBytes(sheet) {
  const encoder = new TextEncoder();
  const entry = (name, xml) => ({ name, data: encoder.encode(xml) });

  const entries = [
    entry("[Content_Types].xml", contentTypesXml()),
    entry("_rels/.rels", rootRelsXml()),
    entry("xl/workbook.xml", workbookXml(safeSheetName(sheet.name))),
    entry("xl/_rels/workbook.xml.rels", workbookRelsXml()),
    entry("xl/styles.xml", stylesXml()),
    entry("xl/worksheets/sheet1.xml", sheetXml(sheet)),
  ];

  return zipStore(entries);
}

export function createXlsxBlob(sheet) {
  return new Blob([buildXlsxBytes(sheet)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
