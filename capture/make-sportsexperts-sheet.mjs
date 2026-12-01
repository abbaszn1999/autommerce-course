// Builds "SportsExperts.xlsx": 10 products from sportsexperts-lb.com, each from a different sport category.
// Product names are kept exactly as the store lists them (cryptic codes included), so enrichment has real work to do.
import { readFileSync, writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const all = JSON.parse(readFileSync("capture/files/sportsexperts/candidates.json", "utf8"));
const byId = new Map(all.map((p) => [p.id, p]));

// [product id, brand, department, category, facts taken from the store listing (sizes, features, variants)]
const PICKS = [
  [9401146179821, "Wilson", "Tennis", "Junior Tennis Rackets", "26 in junior racket · Pro Staff V14 line"],
  [9409258651885, "Wilson", "Padel", "Padel Rackets", "Grip size 2 · Bela Pro V3 line"],
  [9440520208621, "Salomon", "Running", "Trail Running Shoes", "Unisex · Quicklace · Sizes 8.5–11.5 · Vanilla/Dark Chocolate/Black"],
  [9440519979245, "Salomon", "Outdoor", "Hiking Shoes", "Men · GORE-TEX waterproof · Sizes 6.5–13.5 · Black/Asphalt"],
  [9400107335917, "Jordan", "Basketball", "Basketball Shoes", "Men · Sizes 9.5–12 · White"],
  [9400080138477, "adidas", "Football", "Kids Football Boots", "Kids · FG/MG (firm & multi-ground) · Sizes 10K–2.5 · White"],
  [8981868642541, "Aquaspeed", "Swimming", "Swim Goggles", "Junior · Black/White"],
  [8781544161517, "Mongoose", "Cycling", "Mountain Bikes", '29" wheels · Steel frame · Front suspension · 21-speed Shimano · Mechanical disc brakes · Mag wheels'],
  [8762896908525, "Live Pro", "Gym & Fitness", "Kettlebells", "Cast iron, powder coated · 4/6/8/10/12/16 kg"],
  [15423573065965, "adidas", "Apparel", "Training Hoodies", "Men · Sizes S–XL · Black"],
];

const rows = PICKS.map(([id, brand, department, category, specs]) => {
  const p = byId.get(id);
  if (!p) throw new Error(`Missing product ${id}`);
  return { sku: p.sku, name: p.title, brand, model: p.sku, department, category, specs, price: Number(p.price), image: p.images[0], url: p.url };
});

for (const r of rows) {
  let res;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      res = await fetch(r.image, { headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36" } });
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((ok) => setTimeout(ok, 1500 * attempt));
    }
  }
  r.imgStatus = `${res.status} ${res.headers.get("content-type")}`;
  if (res.status !== 200) throw new Error(`Bad image for ${r.sku}: ${res.status}`);
}
console.table(rows.map((r, i) => ({ row: i + 1, sku: r.sku, name: r.name.slice(0, 40), brand: r.brand, dept: r.department, price: r.price, img: r.imgStatus })));

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("SportsExperts");
ws.columns = [
  { header: "SKU", key: "sku", width: 18 },
  { header: "Product Name", key: "name", width: 44 },
  { header: "Brand", key: "brand", width: 14 },
  { header: "Model", key: "model", width: 18 },
  { header: "Department", key: "department", width: 16 },
  { header: "Category", key: "category", width: 24 },
  { header: "Material & Dimensions", key: "specs", width: 70 },
  { header: "Price (USD)", key: "price", width: 14 },
  { header: "Product Image URL", key: "image", width: 80 },
  { header: "Product URL", key: "url", width: 70 },
];
for (const r of rows) ws.addRow(r);
ws.getRow(1).font = { bold: true };
await wb.xlsx.writeFile("capture/files/SportsExperts.xlsx");
writeFileSync("capture/files/sportsexperts/picked.json", JSON.stringify(rows, null, 2));
console.log("Wrote capture/files/SportsExperts.xlsx with", rows.length, "rows");
