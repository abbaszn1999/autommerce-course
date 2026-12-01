// Acme Collections.xlsx: the Shopify collections imported on the Categories page (Shopify collections
// are a flat list, so the sheet has a title, a handle and a description, no parents).
// Usage: node capture/course/make-collections-sheet.mjs
import ExcelJS from "exceljs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "files", "course", "Acme Collections.xlsx");
const rows = [
  ["Audio", "audio", "Headphones, earbuds and speakers."],
  ["Headphones", "headphones", "Over-ear and on-ear headphones, wired and wireless."],
  ["Earbuds", "earbuds", "True wireless earbuds and in-ear headphones."],
  ["Smart Speakers", "smart-speakers", "Voice-assistant speakers for the home."],
  ["Wearables", "wearables", "Smartwatches and fitness trackers."],
  ["Smartwatches", "smartwatches", "Smartwatches for iOS and Android."],
  ["Cameras", "cameras", "Cameras, lenses and kits."],
  ["Mirrorless Cameras", "mirrorless-cameras", "Mirrorless camera bodies and lens kits."],
  ["Computer Accessories", "computer-accessories", "Mice, keyboards and power for your desk and bag."],
  ["Mice & Keyboards", "mice-keyboards", "Wireless and wired mice and keyboards."],
  ["Power Banks", "power-banks", "Portable chargers and power banks."],
  ["Gaming Controllers", "gaming-controllers", "Controllers for consoles and PC."],
];
const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Collections");
ws.addRow(["Title", "Handle", "Description"]);
ws.getRow(1).font = { bold: true };
rows.forEach((r) => ws.addRow(r));
[24, 24, 52].forEach((w, i) => (ws.getColumn(i + 1).width = w));
await wb.xlsx.writeFile(out);
console.log(`wrote Acme Collections.xlsx: ${rows.length} rows`);
