// Stage C1: Source / Image Finder — Source URLs, then Images using the found
// Source URLs as a source column (the "pro tip").
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { chooseSources, openTool, rail, runAndWatch, selectAllRows, sourceLabel } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c1-finder");
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2000);
  await rec.shot(page, "workspace", { finderRail: rail(page, "Source / Image Finder") });

  await openTool(page, "Source / Image Finder");
  await rec.shot(page, "finder-open", {
    sourceUrlsToggle: page.getByRole("button", { name: /Switch (on|off) Source URLs/ }),
    imagesToggle: page.getByRole("button", { name: /Switch (on|off) Images/ }),
  });

  // Source URLs on (the tool starts with Images on).
  const onSources = page.getByRole("button", { name: "Switch on Source URLs" });
  if (await onSources.count()) await onSources.click();
  await page.waitForTimeout(400);
  const sourcesCard = page.locator("div.rounded-md.border").filter({ hasText: "Source URLs" }).first();
  await sourcesCard.getByRole("button", { name: "Open settings" }).click().catch(() => undefined);
  await page.waitForTimeout(500);
  await rec.shot(page, "source-urls-on", { card: sourcesCard });

  await chooseSources(page, ["Product Name", "Brand", "Model"]);
  await sourceLabel(page, "Product Name").scrollIntoViewIfNeeded();
  await rec.shot(page, "source-columns", {
    productName: sourceLabel(page, "Product Name"),
    brand: sourceLabel(page, "Brand"),
    model: sourceLabel(page, "Model"),
  });

  const header = await selectAllRows(page);
  const runSources = page.getByRole("button", { name: /^Find Source URLs for \d+ Rows?/ });
  await rec.shot(page, "rows-selected", { header, run: runSources });
  await runAndWatch(page, rec, runSources, "sources", { everyMs: 5000 });
  await rec.shot(page, "sources-done");

  // Images, with the new Source URLs column as a source.
  await page.getByRole("button", { name: "Switch on Images" }).click();
  await page.waitForTimeout(500);
  const imagesCard = page.locator("div.rounded-md.border").filter({ hasText: "Images" }).last();
  await imagesCard.getByRole("button", { name: "Open settings" }).click().catch(() => undefined);
  await page.waitForTimeout(500);
  await rec.shot(page, "images-on", { card: imagesCard });

  await chooseSources(page, ["Product Name", "Brand", "Model", "Source URLs"]);
  await sourceLabel(page, "Source URLs").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await rec.shot(page, "images-sources", {
    sourceUrls: sourceLabel(page, "Source URLs"),
    productName: sourceLabel(page, "Product Name"),
  });

  const runImages = page.getByRole("button", { name: /^Find Images for \d+ Rows?/ });
  await runImages.scrollIntoViewIfNeeded();
  await rec.shot(page, "images-ready", { run: runImages });
  await runAndWatch(page, rec, runImages, "images", { everyMs: 9000 });
  await rec.shot(page, "images-done");
  console.log("STAGE_C1_DONE");
} finally {
  await browser.close();
}
