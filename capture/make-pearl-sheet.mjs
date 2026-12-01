// Builds "PearlBrands.xlsx": 15 curated pearlbrandsonline.com products, each from a different category.
// Row order matters for the Gallery plan: rows 1-6 well-known brands (Scraping), 7-10 Generate Standard, 11-15 Generate Premium.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };
const all = JSON.parse(readFileSync("capture/files/pearl/candidates.json", "utf8"));
const byId = new Map(all.map((p) => [Number(p.id), p]));

// [product id, department, category]
const PICKS = [
  [785436, "Beauty", "Fragrance"],
  [337703, "Beauty", "Haircare"],
  [973243, "Women", "Bags"],
  [969039, "Women", "Footwear"],
  [986426, "Men", "Bags & Travel"],
  [973739, "Men", "Clothing"],
  [405813, "Beauty", "Makeup"],
  [360499, "Beauty", "Skincare"],
  [401514, "Beauty", "Bath & Body"],
  [895426, "Women", "Clothing"],
  [1123898, "Jewelry", "Necklaces & Pendants"],
  [1123892, "Jewelry", "Rings"],
  [1143430, "Kids", "Girl (4-16 Years)"],
  [1114867, "Kids", "Baby Girl (0-3 Years)"],
  [721827, "Home", "Candles"],
];

const attr = (p, key) => {
  const a = p.attributes.find((x) => x.toLowerCase().startsWith(`${key.toLowerCase()}:`));
  return a ? a.slice(key.length + 1).trim() : "";
};
const title = (s) => s.toLowerCase().replace(/\b[a-z]/g, (m) => m.toUpperCase());

const rows = PICKS.map(([id, dept, cat]) => {
  const p = byId.get(id);
  if (!p) throw new Error(`Missing product id ${id}`);
  const bits = [];
  for (const k of ["Size", "Clothing Size", "Shoe Size", "Color", "Gender"]) {
    const v = attr(p, k);
    if (v && v !== "U") bits.push(`${k.replace("Clothing ", "").replace("Shoe ", "")}: ${v.replace(/&amp;/g, "&")}`);
  }
  return {
    sku: p.sku,
    name: p.name.replace(/&#038;/g, "&").replace(/&#8211;/g, "-"),
    brand: title(attr(p, "Brand")),
    model: p.sku,
    department: dept,
    category: cat,
    specs: bits.join(" · "),
    price: Number(p.price),
    image: p.image,
    url: p.permalink,
  };
});

for (const r of rows) {
  let res;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      res = await fetch(r.image, { headers: UA });
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((ok) => setTimeout(ok, 1500 * attempt));
    }
  }
  r.imgStatus = `${res.status} ${res.headers.get("content-type")}`;
  if (res.status !== 200) throw new Error(`Bad image URL for ${r.sku}: ${r.image} (${res.status})`);
}
console.table(rows.map((r, i) => ({ row: i + 1, sku: r.sku, name: r.name.slice(0, 42), brand: r.brand, dept: r.department, price: r.price, img: r.imgStatus })));

mkdirSync("capture/files/pearl", { recursive: true });
const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("PearlBrands");
ws.columns = [
  { header: "SKU", key: "sku", width: 26 },
  { header: "Product Name", key: "name", width: 56 },
  { header: "Brand", key: "brand", width: 20 },
  { header: "Model", key: "model", width: 26 },
  { header: "Department", key: "department", width: 14 },
  { header: "Category", key: "category", width: 24 },
  { header: "Material & Dimensions", key: "specs", width: 70 },
  { header: "Price (USD)", key: "price", width: 14 },
  { header: "Product Image URL", key: "image", width: 80 },
  { header: "Product URL", key: "url", width: 70 },
];
for (const r of rows) ws.addRow(r);
ws.getRow(1).font = { bold: true };
await wb.xlsx.writeFile("capture/files/PearlBrands.xlsx");
writeFileSync("capture/files/pearl/picked.json", JSON.stringify(rows, null, 2));
console.log("Wrote capture/files/PearlBrands.xlsx with", rows.length, "rows");
