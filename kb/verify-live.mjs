// Crawl every public help-center collection, dump each live article, and flag stale wording.
// Usage: node kb/verify-live.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = "https://autommerce.featurebase.app";
const COLLECTIONS = {
  "Getting started": "9461679",
  Billing: "7149295",
  "Products & categories": "3401601",
  "Catalog Intelligence": "2299332",
  "Visual Intelligence": "9158921",
  "Store Assistant": "2109582",
  "Website Restructure": "6403842",
  "Growth Engine": "5504373",
  "Team & workspace": "1146408",
  "Use cases": "9205407",
};

const STALE = [
  /\$10\s*\/\s*1,000/,
  /\$0\.01 per (row|keyword)/,
  /\$800/,
  /\$0\.30/,
  /\bFunctions\b/,
  /\bAI mode\b/,
  /\bPremium\b/,
  /\bStandard\b/,
  /Under AI\b/,
  /image pass/,
  /\[Screenshot\]/,
  /TODO|TBD|lorem/i,
];

const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

function bodyOf(html) {
  const start = html.indexOf('id="hc-body"');
  if (start < 0) return null;
  const open = html.indexOf(">", start) + 1;
  let end = html.length;
  for (const m of ['<div class="mt-', "Did this answer your question", "</article>"]) {
    const i = html.indexOf(m, open);
    if (i > 0 && i < end) end = i;
  }
  return html.slice(open, end);
}

const text = (h) => decode(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

mkdirSync("kb/verify", { recursive: true });
const rows = [];
const linkTargets = new Set();
const known = new Set();

for (const [name, id] of Object.entries(COLLECTIONS)) {
  const res = await fetch(`${BASE}/en/help/collections/${id}`);
  const html = await res.text();
  const slugs = [...new Set([...html.matchAll(/\/en\/help\/articles\/(\d{7}-[a-z0-9-]+)/g)].map((m) => m[1]))];
  for (const slug of slugs) {
    const aid = slug.slice(0, 7);
    if (known.has(aid)) continue;
    known.add(aid);
    const page = await (await fetch(`${BASE}/en/help/articles/${slug}`)).text();
    const body = bodyOf(page);
    if (!body) {
      rows.push({ collection: name, id: aid, slug, error: "no body" });
      continue;
    }
    const plain = text(body);
    const imgs = [...body.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => decode(m[1]));
    const videos = (body.match(/<iframe[^>]*youtube/g) ?? []).length + (body.match(/<video/g) ?? []).length;
    const external = imgs.filter((u) => !u.includes("featurebase-attachments.com"));
    for (const m of body.matchAll(/href="\/en\/help\/articles\/(\d{7})[^"]*"/g)) linkTargets.add(`${aid}->${m[1]}`);
    const stale = STALE.flatMap((re) => {
      const m = plain.match(new RegExp(`.{0,60}${re.source}.{0,60}`, re.flags));
      return m ? [m[0].trim()] : [];
    });
    writeFileSync(`kb/verify/${aid}.txt`, plain);
    rows.push({ collection: name, id: aid, slug, imgs: imgs.length, external: external.length, videos, stale });
  }
}

const brokenLinks = [...linkTargets].filter((l) => !known.has(l.split("->")[1]));
writeFileSync("kb/verify/report.json", JSON.stringify({ rows, brokenLinks }, null, 2));

let totalVideos = 0;
for (const r of rows) {
  totalVideos += r.videos ?? 0;
  const flag = r.error ? `ERROR ${r.error}` : r.stale.length ? `STALE: ${r.stale.join(" | ")}` : "";
  console.log(`${r.collection}\t${r.id}\timg ${r.imgs ?? "-"}${r.external ? ` (ext ${r.external})` : ""}\tvid ${r.videos ?? "-"}\t${r.slug}\t${flag}`);
}
console.log(`\narticles ${rows.length} · videos ${totalVideos} · links to unknown articles: ${brokenLinks.join(", ") || "none"}`);
