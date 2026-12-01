// For products where the Image Finder agent returned nothing: open the exact official product page(s) found by Source Finder
// (bimbaylola.com) in a real browser and read the product gallery (JSON-LD, og:image, gallery <img>/<source>).
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const refs = (process.env.REFS || "").split(",").filter(Boolean);
const p = JSON.parse(readFileSync("capture/files/myholdal-ci-result.json", "utf8"));
const byRef = new Map();
for (const r of p.rows) if (!byRef.has(r.originalData.REFERENCIAS)) byRef.set(r.originalData.REFERENCIAS, r);

const browser = await chromium.launch({ channel: "msedge", headless: process.env.HEADED ? false : true, args: ["--disable-blink-features=AutomationControlled"] });
const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, locale: "en-US" });
const results = {};
for (const ref of refs.length ? refs : [...byRef.keys()]) {
  const row = byRef.get(ref);
  if (!row) continue;
  const urls = [...(row.enrichedData?.sourceUrls || []).map((s) => s.uri), ...(row.enrichedData?.lensFounds || []).filter((l) => /bimbaylola/.test(l.uri) && l.uri.includes(ref)).map((l) => l.uri)];
  const uniq = [...new Set(urls)].filter((u) => /bimbaylola\.(com|mx|sg)/.test(u)).slice(0, 3);
  const found = [];
  for (const url of uniq) {
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(4500);
      const data = await page.evaluate((ref) => {
        const out = new Set();
        const add = (u) => {
          if (!u) return;
          try {
            out.add(new URL(u, location.href).href);
          } catch {}
        };
        document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
          try {
            const j = JSON.parse(s.textContent);
            const arr = Array.isArray(j) ? j : [j];
            for (const o of arr) {
              const im = o.image || (o["@graph"] || []).map((g) => g.image).flat();
              [].concat(im || []).forEach((x) => add(typeof x === "string" ? x : x?.url));
            }
          } catch {}
        });
        document.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]').forEach((m) => add(m.content));
        document.querySelectorAll("img, source").forEach((el) => {
          const srcs = [el.currentSrc, el.src, el.getAttribute("data-src"), ...(el.srcset || "").split(",").map((s) => s.trim().split(" ")[0])];
          srcs.forEach(add);
        });
        const title = document.title;
        return { title, imgs: [...out].filter((u) => /\.(jpe?g|png|webp|avif)(\?|$)/i.test(u) || /dw\/image|cloudinary|scene7|media\//i.test(u)) };
      }, ref);
      const refKey = ref.replace(".", "");
      const mine = data.imgs.filter((u) => u.toLowerCase().includes(ref.toLowerCase().replace(".", "")) || u.toLowerCase().includes(ref.toLowerCase()) || /\/(\d{4,}|[A-Z0-9_]+)\//.test(u));
      found.push({ url, title: data.title, total: data.imgs.length, imgs: data.imgs.slice(0, 40) });
      console.log(ref, "|", url.slice(0, 90), "| title:", data.title.slice(0, 50), "| imgs:", data.imgs.length);
    } catch (e) {
      console.log(ref, "ERR", url.slice(0, 80), e.message.split("\n")[0]);
    } finally {
      await page.close();
    }
  }
  results[ref] = found;
}
writeFileSync("capture/files/myholdal-official-imgs.json", JSON.stringify(results, null, 1));
await browser.close();
