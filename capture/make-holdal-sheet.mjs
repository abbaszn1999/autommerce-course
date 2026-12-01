// Builds "My Holdal.xlsx": 25 real myholdal.com products across categories (name, brand, model, price, photo from the store).
import { readFileSync, writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const all = JSON.parse(readFileSync("capture/files/holdal/products.json", "utf8"));
const byId = new Map(all.map((p) => [String(p.id), p]));

// [product id, department, brand, model/ref override, clean title override]
const PICKS = [
  // Rows 1-10 (also used in Visualizer 1-10 and Gallery Scraping 1-10)
  ["7368498806864", "Bags & Leather Goods", "Longchamp", "L1626979", "Le Pliage One L Handbag - L1626979"],
  ["7295822790736", "Footwear", "Lacoste", "49SMA0104", "Men's L-Spin Evo Sneakers - 49SMA0104"],
  ["6817677606992", "Travel & Luggage", "Delsey", "003861836", "Belmont+ 83cm 4DW Expandable Trolley Case"],
  ["7226400571472", "Fine Watches", "Oris", "01 733 7730 4157", "Aquis Date Automatic 43.5mm"],
  ["7368672772176", "Beauty Tech & Hair Styling", "Dyson", "596926-01", "Dyson Airwrap i.d. Multi-Styler Straight+Wavy (Ceramic Apricot / Topaz)"],
  ["7423663767632", "Luxury Fragrance", "Jo Malone London", "L5S801", "Sea Salt & Bergamot Cologne"],
  ["6673187110992", "Backpacks & School", "Kipling", "KI4663", "Class Room Large Backpack with Laptop Protection - I4663"],
  ["7108565925968", "Travel & Luggage", "Victorinox", "611754", "Spectra 3.0 Expandable Global Carry-On - 611754"],
  ["6865412915280", "Fine Watches", "Seiko", "SSA459J1", "Presage Cocktail Time Green Dial Brown Strap 40.5mm - SSA459J1"],
  ["6900749140048", "Luxury Fragrance", "Yves Saint Laurent", "LC5318", "Y Le Parfum Eau de Parfum"],

  // Rows 11-20 (used in Gallery Generate Mode 11-20 + Catalog Intelligence)
  ["7296284459088", "Ready to Wear", "Lacoste", "DH2050", "Regular Fit Cotton Pima Polo Shirt - DH2050"],
  ["7386331152464", "Ready to Wear", "Bimba y Lola", "261BR9087", "Sand Striped Linen Dress with Thin Straps"],
  ["7168394035280", "Bags & Leather Goods", "Ecoalf", "HBDANIE", "Dani Recycled Nylon Crossbody Bag for Women"],
  ["7097261326416", "Dermocosmetics & Skin Care", "La Roche-Posay", "MB282600", "Hydraphase HA Rich Moisturizer for Sensitive Skin 50ml"],
  ["7318587506768", "Sun Care", "Kiehl's", "S32607", "Ultra Light Daily UV Defense Aqua Gel SPF 50 PA++++"],
  ["7389017440336", "Luxury Skin Care", "Lancôme", "LF2583", "Absolue L'Extrait Elixir Lifting & Firming Face Serum"],
  ["6921422536784", "Professional Hair Care", "Kérastase", "E38062", "Chroma Absolu Bain Riche Respect Hydrating Protective Shampoo 250ml"],
  ["6799956705360", "Makeup", "M·A·C", "S4K046", "Powder Kiss Lipstick"],
  ["7354806698064", "Fine Watches", "Frederique Constant", "FC-312V4S4", "Classics Slimline Heart Beat Automatic"],
  ["7324044918864", "Luxury Accessories", "S.T. Dupont", "183081", "Triple Cigar Case Picasso White Leather & Metal - 183081"],

  // Rows 21-25 (additional Catalog Intelligence rows across Home, Fragrance, Baby & Kids, Wallets)
  ["7246094041168", "Luxury Fragrance", "Giorgio Armani", "694200", "Sì Intense Eau de Parfum"],
  ["7168714965072", "Home & Tableware", "Images d'Orient", "BEY-010201", "Beirut Collection Shattered Glass Vase Smokey Gray - BEY-010201"],
  ["7078892732496", "Baby & Kids Care", "Mustela", "7554060", "Very High Protection Sun Lotion SPF 50+ 100ml"],
  ["6991576760400", "Wallets & Small Leather", "Victorinox", "612676", "Altius Secrid Essential RFID Card Wallet - 612676"],
  ["7041096220752", "Kids Fashion", "Boboli", "728322", "Chiffon Pleated Dress for Girl - 728322"],
];

const title = (s) => s.toLowerCase().replace(/(^|[\s&-])([a-zà-ÿ])/g, (_, a, b) => a + b.toUpperCase());
const rows = PICKS.map(([id, dept, brand, model, cleanTitle]) => {
  const p = byId.get(id);
  if (!p) throw new Error(`Missing product ${id}`);
  const v = p.variants[0];
  const img = p.images[0].src.replace(/\?v=\d+$/, "");
  const skuRaw = v.sku || model || `MH-${p.id}`;
  return {
    sku: String(skuRaw).replace(/\\+/g, "-").replace(/\/+/g, "-").replace(/-+$/g, ""),
    model,
    name: cleanTitle,
    brand,
    department: dept,
    type: title(p.product_type || dept),
    price: Number(v.price),
    image: img,
    url: `https://myholdal.com/products/${p.handle}`,
  };
});

for (const r of rows) {
  const res = await fetch(r.image, { method: "HEAD" });
  const type = res.headers.get("content-type");
  r.imgStatus = `${res.status} ${type}`;
}
console.table(rows.map((r, i) => ({ row: i + 1, sku: r.sku, model: r.model, name: r.name.slice(0, 44), brand: r.brand, dept: r.department, price: r.price, img: r.imgStatus })));

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("My Holdal");
ws.columns = [
  { header: "SKU", key: "sku", width: 22 },
  { header: "Product Name", key: "name", width: 58 },
  { header: "Brand", key: "brand", width: 22 },
  { header: "Model", key: "model", width: 20 },
  { header: "Department", key: "department", width: 26 },
  { header: "Product Type", key: "type", width: 24 },
  { header: "Price (USD)", key: "price", width: 14 },
  { header: "Product Image URL", key: "image", width: 70 },
];
for (const r of rows) ws.addRow(r);
ws.getRow(1).font = { bold: true };
const out = "capture/files/My Holdal.xlsx";
await wb.xlsx.writeFile(out);
writeFileSync("capture/files/holdal/picked.json", JSON.stringify(rows, null, 2));
console.log("Wrote", out, "with", rows.length, "rows");
