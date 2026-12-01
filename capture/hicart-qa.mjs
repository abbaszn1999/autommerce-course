// QA: opens each hicart demo HTML (optionally copied to another folder), checks every <img> loaded, no external requests, and screenshots.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";

const SRC = process.env.SRC || "out/hicart-demo";
const TMP = join(tmpdir(), "hicart-demo-qa");
mkdirSync(TMP, { recursive: true });
mkdirSync("out/qa", { recursive: true });
const files = readdirSync(SRC).filter((f) => f.endsWith(".html"));
for (const f of files) copyFileSync(join(SRC, f), join(TMP, f));

const browser = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
let bad = 0;
for (const f of files) {
  const n = f.match(/demo-(\d+)/)[1];
  const page = await ctx.newPage();
  const external = [];
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith("file:") && !u.startsWith("data:")) external.push(u);
  });
  await page.goto(`file:///${resolve(TMP, f).replace(/\\/g, "/")}`, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const check = async (label) => {
    const imgs = await page.evaluate(() => [...document.querySelectorAll("img")].map((i) => ({ w: i.naturalWidth, src: i.src.slice(0, 40), vis: i.offsetParent !== null })));
    const broken = imgs.filter((i) => i.w === 0);
    if (broken.length) bad += broken.length;
    console.log(`${f} [${label}]: ${imgs.length} imgs, broken=${broken.length}, external=${external.length}`);
  };
  await check("after");
  await page.screenshot({ path: `out/qa/hicart-demo-${n}-after-top.png` });
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `out/qa/hicart-demo-${n}-after-showcase.png` });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click("#btn-before");
  await page.waitForTimeout(500);
  await check("before");
  await page.screenshot({ path: `out/qa/hicart-demo-${n}-before.png` });
  if (external.length) console.log("  EXTERNAL:", [...new Set(external)].slice(0, 5));
  await page.close();
}
await browser.close();
console.log(bad ? `BROKEN IMAGES: ${bad}` : "ALL IMAGES OK");
