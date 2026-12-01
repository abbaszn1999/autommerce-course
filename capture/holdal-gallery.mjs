// Runs the existing "my holdal" Products Gallery project (1911b760-2b2f-495f-8030-0e566c49c5dc) in workspace abc:
// - Rows 1-10: Scraping mode (4 images/product, prefer official sources, professional instructions)
// - Rows 11-20: Generate mode (Premium quality, 4 images/product, lifestyle style, luxury boutique scene reference image, professional instructions)
import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const PROJECT_ID = "1911b760-2b2f-495f-8030-0e566c49c5dc";
const SCENE = "C:\\Users\\abbas\\.cursor\\projects\\c-Users-abbas-Desktop-projects-Data-entry\\assets\\scene-holdal-boutique.jpg";

const SCRAPE_INSTRUCTION =
  "Prioritize official brand product pages (Longchamp, Lacoste, Delsey, Oris, Dyson, Jo Malone London, Kipling, Victorinox, Seiko, Yves Saint Laurent) and authorized luxury retailers. Select high-resolution studio packshots first, followed by alternate angles, interior/texture close-ups, and on-model or lifestyle shots. Exclude watermarks, collages, low-resolution thumbnails, and wrong colorways.";

const GENERATE_INSTRUCTION =
  "Place each product naturally on the warm travertine stone podium in the sunlit Mediterranean luxury boutique from the scene reference, with soft morning light and gentle architectural shadows. Keep 100% product fidelity: exact silhouette, brand typography, logos, hardware, colors, and proportions. Build a varied 4-shot gallery: (1) hero boutique placement, (2) 45-degree angle with shallow depth of field, (3) macro texture and craftsmanship detail shot, and (4) elevated lifestyle context.";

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

  // PART A: Scraping mode on rows 1-10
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
  await page.screenshot({ path: "out/qa/holdal-gallery-scrape-done.png" });

  // PART B: Generate mode on rows 11-20 (Premium + Scene image + Instructions)
  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(800);

  const premiumBtn = aside().getByRole("button", { name: "Premium", exact: true });
  await premiumBtn.scrollIntoViewIfNeeded();
  await premiumBtn.click();
  await page.waitForTimeout(500);

  await page.getByLabel("Gallery images").selectOption("4");
  await page.getByLabel("Style").selectOption("lifestyle");
  await page.waitForTimeout(500);

  const genTextarea = aside().locator("textarea").first();
  await genTextarea.scrollIntoViewIfNeeded();
  await genTextarea.fill(GENERATE_INSTRUCTION);
  await page.waitForTimeout(500);

  const sceneButton = aside().getByRole("button", { name: /Upload a scene or model image/ });
  if (await sceneButton.count()) {
    await sceneButton.scrollIntoViewIfNeeded();
    const sceneChooser = page.waitForEvent("filechooser");
    await sceneButton.click();
    await (await sceneChooser).setFiles(SCENE);
    await aside()
      .getByRole("button", { name: "Remove scene or model reference" })
      .waitFor({ state: "attached", timeout: 60_000 });
    await page.waitForTimeout(2000);
    console.log("[GALLERY] Uploaded luxury boutique scene reference image");
  }

  await selectRowsRange(11, 20);
  await waitGalleryRun("Generate (Premium) Rows 11-20", 40);
  await page.screenshot({ path: "out/qa/holdal-gallery-gen-done.png" });
  console.log("HOLDAL_GALLERY_DONE", PROJECT_ID);
} finally {
  await browser.close();
}
