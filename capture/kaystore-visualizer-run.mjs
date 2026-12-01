// Runs the "kaystore" Products Visualizer project (4c5e47ba-eb21-4e53-b19b-4592df1f76a6) in Showcase layout (Premium quality) across rows 1-10 once Gemini is topped up.
import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const PROJECT_ID = "4c5e47ba-eb21-4e53-b19b-4592df1f76a6";

const STORY_INSTRUCTION =
  "Create elevated, magazine-worthy home & interior visual storytelling for Kaystore's La Maison and Christmas collections in the Showcase layout. Open with an evocative architectural-digest headline and sensory hook that highlights tactile fabric quality (100% washed cotton bedsheets, jacquard cushions, tufted pillows, combed cotton throws), artisanal tableware and porcelain craftsmanship, or warm holiday magic. Structure each visual section around a concrete lifestyle and design benefit: (1) Full-room interior ambiance & styling impact in a sunlit Mediterranean bedroom, dining table, or festive holiday living room, (2) Macro material & weave craftsmanship close-up showing stitching, fabric drape, glaze, or foliage texture, and (3) Everyday comfort, versatility & effortless care. Preserve 100% product fidelity—exact colors, patterns, proportions, and silhouette—in every generated scene.";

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

  const qualitySection = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  const premiumBtn = qualitySection.getByRole("button", { name: "Premium", exact: true });
  if (await premiumBtn.count()) {
    await premiumBtn.click();
    await page.waitForTimeout(300);
  }

  await selectRowsRange(startRow, endRow);
  const btnText = (await runButton().textContent())?.trim();
  console.log(`[VISUALIZER] Starting ${label} (${layoutLabel} · ${themeLabel}): ${btnText}`);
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
  console.log(`[VISUALIZER] Opening /products-visualizer?project=${PROJECT_ID}...`);
  await goto(page, `/products-visualizer?project=${PROJECT_ID}`);
  await settle(page, 3500);

  const imageSelect = aside().locator("select").first();
  if (await imageSelect.count()) {
    await imageSelect.selectOption("Product Image URL").catch(() => undefined);
    await page.waitForTimeout(500);
  }

  const instructions = aside().locator("textarea").first();
  await instructions.scrollIntoViewIfNeeded();
  await instructions.fill(STORY_INSTRUCTION);
  await page.waitForTimeout(600);

  // Rows 1-5 (Bed Linen, Fitted Sheets, Pillows, Decorative Cushions, Jacquard Bedspread) -> Showcase layout (Lifestyle theme)
  await runVisualizerBatch("Rows 1-5 (Bedding, Sheets & Pillows)", 1, 5, "Showcase", "Lifestyle");

  // Rows 6-10 (Tableware Cloche, Porcelain Vase, Reed Diffuser, Christmas Tree, Holiday Serving Tray) -> Showcase layout (Luxury theme)
  await runVisualizerBatch("Rows 6-10 (La Maison Decor & Christmas)", 6, 10, "Showcase", "Luxury");

  await page.screenshot({ path: "out/qa/kaystore-visualizer-done.png" });
  console.log("KAYSTORE_VISUALIZER_DONE", PROJECT_ID);
} finally {
  await browser.close();
}
