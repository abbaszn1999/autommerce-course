import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const picked = JSON.parse(readFileSync("capture/files/pearl/picked.json", "utf8"));
const rowsToShoot = (process.env.ROWS || "1,3,15").split(",").map(Number);
const browser = await chromium.launch({ channel: "msedge", headless: false, args: ["--disable-blink-features=AutomationControlled"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
try {
  for (const n of rowsToShoot) {
    const p = picked[n - 1];
    await page.goto(p.url, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForTimeout(16000);
    await page.screenshot({ path: `out/qa/pearl-live-before-${n}.png` });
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
          price: pick(q(".price, .woocommerce-Price-amount")),
          btn: pick(q("button.single_add_to_cart_button, .single_add_to_cart_button")),
          header: pick(q("header")),
          nav: [...document.querySelectorAll("header nav a, #site-navigation a, .main-navigation a")].slice(0, 20).map((a) => a.textContent.trim()).filter(Boolean),
          logo: q("header img")?.src || q(".custom-logo, .site-logo img")?.src || "",
          topbar: q(".top-bar, .topbar, .header-top, [class*=announcement]")?.innerText.trim().slice(0, 200) || "",
          breadcrumb: q(".woocommerce-breadcrumb")?.textContent.trim() || "",
          tabs: [...document.querySelectorAll(".woocommerce-tabs ul.tabs li")].map((l) => l.textContent.trim()),
          meta: q(".product_meta")?.innerText.trim() || "",
          footerText: q("footer")?.innerText.trim().slice(0, 300) || "",
        };
      });
      writeFileSync("capture/files/pearl/live-page-info.json", JSON.stringify(info, null, 2));
      console.log(JSON.stringify(info, null, 2));
    }
  }
} finally {
  await browser.close();
}

