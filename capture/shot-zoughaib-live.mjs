import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const picked = JSON.parse(readFileSync("capture/files/zoughaib/picked.json", "utf8"));
const rowsToShoot = (process.env.ROWS || "1,2").split(",").map(Number);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
try {
  for (const n of rowsToShoot) {
    const p = picked[n - 1];
    await page.goto(p.url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: `out/qa/zoughaib-live-before-${n}.png` });
    if (n === rowsToShoot[0]) {
      // Capture the page structure so the demo page can mimic the real storefront.
      const info = await page.evaluate(() => {
        const cs = (el) => (el ? getComputedStyle(el) : null);
        const q = (s) => document.querySelector(s);
        const pick = (el) => {
          const c = cs(el);
          return c ? { font: c.fontFamily, size: c.fontSize, weight: c.fontWeight, color: c.color, bg: c.backgroundColor, ls: c.letterSpacing, tt: c.textTransform } : null;
        };
        return {
          title: document.title,
          body: pick(document.body),
          h1: pick(q("h1")),
          price: pick(q(".price, .woocommerce-Price-amount")),
          btn: pick(q("button.single_add_to_cart_button, .single_add_to_cart_button")),
          header: pick(q("header")),
          nav: [...document.querySelectorAll("header nav a, .main-navigation a, #site-navigation a")].slice(0, 14).map((a) => a.textContent.trim()),
          logo: q("header img")?.src || q(".site-logo img, .custom-logo")?.src || "",
          breadcrumb: q(".woocommerce-breadcrumb")?.textContent.trim() || "",
          tabs: [...document.querySelectorAll(".woocommerce-tabs ul.tabs li")].map((l) => l.textContent.trim()),
          desc: q("#tab-description, .woocommerce-Tabs-panel--description")?.innerText.trim().slice(0, 400) || "",
          meta: q(".product_meta")?.innerText.trim() || "",
          thumbs: [...document.querySelectorAll(".woocommerce-product-gallery img")].map((i) => i.currentSrc || i.src).slice(0, 8),
          topbar: q(".top-bar, .topbar, .header-top")?.innerText.trim().slice(0, 200) || "",
        };
      });
      writeFileSync("capture/files/zoughaib/live-page-info.json", JSON.stringify(info, null, 2));
      console.log(JSON.stringify(info, null, 2));
    }
  }
} finally {
  await browser.close();
}
