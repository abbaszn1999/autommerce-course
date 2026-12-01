// Stage C2: Lens Source Checker — Google Lens exact-match search on the
// pictures the Image Finder found (Image URLs as the picture column).
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { openTool, pickSource, rail, revealResults, runAndWatch, selectAllRows, sourceLabel } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c2-lens");
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2000);
  await rec.shot(page, "workspace", { lensRail: rail(page, "Lens Source Checker") });
  await openTool(page, "Lens Source Checker");
  await rec.shot(page, "lens-open", {
    matches: page.locator("select").filter({ hasText: /Exact matches only/ }).first(),
    productPages: page.getByText("Product pages only").first(),
  });

  await pickSource(page, "Image URLs");
  await sourceLabel(page, "Image URLs").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await rec.shot(page, "lens-picture-column", { imageUrls: sourceLabel(page, "Image URLs") });

  const header = await selectAllRows(page);
  const run = page.getByRole("button", { name: /^Find Lens Matches for \d+ Rows?/ });
  await rec.shot(page, "lens-ready", { header, run });
  await runAndWatch(page, rec, run, "lens", { everyMs: 5000 });
  await rec.shot(page, "lens-done");
  await revealResults(page, rec, "lens-results");
  console.log("STAGE_C2_DONE");
} finally {
  await browser.close();
}
