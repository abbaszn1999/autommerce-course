// Visual check of the Source URLs "Where to search" settings on a LOCAL dev preview page
// (http://localhost:3111/dev-preview). Signs in with credentials passed in the environment.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.CHECK_BASE || "http://localhost:3111";
const OUT = join(here, "out", "source-site-ui");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({ viewport: { width: 700, height: 760 }, deviceScaleFactor: 2, colorScheme: "light" });
const page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR", String(e).slice(0, 200)));

await page.goto(`${BASE}/dev-preview`, { waitUntil: "domcontentloaded", timeout: 180_000 });
await page.waitForTimeout(4000);
if (page.url().includes("/login")) {
  await page.locator('input[type="email"], input[name="email"]').first().fill(process.env.DEMO_USER || "");
  await page.locator('input[type="password"], input[name="password"]').first().fill(process.env.DEMO_PASS || "");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 120_000 });
  await page.goto(`${BASE}/dev-preview`, { waitUntil: "domcontentloaded", timeout: 180_000 });
}
const website = page.getByPlaceholder("e.g. mamasandpapas.com");
await website.waitFor({ timeout: 120_000 });
await page.waitForTimeout(4000);
const market = page.getByLabel("Market / country");
const panel = page.locator("#panel");
const shot = (name) => panel.screenshot({ path: join(OUT, `${name}.png`) });
const state = async () => (await page.locator("#state").innerText()).trim();

await shot("1-empty");
console.log("start:", await state());

await website.fill("https://www.MamasAndPapas.com/products/check-jacket?x=1");
await page.mouse.click(650, 700);
await page.waitForTimeout(400);
console.log("link pasted ->", JSON.stringify(await website.inputValue()), await state());
await shot("2-website-set");

await website.fill("mamasandpapas.co.uk");
await website.press("Enter");
await page.waitForTimeout(400);
console.log("auto option:", await market.locator("option").first().innerText(), await state());
await shot("3-auto-uk");

await market.selectOption("ae");
await page.waitForTimeout(300);
console.log("country picked:", await state());
await shot("4-country-picked");

await market.selectOption("none");
await page.waitForTimeout(300);
console.log("any country:", await state());
await shot("5-any");

await website.fill("not a website");
await page.mouse.click(650, 700);
await page.waitForTimeout(300);
console.log("invalid -> field kept:", JSON.stringify(await website.inputValue()), await state());
await shot("6-invalid");

await website.press("Escape");
await website.fill("");
await page.mouse.click(650, 700);
await market.selectOption("auto");
await page.waitForTimeout(300);
console.log("cleared:", await state());
await shot("7-cleared");

await browser.close();
console.log("DONE");


