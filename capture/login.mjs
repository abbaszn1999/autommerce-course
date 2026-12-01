// Opens a visible browser on the live app's login page. The user signs in by
// hand; once the app lands inside a workspace (/w/<slug>), the browser session
// (cookies + local storage) is saved for the headless capture scripts.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE_URL = "https://data-enrichment-ai.onrender.com";
const here = dirname(fileURLToPath(import.meta.url));
const authDir = join(here, ".auth");
mkdirSync(authDir, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", headless: false, args: ["--start-maximized"] });
const context = await browser.newContext({ viewport: null });
const page = await context.newPage();
await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
console.log("LOGIN_WINDOW_OPEN: sign in inside the Edge window that just opened.");

await page.waitForURL(/\/w\/[^/?#]+/, { timeout: 15 * 60_000 });
await page.waitForLoadState("networkidle").catch(() => undefined);
const slug = new URL(page.url()).pathname.split("/")[2];
await context.storageState({ path: join(authDir, "state.json") });
writeFileSync(join(authDir, "workspace.json"), JSON.stringify({ baseUrl: BASE_URL, slug }, null, 2));
console.log(`SESSION_SAVED workspace=${slug}`);
await browser.close();
