// Creates the "kaystore" Products Visualizer project in workspace abc, configures Showcase layout + Premium + custom instructions,
// and runs Row 1 first to verify Gemini visual generation is working (not empty/out of quota).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, saveProject, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "Kaystore.xlsx");
const PROJECT_NAME = "kaystore";

export const STORY_INSTRUCTION =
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
  saveProject({ kaystoreVisualizerSessionId: projectId });
  console.log("[VISUALIZER] Created project 'kaystore' id =", projectId);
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

  // Configure Showcase layout + Luxury theme
  await chooseLayoutAndTheme("Showcase", "Luxury");

  // Ensure Premium is still active after layout modal
  const premiumBtn = qualitySection.getByRole("button", { name: "Premium", exact: true });
  if (await premiumBtn.count()) {
    await premiumBtn.click();
    await page.waitForTimeout(300);
  }

  // Probe Row 1 first to verify Gemini visuals
  await selectRowsRange(1, 1);
  const btnText = (await runButton().textContent())?.trim();
  console.log(`[VISUALIZER] Probing Row 1 (Showcase, Premium): ${btnText}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  while (await stopButton().count()) {
    if (Date.now() - started > 10 * 60_000) throw new Error("Row 1 probe timed out");
    await page.waitForTimeout(6000);
    console.log(`[VISUALIZER] Row 1 running... ${Math.round((Date.now() - started) / 1000)}s`);
  }
  await settle(page, 3500);

  // Inspect Row 1 result in the table
  const row1 = page.getByRole("checkbox", { name: "Select row 1", exact: true }).locator("xpath=ancestor::tr[1]");
  const row1Text = (await row1.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  const eyeCount = await row1.getByRole("button", { name: "Review AI description" }).count();
  console.log("[VISUALIZER] Row 1 text:", row1Text);
  console.log("[VISUALIZER] Row 1 eye button count:", eyeCount);
  await page.screenshot({ path: "out/qa/kaystore-visualizer-probe.png" });
} finally {
  await browser.close();
}
