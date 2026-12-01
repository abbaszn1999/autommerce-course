// Screenshots the live hicart.com product pages (the "before") and extracts theme styles.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const picked = JSON.parse(readFileSync("capture/files/hicart/picked.json", "utf8"));
const rowsToShoot = (process.env.ROWS || "1,2,3,4,5").split(",").map(Number);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
try {
  for (const n of rowsToShoot) {
    const p = picked[n - 1];
    await page.goto(p.url, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: `out/qa/hicart-live-before-${n}.png` });
    if (n === rowsToShoot[0]) {
      const info = await page.evaluate(() => {
        const cs = (el) => (el ? getComputedStyle(el) : null);
        const q = (s) => document.querySelector(s);
        const pick = (el) => {
          const c = cs(el);
          return c ? { font: c.fontFamily, size: c.fontSize, weight: c.fontWeight, color: c.color, bg: c.backgroundColor, ls: c.letterSpacing, tt: c.textTransform, radius: c.borderRadius } : null;
        };
        return {
          title: document.title,
          body: pick(document.body),
          h1: pick(q("h1")),
          price: pick(q(".price, .price-item")),
          btn: pick(q("button[name=add], .product-form__submit, form[action*='/cart/add'] button[type=submit]")),
          header: pick(q("header")),
          announcement: pick(q(".announcement-bar, [class*=announcement]")),
          announcementText: q(".announcement-bar, [class*=announcement]")?.innerText.trim().slice(0, 200) || "",
          nav: [...document.querySelectorAll("header nav a, header a")].slice(0, 30).map((a) => a.textContent.trim()).filter(Boolean),
          logo: q("header img")?.src || "",
          breadcrumb: q("[class*=breadcrumb]")?.textContent.trim() || "",
          accordions: [...document.querySelectorAll("summary, .accordion__title, [class*=tab] button")].slice(0, 10).map((l) => l.textContent.trim()),
          footerText: q("footer")?.innerText.trim().slice(0, 300) || "",
        };
      });
      writeFileSync("capture/files/hicart/live-page-info.json", JSON.stringify(info, null, 2));
      console.log(JSON.stringify(info, null, 2));
    }
  }
} finally {
  await browser.close();
}
