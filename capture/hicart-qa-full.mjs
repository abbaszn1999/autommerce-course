import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
const TMP = join(tmpdir(), "hicart-demo-qa");
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
for (const f of readdirSync(TMP).filter((x) => x.endsWith(".html") && /demo-0[25]/.test(x))) {
  const n = f.match(/demo-(\d+)/)[1];
  await page.goto(`file:///${resolve(TMP, f).replace(/\\/g, "/")}`, { waitUntil: "load" });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `out/qa/hicart-demo-${n}-full.png`, fullPage: true });
  await page.getByRole("button", { name: "Specifications" }).click();
  await page.waitForTimeout(300);
  await page.locator(".hc-tabs").screenshot({ path: `out/qa/hicart-demo-${n}-specs.png` });
  await page.getByRole("button", { name: /Buyer FAQs/ }).click();
  await page.waitForTimeout(300);
  await page.locator(".hc-tabs").screenshot({ path: `out/qa/hicart-demo-${n}-faq.png` });
}
await browser.close();
