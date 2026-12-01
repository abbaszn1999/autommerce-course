// Stage P1 (OS promo): read-only screenshots of the screens the lessons never covered:
// workspace home, Store Assistant, Website Restructure, Analytics, Products, Categories.
// Nothing is clicked that writes to the store; existing conversations/projects are only opened.
import { goto, openSession, recorder, settle } from "./lib.mjs";

const rec = recorder("p1-os");
const { browser, page } = await openSession();
const text = async (n = 1400) => (await page.locator("main").first().innerText().catch(() => "")).replace(/\n{2,}/g, "\n").slice(0, n);

try {
  await goto(page, "");
  await settle(page, 3000);
  await rec.shot(page, "home");
  console.log("HOME\n" + (await text()));
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(1200);
  await rec.shot(page, "home-tools");
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1200);
  await rec.shot(page, "home-tools-2");

  await goto(page, "/store-assistant");
  await settle(page, 4000);
  await rec.shot(page, "assistant");
  console.log("ASSISTANT\n" + (await text(2000)));
  const convo = page.locator("aside a, aside button, nav a").filter({ hasText: /.{12,}/ });
  console.log("assistant list", JSON.stringify(await convo.evaluateAll((els) => els.slice(0, 20).map((e) => e.textContent.trim().slice(0, 70)))));

  await goto(page, "/website-restructure");
  await settle(page, 5000);
  await rec.shot(page, "restructure");
  console.log("RESTRUCTURE\n" + (await text(2000)));

  await goto(page, "/analytics/overview");
  await settle(page, 6000);
  await rec.shot(page, "analytics");
  console.log("ANALYTICS\n" + (await text(900)));

  await goto(page, "/analytics/low-hanging-fruits");
  await settle(page, 6000);
  await rec.shot(page, "analytics-fruits");

  await goto(page, "/products");
  await settle(page, 4000);
  await rec.shot(page, "products");

  await goto(page, "/categories");
  await settle(page, 4000);
  await rec.shot(page, "categories");

  await goto(page, "/catalog-intelligence");
  await settle(page, 3000);
  await rec.shot(page, "catalog-intelligence");

  await goto(page, "/market-research");
  await settle(page, 4000);
  await rec.shot(page, "market-research");
  console.log("STAGE_P1_DONE");
} finally {
  await browser.close();
}
