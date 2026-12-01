// Builds "Zoughaib.xlsx": 10 curated zoughaibandco.com jewelry products, each from a different category.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const all = JSON.parse(readFileSync("capture/files/zoughaib/candidates.json", "utf8"));
const byId = new Map(all.map((p) => [Number(p.id), p]));

// [product id, department, category, clean title, material and stones]
const PICKS = [
  [27124, "Her", "Necklaces", "Daily Dazzle Diamond & Pink Sapphire Necklace", "18kt White Gold · 4.04 g · 0.46 ct white diamonds · 0.17 ct pink sapphire"],
  [24662, "Her", "Rings", "Pink Diamond Ring with Pink Sapphire", "18kt Rose Gold · 5.16 g · 0.19 ct white diamonds · 2.36 ct pink sapphire"],
  [24661, "Her", "Bracelets", "Blue Sapphire Snake Wrap Bracelet", "18kt White Gold · Blue sapphire & diamond-set snake wrap"],
  [27109, "Her", "Earrings", "Ruby Cherry Blossom Diamond Earrings", "18kt Gold · 3.77 g · 0.07 ct diamonds · 0.30 ct emerald · 3.77 ct ruby"],
  [26993, "Her", "Engagement Rings", "Princess Cut Diamond Engagement Ring", "18kt Yellow Gold · 2.23 g · 0.90 ct radiant-cut centre diamond · 0.13 ct round brilliants (GIA)"],
  [26412, "Her", "Gold Bridal Set", "Waves Bridal Gold Necklace", "18kt Yellow Gold · 18.25 g · Waves bridal collection"],
  [26519, "Kids", "Kids Jewelry", "Kids Butterfly Gold Bangle", "18kt Yellow Gold · 2.9 g · Butterfly motif · Child size"],
  [26381, "Him", "Men", "Men Rose Gold Chain Necklace", "18kt Rose Gold · 13.3 g · Men's chain"],
  [26489, "Her", "Evil Eye", "Evil Eye Gold Necklace", "18kt Yellow Gold · 2.6 g · Evil eye pendant"],
  [24823, "Her", "Black Diamonds", "Hand of Fatima Necklace with Black Diamonds", "18kt Rose Gold · 2.9 g · 0.40 ct black diamonds · Hamsa pendant"],
];

const rows = PICKS.map(([id, dept, cat, title, specs]) => {
  const p = byId.get(id);
  if (!p) throw new Error(`Missing product id ${id}`);
  return {
    sku: p.sku,
    name: title,
    brand: "Zoughaib & Co",
    model: p.sku,
    department: dept,
    category: cat,
    specs,
    price: Number(p.price),
    image: p.image,
    url: p.permalink,
  };
});

for (const r of rows) {
  const res = await fetch(r.image, { method: "HEAD" });
  r.imgStatus = `${res.status} ${res.headers.get("content-type")}`;
  if (res.status !== 200) throw new Error(`Bad image URL for ${r.sku}: ${r.image} (${res.status})`);
}
console.table(rows.map((r, i) => ({ row: i + 1, sku: r.sku, name: r.name.slice(0, 44), cat: r.category, price: r.price, img: r.imgStatus })));

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Zoughaib");
ws.columns = [
  { header: "SKU", key: "sku", width: 28 },
  { header: "Product Name", key: "name", width: 56 },
  { header: "Brand", key: "brand", width: 18 },
  { header: "Model", key: "model", width: 28 },
  { header: "Department", key: "department", width: 14 },
  { header: "Category", key: "category", width: 22 },
  { header: "Material & Dimensions", key: "specs", width: 70 },
  { header: "Price (USD)", key: "price", width: 14 },
  { header: "Product Image URL", key: "image", width: 80 },
  { header: "Product URL", key: "url", width: 70 },
];
for (const r of rows) ws.addRow(r);
ws.getRow(1).font = { bold: true };
await wb.xlsx.writeFile("capture/files/Zoughaib.xlsx");
writeFileSync("capture/files/zoughaib/picked.json", JSON.stringify(rows, null, 2));
console.log("Wrote capture/files/Zoughaib.xlsx with", rows.length, "rows");
