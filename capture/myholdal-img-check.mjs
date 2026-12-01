// Checks every Image URL found for the MYHOLDAL pilot: does it return a real image (with and without a referer)?
import { readFileSync, writeFileSync } from "node:fs";
const p = JSON.parse(readFileSync("capture/files/myholdal-ci-result.json", "utf8"));
const seen = new Set();
const out = [];
async function probe(url, referer) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36", ...(referer ? { referer } : {}), accept: "image/avif,image/webp,image/*,*/*" },
      signal: AbortSignal.timeout(20000),
    });
    const buf = Buffer.from(await res.arrayBuffer());
    return `${res.status} ${res.headers.get("content-type")?.split(";")[0]} ${buf.length}b`;
  } catch (e) {
    return "ERR " + (e.cause?.code || e.message);
  }
}
for (const r of p.rows) {
  const h = r.originalData.Handle;
  if (seen.has(h)) continue;
  seen.add(h);
  const imgs = r.enrichedData?.imageUrls || [];
  for (const i of imgs) {
    const a = await probe(i.imageUrl);
    const host = new URL(i.imageUrl).host;
    out.push({ ref: r.originalData.REFERENCIAS, url: i.imageUrl, page: i.pageUrl, plain: a });
    console.log(r.originalData.REFERENCIAS, host, "|", a, "|", i.imageUrl.slice(-60));
  }
}
writeFileSync("capture/files/myholdal-img-check.json", JSON.stringify(out, null, 1));
