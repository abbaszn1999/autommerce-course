// Acme Variants.xlsx: a small Variable products sheet for Acme Electronics (rows sharing a Parent SKU
// are one product). Real, publicly sold colour and size versions.
// Usage: node capture/course/make-variants-sheet.mjs
import ExcelJS from "exceljs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "files", "course", "Acme Variants.xlsx");
const header = ["Parent SKU", "Variant SKU", "Title", "Option Name", "Option Value", "Price", "Inventory"];
const rows = [
  ["ACM-WH5", "ACM-WH5-BLK", "Sony WH-1000XM5 Wireless Headphones", "Color", "Black", 399, 24],
  ["ACM-WH5", "ACM-WH5-SLV", "Sony WH-1000XM5 Wireless Headphones", "Color", "Silver", 399, 16],
  ["ACM-WH5", "ACM-WH5-BLU", "Sony WH-1000XM5 Wireless Headphones", "Color", "Midnight Blue", 399, 9],
  ["ACM-MX3S", "ACM-MX3S-GRA", "Logitech MX Master 3S Mouse", "Color", "Graphite", 99, 40],
  ["ACM-MX3S", "ACM-MX3S-PGR", "Logitech MX Master 3S Mouse", "Color", "Pale Gray", 99, 22],
  ["ACM-GW6C", "ACM-GW6C-43", "Samsung Galaxy Watch6 Classic", "Case Size", "43 mm", 399, 12],
  ["ACM-GW6C", "ACM-GW6C-47", "Samsung Galaxy Watch6 Classic", "Case Size", "47 mm", 429, 10],
];
const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Variants");
ws.addRow(header);
ws.getRow(1).font = { bold: true };
rows.forEach((r) => ws.addRow(r));
[12, 15, 38, 12, 14, 8, 10].forEach((w, i) => (ws.getColumn(i + 1).width = w));
await wb.xlsx.writeFile(out);
console.log(`wrote Acme Variants.xlsx: ${rows.length} rows`);
