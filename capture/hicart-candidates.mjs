// Fetches candidate products from several different categories on hicart.com (Shopify collections JSON)
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("capture/files/hicart", { recursive: true });
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };
const CATS = [
  { handle: "men-perfumes", group: "Perfumes" },
  { handle: "makeup", group: "Makeup" },
  { handle: "footwear", group: "Footwear" },
  { handle: "blenders-mixers", group: "Kitchen Appliances" },
  { handle: "coffee-makers", group: "Coffee Makers" },
  { handle: "headphones", group: "Headphones" },
  { handle: "hair-dryers", group: "Hair Dryers" },
  { handle: "building-blocks-construction", group: "Toys / Building" },
  { handle: "educational-toys", group: "Educational Toys" },
  { handle: "cameras", group: "Cameras" },
  { handle: "handbags", group: "Handbags" },
  { handle: "home-fragrance-candles", group: "Home Fragrance" },
  { handle: "football", group: "Football" },
];
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function getJson(url, tries = 6) {
  let last;
  for (let i = 1; i <= tries; i += 1) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      last = err;
      await sleep(3000 * i);
    }
  }
  throw last;
}
const strip = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const all = [];
const seen = new Set();
for (const cat of CATS) {
  let items = [];
  try {
    const data = await getJson(`https://hicart.com/collections/${cat.handle}/products.json?limit=40`);
    items = data.products || [];
  } catch (err) {
    console.log("Failed", cat.group, String(err));
    continue;
  }
  let kept = 0;
  for (const p of items) {
    if (seen.has(p.id)) continue;
    const img = p.images?.[0]?.src;
    if (!img) continue;
    const v = p.variants?.[0] || {};
    if (v.available === false) continue;
    seen.add(p.id);
    kept += 1;
    all.push({
      id: p.id,
      handle: p.handle,
      title: p.title,
      vendor: p.vendor,
      product_type: p.product_type,
      group: cat.group,
      collection: cat.handle,
      price: v.price,
      compare_at: v.compare_at_price,
      sku: v.sku,
      tags: p.tags,
      description: strip(p.body_html),
      descLen: strip(p.body_html).length,
      image: img,
      gallery: (p.images || []).length,
      allImages: (p.images || []).map((i) => i.src),
      variants: (p.variants || []).map((v) => ({ title: v.title, sku: v.sku, price: v.price, available: v.available })),
      options: p.options,
      url: `https://hicart.com/products/${p.handle}`,
    });
  }
  console.log(`${cat.group}: fetched ${items.length}, kept ${kept}`);
  await sleep(2500);
}
writeFileSync("capture/files/hicart/candidates.json", JSON.stringify(all, null, 2));
for (const cat of CATS) {
  console.log(`\n--- ${cat.group} ---`);
  for (const p of all.filter((x) => x.group === cat.group).slice(0, 10)) {
    console.log(`  [${p.id}] ${p.sku} | ${p.price} | "${p.title}" | vendor=${p.vendor} | type=${p.product_type} | gal=${p.gallery} | descLen=${p.descLen}`);
  }
}

