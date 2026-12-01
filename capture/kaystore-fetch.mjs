// Fetches all categories and products from La Maison and Christmas on kaystore.com
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("capture/files/kaystore", { recursive: true });
const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

async function getJson(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

const allCats = [];
for (let page = 1; page <= 10; page += 1) {
  const batch = await getJson(`https://kaystore.com/wp-json/wc/store/v1/products/categories?per_page=100&page=${page}`);
  allCats.push(...batch);
  if (batch.length < 100) break;
}
writeFileSync("capture/files/kaystore/categories.json", JSON.stringify(allCats, null, 2));
console.log("Total categories:", allCats.length);

const byId = new Map(allCats.map((c) => [c.id, c]));
function isUnder(cat, rootSlug) {
  let cur = cat;
  const seen = new Set();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    if (cur.slug === rootSlug) return true;
    cur = byId.get(cur.parent);
  }
  return false;
}

console.log("\n=== LA MAISON SUBCATEGORIES ===");
for (const c of allCats.filter((c) => isUnder(c, "la-maison") || /linen|pillow|sheet|bed|cushion|duvet|blanket|throw|towel|maison/i.test(c.slug + " " + c.name))) {
  console.log(`  [${c.id}] ${c.slug} | "${c.name}" | count=${c.count} | parent=${c.parent}`);
}

console.log("\n=== CHRISTMAS SUBCATEGORIES ===");
for (const c of allCats.filter((c) => isUnder(c, "christmas") || /christmas|xmas|noel|festive/i.test(c.slug + " " + c.name))) {
  console.log(`  [${c.id}] ${c.slug} | "${c.name}" | count=${c.count} | parent=${c.parent}`);
}
