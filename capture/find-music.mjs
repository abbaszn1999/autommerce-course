// Lists Mixkit tracks or sound effects (title | preview MP3) from category pages.
// Usage: node capture/find-music.mjs [url ...]   (defaults to the corporate/technology pages)
import { chromium } from "playwright";

const pages = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      "https://mixkit.co/free-stock-music/corporate-music/",
      "https://mixkit.co/free-stock-music/tag/technology/",
      "https://mixkit.co/free-stock-music/tag/technology/?page=2",
    ];
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
for (const url of pages) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(2500);
  const items = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("[data-audio-player-preview-url-value], [data-audio-src], audio source, audio")) {
      const src = el.getAttribute("data-audio-player-preview-url-value") || el.getAttribute("data-audio-src") || el.getAttribute("src");
      const card = el.closest("article, .item-grid-card, div[class*='item']");
      const title = card?.querySelector("h2, h3, .item-grid-card__title")?.textContent?.trim();
      const meta = card?.querySelector("[class*='duration'], time")?.textContent?.trim();
      if (src) out.push({ title, src, meta });
    }
    return out;
  });
  console.log(`== ${url} (${items.length})`);
  for (const item of items) console.log(`${item.title} | ${item.meta ?? ""} | ${item.src}`);
}
await browser.close();
