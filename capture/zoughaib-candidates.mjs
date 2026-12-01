// Fetches candidate products from several different categories on zoughaibandco.com (WooCommerce Store API)
import { writeFileSync } from "node:fs";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };

const CATS = [
  { id: 148, group: "Necklaces" },
  { id: 152, group: "Rings" },
  { id: 150, group: "Bracelets" },
  { id: 151, group: "Earrings" },
  { id: 180, group: "Engagement Rings" },
  { id: 186, group: "Gold Bridal Set" },
  { id: 271, group: "Kids" },
  { id: 272, group: "Men" },
  { id: 104, group: "Evil Eye" },
  { id: 121, group: "Religious" },
  { id: 196, group: "Black Diamonds" },
  { id: 149, group: "Anklets" },
  { id: 246, group: "Charms" },
  { id: 100, group: "Butterfly" },
  { id: 58, group: "Initials" },
  { id: 111, group: "Cufflinks" },
];

const all = [];
const seen = new Set();
for (const cat of CATS) {
  const url = `https://zoughaibandco.com/wp-json/wc/store/v1/products?category=${cat.id}&per_page=20&stock_status=instock`;
  const res = await fetch(url, { headers: UA });
  if (!res.ok) {
    console.log("Failed", cat.id, res.status);
    continue;
  }
  const items = await res.json();
  let kept = 0;
  for (const p of items) {
    if (seen.has(p.id)) continue;
    const img = p.images?.[0]?.src;
    if (!img || /placeholder/i.test(img)) continue;
    seen.add(p.id);
    kept += 1;
    all.push({
      id: p.id,
      name: p.name,
      sku: p.sku,
      permalink: p.permalink,
      group: cat.group,
      price: p.prices ? (Number(p.prices.price) / 10 ** (p.prices.currency_minor_unit || 0)).toFixed(0) : "",
      regular: p.prices ? (Number(p.prices.regular_price) / 10 ** (p.prices.currency_minor_unit || 0)).toFixed(0) : "",
      currency: p.prices?.currency_code,
      short_description: (p.short_description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      description: (p.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300),
      categories: (p.categories || []).map((c) => c.name),
      attributes: (p.attributes || []).map((a) => `${a.name}: ${(a.terms || []).map((t) => t.name).join(", ")}`),
      image: img,
      gallery: (p.images || []).length,
    });
  }
  console.log(`${cat.group} (${cat.id}): fetched ${items.length}, kept ${kept}`);
}

writeFileSync("capture/files/zoughaib/candidates.json", JSON.stringify(all, null, 2));
for (const cat of CATS) {
  console.log(`\n--- ${cat.group} ---`);
  for (const p of all.filter((x) => x.group === cat.group).slice(0, 5)) {
    console.log(`  [${p.id}] ${p.sku} | $${p.price} | "${p.name}" | gal=${p.gallery} | attrs=${p.attributes.slice(0, 3).join("; ")} | desc=${p.description.slice(0, 60)}`);
  }
}
