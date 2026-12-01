// Find the official page of the one product whose Source Finder result was a retailer page (262BACH38.10621).
import { chromium } from "playwright";
const ref = "262BACH38.10621";
const browser = await chromium.launch({ channel: "msedge", headless: true, args: ["--disable-blink-features=AutomationControlled"] });
const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
const page = await ctx.newPage();
const tries = [
  `https://www.bimbaylola.com/us_en/search?q=${ref}`,
  `https://www.bimbaylola.com/us_en/animal-print-shawl-${ref}.html`,
  `https://www.bimbaylola.com/pr_en/animal-print-shawl-${ref}.html`,
  `https://www.bimbaylola.com/ww_en/search?q=${ref}`,
];
for (const url of tries) {
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(4000);
    const info = await page.evaluate((ref) => {
      const links = [...document.querySelectorAll("a[href]")].map((a) => a.href).filter((h) => h.includes(ref));
      const imgs = [...document.querySelectorAll("img")].map((i) => i.currentSrc || i.src).filter((s) => s.includes(ref.replace(".", "_")));
      return { title: document.title, url: location.href, links: [...new Set(links)].slice(0, 5), imgs: [...new Set(imgs)].slice(0, 8) };
    }, ref);
    console.log(JSON.stringify(info));
  } catch (e) {
    console.log("ERR", url, e.message.split("\n")[0]);
  }
}
await browser.close();
