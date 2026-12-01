// Creates and runs the "my holdal" Products Visualizer project in workspace abc:
// - Uploads 25-row My Holdal.xlsx
// - Uses Premium quality mode
// - Sets professional luxury retail visual storytelling instructions
// - Runs 10 rows (rows 1-10) across 4 different layouts:
//   * Rows 1-3: Showcase layout (Luxury theme)
//   * Rows 4-6: Zigzag layout (Luxury theme)
//   * Rows 7-8: Feature Grid layout (Lifestyle theme)
//   * Rows 9-10: Carousel layout (Luxury theme)
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, saveProject, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "My Holdal.xlsx");
const PROJECT_NAME = "my holdal";

const STORY_INSTRUCTION =
  "Write elevated, conversion-focused luxury retail visual storytelling for MyHoldal. Lead with an aspirational headline and sensory opening hook that captures each brand's heritage (French leather craft, Swiss horology, British fragrance, dermatological science, or travel engineering). Structure every visual section around a concrete customer benefit proven by the accompanying scene, using refined editorial copy and scannable highlights. Maintain 100% product accuracy in every generated image.";

const { browser, page } = await openSession();
const aside = () => page.locator("aside").first();
const dialog = () => page.locator("div[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^Generate( \(\d+\))?$/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

async function chooseLayoutAndTheme(layoutLabel, themeLabel) {
  const qualitySection = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  await qualitySection.scrollIntoViewIfNeeded();
  const editBtn = qualitySection.getByRole("button").filter({ hasText: /Edit/ }).first();
  await editBtn.click();
  await dialog().waitFor();
  await page.waitForTimeout(1000);

  const rail = dialog().locator("aside");
  await rail.getByRole("button").filter({ hasText: layoutLabel }).first().click();
  await page.waitForTimeout(600);

  if (themeLabel) {
    const themeButton = dialog().getByRole("button").filter({ hasText: /^Theme/ }).first();
    if (await themeButton.count()) {
      await themeButton.click();
      await page.waitForTimeout(500);
      const themeOpt = dialog().getByRole("button").filter({ hasText: new RegExp(`^${themeLabel}\\b`, "i") }).first();
      if (await themeOpt.count()) {
        await themeOpt.click();
        await page.waitForTimeout(400);
      }
    }
  }

  await dialog().getByRole("button", { name: "Apply", exact: true }).click();
  await dialog().waitFor({ state: "detached", timeout: 15_000 }).catch(() => undefined);
  await page.waitForTimeout(800);
  console.log(`[VISUALIZER] Applied layout=${layoutLabel}, theme=${themeLabel}`);
}

async function selectRowsRange(startRow, endRow, totalRows = 25) {
  for (let i = 1; i <= totalRows; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (await box.count()) {
      if (i >= startRow && i <= endRow) await box.check();
      else await box.uncheck();
    }
  }
  await page.waitForTimeout(700);
}

async function runVisualizerBatch(label, startRow, endRow, layoutLabel, themeLabel, maxMinutes = 35) {
  await chooseLayoutAndTheme(layoutLabel, themeLabel);

  // Ensure Premium is active
  const qualitySection = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  const premiumBtn = qualitySection.getByRole("button", { name: "Premium", exact: true });
  if (await premiumBtn.count()) {
    await premiumBtn.click();
    await page.waitForTimeout(300);
  }

  await selectRowsRange(startRow, endRow);
  const btnText = (await runButton().textContent())?.trim();
  console.log(`[VISUALIZER] Starting ${label} (${layoutLabel}): ${btnText}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  let tick = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > maxMinutes * 60_000) throw new Error(`${label} timed out`);
    await page.waitForTimeout(10_000);
    tick += 1;
    if (tick % 3 === 0) {
      console.log(`[VISUALIZER] ${label} running... ${Math.round((Date.now() - started) / 1000)}s`);
    }
  }
  console.log(`[VISUALIZER] Finished ${label} in ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 3500);
}

try {
  console.log("[VISUALIZER] Opening /products-visualizer...");
  await goto(page, "/products-visualizer");
  await page.getByRole("button", { name: /New project/ }).first().click();

  await dialog().waitFor();
  await page.waitForTimeout(500);
  await page.locator("#visualizer-project-name").fill(PROJECT_NAME);

  const chooser = page.waitForEvent("filechooser");
  await dialog().getByRole("button", { name: /Choose an Excel or CSV file/ }).click();
  await (await chooser).setFiles(SHEET);
  await page.waitForTimeout(600);

  await dialog().getByRole("button", { name: "Create project" }).click();
  await page.waitForURL(/[?&]project=/, { timeout: 90_000 });
  const projectId = new URL(page.url()).searchParams.get("project");
  saveProject({ holdalVisualizerSessionId: projectId });
  console.log("[VISUALIZER] Created project 'my holdal' id =", projectId);
  await settle(page, 3500);

  // Ensure image column is Product Image URL
  const imageSelect = aside().locator("select").first();
  if (await imageSelect.count()) {
    const opts = await imageSelect.locator("option").allTextContents();
    const imgOpt = opts.find((o) => /Product Image URL|Image/i.test(o));
    if (imgOpt) await imageSelect.selectOption({ label: imgOpt });
    await page.waitForTimeout(500);
  }

  // Select Premium quality
  const qualitySection = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  await qualitySection.scrollIntoViewIfNeeded();
  await qualitySection.getByRole("button", { name: "Premium", exact: true }).click();
  await page.waitForTimeout(500);

  // Fill professional storytelling instructions
  const instructions = aside().locator("textarea").first();
  await instructions.scrollIntoViewIfNeeded();
  await instructions.fill(STORY_INSTRUCTION);
  await page.waitForTimeout(600);

  // Batch 1: Rows 1-3 -> Showcase layout
  await runVisualizerBatch("Rows 1-3", 1, 3, "Showcase", "Luxury");

  // Batch 2: Rows 4-6 -> Zigzag layout
  await runVisualizerBatch("Rows 4-6", 4, 6, "Zigzag", "Luxury");

  // Batch 3: Rows 7-8 -> Feature Grid layout
  await runVisualizerBatch("Rows 7-8", 7, 8, "Feature Grid", "Lifestyle");

  // Batch 4: Rows 9-10 -> Carousel layout
  await runVisualizerBatch("Rows 9-10", 9, 10, "Carousel", "Luxury");

  await page.screenshot({ path: "out/qa/holdal-visualizer-done.png" });
  console.log("HOLDAL_VISUALIZER_DONE", projectId);
} finally {
  await browser.close();
}
