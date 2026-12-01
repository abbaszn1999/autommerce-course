// Runs Generate Mode on the "kaystore" Products Gallery project (2d5bb622-e575-4add-86d4-82a86a67db08):
// - Rows 11-15: Generate mode (Standard quality, 4 images/product, Lifestyle style)
// - Rows 16-20: Generate mode (Premium quality, 4 images/product, Lifestyle style)
import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const PROJECT_ID = "2d5bb622-e575-4add-86d4-82a86a67db08";

const GENERATE_INSTRUCTION =
  "Stage each Kaystore La Maison or Christmas item in a sunlit, architectural-digest Mediterranean home interior (linen-draped master bedroom for bedsheets, duvet covers, pillows & cushions; warm travertine dining room for marble & wood tableware; festive living room with warm golden light for Christmas wreaths & nutcrackers). Preserve 100% product fidelity: exact fabric pattern, weave texture, stitching, colors, and proportions. Create 4 distinct gallery shots: (1) full interior hero placement, (2) 45-degree editorial angle with soft natural shadows, (3) macro texture & craftsmanship close-up, and (4) styled lifestyle vignette.";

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

  const imageSelect = aside().locator("select").first();
  await imageSelect.selectOption("Product Image URL");
  await page.waitForTimeout(600);

  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(800);

  await page.getByLabel("Gallery images").selectOption("4");
  await page.getByLabel("Style").selectOption("lifestyle");
  await page.waitForTimeout(500);

  const genTextarea = aside().locator("textarea").first();
  await genTextarea.scrollIntoViewIfNeeded();
  await genTextarea.fill(GENERATE_INSTRUCTION);
  await page.waitForTimeout(500);

  // Batch A: Generate Mode · Standard on Rows 11-15
  const standardBtn = aside().getByRole("button", { name: "Standard", exact: true });
  await standardBtn.scrollIntoViewIfNeeded();
  await standardBtn.click();
  await page.waitForTimeout(400);
  await selectRowsRange(11, 15);
  await waitGalleryRun("Generate (Standard) Rows 11-15", 30);
  await page.screenshot({ path: "out/qa/kaystore-gallery-gen-standard.png" });

  // Batch B: Generate Mode · Premium on Rows 16-20
  const premiumBtn = aside().getByRole("button", { name: "Premium", exact: true });
  await premiumBtn.scrollIntoViewIfNeeded();
  await premiumBtn.click();
  await page.waitForTimeout(400);
  await selectRowsRange(16, 20);
  await waitGalleryRun("Generate (Premium) Rows 16-20", 35);
  await page.screenshot({ path: "out/qa/kaystore-gallery-gen-premium.png" });

  console.log("KAYSTORE_GALLERY_GENERATE_DONE", PROJECT_ID);
} finally {
  await browser.close();
}
