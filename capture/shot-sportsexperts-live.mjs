import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const picked = JSON.parse(readFileSync("capture/files/sportsexperts/picked.json", "utf8"));
const rowsToShoot = (process.env.ROWS || "3,2,5").split(",").map(Number);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
try {
  for (const n of rowsToShoot) {
    const p = picked[n - 1];
    await page.goto(p.url, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: `out/qa/sportsexperts-live-before-${n}.png` });
    if (n === rowsToShoot[0]) {
      const info = await page.evaluate(() => {
        const cs = (el) => (el ? getComputedStyle(el) : null);
        const q = (s) => document.querySelector(s);
        const pick = (el) => {
          const c = cs(el);
          return c ? { font: c.fontFamily, size: c.fontSize, weight: c.fontWeight, color: c.color, bg: c.backgroundColor, ls: c.letterSpacing, tt: c.textTransform, radius: c.borderRadius } : null;
        };
        const btns = [...document.querySelectorAll("button, .button")].filter((b) => /add to cart|buy|cart/i.test(b.textContent)).slice(0, 3);
        return {
          title: document.title,
          body: pick(document.body),
          h1: pick(q("h1")),
          price: pick(q(".price, [class*=price]")),
          btn: btns.map((b) => ({ text: b.textContent.trim().slice(0, 40), ...pick(b) })),
          header: pick(q("header")),
          nav: [...document.querySelectorAll("header nav a, header a")].slice(0, 20).map((a) => a.textContent.trim()).filter(Boolean),
          logo: q("header img")?.src || "",
          announce: q("[class*=announcement]")?.innerText.trim().slice(0, 200) || "",
          breadcrumb: q("[class*=breadcrumb]")?.textContent.trim() || "",
          descHtml: q("[class*=description], .product__description, .rte")?.innerText.trim().slice(0, 400) || "",
          thumbs: [...document.querySelectorAll("main img")].map((i) => i.currentSrc || i.src).slice(0, 8),
          sizes: [...document.querySelectorAll("fieldset label, [class*=variant] label")].slice(0, 12).map((l) => l.textContent.trim()),
          footerText: q("footer")?.innerText.trim().slice(0, 300) || "",
        };
      });
      writeFileSync("capture/files/sportsexperts/live-page-info.json", JSON.stringify(info, null, 2));
      console.log(JSON.stringify(info, null, 2));
    }
  }
} finally {
  await browser.close();
}
