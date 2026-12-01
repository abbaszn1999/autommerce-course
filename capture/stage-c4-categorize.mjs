// Stage C4: Categorize — into the store's own collections, max 2 per product,
// with a custom instruction and the enriched description as extra context.
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { chooseSources, openTool, revealResults, runAndWatch, selectAllRows, sourceLabel } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c4-categorize");
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2000);
  await openTool(page, "Categorize");
  await page.waitForTimeout(1500);
  const slider = page.locator("input[type=range]").first();
  const storeCats = page.getByText("Use my store categories").first();
  await rec.shot(page, "categorize-open", { storeCats, slider });

  // Max categories: 2.
  const value = Number(await slider.inputValue().catch(() => "3"));
  await slider.focus();
  for (let v = value; v > 2; v -= 1) await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(400);
  await rec.shot(page, "max-two", { slider });

  await page.getByText(/Set custom instruction|Custom instruction set/).first().click();
  const box = page.locator("[role=dialog] textarea");
  await box.waitFor();
  await box.fill("Pick the most specific collection. Use a second one only when the product truly fits both.");
  await rec.shot(page, "instruction", { dialog: page.locator("[role=dialog]").first() });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(500);

  await chooseSources(page, ["Product Name", "Brand", "Model", "Product description"]);
  await sourceLabel(page, "Product description").scrollIntoViewIfNeeded();
  await rec.shot(page, "categorize-sources", { description: sourceLabel(page, "Product description") });

  const header = await selectAllRows(page);
  const run = page.getByRole("button", { name: /^Categorize \d+ Rows?/ });
  await run.scrollIntoViewIfNeeded();
  await rec.shot(page, "categorize-ready", { header, run });
  await runAndWatch(page, rec, run, "categorize", { everyMs: 6000 });
  await rec.shot(page, "categorize-done");
  await revealResults(page, rec, "categorize-results", "end");
  console.log("STAGE_C4_DONE");
} finally {
  await browser.close();
}
