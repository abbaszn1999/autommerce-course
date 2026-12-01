// Live check of the Source URLs "Where to search" card inside the real Catalog Intelligence project:
// the fields exist, a value persists after a reload, and the demo project is restored afterwards.
// Signs in with credentials passed in the environment (never written to disk).
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const BASE = "https://data-enrichment-ai.onrender.com";
const URL_PATH = "/w/abc/catalog-intelligence/1161872c-8cdf-46ea-8015-c95f4bb8fc68";
const OUT = join(here, "out", "source-site-live");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5, colorScheme: "light" });
const page = await context.newPage();

async function signIn() {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForTimeout(2500);
  await page.locator('input[type="email"], input[name="email"]').first().fill(process.env.DEMO_USER || "");
  await page.locator('input[type="password"], input[name="password"]').first().fill(process.env.DEMO_PASS || "");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 120_000 });
}

async function openCard() {
  await page.goto(`${BASE}${URL_PATH}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  const tool = page.getByRole("button", { name: "Source / Image Finder", exact: true });
  await tool.waitFor({ timeout: 120_000 });
  if ((await tool.getAttribute("aria-pressed")) !== "true") await tool.click();
  await page.waitForTimeout(1500);
  const card = page.locator("div.rounded-md").filter({ has: page.getByText("Source URLs", { exact: true }) }).first();
  const open = card.getByRole("button", { name: "Open settings" });
  if (await open.count()) await open.click();
  await page.waitForTimeout(800);
  return card;
}

await signIn();
let card = await openCard();
const website = page.getByPlaceholder("e.g. mamasandpapas.com");
const found = await website.waitFor({ timeout: 20_000 }).then(() => true).catch(() => false);
if (!found) {
  console.log("NOT_DEPLOYED_YET");
  await browser.close();
  process.exit(2);
}
await page.waitForTimeout(2500);
await card.scrollIntoViewIfNeeded();
await card.screenshot({ path: join(OUT, "1-card.png") });

const market = page.getByLabel("Market / country");
await website.fill("https://www.mamasandpapas.co.uk/products/x");
await website.press("Enter");
await page.waitForTimeout(500);
await market.selectOption("gb");
await page.waitForTimeout(2500); // autosave
console.log("set:", await website.inputValue(), await market.inputValue());
await card.screenshot({ path: join(OUT, "2-set.png") });

// Persisted after a full reload?
card = await openCard();
console.log("after reload:", await page.getByPlaceholder("e.g. mamasandpapas.com").inputValue(), await page.getByLabel("Market / country").inputValue());
await card.screenshot({ path: join(OUT, "3-after-reload.png") });

// Restore the demo project.
await page.getByPlaceholder("e.g. mamasandpapas.com").fill("");
await page.getByPlaceholder("e.g. mamasandpapas.com").press("Enter");
await page.getByLabel("Market / country").selectOption("auto");
await page.waitForTimeout(2500);
card = await openCard();
console.log("restored:", JSON.stringify(await page.getByPlaceholder("e.g. mamasandpapas.com").inputValue()), await page.getByLabel("Market / country").inputValue());
await browser.close();
console.log("DONE");
