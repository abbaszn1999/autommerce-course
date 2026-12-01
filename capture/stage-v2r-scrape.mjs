// Stage V2r (Lesson 02): the Scraping run on rows 1-5 of the V2 gallery project
// (whose setup shots stay), then the results and a gallery opened.
import { goto, loadProject, openSession, recorder, settle } from "./lib.mjs";

const { gallerySessionId } = loadProject();
if (!gallerySessionId) throw new Error("Run stage-v2-gallery first");
const rec = recorder("v2r-scrape");
const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

try {
  await goto(page, `/products-gallery?project=${gallerySessionId}`);
  await settle(page, 3000);
  await aside().getByRole("button", { name: "Scraping", exact: true }).click();
  await page.waitForTimeout(800);
  const advanced = aside().getByRole("button", { name: /Advanced settings/ });
  if (!(await page.getByLabel("Research depth").count())) await advanced.click();
  await page.getByLabel("Research depth").selectOption("medium");
  await page.waitForTimeout(1500);

  for (let i = 1; i <= 5; i += 1) await page.getByRole("checkbox", { name: `Select row ${i}`, exact: true }).check();
  await page.waitForTimeout(800);
  const label = (await runButton().textContent())?.trim();
  console.log("RUN_LABEL", label);
  if (!/Generate gallery \(5\)/.test(label ?? "")) throw new Error(`Unexpected run button: ${label}`);
  await rec.shot(page, "rows-selected", { run: runButton(), firstRow: page.getByRole("checkbox", { name: "Select row 1", exact: true }), counter: page.getByText(/of \d+ products selected/).first() });

  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 60_000 });
  let n = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > 25 * 60_000) throw new Error("Scraping did not finish in 25 minutes");
    await page.waitForTimeout(n < 6 ? 6000 : 15000);
    await rec.shot(page, `progress-${String(++n).padStart(2, "0")}`);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  rec.data("runSeconds", seconds);
  console.log(`SCRAPED in ${seconds}s`);
  await settle(page, 3000);

  const firstGallery = page.getByRole("button", { name: "Preview gallery image 1" }).first();
  await rec.shot(page, "results", {
    galleryHeader: page.locator("th", { hasText: "Gallery Images" }).first(),
    firstGallery,
    grid: page.locator("main table").first(),
    run: runButton(),
  });
  console.log("GALLERY_CELLS", await page.getByRole("button", { name: "Preview gallery image 1" }).count(), "NOT_FOUND", await page.getByText("No gallery images found").count(), "RETRY", await page.getByRole("button", { name: "Retry" }).count());

  await firstGallery.click();
  const viewer = page.locator("[role=dialog]").first();
  await viewer.waitFor();
  await page.waitForTimeout(2000);
  const next = viewer.getByRole("button", { name: "Next image" });
  await rec.shot(page, "viewer-1", { viewer, next });
  for (let i = 2; i <= 4; i += 1) {
    if (!(await next.count())) break;
    await next.click();
    await page.waitForTimeout(1300);
    await rec.shot(page, `viewer-${i}`, { viewer, next });
  }
  await page.keyboard.press("Escape");
  console.log("STAGE_V2R_DONE");
} finally {
  await browser.close();
}
