// Read-only capture of the quick tour (Dashboard → Products → Categories →
// Catalog Intelligence) from the live app with the saved session. Takes 2×
// screenshots so the video can zoom without blur, and records where each
// sidebar link sits so the animated cursor clicks the real spot.
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const { baseUrl, slug } = JSON.parse(readFileSync(join(here, ".auth", "workspace.json"), "utf8"));
const outDir = join(here, "..", "public", "captures", "ci-intro");
mkdirSync(outDir, { recursive: true });

const VIEWPORT = { width: 1600, height: 900 };
const SCREENS = [
  { id: "dashboard", path: "", nav: "Dashboard" },
  { id: "products", path: "/products", nav: "Products" },
  { id: "categories", path: "/categories", nav: "Categories" },
  { id: "catalog", path: "/catalog-intelligence", nav: "Catalog Intelligence" },
];

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({
  storageState: join(here, ".auth", "state.json"),
  viewport: VIEWPORT,
  deviceScaleFactor: 2,
  colorScheme: "light",
});
const page = await context.newPage();
const result = { viewport: VIEWPORT, dpr: 2, slug, screens: [] };

for (const screen of SCREENS) {
  const url = `${baseUrl}/w/${slug}${screen.path}`;
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.waitForLoadState("networkidle", { timeout: 45_000 }).catch(() => undefined);
  await page.addStyleTag({ content: "::-webkit-scrollbar{display:none!important} *{scrollbar-width:none!important; caret-color:transparent!important}" });
  await page.waitForTimeout(2500);
  if (page.url().includes("/login")) throw new Error("Session expired: run `node capture/login.mjs` again.");

  const nav = {};
  for (const other of SCREENS) {
    const link = page.getByRole("link", { name: other.nav, exact: true }).first();
    const box = await link.boundingBox().catch(() => null);
    if (box) nav[other.id] = box;
  }
  const file = `${screen.id}.png`;
  await page.screenshot({ path: join(outDir, file) });
  result.screens.push({ id: screen.id, file: `captures/ci-intro/${file}`, url: page.url(), nav });
  console.log(`captured ${screen.id} (${Object.keys(nav).length} nav links)`);
}

writeFileSync(join(outDir, "tour.json"), JSON.stringify(result, null, 2));
await browser.close();
console.log("TOUR_DONE");
