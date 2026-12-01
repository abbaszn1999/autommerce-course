import { readFileSync, writeFileSync } from "node:fs";

const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const all = JSON.parse(readFileSync("capture/files/kaystore/candidates.json", "utf8"));
const seen = new Set(all.map((p) => p.id));

for (const page of [2, 3]) {
  const res = await fetch(`https://kaystore.com/wp-json/wc/store/v1/products?category=15063&per_page=35&page=${page}`, {
    headers: UA,
  });
  if (!res.ok) continue;
  const items = await res.json();
  for (const p of items) {
    const img = p.images?.[0]?.src;
    if (!img || /placeholder/i.test(img)) continue;
    console.log(
      `  [${p.id}] SKU=${p.sku} | $${(Number(p.prices.price) / 100).toFixed(2)} | "${p.name}" | attrs=${(p.attributes || []).map((a) => `${a.name}: ${(a.terms || []).map((t) => t.name).join(", ")}`).join("; ")}`
    );
    if (!seen.has(p.id)) {
      seen.add(p.id);
      all.push({
        id: p.id,
        name: p.name,
        sku: p.sku,
        slug: p.slug,
        permalink: p.permalink,
        group: "La Maison - Bed Linen (Sheets & Pillowcases)",
        price: (Number(p.prices.price) / 100).toFixed(2),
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
}
writeFileSync("capture/files/kaystore/candidates.json", JSON.stringify(all, null, 2));
