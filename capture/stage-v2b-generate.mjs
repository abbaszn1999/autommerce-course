// Stage V2b (Lesson 02): the gallery viewer for the Scraping results (images fully
// loaded), then Generate mode: settings, scene reference, branding, and one real
// run on three products only (rows 6-8), with their results.
import { join } from "node:path";
import { FILES, goto, loadProject, openSession, recorder, settle } from "./lib.mjs";

const { gallerySessionId } = loadProject();
if (!gallerySessionId) throw new Error("Run stage-v2-gallery first");
const rec = recorder("v2b-generate");
const { browser, page } = await openSession();
const INSTRUCTION =
  "Place each product on the white desk from the scene reference, in soft morning light. Keep the product exact: shape, colour, buttons and logos. Include one close-up detail shot.";
const aside = () => page.locator("aside").last();
const viewer = () => page.locator("[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });
const type = async (locator, text, name, targets, steps = 3) => {
  for (let i = 1; i <= steps; i += 1) {
    await locator.fill(text.slice(0, Math.round((text.length * i) / steps)));
    await rec.shot(page, `${name}-${i}`, targets);
  }
};
/** Waits until every image in the open dialog has loaded (or 15 s). Returns how many are broken. */
const imagesLoaded = () =>
  page
    .waitForFunction(
      () => [...document.querySelectorAll("[role=dialog] img")].every((img) => img.complete) && !document.querySelector("[role=dialog] .animate-spin"),
      null,
      { timeout: 15_000 },
    )
    .catch(() => undefined)
    .then(() => page.evaluate(() => [...document.querySelectorAll("[role=dialog] img")].filter((img) => img.complete && img.naturalWidth === 0).length));

/** Opens the gallery of row `n` (1-based) and steps through up to `count` images. */
async function galleryViewer(n, prefix, count = 4) {
  const row = page.getByRole("checkbox", { name: `Select row ${n}`, exact: true }).locator("xpath=ancestor::tr[1]");
  await row.scrollIntoViewIfNeeded();
  await row.getByRole("button", { name: "Preview gallery image 1" }).click();
  await viewer().waitFor();
  const next = viewer().getByRole("button", { name: "Next image" });
  for (let i = 1; i <= count; i += 1) {
    if (i > 1) {
      if (!(await next.count())) break;
      await next.click();
    }
    await page.waitForTimeout(600);
    const broken = await imagesLoaded();
    await page.waitForTimeout(400);
    const status = (await viewer().getByText(/ of \d+$/).first().textContent().catch(() => ""))?.trim();
    console.log(`  ${prefix}-${i}: ${status} broken=${broken}`);
    await rec.shot(page, `${prefix}-${i}`, { viewer: viewer(), next, rail: viewer().getByText("All images").locator("xpath=..") }, `${status} broken=${broken}`);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
}

try {
  await goto(page, `/products-gallery?project=${gallerySessionId}`);
  await settle(page, 3500);
  await galleryViewer(1, "scrape-sony");
  await galleryViewer(4, "scrape-canon");

  // Generate mode.
  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(900);
  const tabs = aside().locator("div.grid.grid-cols-2").first();
  const standard = aside().getByRole("button", { name: "Standard", exact: true });
  const premium = aside().getByRole("button", { name: "Premium", exact: true });
  await standard.click();
  await page.waitForTimeout(500);
  const genHead = aside().getByRole("heading", { name: "Generate product images" });
  await genHead.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(500);
  await rec.shot(page, "gen-tab", { tabs, genHead, standard, premium, imageSection: aside().getByRole("heading", { name: "Original product image" }) });

  const count = page.getByLabel("Gallery images");
  await count.selectOption("4");
  const style = page.getByLabel("Style");
  await style.selectOption("lifestyle");
  await page.waitForTimeout(600);
  await rec.shot(page, "gen-settings", { standard, premium, count, aspect: page.getByLabel("Aspect ratio"), resolution: page.getByLabel("Output resolution"), style });

  const instructions = aside().locator("textarea").first();
  await instructions.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await type(instructions, INSTRUCTION, "gen-instruct", { instructions });

  const sceneButton = aside().getByRole("button", { name: /Upload a scene or model image/ });
  await sceneButton.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(500);
  const sceneBox = sceneButton.locator("xpath=ancestor::div[contains(@class,'space-y-1.5')][1]");
  await rec.shot(page, "scene-empty", { sceneButton, sceneBox });
  let chooser = page.waitForEvent("filechooser");
  await sceneButton.click();
  await (await chooser).setFiles(join(FILES, "scene-desk.jpg"));
  await aside().getByRole("button", { name: "Remove scene or model reference" }).waitFor({ state: "attached", timeout: 60_000 });
  await page.waitForTimeout(2500);
  await rec.shot(page, "scene-done", { sceneBox, instructions });

  const branding = aside().getByRole("switch", { name: "Toggle branding" });
  await branding.evaluate((el) => el.scrollIntoView({ block: "center" }));
  if ((await branding.getAttribute("aria-checked")) !== "true") await branding.click();
  await page.waitForTimeout(800);
  const brandBox = branding.locator("xpath=ancestor::div[contains(@class,'rounded-md')][1]");
  await rec.shot(page, "brand-on", { branding, brandBox });
  chooser = page.waitForEvent("filechooser");
  await aside().getByRole("button", { name: "Upload brand logo" }).click();
  await (await chooser).setFiles(join(FILES, "acme-logo.png"));
  await aside().getByRole("button", { name: "Remove brand logo" }).waitFor({ state: "attached", timeout: 60_000 });
  await page.waitForTimeout(2000);
  await aside().getByRole("button", { name: "Manual colors", exact: true }).click();
  await page.waitForTimeout(400);
  const colors = aside().getByPlaceholder("#000000");
  for (const [i, hex] of ["#0F172A", "#0D9488", "#F59E0B"].entries()) {
    await colors.nth(i).fill(hex);
    await colors.nth(i).blur();
  }
  await page.waitForTimeout(1200);
  await brandBox.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(500);
  await rec.shot(page, "brand-done", { branding, brandBox, logo: aside().getByRole("button", { name: "Remove brand logo" }).locator("xpath=.."), colors: colors.first().locator("xpath=ancestor::div[contains(@class,'grid-cols-3')][1]") });

  // Three products only: rows 6-8.
  for (let i = 1; i <= 8; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (i >= 6) await box.check();
    else await box.uncheck();
  }
  await page.waitForTimeout(1500);
  const label = (await runButton().textContent())?.trim();
  console.log("RUN_LABEL", label);
  if (!/Generate gallery \(3\)/.test(label ?? "")) throw new Error(`Unexpected run button: ${label}`);
  await rec.shot(page, "gen-rows", { run: runButton(), row6: page.getByRole("checkbox", { name: "Select row 6", exact: true }), counter: page.getByText(/of \d+ products selected/).first() });

  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 60_000 });
  let n = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > 25 * 60_000) throw new Error("Generate did not finish in 25 minutes");
    await page.waitForTimeout(n < 6 ? 6000 : 15000);
    await rec.shot(page, `gen-progress-${String(++n).padStart(2, "0")}`);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  rec.data("runSeconds", seconds);
  console.log(`GENERATED in ${seconds}s`);
  await settle(page, 4000);
  await page.getByRole("checkbox", { name: "Select row 6", exact: true }).scrollIntoViewIfNeeded();
  await rec.shot(page, "gen-results", { grid: page.locator("main table").first(), galleryHeader: page.locator("th", { hasText: "Gallery Images" }).first(), row6: page.getByRole("checkbox", { name: "Select row 6", exact: true }).locator("xpath=ancestor::tr[1]") });
  console.log("RETRY", await page.getByRole("button", { name: "Retry" }).count());

  for (const [n, name] of [[6, "gen-mouse"], [7, "gen-dualsense"], [8, "gen-nest"]]) await galleryViewer(n, name, 4);
  console.log("STAGE_V2B_DONE");
} finally {
  await browser.close();
}
