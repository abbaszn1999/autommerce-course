// Builds "Hicart.xlsx": 5 real hicart.com products from 5 different categories, as the store lists them (raw / messy "before" data).
// Row order: 1 Perfume, 2 Footwear, 3 Kitchen appliance, 4 Headphones, 5 Makeup.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };
const all = JSON.parse(readFileSync("capture/files/hicart/candidates.json", "utf8"));
const byId = new Map(all.map((p) => [Number(p.id), p]));
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// [product id, brand (from store tags / title), model (only when the store lists one), department tag, category as listed]
const PICKS = [
  [15411904282844, "Armaf", "", "Beauty", "Men Perfumes"],
  [15421656400092, "Converse", "162050C", "FOOTWEAR", "SHOES HIGH"],
  [9473495466204, "Moulinex", "LM438127", "Electronics", "Blenders & Mixers"],
  [9635322495196, "JBL", "Tune520BT", "Electronics", "Headphones"],
  [9480441004252, "Maybelline", "", "Beauty", "Makeup"],
];

const strip = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
async function getJson(url, tries = 6) {
  let last;
  for (let i = 1; i <= tries; i += 1) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      last = err;
      await sleep(3000 * i);
    }
  }
  throw last;
}

const rows = [];
for (const [id, brand, model, dept, cat] of PICKS) {
  const c = byId.get(id);
  if (!c) throw new Error(`Missing product id ${id}`);
  rows.push({
    sku: c.sku,
    name: c.title,
    brand,
    model,
    vendor: c.vendor,
    department: dept,
    category: cat,
    description: c.description,
    price: Number(c.price),
    comparePrice: c.compare_at ? Number(c.compare_at) : "",
    image: c.image.split("?")[0],
    url: c.url,
    handle: c.handle,
    group: c.group,
    allImages: c.allImages,
    tags: c.tags,
    variants: c.variants,
    options: c.options,
  });
}

for (const r of rows) {
  const res = await fetch(r.image, { headers: UA });
  r.imgStatus = `${res.status} ${res.headers.get("content-type")}`;
  if (res.status !== 200) throw new Error(`Bad image URL for ${r.sku}: ${r.image} (${res.status})`);
}
console.table(rows.map((r, i) => ({ row: i + 1, sku: r.sku, name: r.name.slice(0, 44), cat: r.category, price: r.price, desc: r.description.length, img: r.imgStatus })));

mkdirSync("capture/files/hicart", { recursive: true });
const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Hicart");
ws.columns = [
  { header: "SKU", key: "sku", width: 24 },
  { header: "Product Name", key: "name", width: 60 },
  { header: "Brand", key: "brand", width: 16 },
  { header: "Model", key: "model", width: 16 },
  { header: "Vendor", key: "vendor", width: 16 },
  { header: "Department", key: "department", width: 14 },
  { header: "Category", key: "category", width: 20 },
  { header: "Store Description", key: "description", width: 80 },
  { header: "Price (USD)", key: "price", width: 12 },
  { header: "Product Image URL", key: "image", width: 80 },
  { header: "Product URL", key: "url", width: 70 },
];
for (const r of rows) ws.addRow(r);
ws.getRow(1).font = { bold: true };
await wb.xlsx.writeFile("capture/files/hicart/Hicart.xlsx");
writeFileSync("capture/files/hicart/picked.json", JSON.stringify(rows, null, 2));
console.log("Wrote capture/files/hicart/Hicart.xlsx with", rows.length, "rows");

