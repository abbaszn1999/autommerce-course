import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { AUTH, BASE_URL, SLUG, VIEWPORT } from "./lib.mjs";

const statePath = join(AUTH, "state.json");
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({
  storageState: existsSync(statePath) ? statePath : undefined,
  viewport: VIEWPORT,
});
const page = await context.newPage();

try {
  await page.goto(`${BASE_URL}/w/${SLUG}/catalog-intelligence`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.waitForTimeout(3000);
  console.log("Initial URL:", page.url());

  if (page.url().includes("/login")) {
    console.log("Session expired; logging in via env credentials...");
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passInput = page.locator('input[type="password"], input[name="password"]').first();
    await emailInput.fill(process.env.DEMO_USER || "");
    await passInput.fill(process.env.DEMO_PASS || "");
    await page.locator('button[type="submit"]').first().click();
    await page.waitForURL((u) => !u.pathname.includes("/login"), { timeout: 60_000 });
    await page.goto(`${BASE_URL}/w/${SLUG}/catalog-intelligence`, { waitUntil: "domcontentloaded", timeout: 90_000 });
    await page.waitForTimeout(3000);
    await context.storageState({ path: statePath });
    console.log("Saved fresh storageState to", statePath);
  }

  const headerText = await page.locator("header, nav, aside").first().innerText().catch(() => "");
  const creditsLink = await page.locator('a[href$="/usage"]').first().innerText().catch(() => "(no usage link)");
  const tokenRes = await page.evaluate(async () => {
    const r = await fetch("/api/featurebase/token");
    const j = await r.json().catch(() => ({}));
    return { status: r.status, hasToken: Boolean(j.token) };
  });
  console.log("Authenticated URL:", page.url());
  console.log("Credits chip:", creditsLink.replace(/\s+/g, " ").trim());
  console.log("Featurebase token endpoint:", JSON.stringify(tokenRes));
} finally {
  await browser.close();
}
