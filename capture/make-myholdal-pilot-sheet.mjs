// Builds the MYHOLDAL pilot upload sheet from the supplier sheet "Descriptions 5.xlsx":
//  - keeps ALL supplier columns exactly as they are (one row per size variant)
//  - adds the rule-based Shopify columns (client's Matrixify column names): Handle, Command, Vendor, Status, options, SKU, barcode ...
//  - picks ~100 rows, whole products only (all sizes of a product stay together), across different product types
// The AI-filled Shopify columns (Title, Body HTML, Type, Tags, SEO, alt text ...) are created later in Catalog Intelligence.
import { writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const SRC = "C:/Users/abbas/Downloads/Descriptions 5.xlsx";
const OUT = "capture/files/Myholdal-Pilot.xlsx";
const val = (v) => (v && typeof v === "object" ? (v.text ?? v.result ?? JSON.stringify(v)) : v);

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(SRC);
const ws = wb.worksheets[0];
const header = ws.getRow(1).values.slice(1).map(String);
const data = [];
for (let r = 2; r <= ws.rowCount; r += 1) data.push(ws.getRow(r).values.slice(1).map((v) => val(v) ?? ""));
const col = (name) => header.indexOf(name);

// --- pick whole products ---------------------------------------------------------------------------
const byRef = new Map();
for (const row of data) {
  const ref = row[col("REFERENCIAS")];
  if (!byRef.has(ref)) byRef.set(ref, []);
  byRef.get(ref).push(row);
}
const singles = [...byRef.entries()].filter(([, rows]) => rows.length === 1).map(([ref]) => ref); // scarves, shawls, hats, gloves, bags, jewelry
const MULTI = [
  "262BR0406.10000", // Short black double-face coat (XXS-L)
  "262BR0433.10000", // Black mid-length shearling puffer
  "262BR0472.10070", // Ivory fur-lined jacket
  "262BR6014.10546", // Khaki brown cotton ankle length trousers
  "262BR6040.10623", // Caramel barrel cut trousers
  "262BR7215.10532", // Dark khaki oversize mohair sweater
  "262BR7235.11273", // Short khaki snake fur sweater
  "262BR7314.11273", // Khaki straight fur snake cardigan
  "262BR7417.11272", // Brown cotton snake T-shirt
  "262BR9016.11272", // Brown snake fluid frill dress
  "262BZ0628.10000", // Black leather ankle boot heel zip (shoe sizes)
  "262BZ0632.10602", // Chocolate oiled leather boot
  "262BZ1336.10602", // Brown suede and fabric sporty ballerina
];
for (const ref of MULTI) if (!byRef.has(ref)) throw new Error(`Missing ${ref}`);
const refs = [...singles, ...MULTI];

// --- derived Shopify columns -----------------------------------------------------------------------
const slug = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
const titleCase = (s) => String(s).toLowerCase().replace(/\b[a-z]/g, (m) => m.toUpperCase());
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "34", "35", "36", "37", "38", "39", "40", "41", "42"];

const ADDED = [
  "Handle",
  "Command",
  "Vendor",
  "Status",
  "Tags Command",
  "Option1 Name",
  "Option1 Value",
  "Option2 Name",
  "Option2 Value",
  "Option3 Name",
  "Option3 Value",
  "Variant Command",
  "Variant SKU",
  "Variant Barcodes",
  "Variant Price",
  "Variant Compare At Price",
  "Variant Inventory Qty",
];

const out = [];
for (const ref of refs) {
  const rows = byRef.get(ref).slice().sort((a, b) => {
    const sa = String(a[col("SKU")]).slice(ref.length);
    const sb = String(b[col("SKU")]).slice(ref.length);
    return SIZE_ORDER.indexOf(sa) - SIZE_ORDER.indexOf(sb);
  });
  const nameEn = rows[0][col("NOMBRE EN")];
  // PDF product URL template: {type of customer}-{brand}-{product-name}-{item-code}
  const handle = `womens-bimba-y-lola-${slug(nameEn)}-${slug(ref.replace(".", ""))}`;
  for (const row of rows) {
    const sku = String(row[col("SKU")]);
    const suffix = sku.slice(ref.length);
    const hasSize = suffix !== "UN";
    out.push([
      ...row,
      handle,
      "NEW",
      "BIMBA Y LOLA",
      "Draft",
      "REPLACE",
      "Color",
      titleCase(row[col("COLOR EN")]),
      "Gender",
      "WOMEN",
      hasSize ? "Size" : "",
      hasSize ? suffix : "",
      "NEW",
      sku,
      String(row[col("EAN")]),
      "", // price: not in supplier sheet
      "", // compare-at price
      "", // inventory qty
    ]);
  }
}

const book = new ExcelJS.Workbook();
const sheet = book.addWorksheet("Pilot");
sheet.addRow([...header, ...ADDED]);
for (const r of out) sheet.addRow(r);
sheet.getRow(1).font = { bold: true };
sheet.views = [{ state: "frozen", ySplit: 1 }];
sheet.columns.forEach((c, i) => {
  c.width = i < header.length ? 22 : 24;
});
// The EAN / barcode columns must stay text so Excel does not turn them into 8.4E+12.
for (const name of ["EAN", "Variant Barcodes"]) {
  const idx = [...header, ...ADDED].indexOf(name) + 1;
  sheet.getColumn(idx).numFmt = "@";
}
await book.xlsx.writeFile(OUT);

const products = new Set(out.map((r) => r[header.length]));
console.log(`Wrote ${OUT}: ${out.length} rows, ${products.size} products, ${header.length} supplier columns + ${ADDED.length} added columns`);
console.log("Singles:", singles.length, "| multi-size products:", MULTI.length);
writeFileSync("capture/files/myholdal-pilot-refs.json", JSON.stringify(refs, null, 2));
