// Stage C1b: the result view after the finder runs — sheet scrolled to the new
// Source URLs, Image URLs and Image sources columns, plus a cell close-up.
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { revealResults, scrollGrid } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c1b-finder-results");
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2500);
  await rec.shot(page, "start");
  const header = (text) => page.locator("[role=columnheader], th, div").filter({ hasText: new RegExp(`^${text}$`) }).first();
  await revealResults(page, rec, "finder-columns", "end", {
    sourceUrls: header("Source URLs"),
    imageUrls: header("Image URLs"),
    imageSources: header("Image sources"),
  });
  // Mid-scroll, so the product names and the new columns are seen together.
  const hide = page.getByRole("button", { name: "Hide settings panel" });
  if (await hide.count()) await hide.click();
  const names = page.getByRole("button", { name: "Hide tool names" });
  if (await names.count()) await names.click();
  await page.waitForTimeout(600);
  for (const offset of [0, 300, 600, 900, 1200]) {
    await scrollGrid(page, offset);
    await rec.shot(page, `scroll-${offset}`);
  }
  console.log("STAGE_C1B_DONE");
} finally {
  await browser.close();
}
