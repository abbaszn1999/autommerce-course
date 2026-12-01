// Makes each out/sportsexperts-demo/*.html fully self-contained (single file, images embedded as data: URIs)
// so it can be emailed. Images are resized (max 1100px) and re-encoded as JPEG to keep the files small.
// Output: out/sportsexperts-demo-email/<same name>.html
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const SRC = "out/sportsexperts-demo";
const DST = "out/sportsexperts-demo-email";
const MAX = Number(process.env.MAX || 1100);
const QUALITY = Number(process.env.QUALITY || 0.82);
mkdirSync(DST, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
await page.goto("about:blank");

const cache = new Map();
async function toDataUri(rel) {
  if (cache.has(rel)) return cache.get(rel);
  const buf = readFileSync(join(SRC, rel));
  const ext = extname(rel).toLowerCase().replace(".", "") || "jpeg";
  const mime = ext === "jpg" ? "jpeg" : ext;
  const b64 = buf.toString("base64");
  const out = await page.evaluate(
    async ({ b64, mime, max, q, small }) => {
      const img = new Image();
      await new Promise((ok, bad) => {
        img.onload = ok;
        img.onerror = bad;
        img.src = `data:image/${mime};base64,${b64}`;
      });
      // Keep tiny images (logo) untouched so transparency survives.
      if (small) return `data:image/${mime};base64,${b64}`;
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", q);
    },
    { b64, mime, max: MAX, q: QUALITY, small: buf.length < 120_000 }
  );
  cache.set(rel, out);
  return out;
}

try {
  for (const f of readdirSync(SRC).filter((n) => n.endsWith(".html"))) {
    let html = readFileSync(join(SRC, f), "utf8");
    const refs = [...new Set([...html.matchAll(/assets\/[A-Za-z0-9]+\.(?:png|jpe?g|webp|gif)/g)].map((m) => m[0]))];
    for (const rel of refs) html = html.replaceAll(rel, await toDataUri(rel));
    writeFileSync(join(DST, f), html, "utf8");
    console.log(f, "->", (statSync(join(DST, f)).size / 1048576).toFixed(2), "MB", `(${refs.length} images)`);
  }
} finally {
  await browser.close();
}
