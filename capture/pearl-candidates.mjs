// Fetches candidate products from many different categories on pearlbrandsonline.com (WooCommerce Store API)
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("capture/files/pearl", { recursive: true });
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };

const CATS = [
  { id: 3865, group: "Fragrance" },
  { id: 5434, group: "Makeup" },
  { id: 3252, group: "Skincare" },
  { id: 6024, group: "Bath & Body" },
  { id: 14046, group: "Haircare" },
  { id: 12546, group: "Women Bags" },
  { id: 217016, group: "Women Clothing" },
  { id: 216901, group: "Women Footwear" },
  { id: 216764, group: "Lingerie" },
  { id: 82802, group: "Necklaces" },
  { id: 82769, group: "Earrings" },
  { id: 82774, group: "Rings" },
  { id: 224673, group: "Men Jewelry" },
  { id: 4820, group: "Girl 4-16" },
  { id: 4781, group: "Boy 4-16" },
  { id: 3307, group: "Baby Boy" },
  { id: 3406, group: "Baby Girl" },
  { id: 216905, group: "Men Clothing" },
  { id: 216891, group: "Men Footwear" },
  { id: 3034, group: "Men Bags" },
  { id: 45742, group: "Home Diffuser" },
  { id: 46804, group: "Home Candle" },
];

async function getJson(url, tries = 4) {
  let last;
  for (let i = 1; i <= tries; i += 1) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      last = err;
      await new Promise((ok) => setTimeout(ok, 1500 * i));
    }
  }
  throw last;
}

const strip = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&#8211;/g, "-").replace(/&amp;/g, "&").replace(/&#8217;/g, "'").replace(/\s+/g, " ").trim();
const all = [];
const seen = new Set();
for (const cat of CATS) {
  let items = [];
  try {
    items = await getJson(`https://pearlbrandsonline.com/wp-json/wc/store/v1/products?category=${cat.id}&per_page=40&stock_status=instock&orderby=popularity`);
  } catch (err) {
    console.log("Failed", cat.group, String(err));
    continue;
  }
  let kept = 0;
  for (const p of items) {
    if (seen.has(p.id)) continue;
    const img = p.images?.[0]?.src;
    if (!img || /placeholder/i.test(img)) continue;
    seen.add(p.id);
    kept += 1;
    const minor = p.prices?.currency_minor_unit ?? 0;
    all.push({
      id: p.id,
      name: strip(p.name),
      sku: p.sku,
      permalink: p.permalink,
      group: cat.group,
      price: p.prices ? (Number(p.prices.price) / 10 ** minor).toFixed(2) : "",
      regular: p.prices ? (Number(p.prices.regular_price) / 10 ** minor).toFixed(2) : "",
      currency: p.prices?.currency_code,
      type: p.type,
      short_description: strip(p.short_description),
      description: strip(p.description).slice(0, 400),
      descLen: strip(p.description).length,
      categories: (p.categories || []).map((c) => strip(c.name)),
      brands: (p.brands || []).map((b) => b.name),
      attributes: (p.attributes || []).map((a) => `${a.name}: ${(a.terms || []).map((t) => t.name).join(", ")}`),
      image: img,
      gallery: (p.images || []).length,
    });
  }
  console.log(`${cat.group} (${cat.id}): fetched ${items.length}, kept ${kept}`);
}

writeFileSync("capture/files/pearl/candidates.json", JSON.stringify(all, null, 2));
for (const cat of CATS) {
  console.log(`\n--- ${cat.group} ---`);
  for (const p of all.filter((x) => x.group === cat.group).slice(0, 8)) {
    console.log(`  [${p.id}] ${p.sku} | ${p.currency} ${p.price} | "${p.name}" | brand=${p.brands.join("/")} | gal=${p.gallery} | descLen=${p.descLen}`);
  }
}
