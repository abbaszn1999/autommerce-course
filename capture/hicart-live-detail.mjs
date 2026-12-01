// Dumps what the live hicart.com product pages actually show (description + specifications accordions, warranty, badges)
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const picked = JSON.parse(readFileSync("capture/files/hicart/picked.json", "utf8"));
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const out = [];
try {
  for (const [i, p] of picked.entries()) {
    await page.goto(p.url, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForTimeout(5000);
    const info = await page.evaluate(() => {
      const main = document.querySelector("main") || document.body;
      const txt = (el) => (el?.innerText || "").replace(/\n{2,}/g, "\n").trim();
      const buttons = [...main.querySelectorAll("summary, button, [role=button], .collapsible-trigger, h2, h3")].map((b) => b.textContent.trim()).filter((t) => t && t.length < 60);
      const block = main.querySelector("product-info, .product, .product__info-container, [class*=product-info]");
      return {
        h1: main.querySelector("h1")?.innerText,
        infoText: txt(block).slice(0, 3500),
        buttons: [...new Set(buttons)].slice(0, 40),
        badge: [...main.querySelectorAll("[class*=badge]")].map((b) => b.textContent.trim()).filter(Boolean).slice(0, 5),
      };
    });
    out.push({ n: i + 1, url: p.url, ...info });
    console.log(`#${i + 1}`, JSON.stringify(info, null, 1).slice(0, 2200));
  }
  writeFileSync("capture/files/hicart/live-detail.json", JSON.stringify(out, null, 2));
} finally {
  await browser.close();
}
