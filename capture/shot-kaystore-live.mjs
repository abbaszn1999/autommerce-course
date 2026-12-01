import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
try {
  await page.goto("https://kaystore.com/product/parure-housse-de-couette-alpes-naturel-240x220/", {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "out/qa/kaystore-live-before-1.png" });

  await page.goto("https://kaystore.com/product/deluxe-rocky-mountain-spruce/", {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "out/qa/kaystore-live-before-9.png" });
} finally {
  await browser.close();
}
