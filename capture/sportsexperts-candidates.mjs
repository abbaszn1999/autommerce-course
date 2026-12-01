// Pulls the whole sportsexperts-lb.com catalog (Shopify products.json) and summarises it by product type / vendor.
import { writeFileSync } from "node:fs";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };
const all = [];
for (let page = 1; page <= 40; page += 1) {
  const res = await fetch(`https://sportsexperts-lb.com/products.json?limit=250&page=${page}`, { headers: UA });
  if (!res.ok) throw new Error(`page ${page}: ${res.status}`);
  const { products } = await res.json();
  if (!products.length) break;
  all.push(...products);
  console.log(`page ${page}: ${products.length} (total ${all.length})`);
}
const strip = (h) => (h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const slim = all.map((p) => ({
  id: p.id,
  title: p.title,
  handle: p.handle,
  vendor: p.vendor,
  type: p.product_type,
  tags: p.tags,
  url: `https://sportsexperts-lb.com/products/${p.handle}`,
  price: p.variants?.[0]?.price,
  compareAt: p.variants?.[0]?.compare_at_price,
  sku: p.variants?.[0]?.sku,
  barcode: p.variants?.[0]?.barcode,
  options: (p.options || []).map((o) => `${o.name}: ${o.values.slice(0, 8).join("/")}`),
  available: p.variants?.some((v) => v.available),
  desc: strip(p.body_html),
  descHtml: p.body_html,
  images: (p.images || []).map((i) => i.src),
}));
writeFileSync("capture/files/sportsexperts/candidates.json", JSON.stringify(slim, null, 2));

const count = (key) => {
  const m = new Map();
  for (const p of slim) m.set(p[key] || "(none)", (m.get(p[key] || "(none)") || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};
console.log("\nTOTAL", slim.length, "| with images", slim.filter((p) => p.images.length).length, "| desc>150", slim.filter((p) => p.desc.length > 150).length);
console.log("\nTYPES:", JSON.stringify(count("type").slice(0, 40)));
console.log("\nVENDORS:", JSON.stringify(count("vendor").slice(0, 40)));
