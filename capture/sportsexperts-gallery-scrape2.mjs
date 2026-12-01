// Re-runs Scraping mode on rows 1-4 of the sportsexperts gallery project with deeper research and open sources.
import { goto, loadProject, openSession, settle } from "./lib.mjs";

const projectId = process.env.PROJECT || loadProject().sportsexpertsGallerySessionId;
const ROWS = (process.env.ROWS || "1,2,3,4").split(",").map(Number);
const INSTRUCTION =
  "Find more studio packshots and alternate angles of this exact product and colorway from the brand official site, authorized retailers, and sports retail stores. Prefer clean-background images, then side, sole, back and detail shots, then on-athlete action shots. Exclude watermarks, marketplace screenshots, low-resolution images and other colorways.";

const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

try {
  await goto(page, `/products-gallery?project=${projectId}`);
  await settle(page, 3500);
  await aside().locator("select").first().selectOption("Product Image URL");
  await aside().getByRole("button", { name: "Scraping", exact: true }).click();
  await page.waitForTimeout(800);
  await page.getByLabel("New gallery images per product").selectOption("4");
  const ta = aside().locator("textarea").first();
  await ta.scrollIntoViewIfNeeded();
  await ta.fill(INSTRUCTION);
  if (!(await page.getByLabel("Research depth").count())) await aside().getByRole("button", { name: /Advanced settings/ }).click();
  await page.waitForTimeout(500);
  for (const label of ["Research depth", "Source preference"]) {
    const sel = page.getByLabel(label);
    console.log(label, "options:", JSON.stringify(await sel.locator("option").evaluateAll((os) => os.map((o) => [o.value, o.textContent]))));
  }
  const depth = page.getByLabel("Research depth");
  const depthVals = await depth.locator("option").evaluateAll((os) => os.map((o) => o.value));
  await depth.selectOption(depthVals.includes("deep") ? "deep" : depthVals[depthVals.length - 1]);
  const src = page.getByLabel("Source preference");
  const srcVals = await src.locator("option").evaluateAll((os) => os.map((o) => o.value));
  const anyVal = srcVals.find((v) => /any|balanced|open|all/i.test(v)) || srcVals[0];
  await src.selectOption(anyVal);
  console.log("Using depth =", await depth.inputValue(), "source =", await src.inputValue());

  for (let i = 1; i <= 10; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (await box.count()) {
      if (ROWS.includes(i)) await box.check();
      else await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  while (await stopButton().count()) {
    if (Date.now() - started > 35 * 60_000) throw new Error("scrape timed out");
    await page.waitForTimeout(10_000);
    console.log(`[GALLERY] scraping... ${Math.round((Date.now() - started) / 1000)}s`);
  }
  await settle(page, 3500);
  await page.screenshot({ path: "out/qa/sportsexperts-gallery-scrape2-done.png" });
  console.log("SPORTSEXPERTS_SCRAPE2_DONE");
} finally {
  await browser.close();
}
