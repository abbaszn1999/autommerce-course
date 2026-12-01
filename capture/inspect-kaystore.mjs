import { readFileSync, writeFileSync } from "node:fs";

const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const all = JSON.parse(readFileSync("capture/files/kaystore/candidates.json", "utf8"));
const seen = new Set(all.map((p) => p.id));

// Also search specifically for pillow / sheet / duvet / cushion / throw on kaystore.com
for (const term of ["pillow", "sheet", "duvet", "bed", "cushion", "tablecloth"]) {
  const res = await fetch(
    `https://kaystore.com/wp-json/wc/store/v1/products?search=${encodeURIComponent(term)}&per_page=30`,
    { headers: UA }
  );
  if (!res.ok) continue;
  const items = await res.json();
  for (const p of items) {
    if (seen.has(p.id)) continue;
    const img = p.images?.[0]?.src;
    if (!img || /placeholder/i.test(img)) continue;
    seen.add(p.id);
    all.push({
      id: p.id,
      name: p.name,
      sku: p.sku,
      slug: p.slug,
      permalink: p.permalink,
      group: `Search:${term}`,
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
}

writeFileSync("capture/files/kaystore/candidates.json", JSON.stringify(all, null, 2));

for (const g of [
  "La Maison - Bed Linen (Sheets & Pillowcases)",
  "La Maison - Bed Linen Collection",
  "Search:pillow",
  "Search:sheet",
  "La Maison - Home Fragrance & Diffusers",
  "La Maison - Vases",
  "La Maison - Serving Plates & Tableware",
  "La Maison - Lighting & Lamps",
]) {
  console.log("\n=== " + g + " ===");
  for (const p of all.filter((x) => x.group === g).slice(0, 12)) {
    console.log(`  [${p.id}] SKU=${p.sku} | $${p.price} | "${p.name}" | cats=${p.categories.join(">")} | attrs=${p.attributes.join("; ")}`);
  }
}
