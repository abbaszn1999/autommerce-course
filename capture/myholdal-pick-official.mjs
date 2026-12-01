// From the scraped official pages, keep only the gallery images of THIS product (file name starts with the reference,
// dot -> underscore) at the largest size, one per image slot, ordered by slot.
import { readFileSync, writeFileSync } from "node:fs";

const raw = JSON.parse(readFileSync("capture/files/myholdal-official-imgs.json", "utf8"));
const picked = {};
const missing = [];
for (const [ref, pages] of Object.entries(raw)) {
  const key = ref.replace(".", "_");
  const slots = new Map(); // file base name -> {url, sw, page}
  for (const pg of pages) {
    for (const u of pg.imgs) {
      const m = u.match(/\/images\/\d+\/\d+\/[A-Z0-9]\/([^/?]+)\.(jpg|jpeg|png|webp)/i);
      if (!m) continue;
      const base = m[1];
      if (!base.toUpperCase().startsWith(key.toUpperCase() + "_")) continue;
      const sw = Number((u.match(/[?&]sw=(\d+)/) || [])[1] || 0);
      const cur = slots.get(base);
      if (!cur || sw > cur.sw) slots.set(base, { url: u, sw, page: pg.url });
    }
  }
  const list = [...slots.entries()]
    .map(([base, v]) => {
      const mm = base.match(/_([A-Z]+)_(\d+)$/);
      return { base, idx: mm ? Number(mm[2]) : 99, ...v };
    })
    .sort((a, b) => a.idx - b.idx)
    .map((x) => ({
      // normalise every image to the same large size the site itself uses for its main picture
      imageUrl: x.url.replace(/([?&])sw=\d+(&sh=\d+)?/, "$1sw=1200&sh=1800").replace(/\?sw=1200&sh=1800.*$/, "?sw=1200&sh=1800"),
      pageUrl: x.page,
      base: x.base,
    }));
  picked[ref] = list;
  if (!list.length) missing.push(ref);
}
writeFileSync("capture/files/myholdal-official-picked.json", JSON.stringify(picked, null, 1));
const counts = Object.values(picked).map((l) => l.length);
console.log("products", counts.length, "| with official images", counts.filter(Boolean).length, "| images per product", counts.join(","));
console.log("missing:", missing);
