// Builds the course's demo files in capture/files/course/:
//  - Acme Electronics Q4.xlsx: the supplier sheet for Parent products (real, publicly sold items,
//    so the finders and Lens have something to find; no barcodes, since made-up codes would mislead them).
//  - Northline Apparel SS27.xlsx: a small Variable products sheet (rows sharing a Handle are one product).
//  - Acme Categories.xlsx: the store taxonomy imported on the Categories page.
// Usage: node capture/course/make-demo-sheets.mjs
import ExcelJS from "exceljs";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "files", "course");
mkdirSync(out, { recursive: true });

async function write(file, sheetName, header, rows) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  ws.addRow(header);
  ws.getRow(1).font = { bold: true };
  rows.forEach((row) => ws.addRow(row));
  ws.columns.forEach((col, i) => {
    col.width = Math.min(48, Math.max(10, ...[header, ...rows].map((r) => String(r[i] ?? "").length + 2)));
  });
  await wb.xlsx.writeFile(join(out, file));
  console.log(`wrote ${file}: ${rows.length} rows`);
}

await write(
  "Acme Electronics Q4.xlsx",
  "Acme Q4 Price List",
  ["SKU", "Product Name", "Brand", "Model", "Cost Price", "Qty"],
  [
    ["ACM-1001", "SONY WH1000XM5 WRLS NC HEADPHONE BLK", "Sony", "WH1000XM5/B", 248, 40],
    ["ACM-1002", "APPLE AIRPODS PRO 2 USB-C", "Apple", "MTJV3", 189, 65],
    ["ACM-1003", "SAMSUNG GALAXY WATCH6 CLASSIC 47MM BT BLK", "Samsung", "SM-R960", 229, 25],
    ["ACM-1004", "CANON EOS R50 + RF-S 18-45 KIT", "Canon", "EOS R50 KIT", 619, 12],
    ["ACM-1005", "ANKER 737 PWR BANK 24K 140W", "Anker", "A1289", 79, 80],
    ["ACM-1006", "LOGITECH MX MASTER 3S GRAPHITE", "Logitech", "910-006559", 72, 55],
    ["ACM-1007", "PS5 DUALSENSE CTRL WHITE", "Sony", "CFI-ZCT1W", 52, 90],
    ["ACM-1008", "GOOGLE NEST MINI 2ND GEN CHALK", "Google", "H2C", 29, 120],
  ]
);

const tee = (handle, title, color, sku, price) =>
  ["S", "M", "L"].map((size) => [handle, `${sku}-${color.slice(0, 3).toUpperCase()}-${size}`, title, "Size", size, "Color", color, price, 20]);
await write(
  "Northline Apparel SS27.xlsx",
  "SS27 Line Sheet",
  ["Handle", "Variant SKU", "Title", "Option1 Name", "Option1 Value", "Option2 Name", "Option2 Value", "Price", "Inventory"],
  [
    ...tee("organic-cotton-crew-tee", "Organic Cotton Crew Tee", "White", "NL-TEE01", 24),
    ...tee("linen-camp-shirt", "Linen Camp Collar Shirt", "Sand", "NL-SHT04", 58),
    ...tee("relaxed-chino-short", "Relaxed Chino Short", "Navy", "NL-SHO02", 45),
  ]
);

await write(
  "Acme Categories.xlsx",
  "Categories",
  ["Name", "Parent", "Description"],
  [
    ["Audio", "", "Headphones, earbuds and smart speakers"],
    ["Headphones", "Audio", "Over-ear and on-ear headphones"],
    ["Earbuds", "Audio", "True wireless earbuds"],
    ["Smart Speakers", "Audio", "Voice assistant speakers"],
    ["Wearables", "", "Smartwatches and fitness trackers"],
    ["Smartwatches", "Wearables", ""],
    ["Cameras", "", "Mirrorless and compact cameras"],
    ["Mirrorless Cameras", "Cameras", ""],
    ["Computer Accessories", "", "Mice, keyboards and power"],
    ["Mice", "Computer Accessories", ""],
    ["Power Banks", "Computer Accessories", "Portable chargers"],
    ["Gaming", "", "Consoles and controllers"],
    ["Controllers", "Gaming", ""],
  ]
);
