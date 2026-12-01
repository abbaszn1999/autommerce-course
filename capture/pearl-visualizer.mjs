// Creates and runs the "pearlbrands" Products Visualizer project in workspace abc (Showcase layout, Premium quality, rows 1-10).
// Usage: node capture/pearl-visualizer.mjs         (create + run)
//        PROJECT=<id> node capture/pearl-visualizer.mjs   (run on an existing project)
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, saveProject, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "PearlBrands.xlsx");
const PROJECT_NAME = "pearlbrands";
let projectId = process.env.PROJECT || "";

const STORY_INSTRUCTION =
  "Create elevated, magazine-worthy visual storytelling for Pearl Brands, a Lebanese multi-brand luxury destination, in the Showcase layout. Open with an evocative editorial headline and a sensory hook that fits the product (a scent, a texture, a fabric, a sparkle). Structure each visual section around a concrete benefit: (1) The product in a refined editorial setting that shows its scale and presence, (2) A macro close-up of the key detail that proves quality (notes and packaging, ingredients and texture, stitching and hardware, stones and gold, fabric and trims), and (3) How it fits a real life moment: daily ritual, evening out, travel, a child's wardrobe, a gift or the home, plus care and gifting tips. Preserve 100% product fidelity: exact colorway, logos, packaging text, proportions, materials and textures in every generated scene.";

const { browser, page } = await openSession();
const aside = () => page.locator("aside").first();
const dialog = () => page.locator("div[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^Generate( \(\d+\))?$/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

async function chooseLayoutAndTheme(layoutLabel, themeLabel) {
  const qualitySection = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  await qualitySection.scrollIntoViewIfNeeded();
  await qualitySection.getByRole("button").filter({ hasText: /Edit/ }).first().click();
  await dialog().waitFor();
  await page.waitForTimeout(1000);
  await dialog().locator("aside").getByRole("button").filter({ hasText: layoutLabel }).first().click();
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

async function selectRows(list, total = 15) {
  for (let i = 1; i <= total; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (await box.count()) {
      if (list.includes(i)) await box.check();
      else await box.uncheck();
    }
  }
  await page.waitForTimeout(700);
}

async function runBatch(label, rows, themeLabel, maxMinutes = 40) {
  await chooseLayoutAndTheme("Showcase", themeLabel);
  const qualitySection = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  const premiumBtn = qualitySection.getByRole("button", { name: "Premium", exact: true });
  if (await premiumBtn.count()) {
    await premiumBtn.click();
    await page.waitForTimeout(300);
  }
  await selectRows(rows);
  console.log(`[VISUALIZER] Starting ${label} (Showcase, ${themeLabel}): ${(await runButton().textContent())?.trim()}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  let tick = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > maxMinutes * 60_000) throw new Error(`${label} timed out`);
    await page.waitForTimeout(10_000);
    tick += 1;
    if (tick % 3 === 0) console.log(`[VISUALIZER] ${label} running... ${Math.round((Date.now() - started) / 1000)}s`);
  }
  console.log(`[VISUALIZER] Finished ${label} in ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 3500);
}

try {
  if (!projectId) {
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
    projectId = new URL(page.url()).searchParams.get("project");
    saveProject({ pearlVisualizerSessionId: projectId });
    console.log("[VISUALIZER] Created project 'pearlbrands' id =", projectId);
    await settle(page, 3500);
  } else {
    await goto(page, `/products-visualizer?project=${projectId}`);
    await settle(page, 3500);
  }

  const imageSelect = aside().locator("select").first();
  if (await imageSelect.count()) {
    await imageSelect.selectOption("Product Image URL").catch(() => undefined);
    await page.waitForTimeout(500);
  }
  const instructions = aside().locator("textarea").first();
  await instructions.scrollIntoViewIfNeeded();
  await instructions.fill(STORY_INSTRUCTION);
  await page.waitForTimeout(600);

  await runBatch("Luxury rows", [1, 3, 11, 12, 15], "Luxury");
  await runBatch("Editorial rows", [4, 5, 6, 10, 13, 14], "Editorial");
  await runBatch("Minimal rows", [2, 7, 8, 9], "Minimal");
  await page.screenshot({ path: "out/qa/pearl-visualizer-done.png" });
  console.log("PEARL_VISUALIZER_DONE", projectId);
} finally {
  await browser.close();
}
