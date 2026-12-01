// Runs Scraping Mode on rows 1-10 of the "kaystore" Products Gallery project (2d5bb622-e575-4add-86d4-82a86a67db08).
import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const PROJECT_ID = "2d5bb622-e575-4add-86d4-82a86a67db08";

const SCRAPE_INSTRUCTION =
  "Prioritize official kaystore.com product pages and official European home & seasonal brand catalogs (Stof, JJA, Be Home, EDG Enzo De Gasperi, Kaheku, J-Line, RAZ Imports, Regency International). Select high-resolution studio packshots first, followed by fabric/texture close-ups, alternate angles, and styled bedroom, dining, or holiday interior shots. Exclude watermarks, low-resolution thumbnails, and unrelated colorways.";

const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

async function selectRowsRange(startRow, endRow, totalRows = 25) {
  for (let i = 1; i <= totalRows; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (await box.count()) {
      if (i >= startRow && i <= endRow) await box.check();
      else await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
}

async function waitGalleryRun(label, maxMinutes = 35) {
  const btnText = (await runButton().textContent())?.trim();
  console.log(`[GALLERY] Starting ${label}: ${btnText}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  let tick = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > maxMinutes * 60_000) throw new Error(`${label} timed out`);
    await page.waitForTimeout(10_000);
    tick += 1;
    if (tick % 3 === 0) {
      console.log(`[GALLERY] ${label} running... ${Math.round((Date.now() - started) / 1000)}s`);
    }
  }
  console.log(`[GALLERY] Finished ${label} in ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 3500);
}

try {
  console.log(`[GALLERY] Opening /products-gallery?project=${PROJECT_ID}...`);
  await goto(page, `/products-gallery?project=${PROJECT_ID}`);
  await settle(page, 3500);

  // Select "Product Image URL" as the Original product image column
  const imageSelect = aside().locator("select").first();
  await imageSelect.selectOption("Product Image URL");
  await page.waitForTimeout(800);

  // Scraping mode on rows 1-10
  await aside().getByRole("button", { name: "Scraping", exact: true }).click();
  await page.waitForTimeout(800);
  await page.getByLabel("New gallery images per product").selectOption("4");
  await page.waitForTimeout(300);

  const scrapeTextarea = aside().locator("textarea").first();
  await scrapeTextarea.scrollIntoViewIfNeeded();
  await scrapeTextarea.fill(SCRAPE_INSTRUCTION);
  await page.waitForTimeout(400);

  const advBtn = aside().getByRole("button", { name: /Advanced settings/ });
  if (!(await page.getByLabel("Research depth").count())) await advBtn.click();
  await page.waitForTimeout(400);
  if (await page.getByLabel("Research depth").count()) {
    await page.getByLabel("Research depth").selectOption("medium");
  }
  if (await page.getByLabel("Source preference").count()) {
    await page.getByLabel("Source preference").selectOption("prefer-official");
  }
  await page.waitForTimeout(600);

  await selectRowsRange(1, 10);
  await waitGalleryRun("Scraping Rows 1-10", 35);
  await page.screenshot({ path: "out/qa/kaystore-gallery-scrape-done.png" });
  console.log("KAYSTORE_GALLERY_SCRAPE_DONE", PROJECT_ID);
} finally {
  await browser.close();
}
