// Builds the demo supplier sheet used in Lesson 01. It looks like a real
// supplier export: shorthand names, model numbers, cost prices, and no
// descriptions, images or categories (that is what Catalog Intelligence adds).
// The last two rows are products the ABC store already sells, so matching
// shows both "new to import" and "existing to update".
import ExcelJS from "exceljs";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "files");
mkdirSync(outDir, { recursive: true });

const ROWS = [
  ["ACM-1001", "SONY WH1000XM5 WRLS NC HEADPHONE BLK", "Sony", "WH1000XM5/B", 248, 40],
  ["ACM-1002", "APPLE AIRPODS PRO 2 USB-C", "Apple", "MTJV3", 189, 65],
  ["ACM-1003", "SAMSUNG GALAXY WATCH6 CLASSIC 47MM BT BLK", "Samsung", "SM-R960", 229, 25],
  ["ACM-1004", "CANON EOS R50 + RF-S 18-45 KIT", "Canon", "EOS R50 KIT", 619, 12],
  ["ACM-1005", "ANKER 737 PWR BANK 24K 140W", "Anker", "A1289", 79, 80],
  ["ACM-1006", "LOGITECH MX MASTER 3S GRAPHITE", "Logitech", "910-006559", 72, 55],
  ["ACM-1007", "PS5 DUALSENSE CTRL WHITE", "Sony", "CFI-ZCT1W", 52, 90],
  ["ACM-1008", "GOOGLE NEST MINI 2ND GEN CHALK", "Google", "H2C", 29, 120],
  ["RH-0103", "Leather Drop Crotch Pants", "Rundholz", "0103-pant-black", 310, 6],
  ["RH-0310", "Fitted Skirt", "Rundholz", "0310-skirt-1-sahne", 180, 8],
];

const book = new ExcelJS.Workbook();
const sheet = book.addWorksheet("Acme Q4 Price List");
sheet.columns = [
  { header: "SKU", key: "sku", width: 12 },
  { header: "Product Name", key: "name", width: 46 },
  { header: "Brand", key: "brand", width: 12 },
  { header: "Model", key: "model", width: 20 },
  { header: "Cost Price", key: "cost", width: 12 },
  { header: "Qty", key: "qty", width: 8 },
];
for (const [sku, name, brand, model, cost, qty] of ROWS) sheet.addRow({ sku, name, brand, model, cost, qty });
sheet.getRow(1).font = { bold: true };

const file = join(outDir, "Acme Electronics Q4.xlsx");
await book.xlsx.writeFile(file);
console.log(`SHEET ${file} rows=${ROWS.length}`);
