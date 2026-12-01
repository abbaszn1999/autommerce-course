// Downloads myholdal.com's public Shopify catalog (read-only) and the collection list.
import { mkdirSync, writeFileSync } from "node:fs";

const UA = { "user-agent": "Mozilla/5.0" };
mkdirSync("capture/files/holdal", { recursive: true });

const products = [];
for (let page = 1; page <= 40; page += 1) {
  const r = await fetch(`https://myholdal.com/products.json?limit=250&page=${page}`, { headers: UA });
  if (!r.ok) break;
  const { products: batch } = await r.json();
  if (!batch.length) break;
  products.push(...batch);
  console.log(`page ${page}: +${batch.length} (total ${products.length})`);
}
writeFileSync("capture/files/holdal/products.json", JSON.stringify(products));

const cols = [];
for (let page = 1; page <= 10; page += 1) {
  const r = await fetch(`https://myholdal.com/collections.json?limit=250&page=${page}`, { headers: UA });
  if (!r.ok) break;
  const { collections } = await r.json();
  if (!collections.length) break;
  cols.push(...collections.map((c) => ({ handle: c.handle, title: c.title, count: c.products_count })));
}
writeFileSync("capture/files/holdal/collections.json", JSON.stringify(cols, null, 1));
console.log("collections:", cols.length);

const byVendor = {};
for (const p of products) byVendor[p.vendor] = (byVendor[p.vendor] ?? 0) + 1;
console.log(Object.entries(byVendor).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([v, n]) => `${v}:${n}`).join(" | "));
const types = {};
for (const p of products) types[p.product_type || "(none)"] = (types[p.product_type || "(none)"] ?? 0) + 1;
console.log("types:", Object.entries(types).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([v, n]) => `${v}:${n}`).join(" | "));
