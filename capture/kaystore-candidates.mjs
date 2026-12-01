// Fetches candidate products from La Maison (Bed Linen, Cushions/Pillows, Throws, Bath Linen, Tableware, Decor, Lighting) and Christmas categories on kaystore.com
import { writeFileSync } from "node:fs";

const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const TARGET_CATS = [
  // La Maison — Bedding, Pillows, Cushions, Throws, Bath Linen
  { id: 15063, group: "La Maison - Bed Linen (Sheets & Pillowcases)" },
  { id: 30406, group: "La Maison - Bed Linen Collection" },
  { id: 14903, group: "La Maison - Cushions & Decorative Pillows" },
  { id: 31694, group: "La Maison - Textile Cushions" },
  { id: 14967, group: "La Maison - Throws & Blankets" },
  { id: 15051, group: "La Maison - Bath Linen" },
  // La Maison — Tableware, Decor, Diffusers, Vases, Lighting
  { id: 31481, group: "La Maison - Home Fragrance & Diffusers" },
  { id: 31480, group: "La Maison - Vases" },
  { id: 14932, group: "La Maison - Serving Plates & Tableware" },
  { id: 14838, group: "La Maison - Lighting & Lamps" },
  { id: 21560, group: "La Maison - Candles & Candle Holders" },
  // Christmas
  { id: 30967, group: "Christmas - Christmas Trees" },
  { id: 30966, group: "Christmas - Wreaths & Garlands" },
  { id: 26540, group: "Christmas - Figurines & Nutcrackers" },
  { id: 26537, group: "Christmas - Festive Tableware" },
  { id: 30762, group: "Christmas - Festive Candles & Holders" },
  { id: 30971, group: "Christmas - Ornaments & Baubles" },
  { id: 30970, group: "Christmas - Nativities & Villages" },
];

const allProducts = [];
const seenIds = new Set();

for (const cat of TARGET_CATS) {
  const url = `https://kaystore.com/wp-json/wc/store/v1/products?category=${cat.id}&per_page=35`;
  const res = await fetch(url, { headers: UA });
  if (!res.ok) {
    console.log("Failed cat", cat.id, res.status);
    continue;
  }
  const items = await res.json();
  let count = 0;
  for (const p of items) {
    if (seenIds.has(p.id)) continue;
    const img = p.images?.[0]?.src;
    if (!img || /placeholder/i.test(img)) continue;
    seenIds.add(p.id);
    count += 1;
    allProducts.push({
      id: p.id,
      name: p.name,
      sku: p.sku,
      slug: p.slug,
      permalink: p.permalink,
      group: cat.group,
      price: p.prices ? (Number(p.prices.price) / 10 ** (p.prices.currency_minor_unit || 2)).toFixed(2) : "",
      currency: p.prices?.currency_code || "USD",
      short_description: (p.short_description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      description: (p.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300),
      categories: (p.categories || []).map((c) => c.name),
      brands: (p.brands || []).map((b) => b.name),
      attributes: (p.attributes || []).map((a) => `${a.name}: ${(a.terms || []).map((t) => t.name).join(", ")}`),
      image: img,
      galleryCount: (p.images || []).length,
      inStock: p.is_in_stock,
    });
  }
  console.log(`${cat.group} (id=${cat.id}): fetched ${items.length}, kept ${count}`);
}

writeFileSync("capture/files/kaystore/candidates.json", JSON.stringify(allProducts, null, 2));
console.log("Total unique candidates with images:", allProducts.length);

// Print a summary sample per group
for (const cat of TARGET_CATS) {
  console.log(`\n--- ${cat.group} ---`);
  const list = allProducts.filter((p) => p.group === cat.group).slice(0, 8);
  for (const p of list) {
    console.log(`  [${p.id}] SKU=${p.sku} | $${p.price} | "${p.name}" | brands=${p.brands.join(",")} | attrs=${p.attributes.join("; ")} | img=${p.image.split("/").pop()}`);
  }
}
