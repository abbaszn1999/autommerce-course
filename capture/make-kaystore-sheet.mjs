// Builds "Kaystore.xlsx": 25 curated kaystore.com products across La Maison (Pillows, Cushions, Bedsheets, Duvet Sets, Throws, Bath Linen, Tableware, Vases, Diffusers, Lighting) and Christmas.
import { readFileSync, writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const all = JSON.parse(readFileSync("capture/files/kaystore/candidates.json", "utf8"));
const byId = new Map(all.map((p) => [Number(p.id), p]));

// [product id, department, subcategory, brand, model/ref, clean title, materialAndDimensions]
const PICKS = [
  // === ROWS 1-10: Hero La Maison (Pillows/Cushions مخدات, Bedsheets/Bedding شراشف, Decor, Tableware) & Christmas (Used in Visualizer Showcase + Gallery Scraping) ===
  [140411, "La Maison", "Bed Linen & Duvet Sets", "Stof", "STOF-138954", "Alpes Naturel 100% Cotton Duvet Cover Bedding Set 240x220 cm", "100% Cotton · 240 x 220 cm · Natural Ecru"],
  [121730, "La Maison", "Bedsheets & Fitted Sheets", "Stof", "HC4D247002", "Elysée Pure Cotton Fitted Sheet (Drap Housse) 180x200 cm – Linen", "100% Cotton · 180 x 200 cm · Natural Linen"],
  [121819, "La Maison", "Pillows & Pillowcases", "Stof", "HC3C277008", "Eden Washed Cotton Pillowcase 50x70 cm – Eucalyptus", "100% Cotton · 50 x 70 cm · Eucalyptus Green"],
  [131230, "La Maison", "Cushions & Decorative Pillows", "JJA", "209105C", "Letho Botanical Jacquard Decorative Cushion 38x58 cm – Dark Green", "Polyester & Cotton Jacquard · 58 x 38 x 10 cm"],
  [131231, "La Maison", "Bedspreads & Quilts", "JJA", "209107", "Wild Romance Textured Jacquard Bedspread 260x240 cm – Light Blue", "Jacquard Weave · 260 x 240 cm · Light Blue"],
  [142644, "La Maison", "Tableware & Serving", "Be Home", "BEH100-44", "Madras Curva Handcrafted Mango Wood & Glass Dome Cloche", "Natural Mango Wood, Enamel & Handblown Glass · 32.5 x 22 cm"],
  [130025, "La Maison", "Vases & Sculptural Decor", "EDG Enzo De Gasperi", "1100761A100", "Ursula Deluxe Sculpted White Porcelain Vase H.25.5 cm", "Fine Glazed Porcelain · H. 25.5 x D. 31.5 cm · White"],
  [125711, "La Maison", "Home Fragrance & Diffusers", "EDG Enzo De Gasperi", "5500055AMOA", "Moroccan Amber Luxury Reed Diffuser 300ml", "Artisanal Glass Decanter · 300 ml · H. 17.5 x D. 9 cm"],
  [137067, "Christmas", "Christmas Trees", "RAZ Imports", "T4509569", "Deluxe Rocky Mountain Spruce Hinged Christmas Tree", "Lifelike Molded PE/PVC Needles · Full Alpine Silhouette"],
  [137284, "Christmas", "Festive Tableware & Trays", "RAZ Imports", "4559139", "Round Emerald Green Scalloped Holiday Serving Tray 40 cm", "Lacquered Decorative Serving Tray · Diameter 40 cm · Green"],

  // === ROWS 11-20: La Maison (More Pillows, Bedsheets, Throws, Lamps, Marble Tableware) & Christmas (Used in Gallery Generate Standard & Premium) ===
  [131178, "La Maison", "Bed Linen & Duvet Sets", "JJA", "209031", "Renata Botanical Printed Cotton Bed Set 240x220 cm – Green", "100% Cotton · 240 x 220 cm · Botanical Green"],
  [121805, "La Maison", "Bedsheets & Duvet Covers", "Stof", "DH5C277004CH", "Eden Pure Cotton Duvet Cover (Housse De Couette) 240x220 cm – Eucalyptus", "100% Cotton · 240 x 220 cm · Eucalyptus"],
  [111878, "La Maison", "Pillows & Cushion Covers", "Kaheku", "111008461", "Amon Woven Stripes Decorative Pillow Case 45x45 cm – Mustard", "Woven Textile · 45 x 45 cm · Warm Mustard"],
  [140397, "La Maison", "Cushions & Floor Pillows", "Stof", "STOF-138940", "Chamonix Tufted Cotton Floor Cushion 45x45x10 cm – Ecru", "100% Heavy Cotton · 45 x 45 x 10 cm · Ecru"],
  [124939, "La Maison", "Throws & Blankets", "J-Line", "51924", "Woven Cotton Plaid Throw Blanket with Stripes & Tassels 130x180 cm", "100% Cotton with Knotted Tassels · 130 x 180 cm · White & Blush Pink"],
  [131209, "La Maison", "Bath Linen & Towels", "JJA", "209045", "Deco Wild 3-Piece Combed Cotton Bath Towel Set – Grey", "100% Combed Cotton · 3-Piece Bath & Hand Towel Set · Grey"],
  [142852, "La Maison", "Tableware & Serving", "Be Home", "BEH58-36", "Waterfall Hand-Carved Marble Pastry & Cheese Slab 61x40.5 cm", "Natural Veined Marble · 61 x 40.5 cm · White & Warm Taupe"],
  [131171, "La Maison", "Lighting & Table Lamps", "JJA", "205956A", "Asti Ribbed Clay Stoneware & Frosted Glass Table Lamp H.36 cm", "Ceramic Stoneware & Opal Glass · D. 32 x H. 36 cm · Terracotta Clay"],
  [136417, "Christmas", "Christmas Wreaths & Garlands", "Regency International", "MTX74732", "30\" Just Cut Natural Touch Norfolk Pine Christmas Wreath", "Real-Touch Norfolk Pine Foliage · Diameter 30 in (76 cm)"],
  [137052, "Christmas", "Holiday Figurines & Nutcrackers", "RAZ Imports", "4501637", "Lighted Winter Snowman Nutcracker Figurine 65 cm", "Hand-Painted Holiday Figurine with LED Illumination · H. 65 cm"],

  // === ROWS 21-25: Additional La Maison (Fitted Sheets, Velvet Pillows, Amphora Vase) & Christmas (Candles, Ornaments) ===
  [131202, "La Maison", "Bedsheets & Fitted Sheets", "JJA", "209022", "Priscia Soft Microfiber Fitted Sheet 160x200 cm – Crisp White", "Brushed Microfiber · Queen 160 x 200 cm · White"],
  [140399, "La Maison", "Cushions & Decorative Pillows", "Stof", "STOF-138942", "Nebraska Pearl Quilted Rectangular Pillow Cushion 50x80 cm", "Plush Quilted Textile · 50 x 80 cm · Pearl Grey"],
  [130027, "La Maison", "Vases & Sculptural Decor", "EDG Enzo De Gasperi", "1100666A270", "Freaky Lemons Hand-Relief Ceramic Amphora Vase H.26.5 cm", "Glazed Italian-Style Ceramic · H. 26.5 cm · Lemon Yellow & Botanical Green"],
  [137361, "Christmas", "Festive Candles & Holders", "RAZ Imports", "4432940", "Gilded Gold Glass & Ivory Wax Festive Pillar Candle 15x20 cm", "Artisanal Gold-Leaf Glass Vessel & Ivory Wax · 15 x 20 cm"],
  [137276, "Christmas", "Christmas Ornaments", "RAZ Imports", "4553178", "Red Floral Chinoiserie Ginger Jar Glass Christmas Ornament", "Hand-Detailed Glass & Enamel Ornament · Crimson & White Chinoiserie"],
];

const rows = PICKS.map(([id, dept, subcat, brand, model, cleanTitle, specs]) => {
  const p = byId.get(id);
  if (!p) throw new Error(`Missing product id ${id}`);
  return {
    sku: p.sku || model,
    model,
    name: cleanTitle,
    brand,
    department: dept,
    category: subcat,
    specs,
    price: Number(p.price),
    image: p.image,
    url: p.permalink,
  };
});

for (const r of rows) {
  const res = await fetch(r.image, { method: "HEAD" });
  const type = res.headers.get("content-type");
  r.imgStatus = `${res.status} ${type}`;
  if (res.status !== 200) throw new Error(`Bad image URL for ${r.sku}: ${r.image} (${res.status})`);
}

console.table(
  rows.map((r, i) => ({
    row: i + 1,
    sku: r.sku,
    model: r.model,
    name: r.name.slice(0, 44),
    brand: r.brand,
    dept: r.department,
    cat: r.category.slice(0, 24),
    price: r.price,
    img: r.imgStatus,
  }))
);

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Kaystore");
ws.columns = [
  { header: "SKU", key: "sku", width: 16 },
  { header: "Product Name", key: "name", width: 62 },
  { header: "Brand", key: "brand", width: 22 },
  { header: "Model", key: "model", width: 18 },
  { header: "Department", key: "department", width: 16 },
  { header: "Category", key: "category", width: 30 },
  { header: "Material & Dimensions", key: "specs", width: 46 },
  { header: "Price (USD)", key: "price", width: 14 },
  { header: "Product Image URL", key: "image", width: 68 },
  { header: "Product URL", key: "url", width: 68 },
];
for (const r of rows) ws.addRow(r);
ws.getRow(1).font = { bold: true };
const out = "capture/files/Kaystore.xlsx";
await wb.xlsx.writeFile(out);
writeFileSync("capture/files/kaystore/picked.json", JSON.stringify(rows, null, 2));
console.log("Wrote", out, "with", rows.length, "rows");
